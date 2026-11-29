/* Drill Up – tankolás látványa és egyszerűsítése.
   Az Üzemanyag-tároló mellett kútoszlop áll (kijelző, feltekert tömlő). Tankoláskor (gomb, műszer-koppintás vagy automatikus)
   a tömlő átível a gép töltőcsonkjához, benne borostyán színű üzemanyag áramlik, a kijelző pörgeti a litereket, a pisztoly kattan.
   Egyszerűbb, gyorsabb: ha a gép hazaér a bázisra és nem teli a tank, magától teletankol (ha van rá pénz és be van kapcsolva az automata tankolás). */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('fuelvis');
const TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const FV={t:0,D:1.6,amt:0,last:null,trav:0,
 start(add){FV.t=FV.D;FV.amt=add;try{if(W.clk)clk(520)}catch(e){}try{if(W.beep){beep(140,.25,.05,'sine');setTimeout(()=>{try{beep(110,.35,.04,'sine')}catch(_){}},260)}}catch(e){}},
 upd(dt){if(typeof S==='undefined')return;const b=typeof base==='function'&&base();
  // bármely tankolás (gomb, műszer, automatikus) felismerése: a bázison hirtelen nőtt az üzemanyag
  if(FV.last!=null&&b&&S.fuel>FV.last+Math.max(.5,(typeof tank==='function'?tank():100)*.004))FV.start(S.fuel-FV.last);FV.last=S.fuel;
  // érkezés a bázisra: automatikus teletankolás
  // csak valódi hazaútnál (▲/⌂ menet a bázison kívül) – újraindulás, betöltés, teleport nem számít érkezésnek
  if(!b&&(S.st==='H'||S.st==='U'))FV.trav=1;else if(!b&&S.st!=='idle')FV.trav=0;
  if(FV.trav&&b&&S.st==='idle'&&S.depth<2&&S.set&&S.set.auto){FV.trav=0;try{const tk=tank();if(S.fuel<tk*.98&&S.cash>1&&typeof fill==='function')fill(1)}catch(e){}}
  if(FV.t>0)FV.t=Math.max(0,FV.t-dt)},
 draw(V){if(typeof S==='undefined'||!V||!V.SX||S.depth>=2)return;const x=V.x,Y0=V.Ys;if(!(Y0>-120&&Y0<V.h+120))return;
  const tx=V.SX(-21),px=tx+66,py=Y0;if(px<-80||px>V.w+400)return;const on=FV.t>0,k=on?1-FV.t/FV.D:0;
  x.save();
  // kútoszlop: betonlábazat, piros-fehér ház, kijelző, pisztolytartó
  x.fillStyle='#6d6a64';x.fillRect(px-3,py-4,24,4);
  let g=x.createLinearGradient(px,0,px+18,0);g.addColorStop(0,'#8e1c14');g.addColorStop(.5,'#d8362a');g.addColorStop(1,'#7a160f');x.fillStyle=g;x.fillRect(px,py-34,18,30);
  x.fillStyle='#f2efe6';x.fillRect(px,py-26,18,5);x.fillStyle='#2a2622';x.fillRect(px-1,py-36,20,3);
  x.fillStyle=on?'#0b2a12':'#11160f';x.fillRect(px+2,py-33,14,7);x.fillStyle=on?'#7dff8a':'#3a6a40';x.font='bold 5px monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText(on?('+'+Math.round(FV.amt*Math.min(1,k*1.15))):'⛽',px+9,py-29.4);
  // lámpa a tetején (tankolás alatt villog)
  x.fillStyle=on&&Math.floor(V.ts/180)%2?'#ffd24a':'#6a5a2a';x.beginPath();x.arc(px+9,py-38,1.8,0,TAU);x.fill();
  // tömlő: nyugalomban feltekerve a kút oldalán, tankoláskor a gép töltőcsonkjáig
  const ox=px+18,oy=py-18;x.lineCap='round';x.lineJoin='round';
  if(on&&V.lw){const f=V.lw(-8.2,-1.25),ext=cl(k*4,0,1),ret=cl((1-k)*5,0,1),e=Math.min(ext,ret),
     ex=ox+(f[0]-ox)*e,ey=oy+(f[1]-oy)*e,mx=(ox+ex)/2,my=Math.max(oy,ey)+18*e+6;
   x.strokeStyle='#121212';x.lineWidth=3.2;x.beginPath();x.moveTo(ox,oy);x.quadraticCurveTo(mx,my,ex,ey);x.stroke();
   x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;x.stroke();
   // áramló üzemanyag (szaggatott borostyán csík a tömlőben)
   if(e>.95){x.save();x.setLineDash([4,5]);x.lineDashOffset=-V.ts*.06;x.strokeStyle='rgba(255,176,40,.9)';x.lineWidth=1.4;x.beginPath();x.moveTo(ox,oy);x.quadraticCurveTo(mx,my,ex,ey);x.stroke();x.restore();
    x.fillStyle='rgba(255,180,60,.35)';x.beginPath();x.arc(ex,ey,5+Math.sin(V.ts/90)*1.2,0,TAU);x.fill()}
   // tankolópisztoly
   x.fillStyle='#2b2b2b';x.fillRect(ex-3,ey-2.5,7,5);x.fillStyle='#c9a046';x.fillRect(ex+3,ey-1,3,2)}
  else{x.strokeStyle='#121212';x.lineWidth=2.6;for(let i=0;i<3;i++){x.beginPath();x.ellipse(ox+3,oy+4,3+i*.6,6+i*.8,0,-Math.PI/2,Math.PI/2);x.stroke()}
   x.fillStyle='#2b2b2b';x.fillRect(ox,oy-6,5,5)}
  x.restore()}};
W.FV=FV;
if(W.on){on('frame',dt=>{try{FV.upd(dt)}catch(e){}});on('world.front',V=>{try{FV.draw(V)}catch(e){if(W.DBG)DBG.err='fuel: '+(e.message||e)}})}
})(typeof window!=='undefined'?window:globalThis);
