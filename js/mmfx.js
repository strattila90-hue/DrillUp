/* DrillUp Core Quest – főmenü-háttér: a fúrógép fülkéje (v5.72, a játékos által küldött látványterv alapján).
   Türkiz fényű vezetőfülke, három nagy kijelzővel, élő animációval:
    • bal: TALAJRADAR – színes rétegek lassan görgetve, kristályos barlang, ércfészkek, pásztázó radarsugár,
    • közép: fúrófej-kamera – a tüskés sárga fúrófej forog az alagútban, szikrák, dőlésszög-legyező, előrehaladás-számláló, fúrófej-kopás,
    • jobb fent: RPM és TEMP mutatós műszer, villogó figyelmeztetés, GÁZBETÖRÉS-kockázat; jobb lent: HIDRAULIKA + hátsó kamera a két lánctalppal,
    • alul: kezelőpult botkormánnyal, két kezelő (sárga és világoskék kobakban) izzó körvonallal, hátulról.
   Széles kijelzőn a fülke balra, a menü jobbra kerül (ui.css: html.mmw). A régi hero() helyére lép (index.html: heroTick → hero). A minőség-szabályzót (Gov) követi. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('mmfx');
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const h1=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const MF={bg:null,bk:'',sp:[],adv:52};
const TEAL='#5fe8e0',AMB='#ffd24a',GRN='#7dff9a',RED='#ff4a3a';
const tr=s=>{try{if(!(W.I18N&&I18N.tr))return s;const t=s.trim(),r=I18N.tr(t);return s.endsWith(' ')?r+' ':r}catch(e){return s}};
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)}
// ---- elrendezés ----
function lay(w,h,ml){const wide=w>=900&&w>h*1.15;
 const S=wide?{x:w*.03,y:h*.07,w:Math.max(360,(ml||w*.5)-w*.06),h:h*.6}:{x:8,y:h*.215,w:w-16,h:h*.31};
 const g=S.w*.018,lw=S.w*.3,cw=S.w*.38,rw=S.w-lw-cw-2*g;
 return{wide,S,L:{x:S.x,y:S.y,w:lw,h:S.h},C:{x:S.x+lw+g,y:S.y+S.h*.06,w:cw,h:S.h*.9},R1:{x:S.x+lw+cw+2*g,y:S.y,w:rw,h:S.h*.46},R2:{x:S.x+lw+cw+2*g,y:S.y+S.h*.5,w:rw,h:S.h*.5},
  K:wide?{x:S.x+S.w*.16,y:S.y+S.h+h*.04,w:S.w*.68,h:h*.3}:{x:w*.12,y:S.y+S.h+h*.02,w:w*.76,h:h*.4}}}
// ---- statikus háttér: fülkefal, keretek, konzol (méretenként egyszer) ----
function build(w,h,dp,L){const c=document.createElement('canvas');c.width=Math.round(w*dp);c.height=Math.round(h*dp);const x=c.getContext('2d');x.scale(dp,dp);
 const g=x.createRadialGradient(w*.5,h*.35,0,w*.5,h*.4,Math.max(w,h)*.8);g.addColorStop(0,'#123a3e');g.addColorStop(.6,'#0a2427');g.addColorStop(1,'#041012');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(95,232,224,.07)';x.lineWidth=2;for(let i=0;i<9;i++){const yy=L.S.y-10-i*14;if(yy<0)break;x.beginPath();x.moveTo(0,yy);x.quadraticCurveTo(w/2,yy-18,w,yy);x.stroke()}
 // oldalfalak panelekkel
 x.fillStyle='rgba(95,232,224,.04)';for(let i=0;i<6;i++){x.fillRect(0,h*.1+i*h*.14,w*.02,h*.12);x.fillRect(w*.98,h*.1+i*h*.14,w*.02,h*.12)}
 for(const k of['L','C','R1','R2']){const r=L[k],p=Math.max(6,r.w*.045);const fg=x.createLinearGradient(0,r.y-p,0,r.y+r.h+p);fg.addColorStop(0,'#2d5559');fg.addColorStop(1,'#163236');x.fillStyle=fg;rr(x,r.x-p,r.y-p,r.w+2*p,r.h+2*p,p*1.2);x.fill();x.strokeStyle='#4f8a8e';x.lineWidth=1.2;x.stroke();
  x.fillStyle='#0b1c1e';for(const[a,b]of[[r.x-p*.5,r.y-p*.5],[r.x+r.w+p*.5,r.y-p*.5],[r.x-p*.5,r.y+r.h+p*.5],[r.x+r.w+p*.5,r.y+r.h+p*.5]]){x.beginPath();x.arc(a,b,Math.max(1.5,p*.2),0,TAU);x.fill()}}
 const K=L.K;const kg=x.createLinearGradient(0,K.y,0,K.y+K.h);kg.addColorStop(0,'#3a5558');kg.addColorStop(1,'#1c2c2e');x.fillStyle=kg;x.beginPath();x.moveTo(K.x+K.w*.08,K.y);x.lineTo(K.x+K.w*.92,K.y);x.lineTo(K.x+K.w,K.y+K.h);x.lineTo(K.x,K.y+K.h);x.closePath();x.fill();x.strokeStyle='#6a9a9c';x.lineWidth=1.5;x.stroke();
 const u=K.w/600,jx=K.x+K.w*.33,jy=K.y+K.h*.45,jr=Math.min(K.w*.12,K.h*.32);const g2=x.createRadialGradient(jx-jr*.3,jy-jr*.3,0,jx,jy,jr);g2.addColorStop(0,'#e8cf80');g2.addColorStop(1,'#7a5a1c');x.fillStyle=g2;x.beginPath();x.arc(jx,jy,jr,0,TAU);x.fill();x.fillStyle='#1b2628';x.beginPath();x.arc(jx,jy,jr*.78,0,TAU);x.fill();
 x.fillStyle='#2e3b3e';x.fillRect(jx-jr*.18,jy-jr*.62,jr*.36,jr*1.24);x.fillRect(jx-jr*.62,jy-jr*.18,jr*1.24,jr*.36);
 for(let i=0;i<8;i++){const a=i/8*TAU;x.fillStyle='#4a3a16';x.beginPath();x.arc(jx+Math.cos(a)*jr*.89,jy+Math.sin(a)*jr*.89,2*u+1,0,TAU);x.fill()}
 const gl=['TANK','RPM','TEMP','HYD'];[[.66,.3],[.86,.3],[.62,.68],[.82,.68]].forEach(([gx,gy],i)=>{const cx=K.x+K.w*gx,cy=K.y+K.h*gy,r=Math.min(K.w*.07,K.h*.17);x.fillStyle='#b8860b';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.fillStyle='#e8e4d8';x.beginPath();x.arc(cx,cy,r*.84,0,TAU);x.fill();x.strokeStyle='#333';x.lineWidth=1;for(let k=0;k<9;k++){const a=Math.PI*.8+k/8*Math.PI*1.4;x.beginPath();x.moveTo(cx+Math.cos(a)*r*.6,cy+Math.sin(a)*r*.6);x.lineTo(cx+Math.cos(a)*r*.75,cy+Math.sin(a)*r*.75);x.stroke()}
  x.fillStyle='#222';x.font=`bold ${Math.max(6,r*.28)}px Arial`;x.textAlign='center';x.fillText(gl[i],cx,cy+r*.5)});
 for(let i=0;i<2;i++){rr(x,K.x+K.w*(.08+i*.05),K.y+K.h*.25,K.w*.035,K.h*.22,3);x.fillStyle='#1b2426';x.fill();x.fillStyle='#d8dde2';x.fillRect(K.x+K.w*(.088+i*.05),K.y+K.h*.28,K.w*.019,K.h*.07)}
 return c}
// ---- élő kijelzők ----
function screen(x,r){x.save();rr(x,r.x,r.y,r.w,r.h,Math.max(4,r.w*.025));x.clip();x.fillStyle='#061618';x.fillRect(r.x,r.y,r.w,r.h)}
function glass(x,r){const g=x.createLinearGradient(r.x,r.y,r.x+r.w,r.y+r.h);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(r.x,r.y,r.w,r.h);x.fillStyle='rgba(0,0,0,.14)';for(let yy=r.y;yy<r.y+r.h;yy+=3)x.fillRect(r.x,yy,r.w,1);x.restore();
 x.save();x.strokeStyle='rgba(95,232,224,.55)';x.lineWidth=1.5;x.shadowColor=TEAL;x.shadowBlur=10;rr(x,r.x+2,r.y+2,r.w-4,r.h-4,Math.max(3,r.w*.02));x.stroke();x.restore()}
function label(x,r,parts,fs,dy){x.save();x.font=`bold ${fs}px "Arial Narrow",Arial,sans-serif`;x.textBaseline='top';let px=r.x+r.w*.06;const py=r.y+r.h*.035+(dy||0);
 for(const[t,c]of parts){const s=tr(t);x.fillStyle=c;x.shadowColor=c;x.shadowBlur=6;x.fillText(s,px,py);px+=x.measureText(s).width}x.restore()}
function radar(x,r,t){screen(x,r);const fs=cl(r.w*.07,8,16),band=r.h*.11,top=r.y+r.h*.16;
 const cols=['#38d8e8','#3ab0a0','#e0b050','#a07a48','#6a7a70','#8a6a50','#4a5a58','#2a3436'];const sc=t*6,off=sc%band,base=Math.floor(sc/band);
 for(let i=-1;i<10;i++){const y0=top+i*band-off;x.fillStyle=cols[(i+base+80)%cols.length];x.beginPath();x.moveTo(r.x,y0);for(let k=0;k<=12;k++)x.lineTo(r.x+k/12*r.w,y0+Math.sin(k*.9+(i+base)*1.7+t*.2)*r.h*.015);x.lineTo(r.x+r.w,r.y+r.h);x.lineTo(r.x,r.y+r.h);x.closePath();x.fill()}
 const cx=r.x+r.w*.45,cy=r.y+r.h*.6,cr=r.w*.3;x.save();x.shadowColor='#5ff0ff';x.shadowBlur=16;x.fillStyle='#0a2a3a';x.beginPath();for(let k=0;k<=24;k++){const a=k/24*TAU,q=cr*(1+.12*Math.sin(a*5+1));x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.85)}x.closePath();x.fill();x.strokeStyle='#5ff0ff';x.lineWidth=2;x.stroke();x.restore();
 const wg=x.createLinearGradient(0,cy,0,cy+cr*.8);wg.addColorStop(0,'rgba(80,220,255,.55)');wg.addColorStop(1,'rgba(40,120,200,.2)');x.fillStyle=wg;x.beginPath();x.ellipse(cx,cy+cr*.42,cr*.78,cr*.26,0,0,TAU);x.fill();
 for(let i=0;i<7;i++){const a=Math.PI*1.1+i*.17,px=cx+Math.cos(a)*cr*.9,py=cy+Math.sin(a)*cr*.78,tw=.6+.4*Math.sin(t*3+i);x.fillStyle=`rgba(191,248,255,${tw.toFixed(2)})`;x.beginPath();x.moveTo(px-3,py);x.lineTo(px,py+cr*.18);x.lineTo(px+3,py);x.fill()}
 for(const[ox,oy,c]of[[.2,.88,'#ff9a30'],[.78,.84,'#58ff7a'],[.8,.36,'#c0c8d0']]){x.save();x.shadowColor=c;x.shadowBlur=10;x.fillStyle=c;for(let k=0;k<6;k++){x.beginPath();x.arc(r.x+r.w*ox+(h1(k+ox*9)-.5)*r.w*.12,r.y+r.h*oy+(h1(k+oy*9)-.5)*r.h*.05,r.w*(.015+h1(k)*.02),0,TAU);x.fill()}x.restore()}
 const sy=r.y+((t*.18)%1)*r.h;const sg=x.createLinearGradient(0,sy-r.h*.1,0,sy);sg.addColorStop(0,'rgba(95,232,224,0)');sg.addColorStop(1,'rgba(95,232,224,.3)');x.fillStyle=sg;x.fillRect(r.x,sy-r.h*.1,r.w,r.h*.1);
 x.fillStyle='rgba(6,22,24,.8)';x.fillRect(r.x,r.y,r.w,r.h*.035+fs*2.4);label(x,r,[['TALAJRADAR: ',TEAL],['AKTÍV',GRN]],fs);label(x,r,[['RÉTEGZŐDÉS: ',TEAL],['KŐZETES',AMB]],fs,fs*1.15);glass(x,r)}
function cam(x,r,t,lowq,dt){screen(x,r);const cx=r.x+r.w/2,cy=r.y+r.h*.42;
 for(let k=9;k>=0;k--){const u=(k+(t*.5)%1)/10,R=u*u*r.w*.9+4;x.fillStyle=k%2?'#1c1f20':'#262a2b';x.beginPath();x.ellipse(cx,cy,R,R*1.1,0,0,TAU);x.fill()}
 for(let i=0;i<(lowq?20:50);i++){const a=h1(i)*TAU,u=(h1(i+3)+t*.25)%1,R=u*u*r.w*.8;x.fillStyle=`rgba(${i%2?'90,95,98':'20,22,24'},${(.2+u*.6).toFixed(2)})`;x.beginPath();x.arc(cx+Math.cos(a)*R,cy+Math.sin(a)*R*1.1,1+u*4,0,TAU);x.fill()}
 // fényszóró
 const lg=x.createRadialGradient(cx,r.y+r.h,0,cx,r.y+r.h,r.h*.9);lg.addColorStop(0,'rgba(255,240,190,.25)');lg.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=lg;x.fillRect(r.x,r.y,r.w,r.h);
 // fúrófej: tüskés sárga kúp, forog
 const bx=cx,by=r.y+r.h*1.02,bw=r.w*.5,bh=r.h*.42;const bg=x.createLinearGradient(bx-bw/2,0,bx+bw/2,0);bg.addColorStop(0,'#8a7a30');bg.addColorStop(.35,'#f4e48a');bg.addColorStop(.6,'#e8d060');bg.addColorStop(1,'#6a5a20');x.fillStyle=bg;
 x.beginPath();x.moveTo(bx-bw/2,by);x.quadraticCurveTo(bx-bw*.42,by-bh*.8,bx,by-bh);x.quadraticCurveTo(bx+bw*.42,by-bh*.8,bx+bw/2,by);x.closePath();x.fill();
 x.strokeStyle='rgba(90,70,20,.6)';x.lineWidth=1.5;for(let k=0;k<5;k++){const ph=(k/5+t*.35)%1;const px=bx+Math.cos(ph*Math.PI)*bw*.46;x.beginPath();x.moveTo(px,by);x.quadraticCurveTo((px+bx)/2,by-bh*.6,bx,by-bh);x.stroke()}
 for(let row=0;row<3;row++)for(let k=0;k<7;k++){const ph=(k/7+t*.35+row*.07)%1,s=Math.sin(ph*Math.PI);if(s<.15)continue;const yy=by-bh*(.22+row*.24),half=bw*.5*(1-row*.3)*.9,px=bx+Math.cos(ph*Math.PI)*half,sz=bw*.045*(1-row*.15)*s;
  const v=180+s*70|0;x.fillStyle=`rgb(${v},${v},${v+8})`;x.beginPath();x.moveTo(px-sz,yy);x.lineTo(px,yy-sz*1.7);x.lineTo(px+sz,yy);x.closePath();x.fill()}
 if(!lowq&&Math.random()<.6)for(let i=0;i<3;i++)MF.sp.push({x:bx+(Math.random()-.5)*bw*.4,y:by-bh*.9,vx:(Math.random()-.5)*160,vy:-60-Math.random()*120,l:.5+Math.random()*.4});
 x.save();x.strokeStyle='rgba(95,232,224,.8)';x.lineWidth=1.5;x.shadowColor=TEAL;x.shadowBlur=8;const fy=r.y+r.h*.74,fr=r.h*.5,sw=.42+.05*Math.sin(t*.6);
 x.fillStyle='rgba(95,232,224,.08)';x.beginPath();x.moveTo(cx,fy);x.arc(cx,fy,fr,-Math.PI/2-sw,-Math.PI/2+sw);x.closePath();x.fill();x.stroke();
 x.beginPath();x.arc(cx,fy,fr*1.12,-Math.PI/2-.7,-Math.PI/2+.7);x.stroke();for(const q of[.3,.6]){x.beginPath();x.arc(cx,fy,fr*q,-Math.PI/2-sw*.6,-Math.PI/2+sw*.6);x.stroke()}x.fillStyle=TEAL;x.beginPath();x.arc(cx,fy,3,0,TAU);x.fill();
 const fs=cl(r.w*.05,8,15);x.textAlign='center';x.shadowBlur=4;x.font=`${fs*.85}px Arial`;x.fillStyle='#bff';x.fillText(tr('dőlésszög'),cx,fy-fr*1.17);x.font=`bold ${fs*.9}px Arial`;x.fillStyle=TEAL;x.fillText(tr('előrehaladás'),cx,fy-fr*.8);
 MF.adv+=dt*1.6;x.font=`bold ${fs*1.6}px Arial`;x.fillStyle='#e8ffff';x.fillText('-'+Math.floor(MF.adv)+'m',cx,fy-fr*.8+fs*1.7);x.restore();
 x.font=`bold ${fs}px "Arial Narrow",Arial`;const a=tr('FÚRÓFEJ KOPÁS: '),b=(15+Math.floor((t/20)%10))+'%';const wa=x.measureText(a).width,wb=x.measureText(b).width,lw=wa+wb+fs*1.6;
 x.save();x.fillStyle='rgba(6,22,24,.8)';rr(x,cx-lw/2,r.y+r.h*.03,lw,fs*1.9,4);x.fill();x.strokeStyle='rgba(95,232,224,.6)';x.stroke();x.textBaseline='middle';x.textAlign='left';x.fillStyle=TEAL;x.shadowColor=TEAL;x.shadowBlur=6;x.fillText(a,cx-(wa+wb)/2,r.y+r.h*.03+fs*.95);x.fillStyle=AMB;x.fillText(b,cx-(wa+wb)/2+wa,r.y+r.h*.03+fs*.95);x.restore();
 glass(x,r)}
function gaugesScr(x,r,t){screen(x,r);const fs=cl(r.w*.065,7,14),gr=Math.min(r.w*.19,r.h*.28);
 const dial=(cx,cy,v,lab,warn)=>{x.save();x.fillStyle='#0e2a2c';x.beginPath();x.arc(cx,cy,gr*1.08,0,TAU);x.fill();x.strokeStyle='#8ab';x.lineWidth=2;x.stroke();
  for(let k=0;k<=12;k++){const a=Math.PI*.75+k/12*Math.PI*1.5;x.strokeStyle=k>9?'#ff6a4a':'#cfe';x.lineWidth=k%3?1:2;x.beginPath();x.moveTo(cx+Math.cos(a)*gr*.78,cy+Math.sin(a)*gr*.78);x.lineTo(cx+Math.cos(a)*gr*.95,cy+Math.sin(a)*gr*.95);x.stroke()}
  const an=Math.PI*.75+cl(v,0,1)*Math.PI*1.5;x.strokeStyle=warn?'#ff8a3a':AMB;x.shadowColor=x.strokeStyle;x.shadowBlur=6;x.lineWidth=2.5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(an)*gr*.85,cy+Math.sin(an)*gr*.85);x.stroke();x.shadowBlur=0;x.fillStyle='#ccc';x.beginPath();x.arc(cx,cy,3,0,TAU);x.fill();
  x.font=`bold ${fs*.85}px Arial`;x.textAlign='center';x.fillStyle='#dff';x.fillText(lab,cx,cy+gr*.6);x.restore()};
 dial(r.x+r.w*.28,r.y+r.h*.34,.55+.15*Math.sin(t*.9)+.04*Math.sin(t*5.3),'RPM');dial(r.x+r.w*.72,r.y+r.h*.34,.62+.1*Math.sin(t*.4),'TEMP',Math.sin(t*.4)>.7);
 const by=r.y+r.h*.64,bh=r.h*.15;for(let i=0;i<5;i++){x.strokeStyle='rgba(95,232,224,.35)';x.lineWidth=1;x.strokeRect(r.x+r.w*(.06+i*.12),by,r.w*.09,bh);const lv=.3+.6*(.5+.5*Math.sin(t*(.5+i*.3)+i));x.fillStyle=i===1?'#ff6a4a':'#5fb8c0';x.fillRect(r.x+r.w*(.06+i*.12)+r.w*.035,by+bh*(1-lv),r.w*.02,bh*lv)}
 const bl=Math.sin(t*5)>0;x.save();x.fillStyle=bl?RED:'#6a1a14';x.shadowColor=RED;x.shadowBlur=bl?12:0;const tx=r.x+r.w*.84,ty=by,ts=bh;x.beginPath();x.moveTo(tx,ty);x.lineTo(tx+ts*.6,ty+ts);x.lineTo(tx-ts*.6,ty+ts);x.closePath();x.fill();x.fillStyle='#fff';x.shadowBlur=0;x.font=`bold ${ts*.6}px Arial`;x.textAlign='center';x.fillText('!',tx,ty+ts*.9);x.restore();
 x.save();x.font=`bold ${fs}px "Arial Narrow",Arial`;x.fillStyle='#ff8a4a';x.shadowColor='#ff6a3a';x.shadowBlur=6;x.textAlign='center';const s=tr('GÁZBETÖRÉS: KOCKÁZAT ALACSONY');const mw=x.measureText(s).width;if(mw>r.w*.92)x.font=`bold ${fs*r.w*.92/mw}px "Arial Narrow",Arial`;x.fillText(s,r.x+r.w/2,r.y+r.h*.93);x.restore();glass(x,r)}
function rearCam(x,r,t){screen(x,r);const fs=cl(r.w*.065,7,14),iy=r.y+r.h*.03+fs*1.7,ih=r.y+r.h-iy-r.h*.04,ix=r.x+r.w*.05,iw=r.w*.9;
 const g=x.createLinearGradient(0,iy,0,iy+ih);g.addColorStop(0,'#5a6668');g.addColorStop(.45,'#7a8486');g.addColorStop(1,'#4a4e4c');x.fillStyle=g;x.fillRect(ix,iy,iw,ih);
 x.fillStyle='#3e4240';x.beginPath();x.moveTo(ix+iw*.3,iy+ih*.45);x.lineTo(ix+iw*.7,iy+ih*.45);x.lineTo(ix+iw,iy+ih);x.lineTo(ix,iy+ih);x.closePath();x.fill();
 for(let i=0;i<10;i++){const u=((i/10)+t*.25)%1,yy=iy+ih*(.45+u*u*.55);x.fillStyle=`rgba(30,30,30,${(.2+u*.4).toFixed(2)})`;x.fillRect(ix+iw*(.5-.12-u*.35),yy,iw*(.06+u*.08),2+u*3);x.fillRect(ix+iw*(.5+.06+u*.27),yy,iw*(.06+u*.08),2+u*3)}
 const mx=ix+iw*.5,my=iy+ih*.06,mw=iw*.5,mh=ih*.55;x.fillStyle='#6b6a50';x.fillRect(mx-mw/2,my,mw,mh*.7);x.fillStyle='#3a3a30';for(let k=0;k<7;k++)x.fillRect(mx-mw*.4,my+mh*.08+k*mh*.08,mw*.8,mh*.035);
 x.fillStyle=Math.sin(t*3)>0?'#ff5040':'#6a2018';x.fillRect(mx-mw*.45,my+mh*.05,mw*.08,mh*.06);x.fillRect(mx+mw*.37,my+mh*.05,mw*.08,mh*.06);
 for(const s of[-1,1]){const tx=mx+s*mw*.36,tw=mw*.28,ty=my+mh*.55,th=mh*.6;x.fillStyle='#1e2020';rr(x,tx-tw/2,ty,tw,th,tw*.2);x.fill();x.fillStyle='#4a4c4a';const o=(t*30)%8;for(let yy=ty+o-8;yy<ty+th-2;yy+=8){if(yy<ty+2)continue;x.fillRect(tx-tw/2+2,yy,tw-4,3)}}
 for(let i=0;i<30;i++){x.fillStyle=`rgba(255,255,255,${(Math.random()*.12).toFixed(2)})`;x.fillRect(ix+Math.random()*iw,iy+Math.random()*ih,2,1)}
 if(Math.sin(t*4)>0){x.fillStyle=RED;x.beginPath();x.arc(ix+iw-8,iy+8,3.5,0,TAU);x.fill()}
 x.fillStyle='rgba(6,22,24,.85)';x.fillRect(r.x,r.y,r.w,iy-r.y);label(x,r,[['HIDRAULIKA NYOMÁS: ',TEAL],['OK',GRN]],fs);glass(x,r)}
// ---- a két kezelő izzó körvonallal (hátulról) ----
function crew(x,L,w,h,t){const K=L.K,sc=L.wide?K.w/560:Math.min(w/420,1.2);
 const list=L.wide?[[K.x-K.w*.06,'#ffe9a0','#f2c21a',-1],[K.x+K.w*1.06,'#d8f2ff','#8fd8ff',1]]:[[w*.1,'#ffe9a0','#f2c21a',-1],[w*.9,'#d8f2ff','#8fd8ff',1]];
 for(const[cx,fill,glow,side]of list){const by=L.wide?K.y+K.h*.5:K.y+K.h*.18,br=Math.sin(t*1.1+side)*1.5;x.save();x.translate(cx,by+br);x.scale(sc,sc);
  // ülés támla
  x.fillStyle='rgba(10,24,26,.9)';rr(x,-80,30,160,220,30);x.fill();x.strokeStyle='rgba(95,232,224,.25)';x.lineWidth=2;x.stroke();
  x.shadowColor=glow;x.shadowBlur=18;x.lineWidth=3;x.strokeStyle=fill;x.fillStyle='rgba(20,40,44,.8)';
  x.beginPath();x.moveTo(-95,200);x.quadraticCurveTo(-92,60,-50,40);x.lineTo(50,40);x.quadraticCurveTo(92,60,95,200);x.closePath();x.fill();x.stroke();
  const hx=-side*(82+10*Math.sin(t*.7+side)),hy=92+8*Math.sin(t*.9+side);x.lineWidth=3;x.beginPath();x.moveTo(-side*52,58);x.quadraticCurveTo(-side*88,108,hx,hy);x.stroke();
  x.fillStyle=fill;x.beginPath();x.arc(hx,hy,7,0,TAU);x.fill();
  x.fillStyle='rgba(20,40,44,.9)';x.beginPath();x.ellipse(0,16,26,30,0,0,TAU);x.fill();x.stroke();
  const hg=x.createLinearGradient(0,-56,0,-4);hg.addColorStop(0,fill);hg.addColorStop(1,glow);x.fillStyle=hg;x.beginPath();x.ellipse(0,-8,50,10,0,0,TAU);x.fill();x.beginPath();x.moveTo(-38,-8);x.quadraticCurveTo(-38,-54,0,-56);x.quadraticCurveTo(38,-54,38,-8);x.closePath();x.fill();
  x.shadowBlur=0;x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;x.beginPath();x.moveTo(0,-56);x.lineTo(0,-10);x.stroke();x.strokeStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(-26,-40);x.quadraticCurveTo(-14,-52,4,-52);x.stroke();x.restore()}}
function hero3(c,ts){const dp=Math.min(1.5,DPR()),w=c.clientWidth,h=c.clientHeight;if(w<10||h<10)return;
 if(c.width!=Math.round(w*dp)||c.height!=Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
 const x=c.getContext('2d');x.setTransform(dp,0,0,dp,0,0);const dt=Math.min(.05,(ts-hT)/1e3||0);hT=ts;const t=ts/1000,lowq=W.Gov&&Gov.q===0;
 if(!MF.mt||ts-MF.mt>1000){MF.mt=ts;const el=document.querySelector('#mm .in');const b=el&&el.getBoundingClientRect();MF.ml=b&&b.width?Math.round(b.left):0}
 const L=lay(w,h,MF.ml);try{document.documentElement.classList.toggle('mmw',L.wide)}catch(e){}
 const key=w+'x'+h+'x'+dp+'x'+MF.ml;if(MF.bk!==key){MF.bg=build(w,h,dp,L);MF.bk=key}
 x.drawImage(MF.bg,0,0,w,h);
 x.save();x.translate(Math.sin(t*37)*.4,Math.sin(t*41)*.4);
 radar(x,L.L,t);cam(x,L.C,t,lowq,dt);gaugesScr(x,L.R1,t);rearCam(x,L.R2,t);
 MF.sp=MF.sp.filter(p=>(p.l-=dt)>0).slice(-80);x.save();rr(x,L.C.x,L.C.y,L.C.w,L.C.h,6);x.clip();x.globalCompositeOperation='lighter';for(const p of MF.sp){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;x.strokeStyle=`rgba(255,${190+Math.random()*60|0},110,${Math.min(1,p.l*2).toFixed(3)})`;x.lineWidth=1.6;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);x.stroke()}x.restore();
 const K=L.K;for(let i=0;i<3;i++){const on=Math.sin(t*2+i*1.3)>-.3;x.save();x.fillStyle=on?'#5fffa0':'#1c4a30';if(on){x.shadowColor='#5fffa0';x.shadowBlur=8}x.fillRect(K.x+K.w*(.5+i*.07),K.y+K.h*.1,K.w*.045,K.h*.045);x.restore()}
 x.fillStyle='#e8a040';x.fillRect(K.x+K.w*.12,K.y+K.h*.12,K.w*(.2+.06*Math.sin(t*.8)),K.h*.025);
 // botkormány: a gömb a gyűrűben billeg
 const jx=K.x+K.w*.33,jy=K.y+K.h*.45,jr=Math.min(K.w*.12,K.h*.32),ox=Math.sin(t*.7)*jr*.18,oy=Math.cos(t*.9)*jr*.12;const bg=x.createRadialGradient(jx+ox-jr*.1,jy+oy-jr*.1,0,jx+ox,jy+oy,jr*.32);bg.addColorStop(0,'#ffe9a0');bg.addColorStop(1,'#6a5014');x.fillStyle=bg;x.beginPath();x.arc(jx+ox,jy+oy,jr*.3,0,TAU);x.fill();
 crew(x,L,w,h,t);x.restore();if(W.HFX&&HFX.cab)HFX.cab(x,w,h,t,L.S);
 // képernyők fénye a fülkében, vignetta
 const sg=x.createRadialGradient(L.S.x+L.S.w/2,L.S.y+L.S.h/2,0,L.S.x+L.S.w/2,L.S.y+L.S.h/2,L.S.w*.7);sg.addColorStop(0,`rgba(95,232,224,${(.05+.02*Math.sin(t*2)).toFixed(3)})`);sg.addColorStop(1,'rgba(95,232,224,0)');x.fillStyle=sg;x.fillRect(0,0,w,h);
 const vg=x.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.3,w*.5,h*.5,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,9,.65)');x.fillStyle=vg;x.fillRect(0,0,w,h);
 if(!L.wide){const bg2=x.createLinearGradient(0,h*.55,0,h);bg2.addColorStop(0,'rgba(3,12,13,0)');bg2.addColorStop(.3,'rgba(3,12,13,.35)');bg2.addColorStop(1,'rgba(3,12,13,.7)');x.fillStyle=bg2;x.fillRect(0,h*.55,w,h*.45);
  const tg=x.createLinearGradient(0,0,0,h*.2);tg.addColorStop(0,'rgba(3,12,13,.6)');tg.addColorStop(1,'rgba(3,12,13,0)');x.fillStyle=tg;x.fillRect(0,0,w,h*.2)}
 else{const rg=x.createLinearGradient(w*.55,0,w,0);rg.addColorStop(0,'rgba(3,12,13,0)');rg.addColorStop(1,'rgba(3,12,13,.6)');x.fillStyle=rg;x.fillRect(w*.55,0,w*.45,h)}}
// a régi hero() az index.html egy későbbi szkriptjében jön létre: betöltés után cseréljük
function install(){if(typeof W.hero==='function'&&W.hero!==hero3&&typeof DPR==='function')W.hero=hero3}
install();if(W.addEventListener){W.addEventListener('DOMContentLoaded',install);W.addEventListener('load',install)}if(W.setTimeout)setTimeout(install,0);
W.MMFX=MF;
})(typeof window!=='undefined'?window:globalThis);
