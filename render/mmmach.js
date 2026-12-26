/* DrillBear – a főmenü gépe a szem előtt (v7.76): a játék saját géprajza sötétítve (assets/menu/mach.webp), forgó fejjel (bit.webp) és világító lámpákkal.
   Csak rajzol. A képek: tools/menu_mach.js; helyek, lámpák, kijelző: data/mmdrill.js (MACH, LAMPS, SCREEN). Képkockánként nincs foglalás: a fények előre készült foltok. */
(function(W){'use strict';
const D=W.MMDDATA;if(!D||!D.MACH)return;
const A=D.MACH,T2=Math.PI*2,IM={},GL=new Map(),SC=D.SCREEN,GREEN='rgb('+SC.RGB+')',cl=(v,a,b)=>v<a?a:v>b?b:v,fin=v=>Number.isFinite(v)?v:0;
const img=k=>{let i=IM[k];if(!i&&typeof Image!=='undefined'){i=IM[k]=new Image();i.src='assets/menu/'+k+'.webp'}return i&&i.complete&&i.naturalWidth?i:null};
// fényfolt: fehér mag, színes udvar; a mag a folt sugarának 1/5-e
const glow=c=>{let s=GL.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=96;const x=s.getContext('2d');if(!x)return null;const g=x.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,250,235,1)');g.addColorStop(.13,'rgba('+c+',1)');g.addColorStop(.22,'rgba('+c+',.55)');g.addColorStop(.5,'rgba('+c+',.16)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,96,96);GL.set(c,s);return s};
const MM={H:A.IL/A.PPD,W:A.IW/A.PPD,
 warm(){img('mach');img('bit')},
 // a lámpa fényereje (0…1) a t időpontban
 lum(L,t,calm){return calm||!L[4]?1:1-L[5]*(.5-.5*Math.cos(fin(t)*T2/L[4]))},
 // a fej kockája és az átmenet a következőbe a forgás szögéből: o = [kocka, arány]
 bit(ph,o){const q=T2/A.FLUTES,u=(((fin(ph)%q)+q)%q)/q*A.N;o[0]=Math.min(A.N-1,u|0);o[1]=u-(u|0);return o},o:[0,0],
 // s: képpont/d; az origó a gép hátuljának közepe, a vászon felső szélén
 draw(x,w,h,s,ph,heat,t,calm){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);const b=img('mach'),f=img('bit'),k=s/A.PPD,W1=A.IW*k,y0=A.CUT*k,bh=(A.IL-A.CUT)*k;
  if(f){const o=MM.bit(ph,MM.o),i=o[0],j=(i+1)%A.N;x.drawImage(f,i*A.IW,0,A.IW,A.IL-A.CUT,0,y0,W1,bh);if(o[1]>.02){x.globalAlpha=o[1];x.drawImage(f,j*A.IW,0,A.IW,A.IL-A.CUT,0,y0,W1,bh);x.globalAlpha=1}}
  if(b)x.drawImage(b,0,0,A.IW,A.CUT,0,0,W1,y0);if(!b)return;
  // a hegy izzása: csak a gép képpontjain
  const g=glow('255,110,24'),r=(10+34*cl(fin(heat),0,1))*s;if(g){x.globalCompositeOperation='source-atop';x.globalAlpha=.35+.65*cl(fin(heat),0,1);x.drawImage(g,W1/2-r,A.IL*k-r,r*2,r*2)}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;const X=W1/2,Y=-A.Y*s;
  // kis zöld kijelző, mozgó oszlopokkal
  const a=X+SC.X*s-SC.W*s/2,c=Y+SC.Y*s-SC.H*s/2,m=.7*s;x.fillStyle='#0a0605';x.fillRect(a-m,c-m,SC.W*s+2*m,SC.H*s+2*m);x.fillStyle='#123a22';x.fillRect(a,c,SC.W*s,SC.H*s);x.fillStyle=GREEN;const bw=SC.W*s/SC.BARS;
  for(let i=0;i<SC.BARS;i++){const v=SC.H*s*(calm?.35+.12*i:.5+.32*Math.sin(t*(.7+i*.23)+i*1.9));x.fillRect(a+bw*(i+.18),c+SC.H*s-v,bw*.64,v)}
  x.globalCompositeOperation='lighter';const gg=glow(SC.RGB);if(gg){x.globalAlpha=.3;x.drawImage(gg,a-4*s,c-4*s,(SC.W+8)*s,(SC.H+8)*s)}
  for(let i=0;i<D.LAMPS.length;i++){const L=D.LAMPS[i],q=glow(L[3]),R=L[2]*5*s;if(!q)continue;x.globalAlpha=MM.lum(L,t,calm);x.drawImage(q,X+L[0]*s-R,Y+L[1]*s-R,R*2,R*2)}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
};
W.MMMACH=MM;
})(typeof window!=='undefined'?window:globalThis);
