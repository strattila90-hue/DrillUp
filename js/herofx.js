/* DrillUp – főmenü-jelenet effektek (HFX): élethű földtani metszet, térfogati fény, atmoszféra, filmes hangulat.
   A hero() (index.html) hívja kis horgokkal; minden statikus textúra offscreen vászonra kerül (méretváltáskor épül újra),
   a mozgás determinisztikus / folyamatos (nincs képkockánkénti Math.random a statikus dolgokra).
   Minőség (Gov.q): 0 = csak textúra + lámpafény, 1 = + por, csepp, szikra, hő-vibrálás, színkorrekció, 2 = + szemcse, kincsfény, több részecske. */
(function(W){
'use strict';
W.MODS=W.MODS||[];W.MODS.push('herofx');
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,TW=520;
const Q=()=>W.Gov&&typeof Gov.q==='number'?Gov.q:2;
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mx=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>('0'+Math.round(v+(B[i]-v)*t).toString(16)).slice(-2)).join('')};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const H={c:null,key:'',sp:[],gr:[],lt:0,dr:[],sh:0};
// ---- földtani metszet textúra (vízszintesen csempézhető) ----
function boundary(j,px,h){if(!j)return 0;const u=px/TW*TAU;return j*h/6+11*Math.sin(u*2+j*2.1)+6*Math.sin(u*5+j*1.3)+2.5*Math.sin(u*11+j)}
function build(w,h,dp,q){
 const cols=[1,2,3,4,5,7].map(i=>{try{return mx(LY[i][4],'#000000',.36)}catch(e){return['#4a3a2a','#5a4630','#6a5236','#4e4038','#3e3a3a','#463a30'][i-1]||'#4a3a2a'}});
 const s=dp,bw=TW*s,bh=Math.round(h*s),base=mk(bw,bh),feat=mk(bw,bh),b=base.getContext('2d'),f=feat.getContext('2d');b.scale(s,s);f.scale(s,s);
 const R=mulberry(1234),bnd=(j,px)=>j>5?h+40:boundary(j,px,h),vein=[];
 // alapréteg: lejtős színátmenet, tűszemcse, finom rétegzés (laminák)
 for(let j=0;j<6;j++){const yt=j?h*j/6-14:0,yb=h*(j+1)/6+14,g=b.createLinearGradient(0,yt,0,yb);g.addColorStop(0,mx(cols[j],'#ffffff',.08));g.addColorStop(.45,cols[j]);g.addColorStop(1,mx(cols[j],'#000000',.3));
  b.fillStyle=g;b.beginPath();b.moveTo(0,bnd(j,0));for(let px=0;px<=TW;px+=8)b.lineTo(px,bnd(j,px));b.lineTo(TW,h+30);b.lineTo(0,h+30);b.closePath();b.fill()}
 for(let j=0;j<6;j++){const n=Math.round(TW*h/6/(q>=2?9:14));
  for(const[c,a]of[['#ffffff',.07],['#000000',.16],['#ffffff',.13],['#000000',.28]]){b.fillStyle=c;b.globalAlpha=a;b.beginPath();for(let i=0;i<n/4;i++){const px=R()*TW,t=R(),y=bnd(j,px)*(1-t)+bnd(j+1,px)*t,z=.6+R()*1.3;b.rect(px,y,z*(1+R()*1.4),z*.8)}b.fill()}b.globalAlpha=1;
  for(let l=1;l<=4;l++){const t=l/5+(R()-.5)*.06;b.strokeStyle=l%2?'rgba(0,0,0,.13)':'rgba(255,255,255,.05)';b.lineWidth=1;b.beginPath();for(let px=0;px<=TW;px+=10){const y=bnd(j,px)*(1-t)+bnd(j+1,px)*t+1.4*Math.sin(px*.07+l*3+j);px?b.lineTo(px,y):b.moveTo(px,y)}b.stroke()}
  if(j){ // rétegek érintkezése: sötét varrat + alatta halvány fény
   for(const[dy,c,wd]of[[0,'rgba(0,0,0,.5)',2],[2.2,'rgba(255,255,255,.07)',1.2]]){b.strokeStyle=c;b.lineWidth=wd;b.beginPath();for(let px=0;px<=TW;px+=6){const y=bnd(j,px)+dy;px?b.lineTo(px,y):b.moveTo(px,y)}b.stroke()}}}
 // távoli köd a hátsó rétegen (mélység): fent hűvösebb, lent sötétebb
 const fg=b.createLinearGradient(0,0,0,h);fg.addColorStop(0,'rgba(24,30,40,.14)');fg.addColorStop(.5,'rgba(10,8,6,0)');fg.addColorStop(1,'rgba(6,4,3,.22)');b.fillStyle=fg;b.fillRect(0,0,TW,h);
 // részletek (előtér-réteg): háromszor rajzolva, hogy a csempe széle zökkenőmentes legyen
 for(let rep=-1;rep<=1;rep++){f.save();f.translate(rep*TW,0);const r=mulberry(777);
  for(let j=0;j<6;j++){ // kavicsok / zárványok
   const n=5+(r()*4|0);for(let i=0;i<n;i++){const px=r()*TW,t=.15+r()*.7,y=bnd(j,px)*(1-t)+bnd(j+1,px)*t,rz=1.8+r()*(j>3?6:4.5),rot=r()*3;
    f.fillStyle=mx(cols[j],r()>.5?'#000000':'#ffffff',.2+r()*.2);f.globalAlpha=.85;f.beginPath();f.ellipse(px,y,rz*1.25,rz*.8,rot,0,TAU);f.fill();
    f.globalAlpha=.5;f.strokeStyle='rgba(0,0,0,.6)';f.lineWidth=.9;f.stroke();f.strokeStyle='rgba(255,255,255,.22)';f.beginPath();f.ellipse(px-rz*.1,y-rz*.12,rz*1.1,rz*.66,rot,3.6,5.2);f.stroke();f.globalAlpha=1}}
  // üledékes csíkok vízfolyása: nedves sötét sávok a rétegek alatt
  for(let i=0;i<5;i++){const j=1+(r()*5|0),px=r()*TW,y=bnd(j,px)+2,l=22+r()*40,wd=2.5+r()*3,g=f.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(10,18,30,.34)');g.addColorStop(1,'rgba(10,18,30,0)');f.fillStyle=g;f.fillRect(px-wd/2,y,wd,l);f.fillStyle='rgba(150,190,230,.07)';f.fillRect(px-wd/2,y,1,l*.7)}
  // repedések
  for(let i=0;i<7;i++){let px=r()*TW,y=bnd(1+(r()*4|0),px),n=4+(r()*5|0);const pts=[[px,y]];for(let k=0;k<n;k++){px+=(r()-.5)*14;y+=6+r()*12;pts.push([px,y])}
   for(const[dx,c,wd]of[[0,'rgba(0,0,0,.6)',1.1],[1.2,'rgba(255,255,255,.09)',.8]]){f.strokeStyle=c;f.lineWidth=wd;f.beginPath();pts.forEach((p,k)=>k?f.lineTo(p[0]+dx,p[1]):f.moveTo(p[0]+dx,p[1]));f.stroke()}}
  // egy törésvonal (vető): széles zúzott sáv + éles hasadék + húzott csíkok
  {const x0=r()*TW*.5+TW*.2,pts=[];for(let k=0;k<=14;k++)pts.push([x0+k*(h*.55/14)*.45+(r()-.5)*14,h*.1+k*h*.8/14]);
   f.strokeStyle='rgba(0,0,0,.2)';f.lineWidth=7;f.lineJoin='round';f.beginPath();pts.forEach((p,k)=>k?f.lineTo(p[0],p[1]):f.moveTo(p[0],p[1]));f.stroke();
   f.strokeStyle='rgba(0,0,0,.65)';f.lineWidth=1.3;f.beginPath();pts.forEach((p,k)=>k?f.lineTo(p[0],p[1]):f.moveTo(p[0],p[1]));f.stroke();
   f.strokeStyle='rgba(255,255,255,.1)';f.lineWidth=.8;f.beginPath();pts.forEach((p,k)=>k?f.lineTo(p[0]+3,p[1]):f.moveTo(p[0]+3,p[1]));f.stroke();
   for(let k=1;k<14;k+=2){f.strokeStyle='rgba(0,0,0,.35)';f.lineWidth=.8;f.beginPath();f.moveTo(pts[k][0]-8,pts[k][1]+4);f.lineTo(pts[k][0]+9,pts[k][1]-5);f.stroke()}}
  // kövületek: ammonit, hal, kagyló
  for(let i=0;i<5;i++){const j=2+(i%3),px=(i*.2+.07+r()*.08)*TW,t=.3+r()*.4,y=bnd(j,px)*(1-t)+bnd(j+1,px)*t,sz=7+r()*7,rot=r()*TAU;
   f.save();f.translate(px,y);f.rotate(rot);f.strokeStyle=mx(cols[j],'#ffffff',.5);f.fillStyle='rgba(0,0,0,.18)';f.globalAlpha=.55;f.lineWidth=1.1;
   if(i%3==0){f.beginPath();f.arc(0,0,sz,0,TAU);f.fill();f.beginPath();for(let a=0;a<4*Math.PI;a+=.25){const q2=a/(4*Math.PI)*sz;a?f.lineTo(Math.cos(a)*q2,Math.sin(a)*q2):f.moveTo(0,0)}f.stroke();for(let a=0;a<TAU;a+=.5){f.beginPath();f.moveTo(Math.cos(a)*sz*.55,Math.sin(a)*sz*.55);f.lineTo(Math.cos(a)*sz,Math.sin(a)*sz);f.stroke()}}
   else if(i%3==1){f.beginPath();f.ellipse(0,0,sz*1.2,sz*.45,0,0,TAU);f.stroke();f.beginPath();f.moveTo(sz*1.2,0);f.lineTo(sz*1.9,-sz*.5);f.lineTo(sz*1.9,sz*.5);f.closePath();f.stroke();f.beginPath();f.moveTo(-sz,0);f.lineTo(sz*1.1,0);for(let k=-3;k<=3;k++){f.moveTo(k*sz*.3,-sz*.35);f.lineTo(k*sz*.3,sz*.35)}f.stroke();f.beginPath();f.arc(-sz*.8,-sz*.08,1.2,0,TAU);f.stroke()}
   else{f.beginPath();f.arc(0,0,sz,Math.PI,TAU);f.closePath();f.fill();f.stroke();for(let a=-.9;a<=.9;a+=.3){f.beginPath();f.moveTo(0,0);f.lineTo(Math.sin(a)*sz,-Math.cos(a)*sz);f.stroke()}}
   f.restore()}
  // ércerek (a futó csillanáshoz a csomópontokat is feljegyezzük)
  for(let i=0;i<5;i++){const j=1+(i%5),mt=[['#ffd66a',.9],['#e8fbff',.8],['#6ae8b0',.8],['#ff9a50',.8],['#d8c8ff',.7]][i],px0=r()*TW,t0=.25+r()*.5;let px=px0,y=bnd(j,px)*(1-t0)+bnd(j+1,px)*t0,a=(r()-.5)*1.1;const pts=[[px,y]],L=70+r()*80;
   for(let d=0;d<L;d+=9){a+=(r()-.5)*.9;px+=Math.cos(a)*9;y+=Math.sin(a)*9*.7;pts.push([px,y])}
   f.lineJoin='round';f.lineCap='round';for(const[wd,c,al]of[[3.6,'rgba(0,0,0,.35)',1],[1.7,mt[0],.55],[.7,'#ffffff',.28]]){f.strokeStyle=c;f.globalAlpha=al;f.lineWidth=wd;f.beginPath();pts.forEach((p,k)=>k?f.lineTo(p[0],p[1]):f.moveTo(p[0],p[1]));f.stroke()}f.globalAlpha=1;
   if(rep==0)pts.forEach((p,k)=>{if(k%2==0&&p[0]>=0&&p[0]<TW)vein.push({x:p[0],y:p[1],c:mt[0]})})}
  // gyökerek a felső rétegben
  for(let i=0;i<7;i++){let px=r()*TW,y=0,a=Math.PI/2+(r()-.5)*.8,wd=2.6;const br=[];f.strokeStyle='#3a2616';f.lineCap='round';
   for(let k=0;k<9;k++){const nx=px+Math.cos(a)*7,ny=y+Math.sin(a)*7;f.lineWidth=wd;f.globalAlpha=.8;f.beginPath();f.moveTo(px,y);f.lineTo(nx,ny);f.stroke();f.strokeStyle='#6a4a2a';f.lineWidth=wd*.35;f.globalAlpha=.4;f.beginPath();f.moveTo(px-.8,y);f.lineTo(nx-.8,ny);f.stroke();f.strokeStyle='#3a2616';
    if(k==3||k==6)br.push([nx,ny,a+(r()>.5?.9:-.9)]);px=nx;y=ny;a+=(r()-.5)*.6;wd=Math.max(.6,wd*.84)}
   br.forEach(([bx,by,ba])=>{let qx=bx,qy=by,qa=ba,qw=wd*.9+.5;for(let k=0;k<5;k++){const nx=qx+Math.cos(qa)*5,ny=qy+Math.sin(qa)*5;f.lineWidth=qw;f.globalAlpha=.7;f.beginPath();f.moveTo(qx,qy);f.lineTo(nx,ny);f.stroke();qx=nx;qy=ny;qa+=(r()-.5)*.7;qw*=.82}})}
  f.globalAlpha=1;f.restore()}
 H.vein=vein;return{base,feat,bw,bh}}
// ---- előre renderelt sprite-ok ----
function sprites(w,h){
 const v=mk(256,256),g=v.getContext('2d'),vg=g.createRadialGradient(128,128,56,128,128,150);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.6,'rgba(4,3,2,.12)');vg.addColorStop(1,'rgba(4,3,2,.58)');g.fillStyle=vg;g.fillRect(0,0,256,256);H.vg=v;
 const gr=mk(8,128),g2=gr.getContext('2d'),gg=g2.createLinearGradient(0,0,0,128);gg.addColorStop(0,'rgba(0,0,0,.6)');gg.addColorStop(1,'rgba(0,0,0,0)');g2.fillStyle=gg;g2.fillRect(0,0,8,128);H.ao=gr; // alagútperem árnyék (fent), tükrözve lent
 const bm=mk(64,128),g3=bm.getContext('2d'),bg=g3.createLinearGradient(0,0,0,128);bg.addColorStop(0,'rgba(255,225,160,.95)');bg.addColorStop(.5,'rgba(255,215,140,.35)');bg.addColorStop(1,'rgba(255,200,120,0)');g3.fillStyle=bg;g3.beginPath();g3.moveTo(28,0);g3.lineTo(36,0);g3.lineTo(64,128);g3.lineTo(0,128);g3.closePath();g3.fill();H.beam=bm; // lámpafény-kúp
 const hl=mk(256,128),g4=hl.getContext('2d'),hg=g4.createLinearGradient(0,0,256,0);hg.addColorStop(0,'rgba(255,235,180,.9)');hg.addColorStop(.35,'rgba(255,220,150,.4)');hg.addColorStop(1,'rgba(255,200,110,0)');g4.fillStyle=hg;g4.beginPath();g4.moveTo(0,58);g4.lineTo(0,70);g4.lineTo(256,128);g4.lineTo(256,0);g4.closePath();g4.fill();H.cone=hl; // fényszóró-kúp (jobbra)
 // színkorrekció (hideg árnyék, meleg közép) + vignetta egyetlen előre számolt réteg; szemcse-minta
 const pc=mk(Math.max(2,w>>1),Math.max(2,h>>1)),g5=pc.getContext('2d'),pw=pc.width,ph=pc.height,cgg=g5.createLinearGradient(0,0,0,ph);cgg.addColorStop(0,'rgba(18,34,74,.30)');cgg.addColorStop(.38,'rgba(40,40,60,0)');cgg.addColorStop(.52,'rgba(255,150,70,.07)');cgg.addColorStop(.7,'rgba(40,30,40,0)');cgg.addColorStop(1,'rgba(10,20,50,.3)');g5.fillStyle=cgg;g5.fillRect(0,0,pw,ph);
 const vv=g5.createRadialGradient(pw/2,ph*.45,Math.min(pw,ph)*.3,pw/2,ph*.5,Math.max(pw,ph)*.78);vv.addColorStop(0,'rgba(4,3,2,0)');vv.addColorStop(1,'rgba(4,3,2,.55)');g5.fillStyle=vv;g5.fillRect(0,0,pw,ph);H.pc=pc;
 H.mkgt()}
