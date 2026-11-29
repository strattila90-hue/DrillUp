'use strict';
/* Mélységi rendszerek tesztjei (1–5. rész): kőzetmechanika, vágóél, hajtáslánc/veszélyek, anomáliák/napló, HUD, hang.
   A tests/run.js hívja ugyanazokkal a segédekkel (group/t/eq/near/ok/boot), így a párhuzamos futtató (par.js) is szétosztja. */
module.exports=function({group,t,eq,near,ok,boot}){
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
// fúrásra kész játék a megadott mélységben (járat és visszaút is van)
const deepG=(d,o={})=>{const g=boot(o),S=g.T.S;g.engineOn();S.depth=d;S.x=0;S.tr=[['D',d]];S.tn=[[0,0,0,d]];S.fuel=1e9;S.u.t=6;S.u.d=6;S.u.h=5;S.u.f=o.f==null?5:o.f;S.hf=S.u.f;S.hw=0;return g};
const env=(o)=>Object.assign({d:1000,li:3,ucs:250,r:.5,ld:.5,rpm:1,drill:false,moving:false,move:0,base:false,hw:0,tier:2,wi:0},o);

group('GM1) Mélységprofil: sávok, Kola SG-3, hőmérséklet és nyomás');
t('referenciapontok: 0 / 500 / 12 262 / 15 000 / 35 000 / 410 000 / 660 000 / 2 890 000 / 5 150 000 / 6 371 000 m',()=>{const G=boot().sb.GM;
 const R=[[0,15,.1],[500,25,15],[12262,180,331],[15e3,200,400],[35e3,650,1e3],[410e3,1400,14e3],[660e3,1700,24e3],[2890e3,3700,136e3],[5150e3,5200,329e3],[6371e3,6000,364e3]];
 for(const[d,T,P]of R){near(G.tempC(d),T,1e-9,d+' m hő');near(G.pressMPa(d),P,1e-9,d+' m nyomás')}
 near(G.pressMPa(12262)/12262,.027,.0005,'~0,027 MPa/m a kéregben')});
t('a sávok tartományai a megadott hő- és nyomásértékeken belül, folyamatosan és monoton nőve',()=>{const G=boot().sb.GM;
 const RG=[[15,25,.1,15],[25,200,15,400],[200,650,400,1e3],[650,1400,1e3,14e3],[1400,1700,14e3,24e3],[1700,3700,24e3,136e3],[3700,5200,136e3,329e3],[5200,6000,329e3,364e3]];
 eq(G.BANDS.length,8);let pT=-1,pP=-1;
 G.BANDS.forEach((b,i)=>{for(let k=0;k<=20;k++){const d=b.d0+(b.d1-b.d0)*k/20,T=G.tempC(d),P=G.pressMPa(d);ok(T>=RG[i][0]-1e-9&&T<=RG[i][1]+1e-9,b.id+' T '+T);ok(P>=RG[i][2]-1e-9&&P<=RG[i][3]+1e-9,b.id+' P '+P);ok(T>=pT&&P>=pP,'monoton '+d);pT=T;pP=P}
  const e=1e-3;ok(Math.abs(G.tempC(b.d1-e)-G.tempC(b.d1+e))<.01,'nincs ugrás a határon')});
 eq(G.tempC(-50),15);eq(G.tempC(9e9),6000);eq(G.pressMPa(NaN),.1)});
t('sáv-azonosítás és mérföldkövek (a 12 262 m-es Kola-pont külön)',()=>{const G=boot().sb.GM;
 eq([0,499,500,14999,15e3,35e3,409e3,410e3,660e3,2890e3,5150e3,6371e3].map(d=>G.band(d).id),['b0','b0','b1','b1','b2','b3','b3','b4','b5','b6','b7','b7']);
 ok(!G.miles(12261).some(m=>m.id==='kola'));ok(G.miles(12262).some(m=>m.id==='kola'));eq(G.miles(6371e3).length,G.MILES.length);eq(G.miles(0).length,0)});
t('fúrás közben a mérföldkő egyszer kerül a naplóba és a mentésbe (S.gm.ms)',()=>{const g=deepG(12250),S=g.T.S,G=g.sb.GM;G.live(.1);ok(!S.gm.ms.kola);S.depth=12270;G.live(.1);ok(S.gm.ms.kola>0);const n=S.log.filter(m=>/Kola SG-3/.test(m)).length;eq(n,1);G.live(.1);eq(S.log.filter(m=>/Kola SG-3/.test(m)).length,1);
 g.T.save();const g2=boot({store:g.store});ok(g2.T.S.gm.ms.kola>0,'betöltés után is megvan')});

group('GM2) Kőzetütés és falösszenyomódás');
t('rockBurstRisk: rideg gránitban, nagy mélységben, nagy terhelésnél ≥ 0,75; álló gépnél 0,5 alatt marad',()=>{const G=boot().sb.GM;
 ok(G.rbTarget(env({d:12e3,li:3,ucs:250,drill:true,ld:1}))>=.75);ok(G.rbTarget(env({d:12e3,li:3,ucs:250,drill:false}))<.5);ok(G.rbTarget(env({d:300,li:1,ucs:5,drill:true,ld:1}))<.15,'puha üledék');
 ok(G.rbTarget(env({d:2e5,li:5,ucs:600,drill:true,ld:1}))<G.rbTarget(env({d:12e3,li:3,ucs:250,drill:true,ld:1})),'a képlékeny köpeny kevésbé rideg')});
t('≥ 0,75: egyszeri figyelmeztetés; véletlen nélkül (rnd=1) nincs kőzetütés',()=>{const G=boot().sb.GM,g=G.blank();G.rnd=()=>1;let w=0,b=0;
 for(let i=0;i<200;i++){const ev=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));w+=ev.filter(x=>x==='rbWarn').length;b+=ev.filter(x=>x==='burst').length}
 ok(g.rb>=.75,'kockázat '+g.rb);eq(w,1);eq(b,0)});
