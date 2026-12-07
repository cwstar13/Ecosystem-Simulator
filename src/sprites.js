/* =========================================================================
   3. MODELS — every animal and plant is drawn from simple shapes (no images).
   Animal sprites are 64x48 with the feet at y=44, facing right.
   To change how a species looks, edit its `model` in BIOMES.
   ========================================================================= */
const hex2=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const rgb=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const toArr=c=>Array.isArray(c)?c:c[0]==='#'?hex2(c):c.match(/[\d.]+/g).slice(0,3).map(Number);
const shade=(c,a)=>rgb(toArr(c).map(v=>clamp(v+a*255,0,255)));
function mkCanvas(w,h,fn){ const c=document.createElement('canvas'); c.width=w*2; c.height=h*2; const x=c.getContext('2d'); x.scale(2,2); x.lineJoin='round'; x.lineCap='round'; fn(x); return c; }
const E=(c,x,y,rx,ry,rot)=>{ c.beginPath(); c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,6.2832); };
function fe(c,col,x,y,rx,ry,rot,stroke){ c.fillStyle=col; E(c,x,y,rx,ry,rot); c.fill(); if(stroke){ c.strokeStyle=stroke; c.stroke(); } }
function poly(c,col,p,stroke){ c.fillStyle=col; c.beginPath(); c.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.closePath(); c.fill(); if(stroke){ c.strokeStyle=stroke; c.stroke(); } }
function ln(c,col,w,...p){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.stroke(); }
function qc(c,col,w,x0,y0,cx,cy,x1,y1){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(cx,cy,x1,y1); c.stroke(); }

function eye(c,x,y,r,col){ fe(c,col||'#141414',x,y,r,r); fe(c,'rgba(255,255,255,.85)',x+r*.35,y-r*.35,r*.38,r*.38); }
// soft light on the top of a body: gives a rounded look
function sheen(c,x,y,rx,ry){ c.save(); E(c,x,y,rx,ry); c.clip(); fe(c,'rgba(255,255,255,.16)',x-rx*.1,y-ry*.55,rx*.8,ry*.4); c.restore(); }
// vertical light-to-dark fill: light from above gives a rounded, 3D look
function vg(c,col,y0,y1,hi,lo){ const g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,shade(col,hi==null?.12:hi)); g.addColorStop(.5,shade(col,0)); g.addColorStop(1,shade(col,lo==null?-.18:lo)); return g; }
// several overlapping ellipses drawn as one shape (one outline, no seams inside)
function blobPath(c,sh){ c.beginPath(); for(const [x,y,rx,ry] of sh){ c.moveTo(x+rx,y); c.ellipse(x,y,rx,ry,0,0,6.2832); } }
function blob(c,sh,fill,out,lw){ if(out){ c.strokeStyle=out; c.lineWidth=lw*2; blobPath(c,sh); c.stroke(); } c.fillStyle=fill; blobPath(c,sh); c.fill(); }
// short fur strokes inside a shape
function fur(c,sh,col,w,n){ c.save(); blobPath(c,sh); c.clip(); c.globalAlpha=.45; c.strokeStyle=col; c.lineWidth=w; c.beginPath();
  const [x0,y0,rx,ry]=sh[0]; for(let k=0;k<n;k++){ const x=x0-rx*.9+((k*37)%100)/100*rx*1.8, y=y0-ry*.8+((k*61)%100)/100*ry*1.2; c.moveTo(x,y); c.lineTo(x-rx*.09,y+ry*.16); } c.stroke(); c.restore(); }