H.mkgt=function(){const gt=mk(128,128),g6=gt.getContext('2d'),id=g6.createImageData(128,128),r6=mulberry(99);for(let i=0;i<id.data.length;i+=4){const v=r6()>.5?255:0;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=r6()*22|0}g6.putImageData(id,0,0);H.gt=gt;H.gp=null};
function ensure(w,h,dp){const q=Q(),key=w+'x'+h+'x'+dp+'x'+(q>=2?2:1)+(typeof LY!=='undefined'&&LY[3]?LY[3][4]:'');if(H.key===key)return;H.key=key;H.c=build(w,h,dp,q);sprites(w,h)}
// ---- API ----
H.bg=function(x,w,h,dp,T,off){ensure(w,h,dp);const c=H.c,sb=(off*.45)%TW,sf=off%TW;
 for(let px=-sb;px<w;px+=TW)x.drawImage(c.base,0,0,c.bw,c.bh,px,0,TW,h);
 if(Q()>=1)for(let px=-sf;px<w;px+=TW)x.drawImage(c.feat,0,0,c.bw,c.bh,px,0,TW,h);
 // lebegő szemcsék három mélységben (parallaxis): távoli apró, közeli nagy és életlen
 const n=Q()>=2?48:Q()>=1?30:14;for(let i=0;i<n;i++){const d=i%3,par=d==0?.55:d==1?1.2:1.9,sz=d==0?1:d==1?2.2:5,al=d==0?.1:d==1?.12:.05,px=(((((i*127.1)%1000)/1000)*(w+80)-off*par)%(w+80)+(w+80))%(w+80)-40,py=(((i*311.7+19)%997)/997)*h+Math.sin(T*.3+i)*3;
  x.fillStyle=i%2?`rgba(255,235,205,${al})`:`rgba(0,0,0,${al*2.2})`;if(d==2){x.beginPath();x.arc(px,py,sz,0,TAU);x.fill()}else x.fillRect(px,py,sz*1.4,sz*.8)}}