t('kőzetütés: lehűlés 30 s, kockázat 0,4-re esik, konvergencia nő; lehűlés alatt nincs új ütés',()=>{const G=boot().sb.GM,g=G.blank();g.rb=.9;G.rnd=()=>0;
 const ev=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));ok(ev.includes('burst'));near(g.rb,.4,1e-9);ok(g.rbc>29&&g.rbc<=30);ok(g.cv>=6);g.rb=.95;const c=g.cv;
 const ev2=G.step(g,.5,env({d:12e3,li:3,ucs:250,drill:true,ld:1}));ok(!ev2.includes('burst'),'lehűlés');ok(g.cv>=c-1)});
t('a játékban: a kőzetütés megállítja a gépet, a páncél kontrolláltan sérül (≥ 5%), sandboxban nem',()=>{const g=deepG(12e3),S=g.T.S,G=g.sb.GM;S.hp=100;S.st='D';S.mode='drill';S.gm={rb:.95,cv:0};G.rnd=()=>0;G.ens();
 G.live(.5);ok(S.hp<100&&S.hp>=5,'hp '+S.hp);eq(S.st,'idle');ok(S.log.some(m=>/Kőzetütés!/.test(m)));
 S.hp=6;S.gm.rb=1;S.gm.rbc=0;S.st='D';S.mode='drill';G.live(.5);ok(S.hp>=5,'sosem végzetes: '+S.hp);
 const h=boot().T.S;void h;const g2=deepG(12e3),S2=g2.T.S;S2.sbx=1;S2.hp=100;S2.st='D';S2.mode='drill';S2.gm={rb:.95};g2.sb.GM.rnd=()=>0;g2.sb.GM.live(.5);eq(S2.hp,100)});
t('convergencePct: képlékeny köpenyben álló gépnél nő; 30% fölött a boreDragFactor nő, 75% fölött erős szorulás',()=>{const G=boot().sb.GM,g=G.blank();const ev=[];
 for(let i=0;i<4000&&g.cv<80;i++)ev.push(...G.step(g,1,env({d:2e5,li:5,ucs:600})));ok(g.cv>=75,'cv '+g.cv);ok(ev.includes('cv30')&&ev.includes('cv75'));
 const D=c=>G.drag({cv:c},0);eq(D(0),1);eq(D(30),1);near(D(75),1.6,1e-9);near(D(100),3,1e-9);ok(D(50)>1&&D(50)<D(75)&&D(90)>D(75)+.5,'meredekebb 75% fölött');
 ok(G.cvRate(env({d:2e5,li:5}))>G.cvRate(env({d:2e5,li:5,drill:true})),'álló gépnél gyorsabb');eq(G.cvRate(env({d:1,li:0})),0)});
t('a friss kőzet fúrása és a bázis csökkenti a konvergenciát; a szorzók a fúrást és a járatbeli haladást lassítják, de nem állítják meg',()=>{const G=boot().sb.GM,g=G.blank();g.cv=60;
 G.step(g,1,env({d:2e5,li:5,drill:true,move:20}));ok(g.cv<35,'fúrás '+g.cv);g.cv=60;G.step(g,3,env({d:0,base:true}));eq(g.cv,0);
 const gg=deepG(2e5),S=gg.T.S,GM=gg.sb.GM;S.gm={cv:0,ct:20};const s0=GM.spd(),t0=GM.trv();S.gm.cv=100;ok(GM.spd()<s0*.4&&GM.spd()>=.08);ok(GM.trv()<t0&&GM.trv()>=.25);S.depth=0;eq(GM.trv(),1)});
