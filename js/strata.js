/* Drill Up – v5.90: kőzet-rétegzettség a föld alatti világban.
   A rétegek (LY) egyszínű kitöltése és szemcsés textúrája fölé finom, a világhoz rögzített sávok kerülnek, kőzettípusonként:
   üledék (homok/agyag) – lágy, váltakozó világos/sötét csíkok; üledékes kőzet – éles rétegsíkok, néha vastagabb paddal;
   gránit/gneisz – hullámos palásság; bazalt – halvány folyási sávok; köpeny és mag – lassú áramlási csíkok.
   Képkockánként a látható kb. 50 m-en ~10–20 sáv, mindegyik egy töröttvonal – olcsó. A sávok helye és alakja a mélységből
   determinisztikus (hash), így mozgás közben nem villódzik. */
(function(W){'use strict';
const h1=n=>{const s=Math.sin(n*12.9898+78.233)*43758.5453;return s-Math.floor(s)};
// [cella-méret (m), előfordulás, vastagság (m) min..max, hullám-amplitúdó (px), hullámhossz-szorzó, átlátszóság, világos arány, éles perem]
const ST=[null,
 [3.2,.8,.35,1.6,3,1,.17,.5,0],   // 1: üledék (homok, agyag)
 [2.2,.85,.08,.9,2,1,.26,.3,1],   // 2: üledékes kőzet (mészkő, homokkő)
 [2.8,.7,.15,.7,6,2.4,.15,.45,0], // 3: gránit és gneisz
 [4.5,.5,.2,.8,4,1.4,.09,.3,0],   // 4: bazalt és gabbró
 [6,.55,.4,1.6,7,3,.08,.5,0],     // 5+: köpeny, mag – áramlási csíkok
];
const STRA={on:true,
 cfg(li){return li<=0?null:ST[Math.min(li,5)]},
 // x: kontextus (világ-koordináták px-ben, K px/m), li: réteg indexe, a..b: a réteg látható sávja (px), cx/rx/ry: kamera, K: px/m
 draw(x,li,a,b,w,cx,rx,ry,K,cy){const c=STRA.cfg(li);if(!STRA.on||!c||!(b-a>2))return;const q=W.Gov?Gov.q:2;
  const[cell,pr,t0,t1,amp,wl,al,lt,sharp]=c,m0=ry+(a-cy)/K,m1=ry+(b-cy)/K,n0=Math.floor(m0/cell)-1,n1=Math.ceil(m1/cell)+1;if(n1-n0>80)return;
  const step=q>=1?18:30,np=Math.ceil(w/step)+1,xw=i=>rx+(i*step-cx)/K;/* a pontok világ-x helye (m) */
  for(let n=n0;n<=n1;n++){const r=h1(n*7.13+li*31.7);if(r>pr)continue;
   const md=(n+h1(n*3.7+li))*cell,th=(t0+(t1-t0)*h1(n*5.9+li*3))*K,lite=h1(n*9.1+li*7)<lt,A=al*(.55+.45*h1(n*2.3+li));
   const y0=cy+(md-ry)*K;if(y0+th+amp<a||y0-amp>b)continue;
   const ph=h1(n*1.7)*6.28,f=6.283/(14*wl),f2=6.283/(37*wl),yy=i=>{const m=xw(i);return y0+Math.sin(m*f+ph)*amp+Math.sin(m*f2+ph*1.7)*amp*.6};
   const col=lite?`rgba(255,238,205,${A*.8})`:`rgba(0,0,0,${A})`,line=()=>{x.beginPath();x.moveTo(0,yy(0));for(let i=1;i<np;i++)x.lineTo(i*step,yy(i))};
   // a sávok többsége vonal (olcsó); csak minden ~4. vastag pad kap kitöltést (a kitöltött terület a drága)
   if(th>5&&h1(n*4.4+li)<.28){x.fillStyle=col;line();for(let i=np-1;i>=0;i--)x.lineTo(i*step,yy(i)+th*(.75+.25*Math.sin(xw(i)*1.3+n)));x.closePath();x.fill()}
   else{x.strokeStyle=col;x.lineWidth=Math.max(1,Math.min(th*.5,2.6));line();x.stroke()}
   // éles rétegsík: vékony sötét vonal a pad tetején (a mészkő/homokkő padok rétegsíkja)
   if(sharp&&q>=1&&lite){x.strokeStyle=`rgba(0,0,0,${A*1.2})`;x.lineWidth=.9;line();x.stroke()}}}
};
W.STRA=STRA;
})(typeof window!=='undefined'?window:globalThis);