// alagútperem: ambiens árnyék a járat körül (a fal "mélysége")
H.rim=function(x,w,cy,k,nx){if(!H.ao||!Q())return;const e=2.2*k,hgt=1.3*k,end=nx-.2*k,tp=1.6*k;x.save();x.globalAlpha=.7;
 for(const dir of[-1,1]){x.save();x.translate(0,cy+dir*e);if(dir<0)x.scale(1,-1);x.drawImage(H.ao,0,0,8,128,0,0,Math.max(1,end-tp),hgt);const n=8;for(let i=0;i<n;i++){x.globalAlpha=.7*(1-(i+.5)/n);x.drawImage(H.ao,0,0,8,128,end-tp+i*tp/n,0,tp/n+.5,hgt)}x.restore()}x.restore()};
// kamera: lassú belassulás-visszatérő nagyítás (lélegzik), apró eltolás, vágás-ritmushoz kötött rázkódás
H.camBegin=function(x,w,h,T,cy,uu,hh){const z=1.025+.02*Math.sin(T*.11),q=Q(),am=q?(.45+.9*(uu>.9||uu<.05?1:.4*hh+.3)):0,sx=am*(Math.sin(T*47)*.5+Math.sin(T*29.7)*.5),sy=am*Math.sin(T*37.3)*.6,px=Math.sin(T*.07)*w*.012,py=Math.cos(T*.053)*h*.004;
 x.save();x.translate(w*.5+px+sx,cy+py+sy);x.scale(z,z);x.translate(-w*.5,-cy)};