function drawQuad(c,m,f){
  const len=m.len||10, bh=m.bh||6, leg=m.leg||6, hd=m.head||5, sn=m.snout||3;
  const tailX=['bushy','curl','flat','thick','tuft','thin'].includes(m.tail)?len*.65:len*.2;
  const W=len*2.1+hd*1.6+sn*1.2+tailX;
  const Hh=leg+bh*2+hd*1.2+(m.neck?bh*1.3:0)+(m.antler?hd*1.8:0)+(m.ear==='xlong'?hd*2.2:m.ear==='long'?hd*1.6:hd*.6)+(m.tail==='curl'?bh*.6:0);
  const k=Math.min(48/W,40/Hh), cx=(hd*1.6+sn*1.2-tailX)/2;
  c.save(); c.translate(32-cx*k,44); c.scale(k,k);
  const col=m.c, dk=m.d||shade(col,-.25), out=shade(col,-.42), lw=1/k;
  const by=-(leg+bh*.8), legW=clamp(bh*.36,1.3,3.4), sw=(f?1:-1)*Math.min(3,leg*.3);
  const hoofed=!!(m.antler||m.horns||m.ram||m.hump||m.hoof), foot=hoofed?'#2b2520':shade(dk,-.3);
  const paw=(x)=>hoofed?fe(c,foot,x,-legW*.22,legW*.5,legW*.4):fe(c,foot,x+legW*.25,-legW*.22,legW*.62,legW*.36);
  // legs: thick upper part, thinner lower part; hind legs bend back at the hock
  const legDraw=(x,s,colL,hind)=>{ const top=by+bh*.3, ky=-leg*.42, kx=x+s*.5+(hind?-legW*.55:legW*.12), fx=x+s;
    ln(c,colL,legW*1.3,x,top,kx,ky); ln(c,colL,legW*(hoofed?.58:.82),kx,ky,fx,-legW*.25); paw(fx); };
  for(const [x,h] of [[-len*.45,1],[len*.55,0]]) legDraw(x,-sw,shade(dk,-.08),h);
  // tail
  const tx=-len*.95, ty=by-bh*.2;
  switch(m.tail){
    case 'puff': break;
    case 'thin': qc(c,dk,legW*.45,tx,ty+bh*.2,tx-len*.4,ty+bh*.8,tx-len*.75,ty+bh*.1); break;
    case 'tuft': qc(c,dk,legW*.45,tx,ty,tx-len*.5,ty+bh*.3,tx-len*.9,ty-bh*.5); fe(c,dk,tx-len*.92,ty-bh*.55,bh*.3,bh*.2); break;
    case 'short': fe(c,col,tx,ty-bh*.2,bh*.28,bh*.2,0,out); break;
    case 'bushy': { const sh=[[tx-len*.18,ty+bh*.25,len*.25,bh*.38],[tx-len*.45,ty+bh*.6,len*.3,bh*.42]]; blob(c,sh,vg(c,col,ty-bh*.2,ty+bh*1.1),out,lw);
      if(m.rings){ c.save(); blobPath(c,sh); c.clip(); c.strokeStyle=m.rings; c.lineWidth=bh*.22; for(let k=0;k<3;k++){ const xx=tx-len*(.1+k*.22); c.beginPath(); c.moveTo(xx-bh*.3,ty-bh*.2+k*bh*.2); c.lineTo(xx+bh*.3,ty+bh*1.1+k*bh*.2); c.stroke(); } c.restore(); }
      fur(c,sh,shade(col,-.15),lw*.8,7); if(m.tip) fe(c,m.tip,tx-len*.68,ty+bh*.85,bh*.27,bh*.22,.45); break; }
    case 'curl': c.lineWidth=lw; fe(c,vg(c,col,ty-bh*2.2,ty+bh*.4),tx-bh*.35,ty-bh*.9,bh*.72,bh*1.35,-.25,out); fe(c,m.b||shade(col,.15),tx-bh*.35,ty-bh*.9,bh*.35,bh*.9,-.25); break;
    case 'flat': fe(c,shade(col,-.3),tx-len*.35,ty+bh*.75,len*.42,bh*.24,.15); c.strokeStyle=shade(col,-.45); c.lineWidth=lw*.6; c.beginPath(); for(let k=-2;k<=2;k++){ c.moveTo(tx-len*.35+k*len*.1,ty+bh*.6); c.lineTo(tx-len*.35+k*len*.1,ty+bh*.9); } c.stroke(); break;
    case 'thick': poly(c,col,[tx+2,ty-bh*.3,tx+2,ty+bh*.5,tx-len*.75,ty+bh*.45],out); break;
  }
  // body: deep chest, rounded haunch and a slimmer waist
  const body=[[0,by+bh*.05,len*.95,bh*.9],[len*.5,by,len*.52,bh*1.02],[-len*.52,by-bh*.04,len*.5,bh*.97]];
  if(m.hump) body.push([len*.4,by-bh*.6,len*.5,bh*.62]);
  blob(c,body,vg(c,col,by-bh*(m.hump?1.3:1),by+bh),out,lw);
  c.save(); blobPath(c,body); c.clip();
  if(m.b) fe(c,m.b,len*.1,by+bh*.85,len*.85,bh*.42);
  fe(c,'rgba(255,255,255,.14)',len*.05,by-bh*.6,len*.8,bh*.35);
  fe(c,'rgba(0,0,0,.08)',-len*.55,by+bh*.15,len*.38,bh*.7);                 // haunch shadow
  c.restore();
  qc(c,shade(col,-.22),lw*.8,-len*.2,by-bh*.6,-len*.12,by+bh*.1,-len*.3,by+bh*.75);   // thigh line
  fur(c,body,shade(col,-.14),lw*.7,14);
  if(m.spots){ c.save(); blobPath(c,body); c.clip(); c.strokeStyle=m.spots; c.lineWidth=Math.max(lw,bh*.07);
    for(let k=0;k<22;k++){ const x=-len*1.05+((k*37)%100)/100*len*2.1, y=by-bh*.85+((k*53)%100)/100*bh*1.35, r=bh*(.12+((k*7)%5)*.012);
      c.beginPath(); c.arc(x,y,r,.3,5.6); c.stroke(); if(k%2) fe(c,m.spots,x+r*.15,y,r*.3,r*.3); } c.restore(); }
  if(m.mane) fe(c,m.mane,len*.55,by-bh*.1,len*.4,bh*.85);
  if(m.tail==='puff') fe(c,m.b||'#fff',tx+len*.05,ty-bh*.25,bh*.36,bh*.36,0,out);
  for(const [x,h] of [[-len*.62,1],[len*.42,0]]) legDraw(x,sw,dk,h);
  // neck + head
  const hx=len*.95+hd*.35, hy=by-bh*.55-(m.neck?bh*1.25:0);
  if(m.neck){ c.fillStyle=vg(c,col,hy,by); c.beginPath(); c.moveTo(len*.4,by-bh*.6); c.quadraticCurveTo(len*.75,hy-hd*.1,hx-hd*.6,hy-hd*.3); c.lineTo(hx+hd*.2,hy+hd*.6); c.quadraticCurveTo(len*.95,by-bh*.2,len*.9,by+bh*.3); c.closePath(); c.fill(); }
  c.lineWidth=lw;
  const ear=m.ear||'point';
  if(ear==='long'||ear==='xlong'){ const L=ear==='long'?hd*1.05:hd*1.45;
    fe(c,shade(col,-.12),hx-hd*.55,hy-hd*.55-L*.85,hd*.26,L,-.35,out); fe(c,col,hx-hd*.25,hy-hd*.5-L*.85,hd*.28,L,-.18,out);
    fe(c,'#e2b2aa',hx-hd*.25,hy-hd*.5-L*.85,hd*.12,L*.7,-.18); }
  const sx=hx+hd*.72+sn*.35, head=[[hx,hy,hd,hd*.82],[sx,hy+hd*.3,hd*.3+sn*.5,hd*.36]];
  blob(c,head,vg(c,col,hy-hd,hy+hd*.8),out,lw);
  if(m.snoutC){ fe(c,m.snoutC,sx+sn*.1,hy+hd*.3,hd*.22+sn*.42,hd*.32); }
  c.save(); blobPath(c,head); c.clip(); fe(c,m.b?m.b:'rgba(0,0,0,.1)',hx+hd*.3,hy+hd*.75,hd*.9,hd*.3); c.restore();   // pale chin
  fe(c,'#1b1b1b',hx+hd*.72+sn*.82,hy+hd*.17,hd*.13,hd*.11);   // nose
  eye(c,hx+hd*.32,hy-hd*.15,Math.max(.6,hd*.15));
  qc(c,shade(m.snoutC||col,-.45),Math.max(.5,hd*.06),hx+hd*.5,hy+hd*.5,hx+hd*.8,hy+hd*.62,hx+hd*.72+sn*.7,hy+hd*.52);   // mouth line
  if(ear==='point'){ poly(c,col,[hx-hd*.6,hy-hd*.42,hx-hd*.2,hy-hd*1.5,hx+hd*.15,hy-hd*.58],out); poly(c,shade(col,-.32),[hx-hd*.45,hy-hd*.55,hx-hd*.2,hy-hd*1.2,hx,hy-hd*.62]); }
  if(ear==='round'){ fe(c,col,hx-hd*.35,hy-hd*.78,hd*.34,hd*.32,0,out); fe(c,shade(col,-.25),hx-hd*.33,hy-hd*.76,hd*.17,hd*.15); }
  if(m.antler){ const a='#7a6650', w=Math.max(.9,hd*.16); ln(c,a,w*1.2,hx-hd*.1,hy-hd*.7,hx-hd*.5,hy-hd*2.4); ln(c,a,w,hx-hd*.3,hy-hd*1.5,hx+hd*.4,hy-hd*2.2); ln(c,a,w,hx-hd*.45,hy-hd*2.1,hx-hd*1.1,hy-hd*2.6); ln(c,a,w,hx-hd*.4,hy-hd*1.2,hx-hd*1.2,hy-hd*1.7); ln(c,a,w*.8,hx-hd*.48,hy-hd*2.2,hx-hd*.2,hy-hd*2.75); }
  if(m.ram){ c.strokeStyle=m.ram; c.lineWidth=hd*.42; c.beginPath(); c.arc(hx-hd*.35,hy-hd*.05,hd*.62,-2.9,1.1); c.stroke(); c.strokeStyle=shade(m.ram,-.25); c.lineWidth=lw*.6; for(let k=0;k<5;k++){ const a=-2.6+k*.7; c.beginPath(); c.moveTo(hx-hd*.35+Math.cos(a)*hd*.42,hy-hd*.05+Math.sin(a)*hd*.42); c.lineTo(hx-hd*.35+Math.cos(a)*hd*.83,hy-hd*.05+Math.sin(a)*hd*.83); c.stroke(); } }
  if(m.mask){ c.save(); blobPath(c,head); c.clip(); fe(c,m.mask,hx+hd*.35,hy-hd*.12,hd*.75,hd*.26); c.restore(); eye(c,hx+hd*.32,hy-hd*.15,Math.max(.6,hd*.15)); }
  if(m.spots){ c.save(); blobPath(c,head); c.clip(); c.fillStyle=m.spots; for(const [dx,dy] of [[-.5,-.5],[-.1,-.7],[-.6,0],[.1,-.35],[-.3,.3]]){ E(c,hx+hd*dx,hy+hd*dy,hd*.07,hd*.07); c.fill(); } c.restore(); }
  if(m.horns) ln(c,'#d8d0bc',Math.max(1,hd*.2),hx-hd*.2,hy-hd*.7,hx+hd*.1,hy-hd*1.15,hx+hd*.45,hy-hd*1.05);
  if(m.tusk) poly(c,'#f3eee0',[hx+hd*.7,hy+hd*.55,hx+hd*1.05,hy+hd*.1,hx+hd*.95,hy+hd*.6]);
  c.restore();
}
function drawBird(c,m,f,ground){
  const out=shade(m.c,-.4); c.lineWidth=1;
  const w=m.w||shade(m.c,-.15), head=m.head||m.c, span=(m.span||12)*1.05;
  if(ground){
    const by=-15, sw=f?2:-2;
    if(m.tailLong) poly(c,shade(m.c,-.15),[-6,by-1,-26,by-12,-24,by-6,-6,by+3],out);
    else poly(c,shade(m.c,-.15),[-7,by-2,-17,by-2,-15,by+3,-6,by+3],out);
    ln(c,'#7a6a50',1.6,-1,by+5,-3+sw,0); ln(c,'#7a6a50',1.6,2,by+5,3-sw,0);
    for(const x of [-3+sw,3-sw]){ ln(c,'#7a6a50',1,x,0,x+2.5,0); ln(c,'#7a6a50',1,x,0,x-1.5,.3); }   // toes
    fe(c,vg(c,m.c,by-6.5,by+6.5),0,by,10,6.5,0,out);
    if(m.b){ c.save(); E(c,0,by,10,6.5); c.clip(); fe(c,m.b,3,by+5,9,4); c.restore(); }
    if(m.spots){ c.fillStyle=m.spots; for(const [x,y] of [[-4,by-2],[0,by-3],[-2,by+1],[3,by-1]]) { E(c,x,y,1,1); c.fill(); } }
    fe(c,vg(c,head,by-11,by-3),9,by-7,4.6,4.4,0,out);
    if(m.crest) poly(c,head,[6,by-10,4,by-15,10,by-11]);
    sheen(c,0,by,10,6.5);
    for(let k=0;k<3;k++) qc(c,shade(m.c,-.28),.9,-5+k*3,by-3+k*.4,-2+k*3,by+1,-5+k*3,by+4);   // wing feathers
    poly(c,m.beak||'#444',[13,by-8,19,by-6.5,13,by-5.5]);
    eye(c,10.5,by-8,1.1);
    return;
  }
  const by=-24;
  // wings: a tapered, swept-back shape; up (f=0) or down (f=1)
  const wing=(col,dx,sc,stroke)=>{ const d=f?1:-1, L=span*sc; c.fillStyle=col; c.beginPath(); c.moveTo(6+dx,by);
    c.quadraticCurveTo(5+dx,by+d*L*.75,-4+dx,by+d*L); c.lineTo(-7+dx,by+d*L*.8); c.lineTo(-5+dx,by+d*L*.62); c.lineTo(-8+dx,by+d*L*.45);
    c.quadraticCurveTo(-6+dx,by+d*L*.15,-5+dx,by); c.closePath(); c.fill(); if(stroke){ c.strokeStyle=stroke; c.stroke(); c.save(); c.clip(); fe(c,shade(col,-.3),-5+dx,by+d*L*.95,7,L*.28); c.restore(); } };
  wing(shade(w,-.18),2,f?.7:.85);
  poly(c,m.tailC||w,[-8,by-1,-18,by-4,-18,by+3,-8,by+2],out);
  if(m.neckLong){ ln(c,m.c,3.2,6,by-1,13,by-8); }
  fe(c,vg(c,m.c,by-4.8,by+4.8),0,by,10,4.8,0,out);
  if(m.b){ c.save(); E(c,0,by,10,4.8); c.clip(); fe(c,m.b,2,by+4,9,3.5); c.restore(); }
  if(m.spots){ c.fillStyle=m.spots; for(const [x,y] of [[-5,by-1],[-1,by+1],[3,by-2],[-3,by+2]]) { E(c,x,y,.9,.9); c.fill(); } }
  const hx=m.neckLong?15:10.5, hy=m.neckLong?by-9:by-2.5;
  fe(c,vg(c,head,hy-4.6,hy+4.6),hx,hy,m.round?5:4.2,m.round?4.6:3.8,0,out);
  if(m.crest) poly(c,head,[hx-3,hy-2,hx-5,hy-7,hx+1,hy-3]);
  const bl=m.beakLen||3.5; poly(c,m.beak||'#e8c35a',[hx+3,hy-1.2,hx+3+bl,hy+.5,hx+3,hy+1.4]);
  eye(c,hx+1.5,hy-.8,1);
  // near wing, with a few feather lines
  wing(w,0,f?.85:1.05,out);
  { const d=f?1:-1, L=span*(f?.85:1.05); for(const t of [.35,.55,.75]) ln(c,shade(w,-.22),.8,2-t*6,by+d*L*t*.9,-3-t*3,by+d*L*(t*.9+.12)); }
}
function drawFish(c,m,f){
  const L=(m.len||9)*2.1, H=(m.h||3)*2.2, by=-16, out=shade(m.c,-.35), wig=f?3:-3;
  c.lineWidth=1;
  poly(c,shade(m.c,-.12),[-L+2,by,-L-9,by-H*.8+wig,-L-7,by+wig*.3,-L-9,by+H*.8+wig],out);
  poly(c,shade(m.c,-.15),[-L*.4,by-H*.85,L*.15,by-H*.95,L*.25,by-H*.6,-L*.5,by-H*.55]);
  if(m.spines) for(let k=0;k<7;k++){ const x=-L*.6+k*L*.18; ln(c,shade(m.stripe||m.c,-.1),1,x,by-H*.7,x-3,by-H*1.9); }
  fe(c,vg(c,m.c,by-H,by+H,-.14,.2),0,by,L,H,0,out);
  c.save(); E(c,0,by,L,H); c.clip();
  if(m.b) fe(c,m.b,0,by+H*.7,L,H*.55);
  if(m.stripe){ c.fillStyle=m.stripe; for(let k=0;k<5;k++){ c.fillRect(-L*.7+k*L*.32,by-H,L*.1,H*2); } }
  c.strokeStyle=shade(m.c,-.2); c.lineWidth=.6;   // scales
  for(let x=-L*.55;x<L*.3;x+=H*.55) for(let y=by-H*.45;y<by+H*.5;y+=H*.5){ c.beginPath(); c.arc(x,y,H*.28,-1.2,1.2); c.stroke(); }
  sheen(c,0,by,L,H);
  qc(c,'rgba(255,255,255,.35)',.6,-L*.85,by+H*.05,0,by-H*.2,L*.4,by-H*.1);   // lateral line
  c.restore();
  for(const t of [-.6,-.2,.2,.6]) ln(c,shade(m.c,-.28),.5,-L,by,-L-7,by+t*H*1.3+wig*.6);   // tail rays
  fe(c,shade(m.c,-.15),L*.2,by+H*.35,H*.55,H*.25,.5+(f?.2:-.1),out);   // side fin
  if(m.spines) for(let k=0;k<3;k++) ln(c,m.stripe||out,1,L*.1-k*4,by+H*.4,L*.1-k*4-6,by+H*1.6);
  fe(c,'#fff',L*.62,by-H*.22,H*.24,H*.24); eye(c,L*.66,by-H*.22,H*.13);
  ln(c,out,1,L*.42,by-H*.5,L*.38,by+H*.4);
}
function drawDolphin(c,m,f,shark){
  const by=-16, out=shade(m.c,-.35), wig=f?2.5:-2.5; c.lineWidth=1;
  poly(c,shade(m.c,-.1),[-22,by,-31,by-7+wig,-28,by+wig*.3,-31,by+7+wig],out);
  if(shark) poly(c,shade(m.c,-.1),[-4,by-6,2,by-20,8,by-6],out); else poly(c,shade(m.c,-.1),[-6,by-6,-2,by-16,5,by-6],out);
  fe(c,vg(c,m.c,by-8.5,by+8.5,-.08,.15),0,by,23,shark?8.5:7,shark?0:-.04,out);
  c.save(); E(c,0,by,23,shark?8.5:7); c.clip(); fe(c,m.b,2,by+6,22,4.5); c.restore();
  if(shark){ poly(c,m.c,[20,by-4,30,by+1,20,by+5],out); for(let k=0;k<3;k++) ln(c,out,1,10-k*2.5,by-3,9-k*2.5,by+3); poly(c,shade(m.c,-.1),[2,by+5,-4,by+13,8,by+6]); }
  else { fe(c,m.c,25,by+2,6,2.4,.1,out); poly(c,shade(m.c,-.1),[6,by+4,1,by+10,10,by+5]); }
  c.save(); E(c,0,by,23,shark?8.5:7); c.clip(); fe(c,'rgba(255,255,255,.15)',0,by-5,18,2.2); c.restore();
  eye(c,shark?15:16,by-2,1.15);
  if(shark) ln(c,shade(m.c,-.45),.8,24,by+3,18,by+3.6); else qc(c,shade(m.c,-.45),.8,29,by+3,24,by+3.5,19,by+1.5);   // mouth
}
function drawSeal(c,m,f){
  const by=-9, out=shade(m.c,-.35); c.lineWidth=1;
  poly(c,shade(m.c,-.15),[-18,by,-28,by-6,-27,by+3],out); poly(c,shade(m.c,-.15),[-18,by+2,-27,by+7,-22,by+8],out);
  fe(c,vg(c,m.c,by-8,by+8),0,by,20,8,0,out);
  c.save(); E(c,0,by,20,8); c.clip(); fe(c,m.b,0,by+7,20,5); c.restore();
  c.fillStyle=shade(m.c,-.2); for(const [x,y] of [[-8,by-3],[-2,by-5],[4,by-2],[-12,by+1]]){ E(c,x,y,1.3,1); c.fill(); }
  fe(c,vg(c,m.c,by-12.5,by),17,by-6,7.5,6.5,0,out); fe(c,m.b,22,by-4,3.5,2.8);
  eye(c,19,by-8,1.45); fe(c,'#222',25,by-5,1,.8);
  for(const d of [-1,0,1]) ln(c,'rgba(40,40,40,.6)',.5,24,by-3.5,29,by-3.5+d*1.6);   // whiskers
  sheen(c,0,by,20,8);
  fe(c,shade(m.c,-.1),7,by+6,6,2,.5+(f?.2:0),out);
}
function drawUpright(c,m,f){
  const out=shade(m.c,-.38); c.lineWidth=1;
  fe(c,shade(m.c,-.1),-8,-3,4,2.5,.3,out);
  fe(c,vg(c,m.c,-24,-2),0,-13,7,11,0,out);
  c.save(); E(c,0,-13,7,11); c.clip(); fe(c,m.b,3,-10,5,10); c.restore();
  fe(c,vg(c,m.c,-32,-22),2,-27,5.5,5,0,out); fe(c,m.c,-1,-31,1.8,1.6,0,out);
  fe(c,m.b,6,-25.5,2.8,2.2); fe(c,'#141414',8,-26.5,.9,.8); eye(c,3.5,-28.5,1.05);
  for(const d of [-1,1]) ln(c,'rgba(40,40,40,.5)',.45,8,-25.5,11,-25.5+d*1.2);   // whiskers
  sheen(c,0,-13,7,11);
  ln(c,shade(m.c,-.25),2,4,-17,7,-14+(f?1:0)); ln(c,shade(m.c,-.3),2.4,-3,-3,-4,0); ln(c,shade(m.c,-.3),2.4,3,-3,4,0);
  fe(c,shade(m.c,-.45),-3.5,-.3,2,1); fe(c,shade(m.c,-.45),4.8,-.3,2,1);   // feet
}
function drawTortoise(c,m,f){
  const out=shade(m.c,-.4), sw=f?1.5:-1.5; c.lineWidth=1;
  for(const x of [-10,9]) fe(c,shade(m.c,-.1),x+sw,-2,3.5,3,0,out);
  fe(c,m.c,19,-7,5,3.6,0,out); eye(c,21,-8,1); ln(c,out,.7,22,-5.6,24,-6.2);
  c.beginPath(); c.ellipse(0,-4,17,13,0,Math.PI,0); c.closePath(); c.fillStyle=vg(c,m.s,-17,-4,.18,-.15); c.fill(); c.strokeStyle=out; c.stroke();
  c.strokeStyle=shade(m.s,-.25); c.lineWidth=1.2;
  for(const [x,y] of [[-8,-9],[0,-12],[8,-9],[-4,-5],[4,-5]]){ c.beginPath(); c.arc(x,y,3.4,0,6.28); c.stroke(); }
  ln(c,shade(m.s,-.35),1.3,-16.5,-4,16.5,-4);   // shell rim
  for(const x of [-6,6]){ fe(c,shade(m.c,-.1),x-sw,-1,3.5,3,0,out); for(const t of [-1.6,0,1.6]) ln(c,'#e9e0c8',.6,x-sw+t,1.4,x-sw+t+.5,2.2); }   // claws
}
function drawLizard(c,m,f){
  const by=-5, out=shade(m.c,-.38), sw=f?2:-2; c.lineWidth=1;
  for(const [x,d] of [[-6,1],[6,-1]]) ln(c,shade(m.c,-.3),2,x,by+1,x-4*d+sw,0);
  poly(c,m.c,[-8,by-2,-28,by+1.5,-8,by+3],out);
  fe(c,vg(c,m.c,by-4,by+4),0,by,11,4,0,out);
  c.fillStyle=shade(m.c,-.2); for(const x of [-6,-2,2,6]){ E(c,x,by-1.5,1.2,1); c.fill(); }
  sheen(c,0,by,11,4);
  fe(c,vg(c,m.c,by-4,by+2),13,by-1,5.5,3.2,0,out); eye(c,15,by-2,1);
  for(const [x,d] of [[-5,1],[7,-1]]){ const fx=x+4*d-sw; ln(c,shade(m.c,-.25),2,x,by+1,fx,0); for(const t of [-1.3,0,1.3]) ln(c,shade(m.c,-.3),.6,fx,0,fx+t+.8,.4); }
}
function drawSnake(c,m,f){
  const pts=[]; for(let x=-24;x<=18;x+=2) pts.push(x,-4-Math.sin(x*.24+(f?1.4:0))*3.5);
  ln(c,shade(m.c,-.35),7.5,...pts); ln(c,m.c,5.5,...pts); c.save(); c.translate(0,-1.3); ln(c,shade(m.c,.14),1.8,...pts); c.restore(); ln(c,m.s,1.6,...pts);
  const hy=pts[pts.length-1]; fe(c,vg(c,m.c,hy-4.6,hy+2.6),21,hy-1,5.2,3.6,0,shade(m.c,-.35)); eye(c,22.5,hy-2,1);
  for(let i=2;i<pts.length-4;i+=6) ln(c,shade(m.c,-.3),.5,pts[i],pts[i+1]+1.5,pts[i]+.6,pts[i+1]+2.6);
  ln(c,'#c0303a',.9,26,hy-.5,29,hy-1.5);
}
function drawBug(c,m,f){
  const t=m.t, col=m.c||'#555', out=shade(col,-.4); c.lineWidth=1;
  if(t==='hopper'){
    fe(c,shade(col,-.15),-1,-11,11,3,-.08,out);
    fe(c,col,0,-8,13,4.2,0,out); fe(c,col,13,-9,4.8,4.4,0,out); fe(c,'#111',15,-10,1.3,1.3);
    ln(c,shade(col,-.3),1,15,-13,22,-22);
    ln(c,shade(col,-.2),2.6,-2,-7,-9+(f?1:0),-19,-15,-1);
    ln(c,shade(col,-.3),1.2,6,-5,8,0); ln(c,shade(col,-.3),1.2,10,-5,13,0);
  } else if(t==='bee'){
    const y=m.c||'#f2c230';
    fe(c,'rgba(235,245,255,.75)',-2,-26,7,4,-.5+(f?.4:0),'rgba(120,140,160,.6)'); fe(c,'rgba(235,245,255,.75)',4,-25,6,3.6,-.3+(f?.4:0),'rgba(120,140,160,.6)');
    fe(c,y,0,-14,12,8.5,0,'#3a2a10');
    c.save(); E(c,0,-14,12,8.5); c.clip(); c.fillStyle='#1d1d1d'; c.fillRect(-7,-24,3.5,20); c.fillRect(0,-24,3.5,20); c.restore();
    fe(c,'#1d1d1d',12,-14,5.5,5.5); fe(c,'#fff',14,-15,1.2,1.2);
    ln(c,'#1d1d1d',1.2,14,-19,18,-25); ln(c,'#1d1d1d',1.5,-3,-6,-5,0); ln(c,'#1d1d1d',1.5,4,-6,5,0);
  } else if(t==='butterfly'){
    const o=f?.45:1;
    c.save(); c.translate(0,-16); c.scale(1,o);
    fe(c,col,-3,-10,11,12,-.5,'#1d1d1d'); fe(c,shade(col,-.05),-1,5,8,7,.4,'#1d1d1d');
    c.strokeStyle='#1d1d1d'; c.lineWidth=1.3; for(const a of [-1.2,-.7,-.2]){ c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*-13+2,Math.sin(a)*13-4); c.stroke(); }
    c.fillStyle='#fff'; for(const [x,y] of [[-12,-17],[-9,-20],[-14,-12],[-6,10]]){ E(c,x,y,1,1); c.fill(); }
    c.restore();
    fe(c,'#1d1d1d',2,-16,9,1.8); ln(c,'#1d1d1d',.9,10,-17,15,-24); ln(c,'#1d1d1d',.9,10,-17,16,-21);
  } else if(t==='worm'){
    for(let k=0;k<11;k++){ const x=-20+k*4, y=-3-Math.sin(k*.6+(f?1:0))*2.5; fe(c,k===7?shade(col,-.15):col,x,y,3.6,3.2,0,shade(col,-.25)); }
  } else if(t==='beetle'){
    if(m.ball){ fe(c,m.ball,-17,-9,8.5,8.5,0,shade(m.ball,-.3)); c.fillStyle=shade(m.ball,-.15); for(const [x,y] of [[-19,-12],[-14,-7],[-18,-5]]){ E(c,x,y,1.4,1.2); c.fill(); } }
    for(const x of [-5,1,7]) ln(c,'#1a1a1a',1.4,x,-4,x+(f?2:-2),0);
    fe(c,vg(c,col,-15,-1,.15,-.2),0,-8,12,7,0,out); ln(c,shade(col,-.3),1,0,-15,0,-1); fe(c,'rgba(255,255,255,.25)',-3,-11,5,1.8,-.2);
    fe(c,shade(col,-.1),12,-7,4.2,3.6,0,out); ln(c,'#1a1a1a',1,14,-10,19,-14);
  } else if(t==='ant'){
    for(const x of [-2,1,4]) ln(c,shade(col,-.4),1.1,x,-6,x+(f?3:-3)-1,0);
    fe(c,col,-9,-7,7,5,0,out); fe(c,col,1,-7,4,2.8,0,out); fe(c,col,8,-8,4,3.5,0,out);
    ln(c,shade(col,-.4),1,10,-11,15,-15,18,-13);
  } else if(t==='mayfly'){
    poly(c,'rgba(230,240,250,.7)',[-1,-12,5,-12,3,-28,-6,-24],'rgba(120,130,140,.6)');
    ln(c,shade(col,-.3),.8,-10,-11,-28,-17); ln(c,shade(col,-.3),.8,-10,-10,-28,-13); ln(c,shade(col,-.3),.8,-10,-10,-27,-9);
    fe(c,col,0,-10,10,2.6,0,out); fe(c,col,11,-11,3,2.6,0,out); fe(c,'#111',12.5,-11.5,.9,.9);
    ln(c,shade(col,-.3),1,4,-8,6,-4); ln(c,shade(col,-.3),1,-2,-8,-1,-4);
  } else if(t==='cat'){
    for(let k=0;k<9;k++){ const x=-16+k*4, y=-5-Math.sin(k*.9+(f?1:0))*1.4; fe(c,col,x,y,3.6,3.6,0,shade(col,-.3)); if(m.dots){ fe(c,m.dots,x,y-2,1,1); } else fe(c,shade(col,.15),x,y-1.5,1.2,.8); ln(c,shade(col,-.3),1,x,y+3,x,0); }
    fe(c,shade(col,-.25),20,-6,3.8,3.8,0,out); fe(c,'#111',21.5,-7,.8,.8);
  } else if(t==='krill'){
    c.strokeStyle=col; c.lineWidth=6; c.beginPath(); c.arc(0,-6,12,Math.PI*1.05,Math.PI*1.95); c.stroke();
    c.strokeStyle=shade(col,-.25); c.lineWidth=1; for(let k=0;k<5;k++){ const a=Math.PI*(1.15+k*.17); ln(c,shade(col,-.2),1,Math.cos(a)*12,-6+Math.sin(a)*12,Math.cos(a)*15,-6+Math.sin(a)*15+4); }
    fe(c,'#111',11,-9,1.4,1.4); ln(c,shade(col,-.2),.8,12,-10,24,-18); ln(c,shade(col,-.2),.8,12,-10,22,-4);
    poly(c,shade(col,-.1),[-12,-7,-18,-12,-17,-3]);
  } else if(t==='crab'){
    for(const s of [-1,1]) for(let k=0;k<3;k++) ln(c,shade(col,-.2),1.6,s*(5+k*3),-6,s*(12+k*3),-1+(f&&k===1?-2:0),s*(14+k*3),0);
    fe(c,vg(c,col,-16.5,-1.5,.15,-.2),0,-9,13,7.5,0,out);
    for(const s of [-1,1]){ ln(c,shade(col,-.2),2,s*9,-11,s*14,-16); fe(c,col,s*17,-18,5.5,3.8,s*.4,out); poly(c,shade(col,-.1),[s*19,-19,s*24,-23,s*21,-17]); }
    for(const s of [-1,1]){ ln(c,shade(col,-.3),1,s*3,-15,s*4,-19); fe(c,'#111',s*4,-19.5,1.2,1.2); }
  } else if(t==='urchin'){
    c.strokeStyle=shade(col,-.2); c.lineWidth=1.1;
    for(let k=0;k<26;k++){ const a=k/26*6.283; c.beginPath(); c.moveTo(Math.cos(a)*7,-11+Math.sin(a)*7); c.lineTo(Math.cos(a)*16,-11+Math.sin(a)*14); c.stroke(); }
    fe(c,col,0,-11,8.5,8,0,out);
  } else if(t==='star'){
    c.save(); c.translate(0,-5); c.scale(1,.55); const p=[]; for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, r=k%2?7:18; p.push(Math.cos(a)*r,Math.sin(a)*r); }
    poly(c,col,p,out); c.fillStyle=shade(col,.15); for(let k=0;k<5;k++){ const a=-Math.PI/2+k*Math.PI*2/5; E(c,Math.cos(a)*9,Math.sin(a)*9,1.4,1.4); c.fill(); } c.restore();
  }
}
function drawHuman(c,m,f){
  const sk=m.skin||'#e6b896', sh=m.c||'#24365e', pa=m.pants||'#b9a37c', hr=m.hair||'#4a3626', out='rgba(20,20,30,.55)';
  const sw=f?3:-3; c.lineWidth=1;
  // legs (far one darker) and shoes
  ln(c,shade(pa,-.18),3.4,0,-17,-sw*.6,-6,-sw,-1.5); fe(c,'#2a2420',-sw+1.2,-1.2,2.4,1.2);
  ln(c,pa,3.6,.5,-17,sw*.6+.5,-6,sw+.5,-1.5); fe(c,'#2a2420',sw+1.7,-1.2,2.4,1.2);
  // far arm
  ln(c,shade(sh,-.2),2.6,-1,-29,sw*.5-1.5,-22,sw*.7-1,-17); fe(c,shade(sk,-.1),sw*.7-1,-16.5,1.3,1.3);
  // torso: shirt with a belt
  c.fillStyle=vg(c,sh,-31,-15,.15,-.2); c.beginPath(); c.roundRect(-4.6,-31,9.6,15.5,3); c.fill(); c.strokeStyle=out; c.stroke();
  c.fillStyle='#3a2a1e'; c.fillRect(-4.4,-17.2,9.2,1.4);
  poly(c,'#f2efe6',[-1,-31,1.4,-28.4,3.4,-31]);   // collar
  // neck + head
  c.fillStyle=sk; c.fillRect(-.4,-33.5,2.6,3);
  fe(c,vg(c,sk,-41,-31,.1,-.12),1.2,-36.5,4.4,4.8,0,out);
  c.fillStyle=hr; c.beginPath(); c.ellipse(.4,-38.6,4.7,3.2,-.15,Math.PI*.95,Math.PI*2.1); c.fill(); fe(c,hr,-2.6,-36.8,1.6,2.6);   // short hair
  fe(c,shade(sk,-.12),-1.6,-36.2,1,1.4);   // ear
  eye(c,3.4,-37,.7); qc(c,shade(sk,-.35),.6,5.4,-36.2,6.2,-35,5.2,-34.6);   // nose
  ln(c,shade(sk,-.4),.6,2.8,-33.4,4.4,-33.6);   // mouth
  // near arm
  ln(c,sh,2.8,1,-29,-sw*.5+1.5,-22,-sw*.7+2,-17); fe(c,sk,-sw*.7+2,-16.5,1.4,1.4);
}
function drawMonkey(c,m,f){
  const col=m.c, dk=m.d||shade(col,-.3), out=shade(col,-.45), sw=f?2:-2; c.lineWidth=1;
  qc(c,dk,2.4,-9,-15,-24,-18,-18,-33); c.strokeStyle=dk; c.lineWidth=2.2; c.beginPath(); c.arc(-15,-33,3,Math.PI*1.05,Math.PI*2.4); c.stroke();   // prehensile tail
  ln(c,shade(dk,-.12),2.6,-6,-14,-8-sw,-7,-7-sw,0); ln(c,shade(dk,-.12),2.6,7,-15,9+sw,-7,8+sw,0);
  fe(c,vg(c,col,-22,-8),0,-15,10.5,6.5,-.12,out);
  fur(c,[[0,-15,10.5,6.5]],shade(col,-.2),.7,10);
  ln(c,dk,3,-5,-12,-4+sw,-6,-5+sw,0); ln(c,dk,3,8,-14,9-sw,-7,10-sw,0); fe(c,'#2a1a12',-5+sw,-.6,1.8,1); fe(c,'#2a1a12',10-sw,-.6,1.8,1);
  fe(c,vg(c,col,-27,-15),12,-21,5.2,5,0,out);
  fe(c,dk,12.5,-16,3.8,3); fe(c,'#3a2418',15,-20.5,3,3.2); eye(c,15.6,-21.8,.85); fe(c,shade(col,-.2),9,-23,1.4,1.6);
}
function drawSloth(c,m,f){
  const col=m.c, out=shade(col,-.4), sw=f?1:-1; c.lineWidth=1;
  if(m.ground){   // on the ground a sloth can't walk: it drags itself along with its long front claws
    const dk=shade(col,-.28);
    ln(c,dk,2.6,-7,-6,-11+sw,-.6); ln(c,dk,2.8,6,-7,11,-4.5,15-sw,-.6);                           // far-side legs
    for(const t of [-1,0,1]) qc(c,'#2a2218',.7,15-sw,-.8,16.5-sw,-1.5+t*.5,17.5-sw,-.2+t*.6);
    const body=[[-1,-7.5,11,5.4],[-8,-6.5,4.5,4]]; blob(c,body,vg(c,col,-13,-2,.1,-.15),out,1);
    fur(c,body,shade(col,-.2),.8,14); fe(c,'rgba(110,140,80,.28)',-2,-10,6,2.4);                     // algae in the fur
    fe(c,vg(c,col,-14,-5),11.5,-8.5,4.6,4.2,0,out); fe(c,'#eadfc6',13,-8,3.3,2.9);
    ln(c,'#2e231a',1.5,10.6,-9,14.8,-8.3); eye(c,13.6,-8.7,.7); fe(c,'#2a2018',15.8,-7.2,.85,.65); qc(c,'#5a4632',.55,13,-6.6,14.3,-6,15.4,-6.6);
    ln(c,shade(col,-.1),3,4,-6.5,10,-2.5,14+sw*1.5,-.6);                                            // near front arm reaching ahead
    for(const t of [-1,0,1]) qc(c,'#2a2218',.8,14+sw*1.5,-.8,15.8+sw*1.5,-1.6+t*.5,17+sw*1.5,-.2+t*.6);
    ln(c,shade(col,-.1),3,-6,-5,-9-sw,-.6);                                                          // near back leg
    return; }
  // clinging to a tree trunk (the trunk runs up through x=0 and comes from the tree drawn behind it)
  const st=f?1.2:-1.2, dk=shade(col,-.3), cl='#2a2218';
  ln(c,dk,2.6,5,-29,1,-32-st,-2.6,-31.5-st); ln(c,dk,2.6,5,-17,1,-15+st,-2.6,-15.5+st);            // far arm and leg reach round behind the trunk
  const body=[[5,-23,5.6,10]]; blob(c,body,vg(c,col,-34,-12,.1,-.15),out,1);
  fur(c,body,shade(col,-.2),.8,14); fe(c,'rgba(110,140,80,.25)',4,-26,3,5);                        // a little algae in the fur
  fe(c,vg(c,col,-40,-30),7,-35,4.6,4.3,0,out); fe(c,'#eadfc6',8.6,-34.6,3.2,2.9);                   // head turned to look out
  ln(c,'#2e231a',1.5,6,-35.6,10.6,-35.2); eye(c,9.2,-35.5,.7); fe(c,'#2a2018',11,-33.8,.8,.6); qc(c,'#5a4632',.55,8.4,-32.9,9.6,-32.3,10.8,-32.9);
  ln(c,shade(col,-.08),3,7.5,-28,3,-29+st,-1.5,-28.5+st);                                         // near arm hugging the front of the trunk
  for(const t of [-1,0,1]) qc(c,cl,.8,-1.5,-28.5+st+t*.8,-3.4,-28.2+st+t*.8,-3,-26.6+st+t*.8);    // long claws hooked round the bark
  ln(c,shade(col,-.08),3,7,-15.5,3,-13.5-st,-1.2,-13.8-st);                                        // near leg gripping lower down
  for(const t of [-1,0,1]) qc(c,cl,.8,-1.2,-13.8-st+t*.8,-3,-13.5-st+t*.8,-2.6,-12-st+t*.8);
}
function drawFrog(c,m,f){
  const col=m.c, out=shade(col,-.45), l=m.l||shade(col,-.2); c.lineWidth=1;
  ln(c,l,3,-5,-5,-11,-2,-6,-.5); fe(c,l,-4,-.6,2.6,1);                                            // folded back leg
  fe(c,vg(c,col,-14,-2,.15,-.15),0,-7,8,5.2,-.15,out);
  c.save(); E(c,0,-7,8,5.2); c.clip(); c.fillStyle=m.s; for(const [x,y,r] of [[-3,-9,1.8],[2,-10,1.5],[-5,-6,1.3],[3,-6,1.4]]){ E(c,x,y,r,r*.8); c.fill(); } c.restore();
  fe(c,vg(c,col,-14,-6),6,-10,4,3.2,0,out); fe(c,'#141414',7,-12,1.6,1.6); fe(c,'rgba(255,255,255,.8)',7.5,-12.6,.5,.5);
  ln(c,l,2.4,4,-4,6+(f?1:0),0); fe(c,l,6.8+(f?1:0),-.4,1.6,.8);
}
function drawCroc(c,m,f){
  const col=m.c, out=shade(col,-.42), sw=f?2:-2; c.lineWidth=1;
  for(const [x,d] of [[-7,1],[8,-1]]) ln(c,shade(col,-.3),2.6,x,-4,x-4*d+sw,0);
  poly(c,vg(c,col,-9,-1),[-8,-8,-31,-4,-31,-3,-8,-2],out);                                         // long tail
  fe(c,vg(c,col,-10,0,.08,-.1),0,-5,13,4.6,0,out);
  c.save(); E(c,0,-5,13,4.6); c.clip(); fe(c,m.b||shade(col,.25),0,-1.5,12,2); c.restore();
  poly(c,vg(c,col,-9,-1),[10,-7.5,28,-5.5,29,-3.5,10,-2],out);                                     // long snout
  ln(c,shade(col,-.45),.6,13,-4.5,28,-4.4); fe(c,vg(c,col,-11,-6),12,-7.2,3,2.2,0,out); eye(c,12.8,-8,.8);
  c.fillStyle=shade(col,-.3); for(let x=-26;x<10;x+=3){ E(c,x,-8.2+Math.abs(x)*.12,.9,.7); c.fill(); }          // ridged back
  for(const [x,d] of [[-5,1],[9,-1]]) ln(c,shade(col,-.22),2.8,x,-3,x+3*d-sw,0);
}
function drawModel(c,m,f,habitat){
  c.save();
  switch(m.t){
    case 'quad': drawQuad(c,m,f); break;
    default: c.translate(32,44);
      if(m.t==='bird') drawBird(c,m,f,false);
      else if(m.t==='ground') drawBird(c,m,f,true);
      else if(m.t==='fish') drawFish(c,m,f);
      else if(m.t==='dolphin') drawDolphin(c,m,f,false);
      else if(m.t==='shark') drawDolphin(c,m,f,true);
      else if(m.t==='seal') drawSeal(c,m,f);
      else if(m.t==='upright') drawUpright(c,m,f);
      else if(m.t==='human') drawHuman(c,m,f);
      else if(m.t==='monkey') drawMonkey(c,m,f);
      else if(m.t==='sloth') drawSloth(c,m,f);
      else if(m.t==='frog') drawFrog(c,m,f);
      else if(m.t==='croc') drawCroc(c,m,f);
      else if(m.t==='tortoise') drawTortoise(c,m,f);
      else if(m.t==='lizard') drawLizard(c,m,f);
      else if(m.t==='snake') drawSnake(c,m,f);
      else drawBug(c,m,f);
  }
  c.restore();
}
const animalSprites={};
function animalSprite(sp,f,flip,ground){
  const key=sp.id+'|'+f+'|'+(flip?1:0)+(ground?'|g':'');
  return animalSprites[key]||(animalSprites[key]=mkCanvas(64,48,c=>{ if(flip){ c.translate(64,0); c.scale(-1,1); } drawModel(c,ground?Object.assign({},sp.model,{ground:true}):sp.model,f,sp.habitat); }));
}

