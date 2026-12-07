/* DrillUp Core Quest – a Fúrás képernyő fedélzeti vezérlőfelülete (v5.83).
   Öt terület: A) felső állapotsáv (idő, mélység, oldaltávolság, páncél, rendszerállapot), B) szabad játéktér (a műszeroszlop a pultba került),
   C) műszerfal (nyomás, hőmérséklet, raktár, fúrófej – egyforma órák, alattuk valós érték + zöld/sárga/piros állapotlámpa),
   D) vezérlőpult csoportokba rendezve (MOZGÁS: joystick + állapot · FÚRÁS: fordulat, terhelés, fej · ENERGIA: üzemanyag, PORG., motor,
   generátor, HYD · MŰVELETEK: szonda, felszín, zuhanófék), E) alsó navigáció (változatlan).
   Riasztási rendszer: a meglévő jelzések (WRN előrejelzés, HZH veszélylámpák, hidraulika, páncél, fúrófej, fordulat, oxigén, üzemanyag, raktár)
   egy prioritásos listában: kritikus > túlmelegedés > nyomás > üzemanyag > meghibásodás > egyéb. A legsúlyosabb a felső sávban, a lista
   a rendszerállapot-gombra koppintva. Művelet csak a játék meglévő függvényeivel és csak koppintásra történik (⌂ haza, fék BE, szellőztetés, tankolás).
   v5.84 (nagyobb játéktér): a műszerfal egysoros, tömör sávvá csukható (alacsony kijelzőn alapból az – a ▾ gomb nyitja, a választás megmarad),
   a játéktér kerek eszközgombjai (🎬 fülke 👁 🎓) egyetlen eszközgomb mögé kerülnek, vékonyabb a felső sáv és a HAZA gomb,
   a páncél-kisablak pedig – mert a felső sáv és a műszerfal már mutatja – telefonon alapból rejtett (a 👁 Kijelzők listából visszakapcsolható).
   Semmilyen játékszabályt, gazdaságot, fizikát vagy mentést nem módosít – csak olvas, és a meglévő kezelőket köti át. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('drillui');
const EN=()=>!!(W.I18N&&I18N.lang==='en'),L=(hu,en)=>EN()?en:hu;
const cl=(v,a,b)=>v<a?a:v>b?b:v,num=(v,d)=>typeof v==='number'&&isFinite(v)?v:d;
const dec=(v,d)=>{const s=(+v).toFixed(d);return EN()?s:s.replace('.',',')};
const GN={drl:['FÚRÁS','DRILLING'],en:['ENERGIA','POWER'],ops:['MŰVELETEK','OPERATIONS'],ins:['MŰSZERFAL','INSTRUMENTS']};
// riasztási kategóriák (sorrend = prioritás azonos szinten belül)
const CAT={crit:[0,'Kritikus veszély','Critical danger'],heat:[1,'Túlmelegedés','Overheating'],pres:[2,'Nyomásprobléma','Pressure problem'],
 fuel:[3,'Üzemanyaghiány','Fuel shortage'],fault:[4,'Meghibásodás','Malfunction'],other:[5,'Egyéb figyelmeztetés','Other warning']};
const INS=['pres','temp','cargo','bit'],SH={pres:['NYOM.','PRES.'],temp:['HŐ','TEMP'],cargo:['RAKTÁR','CARGO'],bit:['FEJ','BIT']};
const CDK={vis:false,acc:0,A:[],open:false,
 // ---------- sablon-darabok (az index.html vDrill hívja) ----------
 h6(k){const g=GN[k];return g?`<h6 class="cH">${L(g[0],g[1])}</h6>`:''},
 grp(k,html){return`<div class="cGrp c-${k}">${CDK.h6(k)}${html}</div>`},
 ins(){const D=W.GAU?GAU.DEF:[],mi=CDK.mini();return`<div class="cGrp c-ins${mi?' mini':''}" id="cIns">${CDK.h6('ins')}<button type="button" class="cTg" id="cTg" aria-expanded="${!mi}" aria-label="${CDK.tgLab(mi)}">${mi?'▾':'▴'}</button><div class="gauges hudI">`+INS.map(k=>{const d=D.find(q=>q.k===k);if(!d)return'';
   return`<div class="dIn" data-k="${k}"><canvas class="gi gi-${d.t}" data-k="${k}" role="button" aria-label="${d.lab}"></canvas><div class="dIv" id="dIv_${k}" data-k="${k}"><i></i><small>${L(SH[k][0],SH[k][1])}</small><span></span></div></div>`}).join('')+'</div></div>'},
 // tömör (egysoros) műszerfal: a játékos választása (S.set.insMini), különben alacsony telefonkijelzőn alapból tömör
 wide(){return(W.innerWidth||0)>=720},
 mini(){if(CDK.wide())return false;try{const v=S.set&&S.set.insMini;if(v===true||v===false)return v}catch(e){}return(W.innerHeight||900)<900},
 tgLab(mi){return mi?L('Műszerfal kinyitása (nagy órák)','Expand instruments (large gauges)'):L('Műszerfal összecsukása (több hely a játéknak)','Collapse instruments (more room for the game)')},
 tgIns(){const mi=!CDK.mini();try{S.set.insMini=mi;if(typeof save==='function')save()}catch(e){}
  try{const g=document.getElementById('cIns'),b=document.getElementById('cTg');if(g&&g.classList)g.classList.toggle('mini',mi);if(b){b.textContent=mi?'▾':'▴';b.setAttribute('aria-expanded',String(!mi));b.setAttribute('aria-label',CDK.tgLab(mi))}}catch(e){}
  try{if(W.FEEL)FEEL.hap(8)}catch(e){}CDK.tick()},
 // a játéktér kerek eszközgombjai egy gomb mögött (telefonon); a helyzetfüggő gombok (🗼 fúróállomás, 💡 világítás) mindig látszanak
 dsk(){try{const de=typeof document!=='undefined'&&document.documentElement;return !!(de&&de.classList&&de.classList.contains('dsk'))}catch(e){return false}},
 tlOn(){return !CDK.dsk()&&!CDK.wide()},
 tlOpen(){try{return !!(S.set&&S.set.tlo)}catch(e){return false}},
 tgTools(){try{S.set.tlo=!CDK.tlOpen();if(typeof save==='function')save()}catch(e){}try{if(W.FEEL)FEEL.hap(8)}catch(e){}CDK.tools();try{if(W.ICNrail)ICNrail()}catch(e){}},
 tools(){if(typeof document==='undefined'||!document.getElementById||!document.createElement)return;const de=document.documentElement,st=document.getElementById('stage'),on=!!st&&CDK.tlOn();let b=document.getElementById('tlB');
  if(!on){if(b&&b.remove)b.remove();if(de.classList&&de.classList.contains('cdktc'))de.classList.remove('cdktc');return}
  if(!b){b=document.createElement('button');b.id='tlB';b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();CDK.tgTools()});st.appendChild(b)}
  const o=CDK.tlOpen();if(de.classList&&de.classList.contains('cdktc')===o)de.classList.toggle('cdktc',!o);if(b.classList&&b.classList.contains('on')!==o)b.classList.toggle('on',o);
  const lab=o?L('Eszközök elrejtése','Hide tools'):L('Eszközök: film, fülke-nézet, kijelzők, tanterem','Tools: cinema, cockpit view, displays, classroom');if(b._cdk_lab!==lab){b._cdk_lab=lab;b.setAttribute('aria-label',lab);b.title=lab;b.setAttribute('aria-expanded',String(o))}},
 // telefonon a páncél-kisablak alapból rejtett (a felső sáv 🛡 és a műszerfal mutatja); kifejezett választás (👁 lista) mindig érvényes
 hookP(){if(!W.PN||PN._cdk)return;PN._cdk=1;const v0=PN.vis;PN.vis=function(id){try{if(id==='hull'&&W.CDK&&!CDK.wide()&&!CDK.dsk()){const o=PN.ph();if(o.hull===undefined)return false}}catch(e){}return v0.apply(this,arguments)}},
 jst(){return'<div class="jSt" id="jSt" aria-live="polite"></div>'},
 load(){return`<div class="dLd"><span class="dLl">${L('TERHELÉS','LOAD')}</span><i class="dLb"><i id="dLbI"></i></i><b id="dLv"></b><span class="dBw" id="dBw"></span></div>`},
 top(){return CDK.vis},
 // ---------- adatok (csak olvasás) ----------
 armor(){try{const u=S.u&&S.u.h|0;return typeof H!=='undefined'&&H[u]?H[u]:null}catch(e){return null}},
 calc(){try{return typeof calc==='function'?calc():null}catch(e){return null}},
 // a négy fő műszer: kijelzett szöveg + állapot (0 zöld, 1 sárga, 2 piros)
 insData(){const o={},c=CDK.calc(),h=CDK.armor();
  if(c){const P=num(c.P,0),T=num(c.Tm,0),rp=h&&h[2]?P/h[2]:0,rt=h&&h[1]?T/h[1]:0;
   o.pres={t:P<1?Math.round(P*1000)+' MPa':dec(P,2)+' GPa',s:rp>=1?2:rp>=.85?1:0};o.temp={t:Math.round(T)+' °C',s:rt>=1?2:rt>=.85?1:0}}
  else{o.pres={t:'–',s:0};o.temp={t:'–',s:0}}
  let f=0;try{const d=W.GAU&&GAU.DEF.find(q=>q.k==='cargo');f=d?cl(num(d.v(),0),0,1):0}catch(e){}o.cargo={t:Math.round(f*100)+'%',s:f>=.98?2:f>=.8?1:0};
  const w=cl(num(typeof S!=='undefined'?S.hw:0,0),0,100);o.bit={t:L('kopás ','wear ')+Math.round(w)+'%',m:Math.round(w)+'%',s:w>=80?2:w>=60?1:0};return o},
 // fúrási terhelés: a mostani kőzet keménysége a fúrófej határához képest (ugyanaz, mint a Fúrófej-lap „Terhelés” sora)
 loadData(){try{const c=CDK.calc();if(!c||typeof LY==='undefined'||typeof HR==='undefined')return null;const li=LY.indexOf(c.L),hd=HR[li],cp=W.BIT&&BIT.cap?BIT.cap():(typeof HD!=='undefined'&&HD[S.u.f]?HD[S.u.f][1]:0);
  if(!(hd>0)||!(cp>0))return null;const r=hd/cp;return{r,s:r>1?2:r>.8?1:0}}catch(e){return null}},
 // a mozgás állapota a joystick alatt
 jText(){try{if(W.WIN&&WIN.on&&WIN.on())return L('🪝 CSÖRLŐ · felhúzás','🪝 WINCH · hoisting');if(W.NET&&NET.falling)return L('⚠ SZABADESÉS','⚠ FREE FALL');
  if(S.st==='H')return L('⌂ HAZA · automatikus','⌂ HOME · automatic');if(!S.st||S.st==='idle')return L('■ ÁLL','■ STOPPED');
  const n={U:L('▲ FEL','▲ UP'),D:L('▼ LE','▼ DOWN'),L:L('◀ BALRA','◀ LEFT'),R:L('▶ JOBBRA','▶ RIGHT')}[S.st]||S.st;
  const J=W.JOY,lat=J&&J.lat,dr=J&&J.drag&&J.drag.moved,pct=dr&&J.thr<1?' · '+Math.round(J.thr*100)+'%':'';
  return n+(S.mode==='drill'?L(' · fúrás',' · drilling'):'')+pct+(lat?L(' · RETESZ','· LATCH'):'')}catch(e){return''}},
 // a felső állapotsáv adatai
 stData(){const now=new Date(),hr=now.getHours()+now.getMinutes()/60,day=cl(Math.sin((hr-6)/12*Math.PI)*3+.35,0,1);
  const d=Math.max(0,num(S.depth,0)),x=num(S.x,0),hp=cl(num(S.hp,100),0,100);
  return{time:(day>.5?'☀ ':'🌙 ')+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),
   depth:d>=1000?dec(d/1000,d>=1e5?0:d>=1e4?1:2)+' km':(d<10?dec(d,1):String(Math.round(d)))+' m',x:(typeof nf==='function'?nf(x,0):String(Math.round(x)))+' m',hp:Math.round(hp)+'%',hs:hp>60?0:hp>30?1:2}},
 // ---------- riasztások ----------
 alarms(){const A=[];if(typeof S==='undefined')return A;const add=(id,cat,lv,ic,t,d,act,al)=>{if(lv>0)A.push({id,cat,lv,ic,t,d:d||'',act:act||null,al:al||''})};
  const deep=num(S.depth,0)>0||(S.tr&&S.tr.length>0),home=deep&&S.st!=='H'?()=>{try{go('H')}catch(e){}}:null,hl=L('⌂ Haza','⌂ Home');
  const mmss=s=>s>=120?L('kb. '+Math.round(s/60)+' perc','about '+Math.round(s/60)+' min'):L('kb. '+Math.ceil(s)+' mp','about '+Math.ceil(s)+' s');
  try{if(W.WRN){const f=WRN.fall();if(f)add('fall','crit',3,'💥',f.dead?L('Halálos zuhanás','Lethal fall'):L('Veszélyes zuhanás','Dangerous fall'),
    dec(f.v,1)+' m/s · '+L('halálos ','lethal ')+dec(f.lv,1)+L(' m/s fölött',' m/s and above'),()=>{try{if(W.BK)BK.set(true)}catch(e){}},L('🛑 Fék BE','🛑 Brake ON'));
   const h=WRN.heat();if(h)add('heat',h.hot?'heat':'pres',h.ttl<30?3:h.ttl<180?2:1,h.hot?'🔥':'🗜',h.hot?L('Túlhevülés','Overheating'):L('Túl nagy nyomás','Pressure too high'),
    L('a páncél '+mmss(h.ttl)+' múlva felmond','armor fails in '+mmss(h.ttl)),home,hl);
   const u=WRN.fuel();if(u)add('fuel','fuel',u.short?3:2,'⛽',u.short?L('Nem elég üzemanyag a visszaútra','Not enough fuel for the way back'):L('Csak a visszaútra elég üzemanyag','Fuel only covers the way back'),'',home,hl)}}catch(e){}
  // üzemanyagszint (a műszer saját küszöbe: 15%)
  try{if(!A.some(a=>a.id==='fuel')){const fr=typeof tank==='function'?S.fuel/Math.max(1e-9,tank()):1;
   if(fr<.15)add('fuelLow','fuel',fr<.05?2:1,'⛽',L('Alacsony üzemanyagszint','Low fuel level'),Math.round(fr*100)+'%',typeof base==='function'&&base()&&typeof fill==='function'?()=>{try{fill(1)}catch(e){}}:null,L('⛽ Tankolás','⛽ Refuel'))}}catch(e){}
  // páncél (ugyanazok a színhatárok, mint a páncél-kijelzőn)
  try{const hp=num(S.hp,100);if(hp<=30)add('hp',num(S.depth,0)>0?'crit':'fault',num(S.depth,0)>0?3:2,'🛡',L('Páncél kritikus','Armor critical'),Math.round(hp)+'% · '+L('javítás a Műhelyben','repair in the Workshop'),home,hl);
   else if(hp<=60)add('hp','fault',1,'🛡',L('Sérült páncél','Damaged armor'),Math.round(hp)+'% · '+L('javítás a Műhelyben','repair in the Workshop'))}catch(e){}
  // geológiai veszélyek és hidraulika (a veszélyjelző lámpák adataiból, ugyanazokkal a küszöbökkel)
  try{if(W.HZH){const v=HZH.vals(),Ls=HZH.lamps(v),T=HZH.TX||{};for(const l of Ls){if(!l.lv)continue;
    if(l.k==='rock')add('rock','pres',l.lv===2?3:2,'⚠',L(T.rock||'Kőzetütés-kockázat','Rock burst risk'),l.txt);
    else if(l.k==='conv')add('conv','pres',l.lv===2?3:2,'◫',L(T.conv||'Falösszenyomódás','Wall convergence'),l.txt);
    else if(l.k==='gas')add('gas','other',l.lv===2?3:2,'☁',L('Gáz','Gas'),l.txt+' ppm',W.DRV&&DRV.vent?()=>{try{DRV.vent()}catch(e){}}:null,L('💨 Szellőztetés','💨 Ventilate'));
    else if(l.k==='water')add('water','other',2,'💧',L(T.water||'Vízbetörés','Water inrush'),l.txt+' L/min')}
   const hy=HZH.hyd(v.hydraulicTempC,v.hydraulicLeakRate);if(hy.lv||hy.leak)add('hyd','fault',hy.lv===2||hy.leak?2:1,'🛢',hy.leak?L('Hidraulika: szivárgás / túlhevülés','Hydraulics: leak / overheating'):L('Hidraulika meleg','Hydraulics hot'),hy.t+' °C');
   const o2=v.oxygenPct;if(typeof o2==='number'&&isFinite(o2)){if(o2<10)add('o2','crit',3,'🫁',L('Oxigén kritikus','Oxygen critical'),Math.round(o2)+'%');else if(o2<30)add('o2','other',2,'🫁',L('Kevés oxigén','Low oxygen'),Math.round(o2)+'%')}}}catch(e){}
  // fúrófej és fordulat
  try{const w=num(S.hw,0);if(w>=60)add('bit','fault',w>=95?3:w>=80?2:1,'⛏',L('Fúrófej kopás','Drill bit wear'),Math.round(w)+'% · '+L('csere / javítás a Műhelyben','replace / repair in the Workshop'))}catch(e){}
  try{if(W.RPM&&RPM.ov&&RPM.ov()>0&&S.st!=='idle'&&S.mode==='drill')add('rpm','fault',2,'⚙',L('Túl nagy fordulat','RPM too high'),L('a fúrófej gyorsan kopik – csökkentsd a fordulatot','the bit wears fast – lower the RPM'))}catch(e){}
  // raktár
  try{const d=W.GAU&&GAU.DEF.find(q=>q.k==='cargo'),f=d?num(d.v(),0):0;if(f>=.999)add('cargo','other',1,'📦',L('A raktár megtelt','Cargo hold full'),L('kirakodás a Depóban','unload at the Depot'))}catch(e){}
  A.sort((a,b)=>b.lv-a.lv||CAT[a.cat][0]-CAT[b.cat][0]);return A},
 worst(A){return A&&A.length?A[0].lv:0},
 catName(k){const c=CAT[k];return c?L(c[1],c[2]):k},
 act(i){const a=CDK.A[i];if(a&&a.act){a.act();try{if(W.FEEL)FEEL.hap(10)}catch(e){}CDK.tick()}},
 // ---------- DOM ----------
 strip(){if(typeof document==='undefined'||!document.getElementById||!document.createElement)return null;let s=document.getElementById('dSt');
  if(!s){const t=document.getElementById('top');if(!t||!t.parentNode)return null;s=document.createElement('div');s.id='dSt';s.setAttribute('role','status');
   s.innerHTML='<span class="dS dT"></span><span class="dS dD"><i>↕</i><b></b></span><span class="dS dX"><i>↔</i><b></b></span><span class="dS dA"><i>🛡</i><b></b></span><button type="button" class="dS dAl" id="dAl"><i></i><b></b></button>';
   t.parentNode.insertBefore(s,t.nextSibling);const b=s.querySelector('#dAl');if(b)b.addEventListener('click',e=>{e.stopPropagation();CDK.toggleA()})}
  return s},
 // írás csak változáskor; az utolsó értéket az elem maga őrzi (a nézet újrarajzolásakor új elem = új írás)
 set(el,k,v,prop){if(!el)return;const p=prop||'textContent',f='_cdk_'+k;if(el[f]===v)return;el[f]=v;if(p==='className')el.className=v;else el[p]=v},
 shown(){try{if(typeof tab!=='undefined'&&tab!==0)return false;if(document.getElementById('mm'))return false;if(document.body&&document.body.classList&&document.body.classList.contains('cin'))return false;return true}catch(e){return false}},
 tick(force){if(typeof S==='undefined'||typeof document==='undefined'||!document.getElementById)return;const s=CDK.strip(),on=CDK.shown();CDK.vis=!!(s&&on);
  if(s){const dv=on?'':'none';if(s.style.display!==dv)s.style.display=dv;try{const de=document.documentElement;if(de.classList&&de.classList.contains('cdkon')!==CDK.vis)de.classList.toggle('cdkon',CDK.vis)}catch(e){}}
  const A=CDK.alarms();CDK.A=A;
  if(s&&on){const d=CDK.stData(),q=c=>s.querySelector(c);CDK.set(q('.dT'),'t',d.time);CDK.set(q('.dD b'),'d',d.depth);CDK.set(q('.dX b'),'x',d.x);CDK.set(q('.dA b'),'a',d.hp);CDK.set(q('.dA'),'ac','dS dA s'+d.hs,'className');
   const w=CDK.worst(A),n=A.length,b=q('#dAl');CDK.set(b,'lc','dS dAl l'+w,'className');CDK.set(q('#dAl b'),'lt',(w>=3?L('KRITIKUS','CRITICAL'):w>=1?L('FIGYELEM','CAUTION'):L('RENDBEN','ALL OK'))+(n>1?' '+n:''));
   if(b)CDK.set(b,'la',L('Rendszerállapot – riasztások listája','System status – list of alarms'),'title');
   try{const r=s.getBoundingClientRect();const v=Math.round(r.bottom)+'px';if(CDK.tpb!==v){CDK.tpb=v;document.documentElement.style.setProperty('--tpb',v)}}catch(e){}}
  // műszerfal-értékek
  const I=CDK.insData(),mi=CDK.mini();for(const k of INS){const e=document.getElementById('dIv_'+k);if(!e)continue;const o=I[k]||{t:'–',s:0};CDK.set(e,'ic'+k,'dIv s'+o.s,'className');CDK.set(e.lastChild,'it'+k,mi&&o.m?o.m:o.t)}
  const ld=CDK.loadData(),li=document.getElementById('dLbI'),lv=document.getElementById('dLv');if(li&&lv){const w=ld?Math.round(cl(ld.r,0,1.25)/1.25*100)+'%':'0%';if(li.style.width!==w)li.style.width=w;CDK.set(li,'lsc','s'+(ld?ld.s:0),'className');CDK.set(lv,'lv',ld?Math.round(ld.r*100)+'%':'–')}
  const bw=document.getElementById('dBw');if(bw){const o=I.bit;CDK.set(bw,'bw',L('FEJ ','BIT ')+Math.round(cl(num(S.hw,0),0,100))+'%');CDK.set(bw,'bwc','dBw s'+o.s,'className')}
  const js=document.getElementById('jSt');if(js)CDK.set(js,'js',CDK.jText());
  if(on)CDK.tools();if(CDK.open)CDK.renderA()},
 toggleA(){CDK.open=!CDK.open;if(CDK.open)CDK.renderA();else{const p=document.getElementById('almP');if(p)p.remove()}},
 renderA(){if(typeof document==='undefined'||!document.createElement)return;let p=document.getElementById('almP');if(!CDK.vis){if(p)p.remove();CDK.open=false;return}
  if(!p){p=document.createElement('div');p.id='almP';p.setAttribute('role','dialog');p.addEventListener('click',e=>{e.stopPropagation();const b=e.target&&e.target.closest&&e.target.closest('[data-a]');if(b)CDK.act(+b.getAttribute('data-a'));else if(e.target&&e.target.closest&&e.target.closest('.aX'))CDK.toggleA()});document.body.appendChild(p)}
  const A=CDK.A,h=`<div class="aH"><b>${L('Rendszerállapot','System status')}</b><button type="button" class="aX" aria-label="${L('Bezár','Close')}">✕</button></div>`+(A.length?A.map((a,i)=>`<div class="aR l${a.lv}"><span class="aI">${a.ic}</span><div class="aT"><small>${CDK.catName(a.cat)}</small><b>${a.t}</b>${a.d?`<span>${a.d}</span>`:''}</div>${a.act?`<button type="button" class="aB" data-a="${i}">${a.al}</button>`:''}</div>`).join(''):`<div class="aR l0"><span class="aI">✔</span><div class="aT"><b>${L('Minden rendszer rendben','All systems normal')}</b></div></div>`);
  if(p._h!==h){p._h=h;p.innerHTML=h}}
};
W.CDK=CDK;
// ---------- a kiemelt figyelmeztető sáv (WRN): a legsúlyosabb riasztás nem veszhet el ----------
// A WRN saját előrejelzései (zuhanás, hő/nyomás, üzemanyag) változatlanok; ha ezeknél súlyosabb, FÜGGETLEN, azonnali veszély van
// (kritikus oxigén, gáz, kőzetütés, falösszenyomódás), a sáv azt mutatja.
function hookW(){if(!W.WRN||WRN._cdk)return;WRN._cdk=1;const p0=WRN.pick,a0=WRN.act;
 WRN.pick=function(){const o=p0.apply(this,arguments);let A=[];try{A=CDK.alarms()}catch(e){}const ind=['o2','gas','rock','conv'],t=A.find(a=>a.lv>=3&&ind.includes(a.id));/* csak független, azonnali veszély kerül a sávba; a többi (pl. kritikus páncél) a rendszerállapot-lámpán és a listában – a WRN saját működése változatlan */
  if(t&&(!o||o.lv<3))return{k:'alm',lv:3,a:t,t:t.ic+' '+t.t.toUpperCase()+(t.d?' – '+t.d:'')+(t.act?L(' · koppints: ',' · tap: ')+t.al.replace(/^\S+\s/,''):L(' · koppints a részletekért',' · tap for details'))};return o};
 WRN.act=function(){const w=WRN.cur;if(w&&w.k==='alm'){if(w.a&&w.a.act)w.a.act();else{CDK.open=false;CDK.toggleA()}return true}return a0.apply(this,arguments)}}