H.camEnd=function(x){x.restore()};
// ceruzaszerű részecskék a mozgó háttér ELŐTT (csepegés, hulló törmelék) – a gép mögött
H.behind=function(x,o){const q=Q();if(!q)return;const{w,cy,k,T,off,dt,LTs}=o,ce=cy-2.1*k,fl=cy+1.9*k;
 // vízcseppek a mennyezetről (a világhoz kötötten haladnak balra)
 for(let i=0;i<4;i++){const per=2.6+i*.9,cyc=Math.floor((T+i*1.3)/per),ph=((T+i*1.3)%per),fall=.5;if(ph>fall+.6)continue;const r=(n)=>{const s=Math.sin((cyc*9.1+i*17.7+n)*12.9898)*43758.5453;return s-Math.floor(s)},x0=(.1+r(1)*.85)*w-ph*46;
  if(ph<fall){const y=ce+(fl-ce)*ph*ph/(fall*fall);x.fillStyle='rgba(190,220,245,.75)';x.fillRect(x0-.8,y-4,1.6,5);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(x0-.4,y-4,.8,2)}
  else{const u=(ph-fall)/.6;x.strokeStyle=`rgba(180,215,240,${.4*(1-u)})`;x.lineWidth=1;x.beginPath();x.ellipse(x0,fl,3+u*11,1+u*3,0,0,TAU);x.stroke()}}
 // hulló szemcsék
 if(Math.random()<dt*(q>=2?6:3)&&H.gr.length<40)H.gr.push({x:Math.random()*w,y:ce+Math.random()*4,vx:-46,vy:10,l:1,s:.6+Math.random()*1.2,c:Math.random()<.4?'255,230,190':'30,22,16'});
 H.gr=H.gr.filter(p=>{p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>fl){return false}return true});for(const p of H.gr){x.fillStyle=`rgba(${p.c},.7)`;x.fillRect(p.x,p.y,p.s,p.s*1.6)}};
