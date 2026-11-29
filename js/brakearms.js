/* Drill Up – ZUHANÓFÉK: űrkutatási és repülőgépes elvek bányagépre szabva. Csak megjelenítés + hang; a fékerőt a tunnels.js számolja.
   1. fokozat – rácsszárnyak (mint a visszatérő rakétafokozatok rácskormányai): azonnal kinyílnak, a szűk aknában a légellenállást
      növelik (a sebesség négyzetével arányos – nagy sebességnél fog igazán, mint az ereszkedő űrkapszula légfékje).
   2. fokozat – négy futómű-típusú kitámasztó: olajpneumatikus teleszkóp (krómozott dugattyú), ollós nyomatékkar, hidraulikus
      munkahenger; a végén szénkerámia fékbetét volfrámkarbid fogakkal (a kőzetfalba kapaszkodik). A betét a hőtől izzik.
   Blokkolásgátló (repülőgép anti-skid): nagy sebességnél a nyomás ~9 Hz-cel pulzál, a betét nem csúszik meg (az átlagos fékerő nem változik).
   Landoláskor a kinyitott teleszkópok elnyelik az ütközés egy részét (holdkomp-futómű elve). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('brakearms');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const ARM={e:0,pe:0,f:0,pf:0,
 // a, a gép hossztengelye menti hely (méter, a faroktól az orr felé negatív), b: oldal
 AT:[-2.2,-5.6],
 // rácsszárnyak helye a tengely mentén (a farok felé, a test szélén)
 FIN:[-7.6,-9.4],
 upd(dt){const n=W.NET,t=n?cl(n.bk*1.15,0,1):0;ARM.pe=ARM.e;ARM.e+=(t-ARM.e)*Math.min(1,dt*9);
  // a rácsszárny gyorsabb (1. fokozat): a fizika is a NET.fin-t használja, ha van
  const ft=n&&typeof n.fin==='number'?n.fin:(t>.03?1:0);ARM.pf=ARM.f;ARM.f+=(ft-ARM.f)*Math.min(1,dt*16);
  if(ARM.pf<.5&&ARM.f>=.5){try{clank(.32)}catch(e){}}
  if(ARM.pe<.35&&ARM.e>=.35){try{clank(.5)}catch(e){}try{hiss(.18)}catch(e){}}},
 // blokkolásgátló pulzus 0..1 (csak látvány; a fizika saját fázist használ)
 abs(){const n=W.NET;return n&&n.falling&&n.vz>4&&ARM.e>.5?.5+.5*Math.sin(n.asp||0):0},
 // egy szakasz két pont között, vastagság méterben
 seg(x,a,b,w,col){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()},
 pin(x,p,r){x.fillStyle='#1d1f22';x.beginPath();x.arc(p[0],p[1],r+.7,0,TAU);x.fill();x.fillStyle='#aeb3b9';x.beginPath();x.arc(p[0],p[1],r,0,TAU);x.fill();x.fillStyle='#d9a63a';x.beginPath();x.arc(p[0],p[1],r*.4,0,TAU);x.fill()},
 draw(V){const e=ARM.e,f=ARM.f;if((e<.03&&f<.03)||!V||!V.lw)return;const x=V.x,lw=V.lw,K=V.K||8,n=W.NET,hot=n?cl((n.bkT||0)/1.5,0,1):0,ab=ARM.abs(),
   px=m=>Math.max(1,m*K),L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],o0=lw(0,0),o1=lw(1,0),
   axl=Math.hypot(o1[0]-o0[0],o1[1]-o0[1])||1,ax=[(o1[0]-o0[0])/axl,(o1[1]-o0[1])/axl];
  x.save();x.lineCap='round';x.lineJoin='round';
  for(const sg of[-1,1]){const q=lw(0,sg),ql=Math.hypot(q[0]-o0[0],q[1]-o0[1])||1,out=[(q[0]-o0[0])/ql,(q[1]-o0[1])/ql];
   // ---- 1. fokozat: rácsszárnyak – a testre simulva pihennek, fékezéskor merőlegesre csapódnak ki ----
   if(f>.03)for(const a0 of ARM.FIN){const bb=1.62,r=lw(a0,sg*bb),b2=lw(a0-.9,sg*bb),tip=lw(a0-.5*(1-f),sg*(bb+.5*f)),sd=lw(a0-.9-.5*(1-f),sg*(bb+.5*f));
    x.fillStyle='rgba(28,30,34,.9)';x.beginPath();x.moveTo(r[0],r[1]);x.lineTo(tip[0],tip[1]);x.lineTo(sd[0],sd[1]);x.lineTo(b2[0],b2[1]);x.closePath();x.fill();
    x.strokeStyle='#a9afb6';x.lineWidth=px(.06);x.stroke();
    x.save();x.clip();x.strokeStyle='rgba(196,204,212,.8)';x.lineWidth=px(.03);
    for(let i=1;i<7;i++){const a=L(r,b2,i/7),b=L(tip,sd,i/7);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    for(let i=1;i<4;i++){const a=L(r,tip,i/4),b=L(b2,sd,i/4);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    x.restore();ARM.pin(x,r,px(.06));ARM.pin(x,b2,px(.06))}
   // ---- 2. fokozat: futómű-típusú kitámasztók ----
   if(e>.03)for(const a0 of ARM.AT){
    const th=(8+17*e)*Math.PI/180,Lm=1.0+.7*e-ab*.05*e,bb=1.5,
          h=lw(a0,sg*bb),p=lw(a0-Lm*Math.cos(th),sg*(bb+Lm*Math.sin(th))),c=L(h,p,.5),
          dx=p[0]-h[0],dy=p[1]-h[1],ln=Math.hypot(dx,dy)||1,nx=-dy/ln*sg,ny=dx/ln*sg,s0=lw(a0+.85,sg*1.45),mid=L(h,p,.42),sm=L(s0,mid,.55);
    // hidraulikus munkahenger a testtől a teleszkóp közepéig
    ARM.seg(x,s0,sm,px(.17),'#2b2e33');ARM.seg(x,sm,mid,px(.08),'#dfe3e8');ARM.pin(x,s0,px(.05));
    // olajpneumatikus teleszkóp: külső henger + tömítőperem + krómdugattyú
    ARM.seg(x,h,c,px(.3),'#40454c');ARM.seg(x,L(h,c,.1),L(c,h,.1),px(.08),'rgba(255,255,255,.18)');
    ARM.seg(x,L(h,c,.9),c,px(.36),'#25282c');
    ARM.seg(x,c,p,px(.17),'#c9ced4');ARM.seg(x,c,p,px(.05),'#ffffff');
    // ollós nyomatékkar (a futóművek jellegzetes „V”-je) a test felőli oldalon
    const k1=L(h,p,.28),k2=L(h,p,.86),kn=L(k1,k2,.5),ko=px(.2+.12*(1-e)),knee=[kn[0]-nx*ko,kn[1]-ny*ko];
    ARM.seg(x,k1,knee,px(.07),'#61666d');ARM.seg(x,knee,k2,px(.07),'#61666d');ARM.pin(x,knee,px(.045));
    // szénkerámia fékbetét a fallal párhuzamosan, kifelé néző volfrámkarbid fogakkal
    const bw=.5,bt=.12,P=(u,v)=>[p[0]+ax[0]*u*K+out[0]*v*K,p[1]+ax[1]*u*K+out[1]*v*K],quad=(a,b,c2,d)=>{x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c2[0],c2[1]);x.lineTo(d[0],d[1]);x.closePath();x.fill()};
    x.fillStyle='#4a4e55';quad(P(-bw,-bt),P(bw,-bt),P(bw,0),P(-bw,0));
    x.fillStyle=hot>.2?`rgb(${Math.round(120+135*hot)},${Math.round(60+50*(1-hot))},30)`:'#26262a';quad(P(-bw*.94,0),P(bw*.94,0),P(bw*.94,bt),P(-bw*.94,bt));
    x.fillStyle=hot>.4?'#ffe0a0':'#b8bcc2';for(let i=-3;i<=3;i++){const u=i*bw*.27;x.beginPath();const a=P(u-.05,bt),b=P(u,bt+.08),c2=P(u+.05,bt);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.lineTo(c2[0],c2[1]);x.fill()}
    if(hot>.3){const g=P(0,bt*.5);x.fillStyle=`rgba(255,${Math.round(150-60*hot)},40,${.28*hot})`;x.beginPath();x.arc(g[0],g[1],px(.6),0,TAU);x.fill()}
    // blokkolásgátló: a betét felvillan a nyomáscsúcson
    if(ab>.85&&n&&n.vz>8){const g=P(0,bt+.05);x.fillStyle='rgba(255,220,140,.6)';x.beginPath();x.arc(g[0],g[1],px(.14),0,TAU);x.fill()}
    ARM.pin(x,p,px(.06));ARM.pin(x,h,px(.08))}}
  x.restore()}};
W.ARM=ARM;
if(W.on){on('frame',dt=>{try{ARM.upd(dt)}catch(e){}});on('world.front',V=>{try{ARM.draw(V)}catch(e){if(W.DBG)DBG.err='kar: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