// --- plants -------------------------------------------------------------------
function drawPlant(c,p,season,b,snow){
  const G=38+(p.jungle||0), s=.55+.45*b, winter=season===3, col=p.color;
  c.translate(16,G); c.scale(s,s); c.translate(-16,-G);
  const out=shade(col,-.3); c.lineWidth=.8;
  switch(p.kind){
    case 'tree': {
      // trunk with a flared base, bark lines and main branches
      poly(c,'#5e412c',[13,G,19,G,17.4,G-2.5,17,19,15,19,14.6,G-2.5]);
      ln(c,'#4a3222',.5,15.6,G-1,15.8,21); ln(c,'#4a3222',.5,16.6,G-3,16.4,23);
      fe(c,'#7a5a40',14.6,30,.5,4);
      if(p.jungle){   // rainforest giants: buttress roots, a long bare trunk and a few vines
        for(const [d,w] of [[-1,5.5],[1,5.5],[-1,3],[1,3.4]]){ poly(c,d*w>4?'#6b4a32':'#5a3d28',[16+d*1.4,G-p.jungle*.35-2,16+d*w,G,16+d*.6,G]); }
        ln(c,'#4a3222',.5,15,G-4,15.2,G-p.jungle*.9); ln(c,'#4a3222',.5,17.2,G-2,17,G-p.jungle*.8);
        ln(c,'#4f7a32',.7,17.6,21,18.4,G-p.jungle*.6); ln(c,'#4f7a32',.6,14.4,23,13.8,G-p.jungle*.4);
        fe(c,'#5f8f3a',18.6,G-p.jungle*.6-1,1.2,.8); fe(c,'#5f8f3a',13.6,G-p.jungle*.4-1,1.1,.7); }
      if(winter && !p.evergreen){ const br=[[16,24,9,13,1.3],[16,22,23,11,1.3],[16,20,16,6,1.4],[11,16,6,9,.8],[21,14,26,9,.8],[16,12,12,5,.7],[16,11,20,4,.7],[9,13,7,7,.5],[23,11,25,5,.5]];
        for(const [x1,y1,x2,y2,w] of br) ln(c,'#5a3e2a',w,x1,y1,x2,y2);
        if(snow){ c.fillStyle='#fff'; for(const [x,y] of [[9,13],[23,11],[16,6],[12,5],[20,4]]){ E(c,x,y,1.6,.9); c.fill(); } } break; }
      ln(c,'#5e412c',1.3,16,25,11,18); ln(c,'#5e412c',1.1,16,23,21,16);
      let cc=toArr(col); if(season===2&&p.fall&&!p.evergreen) cc=p.fall; if(season===0) cc=mix(cc,[150,200,90],.35);
      // leafy canopy built from clumps: shadow underneath, lit tops, leaf texture
      const cl=[[16,19,7,4.5],[9,17,5.5,5],[23,17,5.5,5],[16,12,8,6.5],[11,9,5,4.5],[21,9,5,4.5],[16,6,4.5,3.5]];
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,-.3),x+.7,y+1.3,rx,ry);
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,-.06),x,y,rx,ry);
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,.1),x-rx*.28,y-ry*.32,rx*.55,ry*.45);
      c.save(); blobPath(c,cl); c.clip();
      c.fillStyle=shade(cc,-.24); for(let k=0;k<26;k++){ const x=5+((k*53)%23), y=4+((k*29)%18); E(c,x,y,.7,.55); c.fill(); }
      c.fillStyle=shade(cc,.2); for(let k=0;k<12;k++){ const x=7+((k*41)%17), y=4+((k*17)%10); E(c,x,y,.6,.5); c.fill(); }
      c.restore();
      if(p.fruit && b>.45){ for(const [x,y] of [[9,17],[14,15],[21,16],[24,12],[11,10],[18,8],[16,19]]){ fe(c,rgb(p.fruit),x,y,1.3,1.3); fe(c,'rgba(255,255,255,.35)',x-.4,y-.4,.4,.4); } }
      if(snow){ c.fillStyle='rgba(255,255,255,.9)'; for(const [x,y,rx] of [[16,1.6,4],[11,5,3.5],[21,5,3.5]]){ E(c,x,y,rx,1.2); c.fill(); } }
      break; }
    case 'pine': {
      poly(c,'#5e412c',[14.8,G,17.2,G,16.7,26,15.3,26]);
      const pc=toArr(col);
      for(let k=0;k<4;k++){ const y=33-k*7, w=12-k*2.6, h=11;
        // each tier droops, with a jagged lower edge of needle tips
        const pts=[16,y-h, 16+w,y]; for(let j=1;j<8;j++){ pts.push(16+w-j*w/4, y-(j%2?2:0)); } pts.push(16-w,y);
        const g=c.createLinearGradient(16-w,0,16+w,0); g.addColorStop(0,shade(pc,.08)); g.addColorStop(.5,shade(pc,-.02)); g.addColorStop(1,shade(pc,-.22));
        poly(c,g,pts,shade(pc,-.35));
        ln(c,shade(pc,-.28),.5,16,y-h+2,16-w*.55,y-1.5); ln(c,shade(pc,-.28),.5,16,y-h+2,16+w*.5,y-1.5);
        if(snow) poly(c,'#f4f7fa',[16-w*.5,y-5.5,16+w*.42,y-5.8,16,y-h]); }
      break; }
    case 'berry': case 'shrub': {
      const cc=winter&&!p.evergreen?[120,100,70]:toArr(col);
      if(winter&&!p.evergreen){ for(const [x,y] of [[7,27],[10,23],[14,21],[18,21],[22,23],[25,27],[12,26],[20,26]]){ ln(c,'#6a5040',.9,16,G,x,y); ln(c,'#6a5040',.5,(16+x)/2,(G+y)/2,x+(x<16?-2:2),(G+y)/2-3); }
        if(snow){ c.fillStyle='#fff'; for(const [x,y] of [[10,23],[18,21],[22,23]]){ E(c,x,y,1.4,.7); c.fill(); } } break; }
      const cl=[[16,32,8.5,5.5],[10,33,6,4.5],[22,33,6,4.5],[13,28,5.5,4.5],[19,28,5.5,4.5]];
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,-.28),x+.6,y+1.1,rx,ry);
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,-.05),x,y,rx,ry);
      for(const [x,y,rx,ry] of cl) fe(c,shade(cc,.1),x-rx*.25,y-ry*.35,rx*.5,ry*.4);
      c.save(); blobPath(c,cl); c.clip(); c.fillStyle=shade(cc,-.24); for(let k=0;k<14;k++){ E(c,6+((k*53)%20),26+((k*29)%10),.6,.5); c.fill(); } c.restore();
      if(p.fruit && (season===1||season===2) && b>.45){ for(const [x,y] of [[11,30],[18,27],[21,32],[14,34],[24,29],[8,33]]){ fe(c,rgb(p.fruit),x,y,1.5,1.5); fe(c,'rgba(255,255,255,.5)',x-.5,y-.5,.45,.45); } }
      if(snow){ c.fillStyle='#fff'; E(c,16,25.5,7,1.8); c.fill(); }
      break; }
    case 'flower': {
      if(winter) return false;
      if(p.tall){ ln(c,'#4f7a32',1.6,16,G,16,12); fe(c,'#5f8f3a',12,26,4,1.8,.5); fe(c,'#5f8f3a',20,22,4,1.8,-.5);
        c.fillStyle=rgb(col); for(let k=0;k<10;k++){ const a=k/10*6.283; E(c,16+Math.cos(a)*5,11+Math.sin(a)*5,2.4,1.3,a); c.fill(); } fe(c,'#5a3a1a',16,11,3.6,3.6); break; }
      for(const [x,h] of [[11,16],[16,22],[21,14]]){ ln(c,'#4f7a32',1.1,x,G,x+(x-16)*.2,G-h); }
      for(const [x,h] of [[11,16],[16,22],[21,14]]){ const X=x+(x-16)*.2, Y=G-h; c.fillStyle=rgb(col); for(let k=0;k<5;k++){ const a=k/5*6.283; E(c,X+Math.cos(a)*2.2,Y+Math.sin(a)*2.2,1.7,1.7); c.fill(); } fe(c,season===0||season===1?'#f4c430':'#7a5a2a',X,Y,1.3,1.3); }
      break; }
    case 'fern': {
      if(winter) return false;
      for(const a of [-1,-.5,0,.5,1]){ const x1=16+a*6, y1=G-18, x2=16+a*14, y2=G-14+Math.abs(a)*4, cl=rgb(mix(toArr(col),[0,0,0],Math.abs(a)*.12));
        qc(c,cl,1,16,G,x1,y1,x2,y2); c.strokeStyle=cl; c.lineWidth=.8; c.beginPath();
        for(let t=.25;t<.95;t+=.1){ const u=1-t, px=u*u*16+2*u*t*x1+t*t*x2, py=u*u*G+2*u*t*y1+t*t*y2, l=3*(1-t)+.8; c.moveTo(px-l*.7,py-l*.5); c.lineTo(px,py); c.lineTo(px+l*.7,py-l*.5); } c.stroke(); }
      break; }
    case 'cactus': {
      const C=rgb(col);
      c.fillStyle=C; c.strokeStyle=out; c.lineWidth=.9;
      const rr=(x,y,w,h)=>{ const g=c.createLinearGradient(x,0,x+w,0); g.addColorStop(0,shade(col,.12)); g.addColorStop(.45,C); g.addColorStop(1,shade(col,-.22)); c.fillStyle=g; c.beginPath(); c.roundRect(x,y,w,h,w/2); c.fill(); c.stroke(); };
      rr(13,6,6,G-6); rr(6,16,4.5,11); rr(8,24,6,3.5); rr(21.5,12,4.5,11); rr(18,20,6,3.5);
      for(const x of [14.6,16,17.4]) ln(c,shade(col,-.2),.5,x,8,x,G-1);
      c.fillStyle='rgba(250,245,225,.8)'; for(let k=0;k<14;k++){ c.fillRect(13+((k*7)%7),8+((k*13)%28),.5,.5); }
      if(season===0){ fe(c,'#f8f4ea',16,6,2.4,1.6); }
      break; }
    case 'pear': {
      const C=rgb(col);
      fe(c,C,16,30,6.5,8,0,out); fe(c,C,10,20,4.8,6,-.45,out); fe(c,C,22,19,4.8,6,.45,out);
      c.fillStyle=shade(col,.2); for(const [x,y] of [[14,28],[18,32],[10,20],[22,18],[16,25]]){ E(c,x,y,.6,.6); c.fill(); }
      if((season===1||season===2)&&b>.4){ c.fillStyle=rgb(p.fruit); for(const [x,y] of [[8,13.5],[12,13],[21,12.5],[25,13.5]]){ E(c,x,y,1.6,2); c.fill(); } }
      break; }
    case 'kelp': {
      c.lineWidth=1.8; c.strokeStyle=rgb(col);
      for(const [x,w] of [[12,-5],[16,4],[20,-3]]){ c.beginPath(); c.moveTo(x,G); c.bezierCurveTo(x+w,G-12,x-w,G-24,x+w*.5,G-34); c.stroke(); c.fillStyle=shade(col,.1); for(let k=1;k<4;k++){ E(c,x+(k%2?w*.4:-w*.4),G-k*9,2.4,1.2,.6); c.fill(); } }
      break; }
    case 'palm': {
      c.strokeStyle='#7a6450'; c.lineWidth=1.8; c.beginPath(); c.moveTo(15,G); c.quadraticCurveTo(13,G-16,17,9); c.stroke();
      c.strokeStyle='rgba(60,45,30,.5)'; c.lineWidth=.5; for(let y=G-3;y>12;y-=3){ c.beginPath(); c.moveTo(13.4,y); c.lineTo(16,y-.4); c.stroke(); }
      const pc=toArr(col);
      for(const [ex,ey,cx,cy] of [[3,14,8,4],[29,15,25,3],[6,20,9,10],[27,21,24,10],[11,5,13,2],[22,5,20,1]]){
        c.strokeStyle=rgb(shade(pc,-.15)); c.lineWidth=1.2; c.beginPath(); c.moveTo(17,9); c.quadraticCurveTo(cx,cy,ex,ey); c.stroke();
        c.strokeStyle=rgb(pc); c.lineWidth=.8; c.beginPath(); for(let t=.2;t<1;t+=.12){ const u=1-t, px=u*u*17+2*u*t*cx+t*t*ex, py=u*u*9+2*u*t*cy+t*t*ey; c.moveTo(px,py); c.lineTo(px+(ex<17?-1:1)*.6,py+2.6); } c.stroke(); }
      if(p.fruit && b>.45){ c.fillStyle=rgb(p.fruit); for(const [x,y] of [[15,12],[17,13],[19,12],[16,14],[18,14.5]]){ E(c,x,y,1.1,1.1); c.fill(); } }
      break; }
    case 'lily': {
      const pc=toArr(col);
      for(const [x,y,rx] of [[11,G-5,9],[22,G-3,7]]){
        c.fillStyle=rgb(shade(pc,-.25)); c.beginPath(); c.ellipse(x,y+.6,rx,rx*.38,0,0,6.283); c.fill();
        c.fillStyle=rgb(pc); c.beginPath(); c.moveTo(x,y); c.ellipse(x,y,rx,rx*.36,0,.25,6.03); c.closePath(); c.fill();
        c.strokeStyle=rgb(shade(pc,.15)); c.lineWidth=.4; c.beginPath(); for(let a=.5;a<6;a+=.7){ c.moveTo(x,y); c.lineTo(x+Math.cos(a)*rx*.85,y+Math.sin(a)*rx*.3); } c.stroke(); }
      if(b>.5 && season!==3){ fe(c,'#f4e8ee',13,G-8,2.6,1.8); fe(c,'#e98fb0',13,G-8.6,1.4,1); }
      break; }
    case 'cane': {
      for(const x of [10,16,22]){ ln(c,'#8a5a4a',1.4,x,G,x+1,G-26); }
      c.fillStyle=rgb(col); for(const [x,y] of [[8,20],[13,14],[19,17],[24,12],[11,28],[21,26],[16,9]]){ E(c,x,y,3.6,2.6,.3); c.fill(); }
      break; }
    default: return false;
  }
  return true;
}
const plantSprites={};
function plantSprite(p,season,bb,snow){
  const key=p.id+'|'+season+'|'+bb+'|'+(snow?1:0);
  if(key in plantSprites) return plantSprites[key];
  let ok=true; const cv=mkCanvas(32,40+(p.jungle||0),c=>{ ok=drawPlant(c,p,season,bb/2,snow); });
  return plantSprites[key]=ok?cv:null;
}
const mushroom=mkCanvas(16,16,c=>{ ln(c,'#efe6d6',2.2,8,15,8,9); c.fillStyle='#b5562e'; c.beginPath(); c.ellipse(8,9,6,4.5,0,Math.PI,0); c.fill(); c.fillStyle='#f4ead8'; for(const [x,y] of [[5,7],[9,6],[11,8]]){ E(c,x,y,.8,.8); c.fill(); } });
const PLANT_ICON={grass:'grass',algae:'algae'};
function iconFor(d){
  if(d.type==='animal') return animalSprite(d,0,false).toDataURL();
  if(d.type==='microbe') return mushroom.toDataURL();
  const s=plantSprite(d,1,2,false);
  if(s) return s.toDataURL();
  return mkCanvas(32,40,c=>{ c.strokeStyle=rgb(d.color); c.lineWidth=2; if(d.kind==='algae'){ c.fillStyle=rgb(d.color); for(const [x,y] of [[10,26],[16,22],[21,28],[14,32],[22,20]]){ E(c,x,y,2.6,2.6); c.fill(); } } else for(const x of [8,12,16,20,24]){ c.beginPath(); c.moveTo(x,38); c.quadraticCurveTo(x+2,28,x+(x-16)*.4,18+Math.abs(x-16)); c.stroke(); } }).toDataURL();
}