// a gép után: fénykúpok, mozgó porszemek, visszaverődő meleg fény, hő-vibrálás, szikrák (additív)
H.lights=function(x,o){const q=Q(),{w,h,cy,k,T,off,dt,nx,hh,uu,LTs}=o,st=uu<.92?uu/.92:(1-uu)/.08;x.save();x.globalCompositeOperation='lighter';
 const sp=W.RSPR;if(!q){if(sp){x.globalAlpha=.4;x.drawImage(sp('255,140,50'),nx-1.9*k,cy-2.6*k,5.2*k,5.2*k)}x.restore();x.globalAlpha=1;return}
 // lámpa-fénynyalábok porszemekkel
 for(const l of LTs){const bl=1.9*k+(cy-l[1]),bwd=2.6*k;x.globalAlpha=.16;x.drawImage(H.beam,0,0,64,128,l[0]-bwd/2,l[1],bwd,bl);
  if(q>=1){x.fillStyle='rgba(255,236,190,1)';for(let m=0;m<7;m++){const sd=l[0]*.013+m*3.7,t=(T*(.05+.02*(m%3))+m*.137)%1,mxp=l[0]+(Math.sin(sd*5+T*.4+m)*.5)*bwd*.4*(.3+t),myp=l[1]+t*bl*.95;x.globalAlpha=.55*Math.sin(t*Math.PI)*(.5+.5*Math.sin(T*1.7+m*2.3));x.fillRect(mxp,myp,1.4,1.4)}}
  x.globalAlpha=1;if(sp)for(const[r,a]of[[.9*k,.2]]){x.globalAlpha=a;x.drawImage(sp('255,200,120'),l[0]-r,l[1]-r,r*2,r*2)}x.globalAlpha=1}
 // a gép fényszórója a fej felé, meleg visszaverődés az alagút falán
 const fx=nx-2.8*k,fy=cy-.4*k,fl=.9+.1*Math.sin(T*3.1);x.globalAlpha=.34*fl;x.drawImage(H.cone,0,0,256,128,fx,fy-.9*k,4.4*k,1.8*k);x.globalAlpha=1;
 if(sp){const g=hh*1.1,hot=.22+.22*st+.2*g;x.globalAlpha=Math.min(.7,hot*(.85+.15*Math.sin(T*6.2)));x.drawImage(sp('255,140,50'),nx-1.9*k,cy-2.6*k,5.2*k,5.2*k); // fúrófej előtti izzás
  x.globalAlpha=.16+.1*hh;x.drawImage(sp('255,170,80'),nx-7*k,cy-3.2*k,10*k,1.6*k);x.drawImage(sp('255,170,80'),nx-7*k,cy+1.7*k,10*k,1.6*k); // meleg visszaverődés a mennyezeten és a padlón
  x.globalAlpha=.07;x.drawImage(sp('120,170,255'),-w*.1,cy-3.5*k,w*.7,7*k);x.globalAlpha=1} // hűvös környezeti fény távolabb
 // hő-vibrálás a fej körül (olcsó: hullámzó áttetsző sávok)
 if(q>=1){x.lineWidth=2.6;x.lineCap='round';for(let i=0;i<5;i++){const bx=nx-.3*k+i*.42*k,al=(.035+.02*hh)*(.6+.4*Math.sin(T*2+i));x.strokeStyle=`rgba(255,205,150,${al})`;x.beginPath();for(let p=0;p<=10;p++){const u=p/10,yy=cy+1.6*k-u*3.8*k;p?x.lineTo(bx+Math.sin(u*9-T*4+i*1.7)*(2+u*5),yy):x.moveTo(bx,yy)}x.stroke()}}
 // szikrák a vágóéleknél
 if(q>=1){if(Math.random()<dt*(10+22*st+10*hh)*(q>=2?1:.5)&&H.sp.length<(q>=2?60:26)){const a=(Math.random()-.5)*2.4;H.sp.push({x:nx+.5*k,y:cy+(Math.random()-.5)*1.8*k,vx:-(60+Math.random()*220)*Math.cos(a*.5)-20,vy:-(Math.random()*200)+60*a,l:.35+Math.random()*.45})}
  H.sp=H.sp.filter(p=>{p.l-=dt;p.vy+=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.l>0&&p.y<cy+1.95*k});x.lineWidth=1.5;for(const p of H.sp){const a=Math.min(1,p.l*3);x.strokeStyle=`rgba(255,${150+p.l*200|0},60,${a})`;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*dt*2.4,p.y-p.vy*dt*2.4);x.stroke()}}
 // csillanó ércerek: a fény (és a lámpák) elhaladtával felvillannak
 if(q>=1&&H.vein&&H.vein.length){const sw=((T*58)%(w+500))-250,tl=W.RSPR,sf=off%TW,noTun=3.15*k;let cnt=0;
  for(let px=-sf;px<w+10&&cnt<90;px+=TW)for(const v of H.vein){const sx=px+v.x,sy=v.y;if(sx<-8||sx>w+8||Math.abs(sy-cy)<noTun)continue;cnt++;let g=Math.max(0,1-Math.abs(sx-sw)/80);for(const l of LTs){const d=Math.hypot(sx-l[0],sy-l[1])/(3.4*k);if(d<1)g=Math.max(g,(1-d)*(1-d)*.8)}
   if(g<.06)continue;x.globalAlpha=Math.min(1,g*.9);x.fillStyle=v.c;x.beginPath();x.arc(sx,sy,1.1+g*1.4,0,TAU);x.fill();if(g>.35&&q>=2){x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=.8;const L=3+g*6;x.beginPath();x.moveTo(sx-L,sy);x.lineTo(sx+L,sy);x.moveTo(sx,sy-L);x.lineTo(sx,sy+L);x.stroke()}
   if(tl){x.globalAlpha=g*.35;const r=7+g*8;x.drawImage(tl(hexc(v.c)),sx-r,sy-r,r*2,r*2)}}}
 x.restore();x.globalAlpha=1};
