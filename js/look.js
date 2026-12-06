/* DrillUp Core Quest – szabad nézelődés a világban (ujjal vagy egérrel).
   • Egy ujj / egér húzása: a kamera oldalra és fel-le mozog (tájékozódás a felszínen, a járatokban, a magasban).
   • Két ujj csippentése / egérgörgő (laptopon a touchpad csippentése is): közelítés és távolítás az ujjak / az egér helye körül (0,4× … 3×).
   • Ha 4,5 mp-ig nem nyúlsz hozzá, a kamera finoman visszaáll alapállásba (a gép a kép közepén, eredeti nagyítás).
   • A kamera a rajzolás ELŐTT módosul (a nagyítás a látott terület méretét, az eltolás a kamera közepét változtatja), így
     a nagyított / eltolt nézetben is minden kirajzolódik. Nagyított nézetben a világra koppintás (épület, gép) kimarad,
     hogy ne a rossz helyre találjon; a húzás nem számít koppintásnak.
   Az index.html drawF() olvassa: LOOK.z (nagyítás), LOOK.px / LOOK.py (a kamera eltolása a rajz egységeiben). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('look');
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const LOOK={z:1,px:0,py:0,zo:1,W0:0,H0:0,last:0,gt:0,IDLE:4500,MIN:.4,MAX:3,LIM:6000,pts:new Map(),g:null,hinted:false,
 // eltér-e az alapállástól
 active(){return Math.abs(LOOK.z-1)>.004||Math.abs(LOOK.px)>.5||Math.abs(LOOK.py)>.5},
 // a világra koppintás tiltása: nagyított nézetben, vagy közvetlenül egy mozdulat után
 zoomed(){return Math.abs(LOOK.z-1)>.01||Date.now()-LOOK.gt<350},
 // csak a Fúrás fülön, menü / kisfilm / bevezető nélkül
 ok(){try{if(typeof tab!=='undefined'&&tab!==0)return false;if(document.querySelector&&document.querySelector('#mm'))return false;if(W.CIN&&CIN.on)return false;if(W.INTRO&&INTRO.on)return false;if(W.CUT&&CUT.on)return false;return true}catch(e){return false}},
 mark(){LOOK.last=LOOK.gt=Date.now();if(!LOOK.hinted){LOOK.hinted=true;try{if(!localStorage.getItem('drillup.lookhint')){localStorage.setItem('drillup.lookhint','1');toast('🔎 Nézelődés: húzással oldalra és fel-le, csippentéssel vagy görgővel nagyítás – 5 mp után a kamera magától visszaáll.')}}catch(e){}}},
 // a kép „közepe” (CSS képpont, a vászonhoz képest): vízszintesen a vászon közepe, függőlegesen a kijelzősáv fölötti rész közepe
 C(){return[LOOK.W0/2,Math.max(60,(LOOK.H0-(W.HUDB||0))/2)]},
 clampP(){LOOK.px=cl(LOOK.px,-LOOK.LIM,LOOK.LIM);LOOK.py=cl(LOOK.py,-LOOK.LIM,LOOK.LIM)},
 // húzás (CSS képpontban): a világ az ujjal együtt mozog
 pan(dx,dy){const s=LOOK.zo||1;LOOK.px+=dx/s;LOOK.py+=dy/s;LOOK.clampP();LOOK.mark()},
 // nagyítás r-szeresére az (sx,sy) képernyőpont körül: a pont alatti világpont helyben marad
 zoomAt(r,sx,sy){const z0=LOOK.z,z1=cl(z0*r,LOOK.MIN,LOOK.MAX);if(z1===z0)return;const zo0=LOOK.zo||1,zo1=zo0*z1/z0,[cx,cy]=LOOK.C();
  LOOK.px+=(sx-cx)*(1/zo1-1/zo0);LOOK.py+=(sy-cy)*(1/zo1-1/zo0);LOOK.z=z1;LOOK.zo=zo1;LOOK.clampP();LOOK.mark()},
 reset(){LOOK.z=1;LOOK.px=LOOK.py=0;LOOK.g=null;LOOK.pts.clear()},
 // képkockánként: tétlenség után sima visszaállás
 frame(dt){if(!LOOK.ok()){if(LOOK.active()||LOOK.pts.size)LOOK.reset();return}
  if(LOOK.pts.size||!LOOK.active()||Date.now()-LOOK.last<LOOK.IDLE)return;const k=Math.min(1,(dt||.016)*3.2);
  LOOK.z+=(1-LOOK.z)*k;LOOK.px+=(0-LOOK.px)*k;LOOK.py+=(0-LOOK.py)*k;if(!LOOK.active()){LOOK.z=1;LOOK.px=LOOK.py=0}},
 // ---- bemenet ----
 rel(e){const c=document.getElementById&&document.getElementById('cv'),r=c?c.getBoundingClientRect():{left:0,top:0};const D=W.DESK&&DESK.pt?DESK.pt:v=>v;return[D(e.clientX-r.left),D(e.clientY-r.top)]},
 gest(){const p=[...LOOK.pts.values()];if(p.length>=2){const a=p[0],b=p[1];return{n:2,d:Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1])),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}}const a=p[0];return a?{n:1,d:0,m:[a[0],a[1]]}:null},
 down(e){if(!LOOK.ok())return;LOOK.pts.set(e.pointerId,LOOK.rel(e));const g=LOOK.gest();LOOK.g=g?{n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:g.n>1}:null;try{e.target.setPointerCapture&&e.target.setPointerCapture(e.pointerId)}catch(_){}},
 move(e){if(!LOOK.pts.has(e.pointerId))return;LOOK.pts.set(e.pointerId,LOOK.rel(e));const g=LOOK.gest(),o=LOOK.g;if(!g||!o)return;
  if(g.n!==o.n){LOOK.g={n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:true};return}
  // egy ujj: csak 8 px elmozdulás után indul (a koppintás 9 px-ig koppintás marad)
  if(!o.go){if(Math.hypot(g.m[0]-o.s[0],g.m[1]-o.s[1])<8)return;o.go=true;o.m=g.m}
  if(g.n>=2)LOOK.zoomAt(g.d/o.d,g.m[0],g.m[1]);
  LOOK.pan(g.m[0]-o.m[0],g.m[1]-o.m[1]);o.d=g.d;o.m=g.m;if(e.cancelable)e.preventDefault()},
 up(e){if(!LOOK.pts.has(e.pointerId))return;LOOK.pts.delete(e.pointerId);if(LOOK.g&&LOOK.g.go)LOOK.mark();const g=LOOK.gest();LOOK.g=g?{n:g.n,d:g.d,m:g.m,s:g.m.slice(),go:true}:null},
 wheel(e){if(!LOOK.ok())return;e.preventDefault();const[sx,sy]=LOOK.rel(e),dy=e.deltaMode===1?e.deltaY*16:e.deltaY;LOOK.zoomAt(Math.exp(-cl(dy,-240,240)*(e.ctrlKey?.01:.0018)),sx,sy)}
};
W.LOOK=LOOK;
if(typeof document!=='undefined'&&document.addEventListener){
 const isCv=e=>e.target&&e.target.id==='cv';
 document.addEventListener('pointerdown',e=>{if(isCv(e))LOOK.down(e)},true);
 document.addEventListener('pointermove',e=>{if(LOOK.pts.size)LOOK.move(e)},{capture:true,passive:false});
 document.addEventListener('pointerup',e=>LOOK.up(e),true);
 document.addEventListener('pointercancel',e=>LOOK.up(e),true);
 document.addEventListener('wheel',e=>{if(isCv(e))LOOK.wheel(e)},{capture:true,passive:false});
 // a böngésző ne görgessen / nagyítson az oldalon, amikor a világot húzod
 try{const st=document.createElement('style');st.textContent='#cv{touch-action:none}';(document.head||document.body).appendChild(st)}catch(e){}}
if(W.on)on('frame',dt=>{try{LOOK.frame(dt)}catch(e){if(W.DBG)DBG.err='look: '+(e.message||e)}});
})(typeof window!=='undefined'?window:globalThis);
