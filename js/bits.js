/* Drill Up – 3. fázis: fúrófej-kopás, javítás, csere, tartalék fúrófejek raktára.
   Állapot: S.hw = a felszerelt fej kopása (0–100%), S.hf = a felszerelt fej szintje (= S.u.f), S.hs = raktár [[szint, kopás], ...]. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('bits');
const MAXS=8,LIFE=[3000,8000,25000,80000,3e5,1e6]; // egy új fej élettartama méterben, kényelmes (r≈0,3) terhelésnél
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(W.Save)Save.addMig(4,o=>{o.u=o.u&&typeof o.u==='object'?o.u:{};o.hf=Number.isInteger(o.u.f)?o.u.f:0;if(typeof o.hw!=='number')o.hw=0;if(!Array.isArray(o.hs))o.hs=[]});
const price=t=>Math.max(15000,Math.round((HD[t][2]||0)*.5));
const repairPrice=(t,w)=>Math.round(price(t)*.6*w/100);
const BIT={
 cap(){return HD[S.u.f][1]*(1-.35*Math.pow(S.hw/100,1.5))},
 spd(){return W.GM?GM.wearSpd(S.hw):1-.45*Math.pow(S.hw/100,1.5)}, // 50%-ig nincs lassulás, 50–80% enyhe, 80% fölött erős (geomech.js)
 broken(){return S.hw>=100},
 life(t){return LIFE[t]},
 // kopás: kemény kőzetben (r közel 1) ~9x gyorsabb, mint r=0,3-nál (ott az élettartam = LIFE); puha kőzetben ~0,45x
 wear(dist,L){const r=Math.min(1.2,HR[LY.indexOf(L)]/HD[S.u.f][1]),before=S.hw;S.hw=Math.min(100,S.hw+dist*100/LIFE[S.u.f]*(.12+1.6*r*r)/.264);
  if(before<75&&S.hw>=75){msg('🔩 A fúrófej 75%-ban kopott – cseréld vagy javítsd a bázison.');if(W.beep)beep(900,.15,.1)}
  if(before<90&&S.hw>=90){msg('⚠ A fúrófej 90%-ban kopott! Hamarosan eltörik.');if(W.alarm3)alarm3()}
  if(S.hw>=100&&before<100)msg('🔩 A fúrófej elkopott – a fúrás leáll. Menj haza cserélni (⌂).')},
 stop(){S.st='idle';S.mode='';if(W.scr)scr(.4,900,200,.5);if(!S.log[0]||!/elkopott/.test(S.log[0]))msg('🔩 Elkopott fúrófej: fúrni nem lehet. Haladni a kész járatokban és a ⌂ hazatérés még működik.')},
 line(){const w=S.hw;return`<div class="mu">Kopás: <b class="${w>=90?'bad':''}">${nf(w,1)}%</b> · hatás: határ ${Math.round(BIT.cap())} MPa, sebesség ${Math.round(BIT.spd()*100)}%</div><div class="lad">${lad(1-w/100,0)}</div>`},
 // ---------- műhely ----------
 ok(){if(!base()){toast('🔩 A fúrófejet csak a bázison lehet cserélni.');return false}return true},
 buy(t){if(!BIT.ok())return;if(S.hs.length>=MAXS)return toast('A fúrófej-raktár tele van ('+MAXS+').');const p=price(t);if(S.cash<p)return toast('Nincs elég pénzed.');S.cash-=p;S.hs.push([t,0]);view()},
 install(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.hs[i]=[S.hf,S.hw];S.u.f=b[0];S.hf=b[0];S.hw=b[1];msg('🔩 Fúrófej cserélve: '+HD[S.u.f][0]+' ('+nf(S.hw,0)+'% kopás).');if(W.clank)clank(.6);view()},
 repair(i){if(!BIT.ok())return;const b=i<0?[S.hf,S.hw]:S.hs[i];if(!b||b[1]<=0)return;const c=repairPrice(b[0],b[1]);if(S.cash<c)return toast('Nincs elég pénzed.');S.cash-=c;if(i<0)S.hw=0;else b[1]=0;if(W.hiss)hiss(.2);view()},
 sell(i){if(!BIT.ok())return;const b=S.hs[i];if(!b)return;S.cash+=Math.round(price(b[0])*.4*(1-b[1]/100));S.hs.splice(i,1);view()},
 afterBuy(k){if(k!=='f')return;if(S.hs.length<MAXS)S.hs.push([S.hf,S.hw]);S.hf=S.u.f;S.hw=0}, // a régi fej a raktárba kerül
 reset(){S.hf=0;S.hw=0},
 html(){const b=base(),dis=b?'':'disabled',t=S.hf,w=S.hw;
  let h=`<div class="card">🔩 <b>Fúrófej-raktár</b> <span class="mu">(${S.hs.length}/${MAXS})</span>${b?'':'<div class="mu bad">Csere, javítás és vásárlás csak a bázison.</div>'}
  <div style="margin-top:8px"><b>Felszerelve:</b> ${HD[t][0]}<div class="mu">Kopás ${nf(w,1)}% · határ ${Math.round(BIT.cap())} MPa</div><div class="lad">${lad(1-w/100,0)}</div>
  <button class="b g" style="width:100%" ${b&&w>0&&S.cash>=repairPrice(t,w)?'':'disabled'} onclick="BIT.repair(-1)">Javítás – ${ft(repairPrice(t,w))}</button></div>`;
  S.hs.forEach((e,i)=>{h+=`<div style="margin-top:8px;padding-top:8px;border-top:1px solid #3a2c20"><b>${HD[e[0]][0]}</b><div class="mu">Kopás ${nf(e[1],0)}% · ${e[1]<=0?'új':'használt'}</div><div class="row"><button class="b" ${dis} onclick="BIT.install(${i})">Felszerel</button><button class="b g" ${b&&e[1]>0&&S.cash>=repairPrice(e[0],e[1])?'':'disabled'} onclick="BIT.repair(${i})">Javít ${ft(repairPrice(e[0],e[1]))}</button><button class="b g" ${dis} onclick="BIT.sell(${i})">Elad</button></div></div>`});
  h+=`<div style="margin-top:10px"><b>Új tartalék fúrófej vásárlása</b><div class="mu">Csak már birtokolt szintű fejek vehetők.</div>`;
  for(let k=0;k<=S.u.f;k++)h+=`<button class="b g" style="width:100%" ${b&&S.hs.length<MAXS&&S.cash>=price(k)?'':'disabled'} onclick="BIT.buy(${k})">${HD[k][0]} – ${ft(price(k))}</button>`;
  return h+'</div></div>'}};
// ---------- fúrófej-katalógus: grafikus kártyák (rajz, keménységi határ, fúrható rétegek) ----------
// paletta: d/m/l = sötét/közép/fény fém-tónus, edge = kártya- és élszín, ins = betét, acc = kiemelés, k = vágóelem
const PAL=[{d:'#353c45',m:'#8a95a2',l:'#eef3f8',edge:'#dfe6ee',ins:'#c3ccd6',acc:'#6b7683',k:'#c9d2dc'},
 {d:'#1c2026',m:'#4d5560',l:'#a7b2bf',edge:'#9aa5b1',ins:'#1b1f26',acc:'#aeb9c6',k:'#e6ebf1'},
 {d:'#24272d',m:'#5a5f68',l:'#c4c8cf',edge:'#e8c25a',ins:'#f6e9b8',acc:'#e8c25a',k:'#101318'},
 {d:'#2e2213',m:'#7a6340',l:'#cdb27a',edge:'#d9c08a',ins:'#fff6d8',acc:'#ffe9a8',k:'#1a130b'},
 {d:'#6f8199',m:'#c9d3e0',l:'#ffffff',edge:'#8fd3ff',ins:'#8fd3ff',acc:'#bfe9ff',k:'#16304c'},
 {d:'#0b0614',m:'#2a1848',l:'#6e52a0',edge:'#c78bff',ins:'#c78bff',acc:'#ff8be6',k:'#c78bff'}];
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)},f1=v=>(Math.round(v*10)/10)+'',
 mix=(a,b,f)=>{let s='#';for(let i=1;i<7;i+=2)s+=Math.round(parseInt(a.substr(i,2),16)*(1-f)+parseInt(b.substr(i,2),16)*f).toString(16).padStart(2,'0');return s},
 lgr=(id,cs,hz)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${hz?1:0}" y2="${hz?0:1}">${cs.map((x,i)=>`<stop offset="${(i/(cs.length-1)).toFixed(2)}" stop-color="${x}"/>`).join('')}</linearGradient>`,
 // 3/4 nézet: a tengely vízszintes, a homlok jobbra néz és kissé felénk fordul
 KP=.8,PJ=(a,r,p)=>[a+KP*r*Math.cos(p),32+r*Math.sin(p)],
 hull=p=>{p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=(q,s)=>{for(const v of q){while(s.length>1&&cr(s[s.length-2],s[s.length-1],v)<=0)s.pop();s.push(v)}s.pop();return s};
  return 'M'+h(p,[]).concat(h(p.slice().reverse(),[])).map(q=>f1(q[0])+' '+f1(q[1])).join('L')+'Z'};
// görgős kúp (helyi koordinátában: alap x=0, csúcs x=L), fogak (k=0) vagy keményfém gombok (k=1)
function cone(x,y,ang,L,rb,k,c,id,w){let o=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${ang})"><path d="M0 ${f1(-rb)}L${f1(L-3)} -2Q${L} 0 ${f1(L-3)} 2L0 ${f1(rb)}A${f1(rb*.3)} ${f1(rb)} 0 0 1 0 ${f1(-rb)}Z" fill="url(#${id}c)" stroke="${c.d}" stroke-width=".5"/>`;
 const tc=mix(c.k,'#3a3026',w*.7),th=1-w*.55;
 o+=`<g fill="${k?`url(#${id}k)`:tc}"${k?'':` stroke="${c.d}" stroke-width=".35"`}>`;[.1,.38,.64].forEach((f,ri)=>{const hw=rb*(1-f)-.4,xx=L*f+2;
  if(k){const r=1.45*(1-f*.35);for(const a of[-90,-50,-15,20,55,90]){const sa=Math.sin(a*Math.PI/180),ry=Math.max(.5,Math.cos(a*Math.PI/180))*r;o+=`<ellipse cx="${f1(xx)}" cy="${f1(hw*sa)}" rx="${f1(r)}" ry="${f1(Math.abs(a)===90?r*th:ry)}"/>`}}
  else{const tw=2.2*(1-f*.3),tl=2.8*th*(1-f*.3);o+=`<path d="M${f1(xx-tw)} ${f1(-hw)}L${f1(xx)} ${f1(-hw-tl)}L${f1(xx+tw)} ${f1(-hw)}ZM${f1(xx-tw)} ${f1(hw)}L${f1(xx)} ${f1(hw+tl)}L${f1(xx+tw)} ${f1(hw)}Z"/>`;
   for(const a of[-45,0,45]){const yy=hw*Math.sin(a*Math.PI/180),hh=1.5*Math.cos(a*Math.PI/180);o+=`<rect x="${f1(xx-tw*.9)}" y="${f1(yy-hh/2)}" width="${f1(tw*1.8)}" height="${f1(hh)}"/>`}}});o+='</g>';
 return o+`<path d="M1 ${f1(-rb*.62)}L${f1(L-4)} -1.2" stroke="#fff" stroke-opacity="${(.45-w*.3).toFixed(2)}" stroke-width=".8"/></g>`}
function bitDraw(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;t=PAL[t]?t:0;const c=PAL[t],id='bc'+t+'w'+wear+(live?'L':''),w=wear/100,tri=t<2,dull=x=>mix(x,'#2b2520',w*.6);
 const G0=28,G1=50,R=22,H=[0,0,9,4,9,16][t],sc=t===3?.6:1,steel=t>=4?c:PAL[t===2?2:0];
 let defs=lgr(id+'m',[c.m,c.l,c.m,c.d,mix(c.d,'#000000',.5)])+lgr(id+'p',[steel.d,steel.l,steel.m,steel.d])+lgr(id+'s',[steel.m,steel.l,steel.m,steel.d,'#11151a'])+
  `<radialGradient id="${id}k" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="${t===1?'#ffffff':c.l}"/><stop offset=".45" stop-color="${dull(c.k)}"/><stop offset="1" stop-color="${mix(c.k,'#000000',.55)}"/></radialGradient>`;
 let body='',sil,nose;
 const sh=`<ellipse cx="44" cy="59" rx="34" ry="3" fill="#000" opacity=".35"/>`,
  pin=`<path d="M1 26.5L11 24.5V39.5L1 37.5Z" fill="url(#${id}p)"/>${[2.5,4.6,6.7,8.8].map(x=>`<path d="M${x} ${f1(26.3-x*.2)}l1.2 ${f1(11.4+x*.4)}" stroke="${steel.d}" stroke-width=".7"/>`).join('')}<rect x="10.5" y="19" width="${G0-9}" height="26" rx="1.5" fill="url(#${id}s)" stroke="${steel.d}" stroke-width=".5"/><path d="M12 21.2H${G0}" stroke="#fff" stroke-opacity=".45" stroke-width=".7"/>`;
 if(tri){// háromgörgős fej: lábak + három kúp (fent, lent, szemből)
  sil='M18 19L28 12Q36 8 45 11L73 30V34L45 53Q36 56 28 52L18 45Z';nose=70;
  defs+=lgr(id+'c',[c.l,c.m,c.d,mix(c.d,'#000000',.4)]);
  body=`<path d="M18 19L28 12Q36 8 45 11L47 53Q36 56 28 52L18 45Z" fill="url(#${id}m)" stroke="${c.d}" stroke-width=".6"/><path d="M22 17Q33 22 44 15M22 47Q33 42 44 49" stroke="${c.d}" stroke-width=".8" fill="none"/><path d="M24 30h10" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>`+
   cone(42,15,27,30,9,t,c,id,w)+cone(42,49,-27,30,9,t,c,id,w)+cone(39,32,0,30,11.5,t,c,id,w);
 }else{// fix vágóelemes fej: acél nyak + korona (ívelt homlok), pengék / bordák / kristályok
  const pts=(a0,s1)=>{const p=[];for(let i=0;i<16;i++){const f=i*Math.PI/8;p.push(PJ(a0,R,f),PJ(G1,R,f));for(let s=.17;s<=s1+.01;s+=.17)p.push(PJ(G1+H*Math.sin(s*Math.PI/2),R*Math.cos(s*Math.PI/2),f))}return p},
   FA=s=>G1+H*Math.sin(s*Math.PI/2),FR=s=>R*Math.cos(s*Math.PI/2),vis=(s,p)=>Math.cos(p)*Math.cos(s*Math.PI/2)+1.2*Math.sin(s*Math.PI/2)>.02;
  sil=hull(pts(G0,sc));nose=f1(FA(sc)+2);
  const crown=hull(pts(G0+7,sc)),cm=`url(#${id}m)`,fp=[];for(let i=0;i<16;i++)for(let s=0;s<=sc+.01;s+=.2)fp.push(PJ(FA(s),FR(s),i*Math.PI/8));
  defs+=`<radialGradient id="${id}f" cx=".62" cy=".38" r=".75">${(t===3?[c.l,c.m,c.d]:t===4?['#a9bcd4','#62789a','#26354a']:t===5?[c.l,c.m,c.d]:[mix(c.m,c.d,.3),c.d,mix(c.d,'#000000',.6)]).map((x,i)=>`<stop offset="${i/2}" stop-color="${x}"/>`).join('')}</radialGradient>`;
  body=`<use href="#${id}h" fill="url(#${id}s)" stroke="${steel.d}" stroke-width=".6"/><path d="${crown}" fill="${cm}" stroke="${c.d}" stroke-width=".6"/><path d="${hull(fp)}" fill="url(#${id}f)" stroke="${c.d}" stroke-width=".6"/>`+""+
   `<path d="M${PJ(G1,R,-Math.PI/2).map(f1).join(' ')}A${f1(KP*R)} ${R} 0 0 1 ${PJ(G1,R,Math.PI/2).map(f1).join(' ')}" stroke="${c.d}" stroke-opacity=".6" stroke-width=".7" fill="none"/>`;
  const nb=[0,0,6,9,2,7][t],rot=[0,0,.25,.17,0,.2][t],tw=t===3?0:t===5?0:.9,bl=[];
  for(let k=0;k<nb;k++){const p0=k*2*Math.PI/nb+rot;bl.push([p0,Math.cos(p0+.4)])}
  bl.sort((a,b)=>a[1]-b[1]);
  let bk=0,cut='',hl='';const o_cr=[],blc=t===4?'#ffffff':mix(c.m,c.l,.55);
  for(const[p0]of bl){const P=[],CU=[];
   if(t!==5)for(let a=G0+9;a<=G1;a+=(G1-G0-9)/2){const p=p0+(a-G0)/(G1-G0)*.25*tw/.9;if(Math.cos(p)>0)P.push(PJ(a,R+.6,p))}
   for(let s=0;s<=sc*.95;s+=t===3?.2:.16){const p=p0+.25*tw/.9+s*tw,r=FR(s);if(vis(s,p)){P.push(PJ(FA(s),r+.6,p));if(s>.05)CU.push([PJ(FA(s),r+.9,p-(t===5?0:.15)),s])}}
   if(t===5){// kristályos vágók: fazettás ibolya szilánkok
    for(const[q,s]of CU.filter((e,i)=>i%2===0)){const p=p0,dx=Math.cos(s*Math.PI/2)*KP*Math.cos(p)+Math.sin(s*Math.PI/2)*.9,dy=Math.cos(s*Math.PI/2)*Math.sin(p),n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,L=7.5*(1-w*.4),W=2.4;
     const T=[q[0]+ux*L,q[1]+uy*L],A=[q[0]+ux*L*.35-uy*W,q[1]+uy*L*.35+ux*W],B=[q[0]+ux*L*.35+uy*W,q[1]+uy*L*.35-ux*W];
     const Q=`M${f1(q[0])} ${f1(q[1])}`,Tt=T.map(f1).join(' ');o_cr[0]=(o_cr[0]||'')+`${Q}L${A.map(f1).join(' ')}L${Tt}Z`;o_cr[1]=(o_cr[1]||'')+`${Q}L${B.map(f1).join(' ')}L${Tt}Z`;o_cr[2]=(o_cr[2]||'')+`${Q}L${Tt}`}
    if(P.length>1)body+=`<path d="M${P.map(q=>q.map(f1).join(' ')).join('L')}" stroke="${c.acc}" stroke-opacity="${(.7-w*.4).toFixed(2)}" stroke-width=".6" fill="none"/>`;continue}
   if(P.length>1){const d='M'+P.map(q=>q.map(f1).join(' ')).join('L');body+=t===3?`<path d="${d}" stroke="#140d06" stroke-opacity=".85" stroke-width="1.5" fill="none" stroke-linecap="round"/>`:(defs+=`<path id="${id}b${++bk}" d="${d}"/>`,'')}
   if(t===3){for(let i=0;i<4;i++){const s=hash(p0*7+i)*sc*.9,p=p0+(hash(p0*3+i)-.5)*.25;if(vis(s,p)){const q=PJ(FA(s),FR(s)+.6,p);body+=i%2?`<path d="M${f1(q[0])} ${f1(q[1]-1.5)}l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4Z" fill="#fff" opacity="${(.95-w*.6).toFixed(2)}"/>`:`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r=".6" fill="${c.ins}" opacity="${(.9-w*.5).toFixed(2)}"/>`}}}
   else for(const[q,s]of CU){const r=2.1-s*.7;cut+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}"/>`;hl+=`M${f1(q[0]-r*.6)} ${f1(q[1]-r*.5)}a${f1(r*.8)} ${f1(r*.8)} 0 0 1 ${f1(r*1.1)} -${f1(r*.25)}`}}
  if(bk){const u=a=>{let x='';for(let i=1;i<=bk;i++)x+=`<use href="#${id}b${i}"${a}/>`;return x};body+=`<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#000" stroke-opacity=".45" stroke-width="7.2">${u(' x=".7" y=".9"')}</g><g stroke="${blc}" stroke-width="6">${u('')}</g><g stroke="#fff" stroke-opacity="${(.5-w*.3).toFixed(2)}" stroke-width=".6">${u(' x="-.6" y="-.7"')}</g></g>`}
  if(cut)body+=`<g fill="url(#${id}k)" stroke="${dull(t===4?'#e8f6ff':c.edge)}" stroke-width=".8">${cut}</g><path d="${hl}" stroke="#fff" stroke-opacity="${(.85-w*.6).toFixed(2)}" stroke-width=".5" fill="none"/>`;
  if(t===3){// szinterelt mátrix szemcsék + belső mag-furat
   for(let i=0;i<10;i++){const s=hash(i+50)*sc,p=hash(i+70)*6.283;if(vis(s,p)){const q=PJ(FA(s),FR(s),p);body+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r=".45" fill="#fff" opacity="${(.7-w*.4).toFixed(2)}"/>`}}
   const rc=FR(sc);body+=`<ellipse cx="${f1(FA(sc))}" cy="32" rx="${f1(KP*rc)}" ry="${f1(rc)}" fill="#0b0805" stroke="${c.l}" stroke-width=".8"/><ellipse cx="${f1(FA(sc)+.8)}" cy="32" rx="${f1(KP*rc*.6)}" ry="${f1(rc*.7)}" fill="#1e160c"/>`}
  if(t===4){// hibrid: két kis görgős kúp a pengék között
   defs+=lgr(id+'c',['#ffffff',c.m,c.d,'#3b4a60']);for(const g of[-1,1])body+=cone(G1,32+g*14,-g*30,17,5.8,1,c,id,w)}
  if(t===5){body+=`<ellipse cx="${f1(FA(.85))}" cy="32" rx="9" ry="12" fill="${c.edge}" opacity="${(.35-w*.25).toFixed(2)}" filter="url(#${id}b)"/>`+`<path d="${o_cr[0]}" fill="${dull(c.edge)}"/><path d="${o_cr[1]}" fill="${dull('#5b2a9e')}"/><path d="${o_cr[2]}" stroke="#fff" stroke-opacity="${(.8-w*.5).toFixed(2)}" stroke-width=".4"/>`+
    `<path d="M${f1(FA(.9)-2)} 29L${f1(FA(1)+7*(1-w*.4))} 32L${f1(FA(.9)-2)} 35Z" fill="${dull('#e9d2ff')}"/><path d="M${f1(FA(.9)-2)} 32L${f1(FA(1)+7*(1-w*.4))} 32L${f1(FA(.9)-2)} 35Z" fill="${dull('#8a4fe0')}"/>`;
   defs+=`<filter id="${id}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>`;nose=f1(FA(1)+6)}
 }
 let o=`<svg viewBox="0 0 84 64" class="bgs${t===5?' glow':''}"><defs><path id="${id}h" d="${sil}"/><clipPath id="${id}"><use href="#${id}h"/></clipPath><filter id="${id}r" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="${t+3}"/><feColorMatrix values="0 0 0 0 .58  0 0 0 0 .27  0 0 0 0 .09  9 0 0 0 ${(-9*(.8-w*.4)).toFixed(2)}"/></filter><filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".18 .3" numOctaves="2" seed="${t+11}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .04  7 0 0 0 ${(-7*(.76-w*.34)).toFixed(2)}"/></filter>${defs}</defs>${sh}${pin}${body}`;
 // forgó csillanás, rozsda és kosz a kopás arányában, szikrák az éppen használt fejen
 o+=`<g clip-path="url(#${id})"><g class="${live?'bgspin':'bgspin slow'}"><path d="${Array.from({length:8},(_,i)=>`M${i*14-6} 4h5l10 56h-5Z`).join('')}" fill="#fff" opacity="${(.12-w*.08).toFixed(2)}"/></g>`+
  (w>.02?`<rect x="10" y="4" width="70" height="56" filter="url(#${id}g)" opacity="${(.35+w*.5).toFixed(2)}"/><rect x="10" y="4" width="70" height="56" filter="url(#${id}r)" opacity="${(.2+w*.75).toFixed(2)}"/>`:'')+
  (w>.55?`<path d="M31 21l4 2 1 3-3 2-3-3ZM54 39l4-2 3 2-1 3-4 1Z" fill="#14100c" opacity=".5"/>`:'')+`</g>`;
 if(live)o+=`<g class="bgsparks">${[0,1,2,3,4].map(i=>`<circle class="sp sp${i}" cx="${nose}" cy="32" r="${(1+i%2*.5).toFixed(1)}"/>`).join('')}</g>`;
 return o+'</svg>'}
// gyorsítótár: típus + kopás-fokozat (5%-os lépcső) + aktív-e szerint; az ID-k így egyediek és az SVG nem épül újra minden nézetfrissítésnél
const SVGC=new Map();
function bitSVG(t,wear,live){wear=Math.round(clamp(+wear||0,0,100)/5)*5;t=PAL[t]?t:0;const k=t+'|'+wear+'|'+(live?1:0);let v=SVGC.get(k);if(v===undefined){v=bitDraw(t,wear,live);SVGC.set(k,v)}return v}
BIT.gallery=function(){const mxL=Math.log(HD[HD.length-1][1]);
 const cards=HD.map((h,t)=>{const can=LY.map((l,i)=>HR[i]<=h[1]),n=can.filter(Boolean).length,inst=S.hf===t,sp=S.hs.filter(e=>e[0]===t).length,lock=t>S.u.f,c=PAL[t].edge;
  const strip=LY.map((l,i)=>`<s title="${l[0].split(' (')[0]}: ${HR[i]} MPa${can[i]?' ✔':' ✖'}" style="background:${l[4]};opacity:${can[i]?1:.18}"></s>`).join('');
  const spw=S.hs.filter(e=>e[0]===t),wr=inst?S.hw:spw.length?spw.reduce((q,e)=>q+e[1],0)/spw.length:0,badge=lock?'':`<div class="bgk${sp?'':' z'}">${sp?'× '+sp+' db':'0 db'}</div>`;
  const state=inst?'<b style="color:#7be07b">Felszerelve</b> · kopás '+Math.round(S.hw)+'%'+(sp?' · tartalék: '+sp+' db':''):lock?(t===S.u.f+1?'Következő szint':'Zárolt'):'Birtokolt · '+(sp?'<b>készleten: '+sp+' db</b>'+(wr>0?' · átl. kopás '+Math.round(wr)+'%':' · új'):'nincs készleten');
    return `<div class="bgc${inst?' cur':''}${lock?' lock':''}" style="--c:${c}">${badge}${inst?'<div class="bgu"><i></i>HASZNÁLATBAN</div>':''}${bitSVG(t,wr,inst)}<div class="bgn">${h[0].replace(' fúrófej','')}</div><div class="mu">${state}</div>
  <div class="mu">Határ: <b>${h[1]} MPa</b></div><div class="bgb"><i style="width:${Math.max(4,Math.log(h[1])/mxL*100)}%"></i></div>
  <div class="mu">Fúrható rétegek: <b>${n}/${LY.length}</b></div><div class="bgl">${strip}</div></div>`}).join('');
 return `<div class="card">🔩 <b>Fúrófej-katalógus</b><div class="mu">Erősség (keménységi határ) és képesség (melyik rétegeket bontja) szerint. A sáv színei a rétegek, a halvány négyzet: még nem fúrható.</div><div class="bg">${cards}</div></div>`};
const sty=(typeof document.getElementById==='function'&&document.getElementById('bitsCss'))||document.createElement('style');sty.id='bitsCss';sty.textContent=`.bg{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.bgc{background:#0e1620;border:1px solid color-mix(in srgb,var(--c) 40%,#222c38);border-radius:10px;padding:6px;text-align:center}
.bgc{overflow:hidden;background:radial-gradient(ellipse at 50% 32%,color-mix(in srgb,var(--c) 14%,#162231),#0b121b 75%)}.bgc.cur{border-color:#59d65a;box-shadow:0 0 0 2px #59d65a inset,0 0 14px #59d65a88;animation:bgcg 2s ease-in-out infinite}@keyframes bgcg{50%{box-shadow:0 0 0 2px #8dff8d inset,0 0 22px #59d65acc}}.bgu{position:absolute;top:0;left:0;z-index:2;display:flex;align-items:center;gap:4px;background:linear-gradient(90deg,#1f8a2c,#46c556);color:#eaffea;font:800 9px Georgia;letter-spacing:.6px;padding:3px 9px 3px 6px;border-radius:9px 0 9px 0;box-shadow:0 1px 4px #000a,0 0 8px #59d65a88;text-shadow:0 1px 1px #0008}.bgu i{width:6px;height:6px;border-radius:50%;background:#b8ffb8;box-shadow:0 0 6px 2px #7dff7d;animation:bgld 1s ease-in-out infinite}@keyframes bgld{50%{opacity:.3;transform:scale(.7)}}.bgc.lock{opacity:.55}.bgs{width:100%;height:auto;max-height:84px}.bgs.glow{filter:drop-shadow(0 0 4px #c78bff)}.bgn{font:700 11px Georgia;color:var(--c);margin:2px 0}
.bgc{position:relative}.bgk{position:absolute;top:5px;right:6px;background:var(--c);color:#10141a;font:800 11px Georgia;padding:1px 7px;border-radius:9px;box-shadow:0 1px 3px #0008}.bgk.z{background:#2a3442;color:#8a97a8}\n@keyframes bgspin{to{transform:translateX(-14px)}}.bgspin{animation:bgspin .35s linear infinite}.bgspin.slow{animation-duration:2.4s}\n@keyframes bgsp{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}.bgsparks .sp{fill:#ffd067;animation:bgsp .55s ease-out infinite}.sp0{--dx:9px;--dy:-9px}.sp1{--dx:12px;--dy:2px;animation-delay:.12s}.sp2{--dx:8px;--dy:11px;animation-delay:.25s}.sp3{--dx:14px;--dy:-4px;animation-delay:.34s}.sp4{--dx:6px;--dy:-13px;animation-delay:.44s}\n@media(prefers-reduced-motion:reduce){.bgspin,.bgsparks .sp,.bgc.cur,.bgu i{animation:none}}\n.bgb{height:6px;border-radius:3px;background:#1d2a38;margin:3px 0;overflow:hidden}.bgb i{display:block;height:100%;background:var(--c)}.bgl{display:flex;gap:1px;margin-top:3px}.bgl s{flex:1;height:8px;border-radius:1px}`;
(document.head||document.body).appendChild(sty);
BIT.pal=PAL;W.BIT=BIT;
if(W.BP)BP.extras.push(()=>BIT.gallery()+BIT.html());
})(typeof window!=='undefined'?window:globalThis);