const hexc=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join();
// utókezelés: színkorrekció (meleg fények, hideg árnyék), szemcse, vignetta
H.post=function(x,w,h,T,cy){const q=Q();
 if(H.pc&&q){x.globalAlpha=1;x.drawImage(H.pc,0,0,w,h);x.globalAlpha=1}
 if(q>=2&&H.gt){if(!H.gp)H.gp=x.createPattern(H.gt,'repeat');if(H.gp){x.save();x.translate((Math.random()*128)|0,(Math.random()*128)|0);x.fillStyle=H.gp;x.fillRect(0,h*.18,w,h*.55);x.restore()}}};
// a fülke (mmfx) hangulata: a kijelzők fényében lebegő porszemek, finom szemcse
H.cab=function(x,w,h,T,S){const q=Q();if(!q)return;if(!H.gt)H.mkgt();const n=q>=2?46:22;x.save();x.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){const u=i*.6180339,fx=(u%1),fy=((i*.3719)%1),px=S.x+((fx*S.w*1.2+Math.sin(T*.13+i)*14+T*(2+i%4))%S.w),py=S.y-S.h*.1+((fy*S.h*1.3-T*(1.5+i%3)+S.h*3)%(S.h*1.2)),tw=.5+.5*Math.sin(T*1.3+i*2.1);
  x.globalAlpha=.35*tw;x.fillStyle=i%4?'rgba(160,255,245,1)':'rgba(255,220,150,1)';x.fillRect(px,py,1.3+(i%3)*.5,1.3+(i%3)*.5)}
 x.restore();x.globalAlpha=1;
 if(q>=2&&H.gt){if(!H.gp)H.gp=x.createPattern(H.gt,'repeat');if(H.gp){x.save();x.translate((Math.random()*128)|0,(Math.random()*128)|0);x.fillStyle=H.gp;x.fillRect(0,0,w,h);x.restore()}}};
W.HFX=H;
})(typeof window!=='undefined'?window:globalThis);