t('élő játék: mélyen fúrva a kockázat és a vágóél-hő nő, hiba nélkül; mentés/betöltés után az S.gm értékei helyreállnak',()=>{const g=deepG(12e3),S=g.T.S;g.T.go('D');const e=g.frames(240);eq(e,[]);ok(S.depth>12e3);ok(S.gm.ct>g.sb.GM.tempC(12e3)-60&&S.gm.ct>100,'vágóél '+S.gm.ct);ok(S.gm.rb>0);
 S.gm.cv=44;g.T.save();const g2=boot({store:g.store});eq(g2.T.S.gm.cv,44);const g3=boot({store:{drillup1:JSON.stringify(Object.assign(JSON.parse(g.store.drillup1),{gm:{cv:'x',rb:9,ct:NaN,ms:{a:'b',kola:5}}}))}});const G3=g3.sb.GM.ens();eq([G3.cv,G3.rb,G3.ct],[0,1,20]);ok(!('a' in G3.ms)&&G3.ms.kola===5,'hibás bejegyzés törölve')});

group('GM3) Vágóél-hőmérséklet és fúrófej-kopás');
t('cutterTempC: kőzethő + súrlódás, a vízbetörés hűt; az érték korlátos',()=>{const G=boot().sb.GM;const a=G.ctTarget(env({d:12e3,drill:false})),b=G.ctTarget(env({d:12e3,drill:true,r:1})),c=G.ctTarget(env({d:12e3,drill:true,r:1,wi:400}));
 near(a,G.tempC(12e3),1e-9);ok(b>a+300);ok(c<b&&c>=b-80);const g=G.blank();for(let i=0;i<50;i++)G.step(g,5,env({d:6371e3,drill:true,r:5,rpm:9,hw:500}));ok(g.ct<=9000&&isFinite(g.ct))});
t('PDC 650–700 °C fölött hő-degradálódik; a görgős/TCI ugyanott tartós',()=>{const G=boot().sb.GM;
 eq(G.thermal(640,2),{x:0,wear:1,spd:1});const p=G.thermal(700,2),r=G.thermal(700,1),r0=G.thermal(700,0);near(p.wear,7,1e-9);near(p.spd,.5,1e-9);eq([r.wear,r.spd],[1,1]);eq([r0.wear,r0.spd],[1,1]);
 ok(G.thermal(1000,2).wear>G.thermal(1000,1).wear*5,'1000 °C: a PDC sokkal gyorsabban kopik');ok(G.thermal(1300,1).wear>1&&G.thermal(1300,1).spd<1,'a TCI-nek is van határa');
 ok(G.cutter(2).s>G.cutter(1).s,'hidegen a PDC gyorsabban vág');ok(G.cutter(1).w<G.cutter(2).w,'a TCI tartósabb')});
t('bitWearPct: a kopás-szorzó a vágóél-hővel nő, 0..100 között marad; a lassulás 50% fölött kezdődik, 80% fölött erős',()=>{const g=deepG(30e3,{f:2}),S=g.T.S,G=g.sb.GM,B=g.sb.BIT,L=g.T.LY[4];
 S.gm={ct:300};S.hw=0;B.wear(100,L);const cold=S.hw;S.gm.ct=700;S.hw=0;B.wear(100,L);const hot=S.hw;ok(hot>cold*5,'hideg '+cold+' forró '+hot);S.hw=99;B.wear(1e7,L);eq(S.hw,100);
 eq([0,50,65,80,90,100,150,-5].map(w=>Math.round(G.wearSpd(w)*1000)/1000),[1,1,.925,.85,.675,.5,.5,1]);S.hw=40;eq(B.spd()>0,true);S.hw=0;const s0=B.spd();S.hw=90;ok(B.spd()<s0*.7)});
t('fúrófej-panel és Adatok panel: a vágóél és a kőzetmechanika megjelenik',()=>{const g=deepG(12e3),vm=require('vm');vm.runInContext("sheetT='head'",g.sb);ok(/Vágóél/.test(vm.runInContext('sheetHTML()',g.sb)));vm.runInContext("sheetT='info'",g.sb);const h=vm.runInContext('sheetHTML()',g.sb);ok(/Kőzetütés-kockázat/.test(h)&&/Falösszenyomódás/.test(h))});
t('a kért nevű állapot-nézetek (geoState / wearState) helyes tartományban',()=>{const g=deepG(12262),G=g.sb.GM;const a=G.geoState(),b=G.wearState();
 eq(Object.keys(a),['depthM','lithostaticMPa','rockTempC','gasPPM','waterInflowLpm','rockBurstRisk','rockBurstCooldownS','convergencePct']);eq(Object.keys(b),['bitWearPct','cutterTempC','fatiguePct','hullIntegrityPct','boreDragFactor']);near(a.rockTempC,180,1e-9);near(a.lithostaticMPa,331,1e-9)});
};