hookW();CDK.hookP();
if(typeof document!=='undefined'&&document.createElement){try{const st=document.createElement('style');st.textContent=[
 /* A) felső állapotsáv */
 '#dSt{display:flex;align-items:center;gap:6px;padding:2px 8px;background:linear-gradient(#1d1711,#15110c);border-bottom:1px solid #5a4020;box-shadow:inset 0 1px 0 rgba(255,210,140,.08);font:700 12px/1.2 Georgia,serif;color:#f0e2c4;white-space:nowrap;overflow:hidden;position:relative;z-index:7}',
 '#dSt .dS{display:inline-flex;align-items:center;gap:3px;min-width:0;font-variant-numeric:tabular-nums}#dSt .dS i{font-style:normal;color:#c9a26a;font-size:11px}',
 '#dSt .dD,#dSt .dX{padding-left:6px;border-left:1px solid #3a2c18}#dSt .dA{padding-left:6px;border-left:1px solid #3a2c18}#dSt .dA.s0 b{color:#7fe08f}#dSt .dA.s1 b{color:#f0c050}#dSt .dA.s2 b{color:#ff6a55}',
 '#dSt .dAl{margin-left:auto;display:inline-flex;align-items:center;gap:5px;min-height:36px;padding:0 10px;border-radius:18px;border:1px solid #6b4a12;background:#0f0c08;color:#cfe8c8;font:800 11px/1 Georgia,serif;letter-spacing:.04em;cursor:pointer;touch-action:manipulation}',
 '#dSt .dAl i{width:9px;height:9px;border-radius:50%;background:#4fd06a;box-shadow:0 0 6px #4fd06a}',
 '#dSt .dAl.l1 i,#dSt .dAl.l2 i{background:#f0b030;box-shadow:0 0 6px #f0b030}#dSt .dAl.l1,#dSt .dAl.l2{color:#ffd88a;border-color:#a8781c}',
 '#dSt .dAl.l3{color:#fff;border-color:#ff3b2f;background:#5a0c06}#dSt .dAl.l3 i{background:#ff3b2f;box-shadow:0 0 8px #ff3b2f;animation:duiP .8s steps(2,jump-none) infinite}',
 '@keyframes duiP{50%{opacity:.25}}@media (prefers-reduced-motion:reduce){#dSt .dAl.l3 i{animation:none}}',
 'body.cin #dSt,body[data-mm="1"] #dSt{display:none!important}',
 '@media (max-width:380px){#dSt{gap:4px;font-size:11px;padding:4px 6px}#dSt .dD,#dSt .dX,#dSt .dA{padding-left:4px}#dSt .dAl{padding:0 7px;font-size:10px}}',
 '@media (max-width:340px){#dSt .dX{display:none}}',
 /* riasztási lista és a kiemelt sáv helye: közvetlenül a felső állapotsáv alatt */
 'html #wrnB{top:calc(var(--tpb,120px) + 6px)}',
 'html.cdkon body:not([data-mm="1"]) #toast{top:calc(var(--tpb,50px) + 6px)!important}',
 '#almP{position:fixed;left:50%;transform:translateX(-50%);top:calc(var(--tpb,120px) + 6px);z-index:8800;width:min(94vw,480px);max-height:60vh;overflow:auto;border-radius:12px;border:1px solid #8a6424;background:#14100b;box-shadow:0 10px 30px rgba(0,0,0,.7);font:13px/1.3 Georgia,serif;color:#f0e2c4}',
 '#almP .aH{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid #3a2c18;color:#e8c27a}#almP .aX{all:unset;cursor:pointer;width:36px;height:32px;text-align:center;font-size:16px;color:#cdbfa8}',
 '#almP .aR{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid #2a2016;border-left:4px solid #4fd06a}#almP .aR.l1{border-left-color:#c9a03a}#almP .aR.l2{border-left-color:#f0a020;background:rgba(240,160,32,.06)}#almP .aR.l3{border-left-color:#ff3b2f;background:rgba(255,59,47,.1)}',
 '#almP .aI{font-size:18px;width:24px;text-align:center}#almP .aT{flex:1;min-width:0;display:flex;flex-direction:column}#almP .aT small{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#a89070}#almP .aT span{font-size:12px;color:#cdbfa8}',
 '#almP .aB{min-height:36px;padding:0 10px;border-radius:9px;border:1px solid #b07f2c;background:linear-gradient(#3a2a14,#22180c);color:#ffe0a0;font:700 12px Georgia,serif;white-space:nowrap}',
 /* D) vezérlőpult: tömör ipari konzol, csoportokba rendezve */
 '#v .dock.hudB.cdk{background:linear-gradient(#211a12,#16110c 40%,#120e0a)!important;border-top:2px solid #6b4a12!important;box-shadow:0 -1px 0 #0a0806,inset 0 1px 0 rgba(255,210,140,.12)!important;padding:6px 6px calc(6px + 0px)!important;pointer-events:auto}',
 '.cdk .cGrp{position:relative;border:1px solid #3e2d14;border-radius:8px;background:rgba(0,0,0,.28);box-shadow:inset 0 1px 0 rgba(255,210,140,.05);padding:6px 5px 3px;min-width:0}',
 '.cdk .cH{position:absolute;top:-6px;left:8px;margin:0;padding:0 4px;font:800 8px/12px Georgia,serif;letter-spacing:.14em;color:#c9a26a;background:#18130d;border-radius:3px;pointer-events:none}',
 '.cdk .c-ins{padding:6px 4px 2px}.cdk .gauges.hudI{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0;padding:0;background:none!important;box-shadow:none;border:0;height:auto}',
 '.cdk .dIn{display:flex;flex-direction:column;align-items:center;min-width:0}.cdk .dIn canvas{display:block;width:100%;height:58px;filter:none}',
 '.cdk .dIv{display:flex;align-items:center;justify-content:center;gap:4px;max-width:100%;font:700 11px/14px Georgia,serif;color:#f0e2c4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}',
 '.cdk .dIv i{flex:0 0 auto;width:8px;height:8px;border-radius:50%;background:#4fd06a;box-shadow:0 0 5px #4fd06a}.cdk .dIv.s1 i{background:#f0b030;box-shadow:0 0 5px #f0b030}.cdk .dIv.s2 i{background:#ff3b2f;box-shadow:0 0 6px #ff3b2f}.cdk .dIv.s2{color:#ffb4a8}',
 '.cdk .hbRow{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;gap:6px!important;align-items:stretch!important;margin-top:8px;pointer-events:auto}',
 '.cdk .cMov{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0}',
 '.cdk .joy.lev{width:132px;height:132px}',
 '.cdk .jSt{max-width:140px;min-height:14px;padding:1px 6px;border-radius:7px;background:#0d0a07;border:1px solid #3a2c18;font:700 10px/12px Georgia,serif;color:#e8d6b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.02em}',
 '.cdk .hbSide{display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:8px!important;height:auto!important;min-width:0;max-width:none!important;align-self:center}',
 '.cdk #rpmBox{min-height:26px;height:26px;margin:0!important}.cdk #rpmBox>span{font-size:0!important}',
 '.cdk .dLd{display:flex;align-items:center;gap:5px;margin-top:1px;font:700 9.5px/12px Georgia,serif;color:#cdbfa8;white-space:nowrap}',
 '.cdk .dLl{letter-spacing:.06em;color:#a89070}.cdk .dLb{flex:1;min-width:20px;height:6px;border-radius:3px;background:#2a2218;overflow:hidden;box-shadow:inset 0 1px 2px #000}.cdk .dLb i{display:block;height:100%;width:0;background:#4fb86a}.cdk .dLb i.s1{background:#e0a030}.cdk .dLb i.s2{background:#e5533a}',
 '.cdk #dLv{min-width:34px;text-align:right;color:#f0e2c4}.cdk .dBw{padding-left:5px;border-left:1px solid #3a2c18}.cdk .dBw.s1{color:#f0c050}.cdk .dBw.s2{color:#ff6a55}',
 '.cdk .c-en{display:flex;align-items:stretch;gap:4px}.cdk .c-en .gauges.hudG{flex:1;min-width:0;display:grid!important;grid-template-columns:22px 22px minmax(0,1fr) minmax(0,1fr)!important;gap:4px!important;height:52px!important;margin:0;padding:0}',
 '.cdk .c-en .gauges.hudG canvas{height:52px}.cdk .hydSlot{flex:0 0 auto;display:flex;align-items:center}',
 '.cdk #hydM{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:100%;min-width:34px;padding:2px 3px;margin:0;border-radius:6px}.cdk #hydM .hzB{width:22px}',
 '.cdk .hbFn.cOps{display:grid!important;grid-template-columns:1fr 1.1fr 1.45fr!important;gap:5px!important;height:auto!important;padding:7px 5px 4px;max-width:none}',
 '.cdk .cOps>div{height:40px;min-width:0;overflow:visible;border-radius:9px}.cdk .cOps .pb{height:40px!important;padding:0 4px!important}.cdk .cOps .pb .bl,.cdk .cOps .pb .spl{font-size:9.5px!important;letter-spacing:0!important}',
 /* FELSZÍN: vízszintes tolókar (balra = áll, jobbra = haza) – ugyanaz a gomb és kezelő */
 '.cdk .cOps .fH .lvH{flex-direction:row;align-items:center;gap:5px;padding:0 6px;border-radius:9px;border:1px solid #6b4a12;background:linear-gradient(#2a2015,#17110a);height:40px}',
 '.cdk .cOps .fH .lvH small{order:-1;margin:0;font-size:9.5px}',
 '.cdk .cOps .fH .lvT{flex:1 1 auto;width:auto;height:18px;align-self:center}',
 '.cdk .cOps .fH .lvN{left:9px;right:9px;top:50%;bottom:auto;width:auto;height:5px;margin:-2.5px 0 0}',
 '.cdk .cOps .fH .lvK{top:-5px;bottom:-5px;left:3px;right:auto;width:13px;height:auto}.cdk .cOps .fH .lvK::after{left:2px;right:2px;top:50%;bottom:auto;width:auto;height:6px;margin:-3px 0 0}',
 '.cdk .cOps .fH .lvH.on .lvK{left:calc(100% - 16px);bottom:-5px}',
 '.cdk .cOps .fH .lvH.on .lvN{background-image:repeating-linear-gradient(90deg,transparent 0 6px,rgba(140,200,255,.8) 6px 7px)}',
 /* a joystick fölötti kerek eszközgombok egységes sárgaréz peremmel */
 '#stage #cinBtn,#stage #ckBtn,#stage #pnBtn,#stage #rgBtn,#stage #lgBtn,#stage #lecBtn{border:1.5px solid #8a6424!important;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,220,150,.15)!important}',
 /* v5.84: összecsukható műszerfal – tömör sávban négy érték egy sorban (lámpa + rövid név + valós érték), a nagy órák rejtve */
 '.cdk .cTg{position:absolute;top:-10px;right:6px;z-index:2;width:46px;height:24px;padding:0;border-radius:7px;border:1px solid #8a6424;background:linear-gradient(#2e2416,#18120b);color:#ffe0a0;font:700 13px/1 Georgia,serif;cursor:pointer;touch-action:manipulation}',
 '.cdk .cTg::after{content:"";position:absolute;inset:-6px -4px}',
 '.cdk .dIv small{display:none}',
 '.cdk .c-ins.mini{display:flex;align-items:center;gap:3px;padding:5px 3px 4px}.cdk .c-ins.mini .gauges.hudI{flex:1;min-width:0;gap:3px;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr) minmax(0,1.05fr) minmax(0,.82fr)}',
 '.cdk .c-ins.mini .cTg{position:relative;top:auto;right:auto;flex:0 0 34px;width:34px;height:32px;font-size:15px}',
 '.cdk .c-ins.mini canvas{display:none}',
 '.cdk .c-ins.mini .dIv{box-sizing:border-box;width:100%;height:32px;padding:0 3px;gap:3px;border:1px solid #3a2c18;border-radius:7px;background:#0d0a07;font-size:10.5px;letter-spacing:-.01em;line-height:1;cursor:pointer;touch-action:manipulation}',
 '.cdk .c-ins.mini .dIv small{display:inline;flex:0 0 auto;font:800 8px/1 Georgia,serif;letter-spacing:0;color:#a89070}.cdk .c-ins.mini .dIv span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cdk .c-ins.mini .dIv i{width:7px;height:7px}',
 '.cdk .c-ins.mini .dIv.s1{border-color:#a8781c}.cdk .c-ins.mini .dIv.s2{border-color:#ff3b2f;background:#2a0805}',
 /* eszközgomb: a 🎬 fülke 👁 🎓 gombok mögötte; zárva csak ez az egy kerek gomb látszik */
 '#stage #tlB{position:absolute;left:8px;bottom:calc(var(--hb,0px) + 34px);z-index:6;width:38px;height:38px;padding:0;border-radius:50%;border:1.5px solid #8a6424;background:rgba(12,13,15,.78);color:#f0e2c4;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,220,150,.15)}',
 '#stage #tlB .icn{width:20px;height:20px}#stage #tlB.on{border-color:#e0b860;color:#ffe0a0;background:#2a2015;box-shadow:0 0 8px rgba(224,184,96,.55)}',
 'html.cdktc #stage #cinBtn,html.cdktc #stage #ckBtn,html.cdktc #stage #pnBtn,html.cdktc #stage #lecBtn,html.cdktc #pnPop{display:none!important}',
 'body.cin #tlB,body.rgOn #tlB{display:none!important}#stage.kzR #tlB{transform:translateX(var(--kzs,170px))}',
 'html.uiz #stage #tlB{zoom:var(--uiz,1);bottom:calc(var(--hb,0px) / var(--uiz,1) + 34px)}',
 /* vékonyabb felső sáv és állapotsáv a Fúrás képernyőn (a gombok ≥36 px-esek, a koppintási terület nagyobb) */
 '@media (max-width:719px){html.cdkon #top{padding-top:2px;padding-bottom:2px}html.cdkon #top .tbn{width:36px;height:36px;min-width:36px;min-height:36px}',
 '#dSt{padding-top:1px;padding-bottom:1px}',
 /* tömörebb HAZA gomb (a részletes ok a rendszerállapot-listában látszik) */
 'html.cdkon #homeBig{min-height:42px;padding:4px 12px 4px 8px;gap:6px}html.cdkon #homeBig svg{width:26px;height:26px}html.cdkon #homeBig b{font-size:16px}html.cdkon #homeBig small{display:none}}',
 /* alacsony kijelző: tömörebb konzol, hogy a játéktér ne zsugorodjon össze */
 '@media (max-height:820px){.cdk .dIn canvas{height:46px}.cdk .dIv{font-size:10px;line-height:12px}.cdk .c-en .gauges.hudG,.cdk .c-en .gauges.hudG canvas{height:44px!important}.cdk .joy.lev{width:116px;height:116px}.cdk .cOps>div,.cdk .cOps .pb,.cdk .cOps .fH .lvH{height:38px!important}.cdk .hbRow{margin-top:6px}.cdk .hbSide{gap:6px!important}}',
 '@media (max-height:700px){.cdk .dIn canvas{height:40px}.cdk .joy.lev{width:104px;height:104px}.cdk .c-en .gauges.hudG,.cdk .c-en .gauges.hudG canvas{height:40px!important}}',
 /* keskeny kijelző: a műveleti gombokon csak a felirat */
 '@media (max-width:380px){.cdk .c-ins.mini .dIv{padding:0 2px;gap:2px;font-size:10px}.cdk .c-ins.mini .gauges.hudI{gap:2px;grid-template-columns:minmax(0,1.27fr) minmax(0,.98fr) minmax(0,1.1fr) minmax(0,.9fr)}.cdk .c-ins.mini .cTg{flex-basis:30px;width:30px}.cdk .cOps .pb b{display:none}.cdk .cOps .pb .bl,.cdk .cOps .pb .spl{font-size:8.5px!important}.cdk .cOps .fH .lvH{gap:3px;padding:0 4px}.cdk .cOps .fH .lvH small{font-size:8.5px}.cdk .hbFn.cOps{grid-template-columns:.9fr 1.05fr 1.35fr!important;gap:4px!important}.cdk .jSt{max-width:118px}.cdk .dLd{font-size:8.5px}}',
 /* széles kijelző (fekvő telefon, tablet, asztali gép): egysoros konzol */
 '@media (min-width:720px){.cdk .cTg{display:none}.cdk{display:grid!important;grid-template-columns:minmax(300px,380px) minmax(0,560px);justify-content:center;column-gap:10px;align-items:stretch}.cdk>.lcd{display:none!important}.cdk .c-ins{grid-column:1;grid-row:1;align-self:stretch;display:flex;align-items:center}.cdk .c-ins .gauges.hudI{width:100%}.cdk .hbRow{grid-column:2;grid-row:1;margin-top:0}.cdk .dIn canvas{height:86px}.cdk .dIv{font-size:12px}.cdk .c-en .gauges.hudG,.cdk .c-en .gauges.hudG canvas{height:56px!important}}'
 ].join('');(document.head||document.body).appendChild(st)}catch(e){}}
if(W.on)on('frame',dt=>{CDK.acc+=dt||0;if(CDK.acc<.25)return;CDK.acc=0;try{hookW();CDK.hookP();CDK.tick()}catch(e){if(W.DBG)DBG.err='drillui: '+(e.message||e)}});
// műszerfal: ▾/▴ = nyit/csuk; tömör sávban egy érték koppintása ugyanazt teszi, mint a nagy órán (pl. FEJ → Fúrófej-lap), különben kinyit
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
 if(t.closest('#cTg')){e.preventDefault();e.stopPropagation();CDK.tgIns();return}
 const c=t.closest('.c-ins.mini .dIv');if(!c)return;e.preventDefault();e.stopPropagation();const k=c.getAttribute('data-k'),d=W.GAU&&GAU.DEF.find(q=>q.k===k);if(d&&d.tap){try{d.tap()}catch(_){}}else CDK.tgIns()});
// a riasztási lista bezárul, ha mellé koppintasz
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{if(!CDK.open)return;const p=document.getElementById&&document.getElementById('almP');if(p&&!p.contains(e.target)&&!(e.target&&e.target.closest&&e.target.closest('#dAl'))){CDK.open=false;p.remove()}},true);
})(typeof window!=='undefined'?window:globalThis);
