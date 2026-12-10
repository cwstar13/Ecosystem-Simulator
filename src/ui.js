/* =========================================================================
   4. DRAWING THE WORLD (2.5D) AND THE INTERFACE
   ========================================================================= */
const $=id=>document.getElementById(id);
const dpr=Math.min(2,window.devicePixelRatio||1);
const CW=12;               // cell width in pixels
let TILT=true;             // 2.5D view on/off
let CY, LIFT, TOP, W, H, RS=1;   // RS: extra render scale used in full screen so it stays sharp
function setView(tilt){
  TILT=tilt; CY=tilt?8.5:12; LIFT=tilt?22:0; TOP=tilt?34:14; W=COLS*CW; H=Math.ceil(TOP+ROWS*CY+10);
  const k=dpr*RS; for(const c of [cv,terrCv]){ c.width=Math.round(W*k); c.height=Math.round(H*k); }
  ctx.setTransform(k,0,0,k,0,0); tctx.setTransform(k,0,0,k,0,0);
  terrDirty=true;
}
const cv=$('world'), ctx=cv.getContext('2d');
const terrCv=document.createElement('canvas'), tctx=terrCv.getContext('2d');
const gcv=$('graph'), gctx=gcv.getContext('2d'), GW=864, GH=160;
gcv.width=GW*dpr; gcv.height=GH*dpr; gctx.setTransform(dpr,0,0,dpr,0,0);
let terrDirty=true;

// speed slider: 0..100 maps smoothly (log scale) from 0.25× to 48×; 1× = 0.25 sim ticks per frame
const spdT=v=>.0625*Math.pow(192,v/100);
let speedT=.25, paused=false, tool='inspect', painting=false, hover=null, graphMode='animals', graphRange='year', hidden=new Set(), selected=null, acc=0, frame=0;
const TOOLS=[['inspect','🔍 Inspect'],['plant','🌱 Plant'],['raise','⛰️ Mountain'],['lower','🏞️ Valley'],['rock','🪨 Rock'],['cave','🕳️ Cave'],['arch','🌉 Arch'],['litter','🗑️ Litter'],['erase','🧽 Clean up'],['fire','🔥 Fire']];
const TOOL_HINT={inspect:'Click an animal to follow it, or any spot to read its soil, water and temperature.',
  plant:'Click or drag to plant the plant chosen below on empty ground. It won\'t replace trees or other plants, and only grows where it can (land vs. water).',
  raise:'Hold and drag to build a mountain. Peaks are colder and slow animals down; very high peaks turn to rock.',
  lower:'Hold and drag to dig a valley. Dig deep enough and it fills with water: a new pond.',
  rock:'Drag to place rock. Land animals have to go around it.',
  cave:'Click to place a cave. Prey animals hiding in a cave can\'t be seen by predators.',
  arch:'Click to place a stone arch. Animals can walk under it.',
  litter:'Drag to drop litter. It slows plant growth and hurts animals that wander through it.',
  erase:'Drag to clean up litter, bones, carrion and dung, or remove rocks, caves, arches and burrows.',
  fire:'Click to start a fire. It spreads through dry plants; wet ground and rain slow it.'};

// --- geometry -----------------------------------------------------------------------
const wLift=()=>LIFT*.05+clamp(S.wlev||0,-1,1.6)*3.2;   // the water surface rises in a flood and drops in a drought
function lift(i){ const t=S.terr[i]; if(!TILT) return 0; if(t===WATER) return wLift()-(S.lowW[i]?2.4:0);   // the river runs lower below a beaver dam
  const l=S.elev[i]*LIFT+(t===ROCK?4:t===BUILD?S.bh[i]:0);
  if(t===BUILD) return l;                                       // banks just in front of water stay low, so they can't hide a narrow stream
  if(i>=COLS && S.terr[i-COLS]===WATER) return Math.min(l,Math.max(wLift(),LIFT*.05)+2.5);
  if(i>=2*COLS && S.terr[i-2*COLS]===WATER) return Math.min(l,Math.max(wLift(),LIFT*.05)+2.5+CY*.8);
  return l; }
const groundY=(x,y)=>TOP+(y+.5)*CY-lift(cellOf(clamp(x,0,COLS-.01),clamp(y,0,ROWS-.01)));
function screenToCell(sx,sy){
  const x=clamp(Math.floor(sx/CW),0,COLS-1); let y=clamp(Math.floor((sy-TOP)/CY),0,ROWS-1);
  for(let k=0;k<3;k++) y=clamp(Math.floor((sy-TOP+lift(y*COLS+x))/CY),0,ROWS-1);
  return {x,y};
}

// --- terrain (redrawn every few frames) ------------------------------------------------
const BROOF={glass:[150,188,204],brick:[112,96,98],stone:[128,124,118],house:[92,96,108],shed:[136,118,92],omni:[220,224,228]};
const BWALL={glass:[96,150,180],brick:[156,72,56],stone:[156,146,128],house:[236,232,222],shed:[150,128,96],omni:[190,186,176]};
const NOISE=new Float32Array(COLS*ROWS).map((_,i)=>{ let h=(i*2654435761)>>>0; h^=h>>>15; h=Math.imul(h,2246822519)>>>0; h^=h>>>13; return (h%1000)/1000; });
function cellColor(i){
  const B=S.B, t=S.terr[i], e=S.elev[i], winter=S.season===3;
  let c;
  if(t===WATER){
    c=mix([66,134,196],[26,72,138],Math.min(S.ldist[i],9)/9); if(S.ldist[i]===1) c=mix(c,[110,170,190],.35); c=c.map(v=>v*(.97+NOISE[i]*.06));
    const pi=S.plant[i]; if(pi>=0){ const p=S.plants[pi]; if(p.kind!=='kelp') c=mix(c,p.color,S.bio[i]*.5); }
    if((S.wlev||0)<-.3 && S.ldist[i]===1) c=mix(c,[132,110,82],clamp((-S.wlev-.3)*1.1,0,.7));   // in a drought the edges dry out into mud
    if(S.lowW[i]) c=mix(c,[128,134,112],.28);                                // shallower, muddier water below a dam
    if(frozen(i)){ c=mix(c,[206,226,240],.82); if(S.raining&&S.temp<0) c=mix(c,[244,247,250],.6); c=c.map(v=>v*(.98+NOISE[i]*.04)); }   // a frozen top layer
    return c;
  }
  const nz=NOISE[i];
  if(t===BUILD){ const k=S.blds[i], y=(i/COLS)|0, back=y>0&&S.terr[i-COLS]===BUILD&&S.pid[i-COLS]===S.pid[i];
    let r=BROOF[k]||BROOF.brick; r=r.map(v=>v*(back?1.06:.94)*(.97+nz*.06));
    if(S.baseTemp<0||(winter&&S.raining)) r=mix(r,[236,240,245],clamp(-S.baseTemp/4,0,.8));
    return r; }
  const z=S.zone[i];
  if(z>=Z_ROAD && t===LAND){ let r=z===Z_ROAD?[62,64,68]:z===Z_LOT?(/construction/.test(S.places[S.pid[i]])?[156,128,96]:[132,134,138]):z===Z_COURT?[64,124,104]:z===Z_POOL?[110,196,226]:[168,150,120];
    r=r.map(v=>v*(.96+nz*.08)); const sn=clamp(-S.baseTemp/6,0,.7)*(z===Z_ROAD?.4:1); if(sn>.05) r=mix(r,[240,244,248],sn); return r; }
  if(t===ROCK) return mix([126,120,114],[205,205,210],Math.max(0,e-.85)*3).map(v=>v*(.92+nz*.14));
  c=B.ground.map(v=>v*(.86+e*.28)*(.97+nz*.06));
  if(S.wdist[i]===1 && e<.55) c=mix(c,S.baseTemp<-6?[200,200,196]:[188,170,128],.35);
  if(e>.62) c=mix(c,[134,128,120],Math.min(1,(e-.62)*2.4));
  const det=S.det[i]; if(det>.05) c=mix(c,[112,86,58],Math.min(.45,det*.35));
  const pi=S.plant[i];
  if(pi>=0){ const p=S.plants[pi], k=p.kind;
    let pc=p.color; if(winter&&(k==='grass'||k==='flower')&&!p.invasive) pc=mix(pc,[150,130,90],.5);
    c=mix(c,pc,(k==='grass'||k==='algae'||k==='cane')?.3+.6*S.bio[i]:.3); c=c.map(v=>v*(.97+nz*.06)); }
  if(z===Z_FIELD){ c=mix(c,winter?[150,160,110]:[84,158,70],.6); c=c.map(v=>v*((i%COLS)%2?1.05:.95)); }
  if(S.moist[i]<.15 && B.water!=='oasis') c=mix(c,[200,180,130],.25);
  const snow=Math.min(.9,clamp(-S.baseTemp/6,0,.85)+Math.max(0,e-.62)*1.6*(winter?1:.4));
  if(snow>.05) c=mix(c,[240,244,248],snow);
  if(t===CAVE||t===BURROW) c=mix(c,[110,90,70],.3);
  if(S.burnt[i]>0) c=mix(c,[48,42,38],S.burnt[i]*.8);
  if(S.torn[i]>0) c=mix(c,[128,102,72],S.torn[i]*.55);                     // ground scoured by a tornado
  if(S.mud[i]>0) c=mix(c,[104,84,60],S.mud[i]*.5);                          // fresh silt left by a flood
  if(S.flood[i]) c=mix(c,S.flood[i]>2?[62,100,128]:[84,120,140],.8+S.flood[i]*.04);          // deeper flood water is darker
  if(S.scar[i]>.05 && t!==WATER) c=mix(c,[40,34,30],S.scar[i]*.45);                                 // flood water over the land
  if(TILT && t!==WATER){ const x=i%COLS; if(x>0){ const sl=(e-S.elev[i-1])*3.2; c=c.map(v=>v*(1+clamp(sl,-.35,.35))); } }
  return c;
}
// --- beaver dams and bird nests ---------------------------------------------------------------------
function drawDamWall(g,x,y,i){
  const w=CW*.66, h=CY*.55;
  g.fillStyle='#5a4128'; E(g,x,y,w,h); g.fill();                                       // mud and packed branches
  g.fillStyle='#7a5a38'; E(g,x,y-h*.35,w*.92,h*.55); g.fill();
  g.lineCap='round';
  for(let k=0;k<7;k++){ const r=((i*31+k*17)%100)/100, r2=((i*13+k*41)%100)/100, a=(r-.5)*1.4+(k%2?0:Math.PI);   // sticks poking out at all angles
    g.strokeStyle=k%3?'#8b6a44':'#4b3520'; g.lineWidth=k%3?1.1:1.4; g.beginPath();
    const cx=x+(r2-.5)*w*1.3, cy=y-h*(.2+r*.5); g.moveTo(cx-Math.cos(a)*w*.55,cy-Math.sin(a)*h*.6); g.lineTo(cx+Math.cos(a)*w*.55,cy+Math.sin(a)*h*.6); g.stroke(); }
  g.lineCap='butt';
  g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x-w*.8,y+h*.75,w*1.6,1);             // a little water spilling over
}
function nestPos(n){
  const i=n.i; if(S.plant[i]<0) return null; const p=S.plants[S.plant[i]], jg=p.jungle||0;
  const w=p.kind==='tree'&&p.tall?CW*3:p.kind==='cactus'?CW*1.5:CW*2.3, bs=.55+.45*Math.round(S.bio[i]*2)/2;
  const gy=TOP+(((i/COLS)|0)+.75)*CY-lift(i), up=(p.kind==='cactus'?20:38+jg-23)*bs/32*w*(w/CW>2?1:1);
  return {x:(i%COLS+.5)*CW+w*.1*bs, y:gy-up, sy:gy+.015};
}
function drawNest(g,x,y,n){
  if(n.eggs){ const blue=n.sp&&/robin|bluebird|jay/.test(n.sp);
    for(let k=0;k<Math.min(n.eggs,4);k++){ g.fillStyle=blue?'#8fd3e8':'#f1ece0'; E(g,x-2+k*1.35,y-1.3,.95,.75); g.fill(); } }
  g.fillStyle='#6b4f30'; E(g,x,y,3.6,1.7); g.fill();                                    // the cup of woven twigs
  g.strokeStyle='#9a7a52'; g.lineWidth=.7; g.beginPath(); g.ellipse(x,y-.4,3.4,1.1,0,Math.PI*1.05,Math.PI*1.95); g.stroke();
  g.strokeStyle='#4a361f'; g.lineWidth=.5; g.beginPath(); g.moveTo(x-3.8,y+.2); g.lineTo(x-1,y+1.2); g.moveTo(x+3.6,y-.2); g.lineTo(x+.8,y+1.3); g.stroke();
}

// --- caves and stone arches ----------------------------------------------------
const rockSprites={};
function rockStyle(){ const k=S.key; return k==='desert'?{c:[188,118,76],d:[132,74,48],top:null}:k==='arctic'?{c:[132,138,146],d:[88,94,102],top:'#f4f7fa'}:k==='rainforest'?{c:[112,108,92],d:[70,68,58],top:'#4f7f36'}:k==='ocean'?{c:[150,138,120],d:[100,90,78],top:null}:{c:[140,132,120],d:[92,86,78],top:'#5f8a3c'}; }
function rockSprite(kind){
  const st=rockStyle(), key=kind+S.key; if(rockSprites[key]) return rockSprites[key];
  const C=v=>rgb(v), sh=(v,f)=>rgb(v.map(x=>clamp(x*f,0,255)));
  return rockSprites[key]=mkCanvas(64,kind==='arch'?58:46,g=>{
    if(kind==='cave'){
      const blob=(x,y,rx,ry,f)=>{ g.fillStyle=sh(st.c,f); E(g,x,y,rx,ry); g.fill(); g.strokeStyle=sh(st.d,.9); g.lineWidth=.8; g.stroke(); };
      blob(32,26,28,17,.9); blob(16,30,13,11,1); blob(48,29,14,12,.95); blob(32,16,17,12,1.08); blob(22,20,10,8,1.12); blob(42,19,10,8,1.02);   // a rocky hill
      if(st.top){ g.fillStyle=st.top; E(g,32,9,13,4.5); g.fill(); E(g,21,14,6,2.5); g.fill(); E(g,44,13,6,2.5); g.fill(); }              // moss or snow on top
      const gr=g.createRadialGradient(32,44,2,32,40,16); gr.addColorStop(0,'#050403'); gr.addColorStop(1,'#2a221c');
      g.fillStyle=gr; g.beginPath(); g.moveTo(19,45); g.quadraticCurveTo(19,25,32,24); g.quadraticCurveTo(45,25,45,45); g.closePath(); g.fill();   // the dark mouth
      g.strokeStyle=sh(st.d,.75); g.lineWidth=1.6; g.beginPath(); g.moveTo(19,45); g.quadraticCurveTo(19,25,32,24); g.quadraticCurveTo(45,25,45,45); g.stroke();
      g.fillStyle=sh(st.c,1.05); for(const [x,y,r] of [[15,43,4],[50,43,4.5],[26,45,2.2],[40,45,2.5]]){ E(g,x,y,r,r*.6); g.fill(); } }
    else {
      const body=new Path2D(); body.moveTo(6,57); body.lineTo(9,22); body.quadraticCurveTo(10,5,32,4); body.quadraticCurveTo(54,5,55,22); body.lineTo(58,57); body.lineTo(45,57);
      body.lineTo(44,32); body.quadraticCurveTo(43,17,32,17); body.quadraticCurveTo(21,17,20,32); body.lineTo(19,57); body.closePath();
      const gr=g.createLinearGradient(0,0,64,0); gr.addColorStop(0,sh(st.c,1.12)); gr.addColorStop(.6,sh(st.c,.98)); gr.addColorStop(1,sh(st.c,.78));
      g.fillStyle=gr; g.fill(body); g.strokeStyle=sh(st.d,.85); g.lineWidth=1.1; g.stroke(body);
      g.save(); g.clip(body); g.strokeStyle=sh(st.d,1.05); g.globalAlpha=.55; g.lineWidth=.8;                      // layers in the rock
      for(let y=10;y<57;y+=5.5){ g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(32,y+2.5,64,y-1); g.stroke(); } g.restore();
      if(st.top){ g.fillStyle=st.top; g.beginPath(); g.moveTo(14,9); g.quadraticCurveTo(32,1,50,9); g.quadraticCurveTo(32,6,14,9); g.fill(); } }
  }); }

// --- flames, tornado funnel and fire truck ------------------------------------
function flameShape(g,x,y,w,h,s){ g.beginPath(); g.moveTo(x-w,y); g.quadraticCurveTo(x-w*1.05,y-h*.45,x+s,y-h); g.quadraticCurveTo(x+w*1.05,y-h*.45,x+w,y); g.closePath(); g.fill(); }
function drawFlame(g,x,y,h,seed){
  const t=frame*.22+seed*1.7;
  for(let k=0;k<3;k++){ const ox=(k-1)*h*.26, hh=h*(k===1?1:.68)*(.82+.18*Math.sin(t*1.6+k*2.1)), w=h*(k===1?.3:.22), sw=Math.sin(t+k*1.3)*w*.45;
    g.fillStyle='rgba(222,62,18,.9)'; flameShape(g,x+ox,y,w,hh,sw);
    g.fillStyle='rgba(255,160,36,.95)'; flameShape(g,x+ox,y,w*.62,hh*.68,sw*.7);
    g.fillStyle='rgba(255,236,140,.95)'; flameShape(g,x+ox,y,w*.3,hh*.36,sw*.4); }
  if(h>CW){ g.fillStyle='rgba(90,90,95,.22)'; for(let k=0;k<3;k++){ const f=((frame*.02+seed*.37+k/3)%1); E(g,x+Math.sin(seed+k*2+f*3)*3,y-h*(1.05+f*1.3),3+f*5,2+f*3); g.fill(); } }   // smoke from burning trees
}
function drawTornado(g,x,gy){
  const H=TILT?96:76, t=frame;
  g.fillStyle='rgba(120,100,78,.4)'; E(g,x,gy,16,4.5); g.fill();                                     // dust kicked up at the base
  for(let k=0;k<=20;k++){ const f=k/20, yy=gy-f*H, w=3+f*f*30, wob=Math.sin(t*.35+f*6)*5*f;
    g.fillStyle=`rgba(${Math.round(98-f*30)},${Math.round(98-f*28)},${Math.round(106-f*24)},${(.86-.16*f).toFixed(2)})`; E(g,x+wob,yy,w,2.4+f*3.6); g.fill(); }
  g.fillStyle='rgba(60,62,72,.55)'; E(g,x+Math.sin(t*.35+6)*5,gy-H-3,44,9); g.fill();                  // the storm cloud it hangs from
  g.strokeStyle='rgba(225,225,232,.45)'; g.lineWidth=.8;
  for(let k=0;k<6;k++){ const f=(k+.5)/6, yy=gy-f*H, w=3+f*f*30, ph=t*.6+k; g.beginPath(); g.ellipse(x+Math.sin(t*.35+f*6)*5*f,yy,w*.8,1.6+f*2.8,0,ph%Math.PI,(ph%Math.PI)+1.6); g.stroke(); }   // swirl lines
  for(let k=0;k<22;k++){ const a=t*.45+k*2.4, f=((k*37)%22)/22, r=5+f*24; g.fillStyle=k%3===0?'#3f6a2a':k%3===1?'#5a4632':'#7a6a52';
    g.fillRect(x+Math.cos(a)*r-1,gy-f*H*.75-2+Math.sin(a)*2.5,2.4,1.8); }                                // flying debris
}
function drawTruck(g,x,gy,T){
  const face=T.face||1, flash=((frame>>3)&1)===1;
  g.save(); g.translate(x,gy); g.scale(face,1);
  g.fillStyle='rgba(0,0,0,.25)'; E(g,0,0,12.5,2.6); g.fill();
  g.fillStyle='#b8211a'; g.fillRect(-11.5,-10,16.5,8.4);                    // body
  g.fillStyle='#d42a20'; g.fillRect(5,-9,6.5,7.4);                          // cab
  g.fillStyle='#a9d6f2'; g.fillRect(6.6,-8,3.6,3);                          // windshield
  g.fillStyle='#f4f4f4'; g.fillRect(-11.5,-5.2,23,1.2);                    // stripe
  g.fillStyle='#e8c33a'; g.fillRect(-10.5,-8.6,3,2.4); g.fillRect(-6.5,-8.6,3,2.4);   // equipment lockers
  g.strokeStyle='#d8d8d8'; g.lineWidth=.8; g.beginPath(); g.moveTo(-11.5,-12); g.lineTo(4.5,-12); g.moveTo(-11.5,-10.8); g.lineTo(4.5,-10.8);
  for(let k=-10.5;k<=4;k+=2.4){ g.moveTo(k,-12); g.lineTo(k,-10.8); } g.stroke();                   // ladder on top
  g.fillStyle=flash?'#ff3b30':'#2f74ff'; g.fillRect(6,-10.8,2.2,1.5); g.fillStyle=flash?'#2f74ff':'#ff3b30'; g.fillRect(8.6,-10.8,2.2,1.5);   // flashing lights
  g.fillStyle='#1c1c1c'; for(const wx of [-7.5,-3.8,7.8]){ g.beginPath(); g.arc(wx,-1.5,1.9,0,7); g.fill(); }
  g.fillStyle='#8a8a8a'; for(const wx of [-7.5,-3.8,7.8]){ g.beginPath(); g.arc(wx,-1.5,.7,0,7); g.fill(); }
  g.restore();
  if(T.spray>=0 && T.mode!=='leave'){ const i=T.spray, fx=(i%COLS+.5)*CW, fy=TOP+(((i/COLS)|0)+.6)*CY-lift(i), sx=x-face*3, sy=gy-12, mx=(sx+fx)/2, my=Math.min(sy,fy)-18;
    g.strokeStyle='rgba(150,205,255,.85)'; g.lineWidth=1.6; g.setLineDash([3,2]); g.lineDashOffset=-frame*.8; g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(mx,my,fx,fy); g.stroke(); g.setLineDash([]);
    g.fillStyle='rgba(200,230,255,.8)'; for(let k=0;k<6;k++){ g.fillRect(fx+(R()-.5)*8,fy+(R()-.5)*5,1.3,1.3); } }   // water from the hose
}
function drawTerrain(){
  const g=tctx; g.clearRect(0,0,W,H);
  g.fillStyle=TILT?'#2a2f2a':'#222'; g.fillRect(0,0,W,H);
  const tuftD=[], tuftL=[], rip=[];   // grass blades and ripples are collected per row and drawn in one go (much faster than one by one)
  const flushRow=()=>{
    if(tuftD.length){ g.lineWidth=.9; g.strokeStyle='rgba(20,40,10,.38)'; g.beginPath(); for(let k=0;k<tuftD.length;k+=4){ g.moveTo(tuftD[k],tuftD[k+1]); g.lineTo(tuftD[k+2],tuftD[k+3]); } g.stroke();
      g.strokeStyle='rgba(235,240,190,.22)'; g.beginPath(); for(let k=0;k<tuftL.length;k+=4){ g.moveTo(tuftL[k],tuftL[k+1]); g.lineTo(tuftL[k+2],tuftL[k+3]); } g.stroke(); tuftD.length=0; tuftL.length=0; }
    if(rip.length){ g.strokeStyle='rgba(255,255,255,.35)'; g.lineWidth=1; g.beginPath(); for(let k=0;k<rip.length;k+=2){ g.moveTo(rip[k]+2,rip[k+1]); g.lineTo(rip[k]+8,rip[k+1]); } g.stroke(); rip.length=0; } };
  for(let y=0;y<ROWS;y++){ if(y) flushRow(); for(let x=0;x<COLS;x++){
    const i=y*COLS+x;
    if(S.terr[i]===BUILD){ g.fillStyle='#4e524a'; g.fillRect(x*CW,TOP+y*CY-(TILT?S.elev[i]*LIFT:0),CW+.6,CY+.6); continue; }
    const l=lift(i), y0=TOP+y*CY-l, c=cellColor(i);
    g.fillStyle=rgb(c); g.fillRect(x*CW,y0,CW+.6,CY+.6);
    if(TILT){ const lb=y<ROWS-1?lift(i+COLS):0, dl=l-lb;
      if(dl>0.3){ g.fillStyle=rgb(mix(c,[40,30,25],S.terr[i]===WATER?.25:.38)); g.fillRect(x*CW,y0+CY,CW+.6,dl+.6); } }

    const zz=S.zone[i];
    if((zz===Z_FIELD&&!/^The Beach/.test(S.places[S.pid[i]]))||zz===Z_COURT){ const p=S.pid[i]; g.strokeStyle='rgba(255,255,255,.75)'; g.lineWidth=.8; g.beginPath();
      if(x>0&&S.pid[i-1]!==p){ g.moveTo(x*CW+.5,y0); g.lineTo(x*CW+.5,y0+CY); } if(x<COLS-1&&S.pid[i+1]!==p){ g.moveTo(x*CW+CW-.5,y0); g.lineTo(x*CW+CW-.5,y0+CY); }
      if(y>0&&S.pid[i-COLS]!==p){ g.moveTo(x*CW,y0+.5); g.lineTo(x*CW+CW,y0+.5); } if(y<ROWS-1&&S.pid[i+COLS]!==p){ g.moveTo(x*CW,y0+CY-.5); g.lineTo(x*CW+CW,y0+CY-.5); } g.stroke(); }
    if(zz===Z_LOT && S.terr[i]===LAND && S.pid[i]>=0 && !/construction/.test(S.places[S.pid[i]])){ g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=.6; g.beginPath(); for(const lx of [3,6,9]){ g.moveTo(x*CW+lx,y0+1.5); g.lineTo(x*CW+lx,y0+4.5); } g.stroke(); }
    if(zz===Z_ROAD && S.terr[i]===LAND && (x+y)%2===0){ const p=S.pid[i]; if(x>0&&x<COLS-1&&S.pid[i-1]===p&&S.pid[i+1]===p){ g.fillStyle='rgba(240,220,120,.55)'; g.fillRect(x*CW+3,y0+CY/2-.4,6,.8); } }
    const t=S.terr[i], cx=x*CW+CW/2, cy=y0+CY/2;
    const pi=S.plant[i];
    if(pi>=0 && t===LAND){ const p=S.plants[pi]; if((p.kind==='grass'||p.kind==='cane') && S.bio[i]>.35){
        const h=2+S.bio[i]*3, o=(i*7)%5, bl=[[2+o,2,-1,1],[5+o*.4,3,.6,.8],[7-o*.5,3,1,1],[10-o*.3,1,-.5,.7]];
        for(const [bx,by,lean,hh] of bl){ tuftD.push(x*CW+bx,cy+by,x*CW+bx+lean,cy+by-h*hh); tuftL.push(x*CW+bx+lean*.6,cy+by-h*hh*.6,x*CW+bx+lean,cy+by-h*hh); } } }
    if(t===ROCK){ g.fillStyle='rgba(255,255,255,.14)'; g.fillRect(x*CW,y0,CW,2); if(NOISE[i]>.6){ g.strokeStyle='rgba(40,35,30,.3)'; g.lineWidth=.6; g.beginPath(); const o=(NOISE[i]-.6)*15; g.moveTo(x*CW+2+o,y0+2); g.lineTo(x*CW+4+o,y0+5); g.lineTo(x*CW+3+o,y0+7); g.stroke(); } }
    else if(t===LAND && !S.fire[i] && NOISE[i]>.9 && S.plant[i]<0){ g.fillStyle=rgb(mix(c,[90,85,80],.45)); E(g,x*CW+3+NOISE[i]*5,cy+2,1.2,.8); g.fill(); }   // pebble
    if(t===WATER && !frozen(i) && ((i*13+((frame/40)|0))%11===0)) rip.push(x*CW,cy);
    if(t===BURROW){ g.fillStyle='#8a6a48'; E(g,cx,cy+1,4.5,2.6); g.fill(); g.fillStyle='#2a1c12'; E(g,cx,cy+.5,2.4,1.4); g.fill(); }
    if(S.litter[i]>.05){ g.fillStyle='rgba(238,238,242,.95)'; g.fillRect(x*CW+2,cy+1,2.4,1.6); if(S.litter[i]>.4){ g.fillStyle='#4a8ad0'; g.fillRect(x*CW+7,cy-2,1.6,2.6); } }
    if(S.carr[i]>.15){ g.fillStyle='#7a2e22'; E(g,cx-1,cy+1,2.6,1.5); g.fill(); }
    if(S.bones[i]>.1){ g.fillStyle='#f4f1e6'; g.fillRect(x*CW+3,cy+2,5,1); g.fillRect(x*CW+3,cy+1,1,1); g.fillRect(x*CW+7,cy+3,1,1); }
    if(S.poop[i]>.15){ g.fillStyle='#5a3d22'; g.fillRect(x*CW+8,cy-2,1.6,1.6); }
    if(S.fire[i]){ g.fillStyle='rgba(70,24,12,.85)'; g.fillRect(x*CW,y0,CW+.6,CY+.6);                     // glowing embers under the flames
      for(let k=0;k<4;k++){ g.fillStyle=`rgba(255,${110+R()*110|0},30,${.6+R()*.4})`; g.fillRect(x*CW+R()*(CW-2),y0+R()*(CY-1.5),1.6,1.3); } }
    if(t===WATER && frozen(i) && NOISE[i]>.55){ g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=.6; g.beginPath(); const o=(NOISE[i]-.55)*14;
      g.moveTo(x*CW+1+o*.4,cy-1); g.lineTo(x*CW+5+o*.3,cy+1); g.lineTo(x*CW+CW-2,cy-.5); g.stroke(); }                 // cracks in the ice
    if(S.flood[i] && ((i*7+((frame/30)|0))%5===0)){ g.strokeStyle='rgba(225,240,245,.5)'; g.lineWidth=.8; g.beginPath(); g.moveTo(x*CW+2,cy+1); g.lineTo(x*CW+7,cy+1); g.stroke(); }
  } }
  flushRow();
  terrDirty=false;
}


// one cell of a campus building: roof on top, wall + windows on the front. Drawn sorted with the animals,
// so a building hides anything standing behind it.
function drawBldCell(g,i){
  const x=i%COLS, y=(i/COLS)|0, l=lift(i), y0=TOP+y*CY-l, c=cellColor(i);
  g.fillStyle=rgb(c); g.fillRect(x*CW,y0,CW+.6,CY+.6);
  if(TILT){ const below=y<ROWS-1?i+COLS:-1, lb=below>=0&&S.terr[below]===BUILD?lift(below):(TILT?S.elev[i]*LIFT:0), dl=l-lb;
    if(dl>0.3){ const k=S.blds[i], wc=BWALL[k]||BWALL.brick, top=y0+CY, h=Math.min(dl,S.bh[i]+1);
          g.fillStyle=rgb(wc.map(v=>v*(.97+NOISE[i]*.05))); g.fillRect(x*CW,top,CW+.6,dl+.6);
          g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(x*CW,top,CW+.6,1.2);                                  // eave shadow
          if(k==='glass'){ g.fillStyle='rgba(255,255,255,.7)'; for(let wx=0;wx<=CW;wx+=3) g.fillRect(x*CW+wx,top,.6,dl); g.fillStyle='rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(x*CW+(i%3)*3,top+dl); g.lineTo(x*CW+(i%3)*3+3,top); g.lineTo(x*CW+(i%3)*3+5,top); g.lineTo(x*CW+(i%3)*3+2,top+dl); g.fill();
            if(S.vis<.5){ g.fillStyle='rgba(255,215,120,.35)'; g.fillRect(x*CW,top+1,CW,dl-1); } }
          else if(k!=='omni'&&k!=='shed'){ const lit=S.vis<.5; g.fillStyle=k==='house'?'#5a6a7a':'#f2efe6';
            for(let wy=top+2.5; wy<top+h-3; wy+=4.5){ for(const wx of [2.5,7.5]){ g.fillRect(x*CW+wx-.3,wy-.3,2.6,3); g.fillStyle=lit&&((i+wy|0)%3)?'#ffd77a':'#3a4656'; g.fillRect(x*CW+wx,wy,2,2.4); g.fillStyle=k==='house'?'#5a6a7a':'#f2efe6'; } } }
          if(k==='omni'){ g.fillStyle='rgba(0,0,0,.08)'; g.fillRect(x*CW,top+dl*.5,CW+.6,dl*.5); }
    } }
  { const p=S.pid[i], ok=j=>S.terr[j]===BUILD&&S.pid[j]===p; g.strokeStyle='rgba(30,25,25,.55)'; g.lineWidth=.9; g.beginPath();
      if(x===0||!ok(i-1)){ g.moveTo(x*CW+.4,y0); g.lineTo(x*CW+.4,y0+CY); } if(x===COLS-1||!ok(i+1)){ g.moveTo(x*CW+CW-.4,y0); g.lineTo(x*CW+CW-.4,y0+CY); }
      if(y===0||!ok(i-COLS)){ g.moveTo(x*CW,y0+.4); g.lineTo(x*CW+CW,y0+.4); } g.stroke();
      if(y>0&&ok(i-COLS)&&!(y>1&&ok(i-2*COLS))){ g.fillStyle='rgba(255,255,255,.12)'; g.fillRect(x*CW,y0,CW,CY*.5); } }   // lit ridge
}

// --- food web: built from whatever is alive in the world right now ----------------------------
const WEB={sig:'',nodes:[],edges:[],hover:null};
const DEAD_ID='__dead';
function webBuild(){
  const defs=Object.values(S.def).filter(d=>present(d));
  const nodes=[], byId={};
  const add=(id,d,kind)=>{ const n={id,d,kind,lvl:kind==='plant'||kind==='dead'?0:1,x:0,y:0}; nodes.push(n); byId[id]=n; return n; };
  for(const d of defs){ if(d.type==='plant') add(d.id,d,'plant'); else if(d.type==='microbe') add(d.id,d,'microbe'); else if(d.type==='animal') add(d.id,d,'animal'); }
  const edges=[];
  const needDead=nodes.some(n=>(n.kind==='animal'&&n.d.layerDiet&&n.d.layerDiet.length)||n.kind==='microbe');
  if(needDead) add(DEAD_ID,null,'dead');
  for(const n of nodes){ if(n.kind==='microbe'){ edges.push({a:byId[DEAD_ID],b:n,t:'dead'}); continue; } if(n.kind!=='animal') continue; const sp=n.d;
    for(const pi of sp.plantDiet){ const p=S.plants[pi]; if(p&&byId[p.id]) edges.push({a:byId[p.id],b:n,t:'plant'}); }
    for(const id of sp.preyDiet) if(byId[id]&&id!==sp.id) edges.push({a:byId[id],b:n,t:'hunt'});
    if(sp.layerDiet&&sp.layerDiet.length&&byId[DEAD_ID]) edges.push({a:byId[DEAD_ID],b:n,t:'dead'}); }
  // trophic level: one above the highest food it eats (that is present)
  for(let k=0;k<8;k++) for(const e of edges){ if(e.b.kind==='animal'||e.b.kind==='microbe'){ const l=e.a.lvl+1; if(e.t==='hunt'?l>e.b.lvl:(e.b.lvl<1)) e.b.lvl=Math.min(l,6); } }
  WEB.nodes=nodes; WEB.edges=edges;
}
function webShort(n){ if(n.kind==='dead') return 'Dead matter'; if(n.kind==='microbe') return 'Fungi & bacteria'; const nm=n.d.name.replace(/\s*\(.*?\)/g,''); if(n.d.unique) return nm; const w=nm.split(/[\s-]+/); return w.length>1?w[w.length-1][0].toUpperCase()+w[w.length-1].slice(1):nm; }
function webIcon(n){ if(n.kind==='animal') return animalSprite(n.d,0,false); if(n.kind==='plant') return plantSprite(n.d,1,2,false); return null; }
function webDraw(){
  const cv=$('webCv'); if(!cv) return; const w=cv.clientWidth||400, dpr=window.devicePixelRatio||1;
  const lv=[...new Set(WEB.nodes.map(n=>n.lvl))].sort((a,b)=>a-b), rows=[];
  for(const l of lv){ const r=WEB.nodes.filter(n=>n.lvl===l).sort((a,b)=>(a.kind==='dead')-(b.kind==='dead')||a.d&&b.d&&a.d.name.localeCompare(b.d.name)); const per=Math.max(4,Math.floor((w-10)/58)); for(let k=0;k<r.length;k+=per) rows.push(r.slice(k,k+per)); }
  const RH=58, h=Math.max(60,rows.length*RH+8);
  cv.width=w*dpr; cv.height=h*dpr; cv.style.height=h+'px';
  const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,w,h);
  rows.forEach((r,ri)=>{ const y=h-8-ri*RH-RH/2; r.forEach((n,k)=>{ n.x=(k+.5)*w/r.length+(ri%2&&r.length>1?w/r.length*.12:0); n.y=y; }); });
  if(!WEB.nodes.length){ g.fillStyle='#7a857e'; g.font='12px system-ui,sans-serif'; g.fillText('Nothing alive yet.',8,30); return; }
  const hv=WEB.hover, col={plant:'#3f9a4a',hunt:'#d0453a',dead:'#8a6a45'};
  for(const e of WEB.edges){ const on=!hv||e.a===hv||e.b===hv; g.globalAlpha=hv?(on?.95:.06):.38; g.strokeStyle=col[e.t]; g.lineWidth=on&&hv?1.8:1.1;
    const x1=e.a.x, y1=e.a.y-12, cx=e.b.x, cy=e.b.y, mx=(x1+cx)/2+(x1-cx)*-.15, my=(y1+cy)/2-(Math.abs(e.a.lvl-e.b.lvl)<1?22:0);
    // stop the arrow at the edge of the eater's circle so the tip isn't hidden under it
    const ca=Math.atan2(cy-my,cx-mx), x2=cx-Math.cos(ca)*17, y2=cy-Math.sin(ca)*17, AL=hv&&on?12:10;
    const ang=Math.atan2(y2-my,x2-mx), bx=x2-Math.cos(ang)*AL*.7, by=y2-Math.sin(ang)*AL*.7;
    g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo(mx,my,bx,by); g.stroke();
    g.globalAlpha=hv?(on?1:.08):.7; g.fillStyle=col[e.t]; g.beginPath(); g.moveTo(x2,y2); g.lineTo(x2-AL*Math.cos(ang-.42),y2-AL*Math.sin(ang-.42)); g.lineTo(x2-AL*Math.cos(ang+.42),y2-AL*Math.sin(ang+.42)); g.closePath(); g.fill(); }
  g.globalAlpha=1;
  for(const n of WEB.nodes){ const dim=hv&&n!==hv&&!WEB.edges.some(e=>(e.a===hv&&e.b===n)||(e.b===hv&&e.a===n));
    g.globalAlpha=dim?.3:1;
    g.fillStyle=n===hv?'#fff3c4':n.d&&n.d.unique?'#fde2df':'#f4f1e8'; g.strokeStyle=n.d&&n.d.unique?'#d0453a':'#c9c2b0'; g.lineWidth=1; g.beginPath(); g.arc(n.x,n.y,15,0,6.283); g.fill(); g.stroke();
    const ic=webIcon(n);
    if(ic){ if(n.kind==='plant') g.drawImage(ic,n.x-10,n.y-14,20,25); else g.drawImage(ic,n.x-16,n.y-13,32,24); }
    else if(n.kind==='plant'){ const c=n.d.color?rgb(toArr(n.d.color)):'#5a9a4a'; g.strokeStyle=c; g.lineWidth=1.6;
      if(n.d.kind==='algae'){ g.fillStyle=c; for(const [dx,dy] of [[-4,2],[3,0],[0,5],[5,5],[-2,-3]]){ g.beginPath(); g.arc(n.x+dx,n.y+dy,2.6,0,6.283); g.fill(); } }
      else { g.beginPath(); for(const [dx,lean] of [[-6,-2],[-3,-1],[0,0],[3,1],[6,2]]){ g.moveTo(n.x+dx,n.y+8); g.quadraticCurveTo(n.x+dx,n.y,n.x+dx+lean*2,n.y-7+Math.abs(dx)*.5); } g.stroke(); } }
    else if(n.kind==='dead'){ g.fillStyle='#8a6a45'; for(const [dx,dy,r] of [[-5,3,5],[4,4,5],[0,-2,5]]){ g.beginPath(); g.ellipse(n.x+dx,n.y+dy,r,r*.6,dx*.1,0,6.283); g.fill(); } g.fillStyle='#c8a46a'; g.beginPath(); g.ellipse(n.x+2,n.y-3,4,2,.4,0,6.283); g.fill(); }
    else { g.fillStyle='#e9dcc4'; g.fillRect(n.x-2,n.y-2,4,9); g.fillStyle='#b5523d'; g.beginPath(); g.ellipse(n.x,n.y-3,8,5,0,Math.PI,0); g.fill(); g.fillStyle='#fff'; g.fillRect(n.x-4,n.y-6,1.5,1.5); g.fillRect(n.x+2,n.y-5,1.5,1.5); }
    g.fillStyle='#33403a'; g.font='600 9.5px system-ui,sans-serif'; g.textAlign='center'; g.fillText(webShort(n),n.x,n.y+25); g.textAlign='start'; }
  g.globalAlpha=1;
}
function webInfo(n){ if(!n){ $('webInfo').textContent=WEB.nodes.length?`${WEB.nodes.length} species, ${WEB.edges.length} feeding links.`:''; return; }
  const nm=x=>x.kind==='dead'?'dead matter':x.d.name;
  const eats=WEB.edges.filter(e=>e.b===n).map(e=>nm(e.a)), by=WEB.edges.filter(e=>e.a===n).map(e=>nm(e.b));
  $('webInfo').innerHTML=`<b>${n.kind==='dead'?'Dead matter (carrion, dung, fallen leaves)':n.d.name}</b>${n.d&&n.d.unique?' <span class="tag warn">⚠️ apex predator</span>':''}<br>`+
    (n.kind==='plant'||n.kind==='dead'?'':`Eats: ${eats.join(', ')||'nothing here right now'}. `)+`Eaten by: ${by.join(', ')||'nothing here'}.`; }
function webUpdate(force){ const sig=Object.values(S.def).filter(d=>present(d)).map(d=>d.id).join(',')+'|'+S.key;
  if(!force&&sig===WEB.sig) return; WEB.sig=sig; if(WEB.hover&&!present(WEB.hover.d||{type:'microbe'})) WEB.hover=null; webBuild(); WEB.hover=WEB.hover&&WEB.nodes.find(n=>n.id===WEB.hover.id)||null; webDraw(); webInfo(WEB.hover); }
$('webCv').onmousemove=e=>{ const r=$('webCv').getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; let best=null,bd=20;
  for(const n of WEB.nodes){ const d=Math.hypot(n.x-x,n.y-y); if(d<bd){ bd=d; best=n; } } if(best!==WEB.hover){ WEB.hover=best; webDraw(); webInfo(best); } };
$('webCv').onmouseleave=()=>{ WEB.hover=null; webDraw(); webInfo(null); };
$('webCv').onclick=()=>{ const n=WEB.hover; if(n&&n.d){ selected=n.d.id; buildSpeciesList(); } };
window.addEventListener('resize',()=>webDraw());

// --- full screen ------------------------------------------------------------------------------
const fsCard=$('worldCard'), fsBtn=$('fsBtn');
const fsNative=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsFit(){ const on=fsCard.classList.contains('fs');
  if(on){ const s=Math.min(window.innerWidth/W,window.innerHeight/H); cv.style.width=Math.floor(W*s)+'px'; cv.style.height=Math.floor(H*s)+'px'; RS=clamp(s,1,3); }
  else { cv.style.width=''; cv.style.height=''; RS=1; }
  setView(TILT); }
function fsSet(on){ fsCard.classList.toggle('fs',on); fsBtn.textContent=on?'✕ Exit full screen':'⛶ Full screen'; fsFit(); }
fsBtn.onclick=()=>{ const on=!fsCard.classList.contains('fs');
  if(on){ fsSet(true); const r=fsCard.requestFullscreen||fsCard.webkitRequestFullscreen; if(r) try{ const p=r.call(fsCard); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }   // falls back to a full-window view where real full screen isn't allowed
  else { if(fsNative()){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); } fsSet(false); } };
const fsChange=()=>{ if(!fsNative() && fsCard.classList.contains('fs')) fsSet(false); else fsFit(); };
document.addEventListener('fullscreenchange',fsChange); document.addEventListener('webkitfullscreenchange',fsChange);
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && fsCard.classList.contains('fs') && !fsNative()) fsSet(false); });
window.addEventListener('resize',()=>{ if(fsCard.classList.contains('fs')) fsFit(); });
// --- one frame -------------------------------------------------------------------------
const AIRLIFT=16;
// drawing size tweaks (doesn't change the animal's real weight)
const DRAW_SCALE={rabbit:.85,cottontail:.85,jackrabbit:.85,ahare:.85,george:1.15};

// --- campus students: just for show. They are NOT part of the simulation (animals never see or eat them).
// During the school day a few walk between the academic buildings along open ground and roads.
const STU={world:null,list:[],doors:[],last:0};
const STU_LOOKS=[['#8c1c2b','#2d3a55'],['#24365e','#b9a37c'],['#e8e4da','#2d3a55'],['#2f6b4a','#3a3a3a'],['#c9a227','#2d3a55'],['#5a6f8c','#b9a37c'],['#7a3b6e','#2b2b2b'],['#d96a2b','#3b4a66']];
const STU_SKIN=['#f1c9a5','#e0ac85','#c68c62','#8d5a3b','#5e3a24'], STU_HAIR=['#2a1d14','#4a3626','#8a5a2b','#d1b067','#141414'];
const stuSprites={};
function studentSprite(k,f,flip){ const key=k+'|'+f+'|'+(flip?1:0); if(stuSprites[key]) return stuSprites[key];
  const [sh,pa]=STU_LOOKS[k%STU_LOOKS.length], m={t:'human',c:sh,pants:pa,skin:STU_SKIN[(k*3)%5],hair:STU_HAIR[(k*7)%5]};
  return stuSprites[key]=mkCanvas(64,48,c=>{ if(flip){ c.translate(64,0); c.scale(-1,1); } c.translate(32,44); drawHuman(c,m,f);
    c.fillStyle=['#24365e','#8c1c2b','#3b3b3b','#2f6b4a'][k%4]; c.beginPath(); c.roundRect(-8.2,-30,4.4,10,1.5); c.fill(); }); }   // backpack
const walkable=i=>S.terr[i]===LAND&&S.zone[i]!==Z_POOL;
function stuInit(){ STU.world=S; STU.list=[]; STU.doors=[];
  if(S.key!=='campus') return;
  const seen={};
  for(let i=0;i<N;i++){ if(S.terr[i]!==BUILD) continue; const nm=S.places[S.pid[i]]; if(/Faculty house|Buildings & Grounds|Summe|Skate|Boathouse/.test(nm)) continue;
    const x=i%COLS, y=(i/COLS)|0;
    for(const j of [y<ROWS-1?i+COLS:-1, x>0?i-1:-1, x<COLS-1?i+1:-1]) if(j>=0&&walkable(j)){ (seen[nm]=seen[nm]||[]).push(j); } }
  STU.doors=Object.values(seen).filter(a=>a.length).map(a=>a[(a.length/2)|0]);
  for(let k=0;k<9;k++) STU.list.push({k,path:null,pi:0,x:0,y:0,wait:Math.random()*4,inside:true,ox:(Math.random()-.5)*.5,oy:(Math.random()-.5)*.3,face:1,ph:Math.random()*10});
}
function stuPath(a,b){ const prev=new Int32Array(N).fill(-1), q=[a]; prev[a]=a;
  for(let h=0;h<q.length;h++){ const i=q[h]; if(i===b) break; const x=i%COLS, y=(i/COLS)|0;
    for(const j of [x>0?i-1:-1,x<COLS-1?i+1:-1,y>0?i-COLS:-1,y<ROWS-1?i+COLS:-1]) if(j>=0&&prev[j]<0&&walkable(j)){ prev[j]=i; q.push(j); } }
  if(prev[b]<0) return null; const p=[]; for(let i=b;i!==a;i=prev[i]) p.push(i); p.push(a); return p.reverse(); }
function stuUpdate(){ const now=performance.now(), dt=Math.min(.1,(now-(STU.last||now))/1000); STU.last=now;
  if(STU.world!==S) stuInit(); if(!STU.list.length||STU.doors.length<2) return;
  const day=S.vis>.45;   // daylight: students only head out during the day
  for(const s of STU.list){
    if(s.inside){ s.wait-=paused?0:dt; if(s.wait>0||!day) continue;
      const a=STU.doors[(Math.random()*STU.doors.length)|0]; let b=a; while(b===a) b=STU.doors[(Math.random()*STU.doors.length)|0];
      const p=stuPath(a,b); if(!p){ s.wait=2; continue; } s.path=p; s.pi=0; s.inside=false; s.x=(a%COLS)+.5; s.y=((a/COLS)|0)+.5; continue; }
    if(paused) continue;
    const t=s.path[Math.min(s.pi+1,s.path.length-1)], tx=(t%COLS)+.5, ty=((t/COLS)|0)+.5, dx=tx-s.x, dy=ty-s.y, d=Math.hypot(dx,dy), v=1.4*dt;   // ~1.4 squares a second
    if(Math.abs(dx)>.01) s.face=dx>0?1:-1;
    if(d<=v){ s.x=tx; s.y=ty; s.pi++; if(s.pi>=s.path.length-1){ s.inside=true; s.wait=day?2+Math.random()*6:0; } }
    else { s.x+=dx/d*v; s.y+=dy/d*v; } s.ph+=dt*6; }
}
// The ground and everything that doesn't move (plants, buildings, caves) are only rebuilt when the
// simulation has moved on a few hours, instead of every frame. Animals, flames and the truck are drawn every frame.
let staticItems=[], lastTerrTick=-99, lastTerrFrame=-99;
function render(frac){
  if(terrDirty || (frame-lastTerrFrame>=3 && (Math.abs(S.tick-lastTerrTick)>=3 || (!paused && frame-lastTerrFrame>=24)))){
    drawTerrain(); staticItems=buildStatic(); lastTerrTick=S.tick; lastTerrFrame=frame; }
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(terrCv,0,0,W,H);
  const items=staticItems.slice();
  dynamicItems(items,frac);
  items.sort((a,b)=>a.y-b.y);
  drawItems(items);
}
function buildStatic(){
  const items=[], season=S.season, snow=S.baseTemp<0;
  for(let i=0;i<N;i++){
    if(S.dam[i]===2){ items.push({y:TOP+(((i/COLS)|0)+.7)*CY-lift(i)+.03,damw:i,x:(i%COLS+.5)*CW,gy:TOP+(((i/COLS)|0)+.7)*CY-lift(i)}); }
    const pi=S.plant[i];
    if(pi>=0){ const p=S.plants[pi]; if(p.kind==='grass'||p.kind==='algae') continue;
      const spr=plantSprite(p,season,Math.round(S.bio[i]*2),snow&&!p.aquatic); if(!spr) continue;
      const x=(i%COLS+.5)*CW, gy=TOP+(((i/COLS)|0)+.75)*CY-lift(i);
      const sz=p.kind==='tree'&&p.tall?CW*3:p.kind==='tree'||p.kind==='pine'||p.kind==='palm'?CW*2.3:p.kind==='kelp'?CW*1.6:p.kind==='cactus'||p.kind==='cane'?CW*1.5:p.kind==='flower'&&p.tall?CW*1.5:CW*1.15;
      items.push({y:gy,s:spr,x,w:sz,a:p.aquatic&&p.kind!=='lily'?.75:1,jg:p.jungle||0}); }
    else if(S.micOn && S.mic[i]>.45 && S.det[i]>.12 && S.terr[i]===LAND && (i*7)%4===0 && season!==3){
      const x=(i%COLS+.3)*CW, gy=TOP+(((i/COLS)|0)+.8)*CY-lift(i); items.push({y:gy,s:mushroom,x,w:7,a:1,sq:true}); }
    if(S.terr[i]===BUILD){ const fy=TOP+(((i/COLS)|0)+1)*CY-(TILT?S.elev[i]*LIFT:0); items.push({y:fy-.02,bld:i});
      if(S.towers && S.towers.includes(i)){ const y0=TOP+((i/COLS)|0)*CY-lift(i); items.push({y:fy-.01,tower:true,x:(i%COLS+.5)*CW,top:y0+CY*.6}); } }
    if(S.terr[i]===ARCH||S.terr[i]===CAVE){ const x=(i%COLS+.5)*CW, gy=TOP+(((i/COLS)|0)+.85)*CY-lift(i); items.push({y:gy,arch:S.terr[i]===ARCH,cave:S.terr[i]===CAVE,x}); }
  }
  items.sort((a,b)=>a.y-b.y);
  return items;
}
function dynamicItems(items,frac){
  for(const a of S.animals){
    const sp=a.sp; if(a.state==='dormant' && a!==S.follow && (sp.swarm||sp.habitat==='water')) continue;   // insects tuck into the soil; fish rest under the water
    let x=(a.px+(a.x-a.px)*frac), y=(a.py+(a.y-a.py)*frac);
    let s=clamp(9+Math.log10(a.weight*1000)*5,9,44)*(TILT?1:1.05)*(DRAW_SCALE[sp.id]||1);
    let sx=x*CW, gy=groundY(x,y);
    if(sp.habitat==='water'){   // keep fish drawn inside the visible part of their own water cell, so in a narrow stream they never look like they're on the bank
      const cx=clamp(a.x,0,COLS-.01), cy=clamp(a.y,0,ROWS-.01), col=cx|0, row=cy|0, i=row*COLS+col, wet=(X,Y)=>X<0||Y<0||X>=COLS||Y>=ROWS||S.terr[Y*COLS+X]===WATER;
      if(!wet(col-1,row)&&!wet(col+1,row)){ const len=((sp.model.len||9)*4.2+9)*s*1.45/64; if(len>CW*.95) s*=CW*.95/len; }   // a stream one cell wide: draw big fish a bit smaller so they fit between the banks
      const dw=s*1.45, dh=dw*.75, half=Math.min(CW*.42,((sp.model.len||9)*2.1+6)*dw/64*.55);
      if(!wet(col-1,row)) sx=Math.max(sx,col*CW+half); if(!wet(col+1,row)) sx=Math.min(sx,(col+1)*CW-half);
      const lw=lift(i), top=TOP+row*CY-lw, bot=TOP+(row+1)*CY-(wet(col,row+1)?lw:Math.max(lw,lift(i+COLS)));   // a raised bank in front covers the bottom of the cell
      let body=gy-dh*.18; const m=Math.min(2,(bot-top)/2);
      if(!wet(col,row+1)) body=Math.min(body,bot-m); if(!wet(col,row-1)) body=Math.max(body,top+m);
      if(bot-top<2*m+.1) body=(top+bot)/2;
      gy=body+dh*.18; }
    const moving=Math.abs(a.x-a.px)+Math.abs(a.y-a.py)>.01;
    const fly=sp.habitat==='air';
    const f=fly?(((S.tick>>1)+a.id)&1):(moving?(((S.tick)+a.id)&1):0);
    let sy=gy+(fly?.01:0); if(sp.arboreal){ const ci=cellOf(x,y); if(isTree(ci)) sy=1e6+sy; }   // hanging sloths are drawn on top so the canopy in front doesn't hide them
    if(a.atNest && a.nest){ const p=nestPos(a.nest); if(p){ items.push({y:p.sy+.02,an:a,x:p.x,gy:p.y-1.5,sz:s*.85,f:0,fly:false,onNest:true}); continue; } }   // sitting on its nest
    items.push({y:sy,an:a,x:sx,gy,sz:s,f,fly});
  }
  stuUpdate();
  for(const n of S.nests){ const p=nestPos(n); if(p) items.push({y:p.sy,nest:n,x:p.x,gy:p.y}); }
  for(const i of S.fires){ if(!S.fire[i]) continue; const p=S.plant[i]>=0?S.plants[S.plant[i]]:null, big=p&&(p.kind==='tree'||p.kind==='pine'||p.kind==='palm');
    const gy=TOP+(((i/COLS)|0)+.75)*CY-lift(i); items.push({y:gy+.02,flame:i,x:(i%COLS+.5)*CW,h:(big?CW*1.7:CW*.95)*(.65+.35*Math.min(1,S.fire[i]/4))}); }
  if(S.tornado){ const T=S.tornado, X=T.px+(T.x-T.px)*frac, Y=T.py+(T.y-T.py)*frac; items.push({y:2e6,torn:1,x:X*CW,gy:groundY(X,Y)}); }   // drawn on top of everything so trees don't hide it
  if(S.truck){ const T=S.truck, X=T.px+(T.x-T.px)*frac, Y=T.py+(T.y-T.py)*frac; items.push({y:groundY(X,Y)-CY*.5,truck:T,x:X*CW,gy:groundY(X,Y)-CY*.5}); }
  for(const s of STU.list){ if(s.inside) continue; const x=s.x+s.ox, y=s.y+s.oy; items.push({y:groundY(x,y),stu:s,x:x*CW,gy:groundY(x,y)}); }
}
function drawItems(items){
  for(const it of items){
    if(it.stu){ const s=it.stu, dw=24, dh=dw*.75; if(S.vis<.3) continue; ctx.fillStyle='rgba(0,0,0,.18)'; E(ctx,it.x,it.gy,dw*.16,dw*.05); ctx.fill();
      ctx.globalAlpha=clamp((S.vis-.3)*4,0,1); ctx.drawImage(studentSprite(s.k,(s.ph|0)&1,s.face<0),it.x-dw/2,it.gy-dh*44/48,dw,dh); ctx.globalAlpha=1; continue; }
    if(it.bld!==undefined){ drawBldCell(ctx,it.bld); continue; }
    if(it.tower){ const tx=it.x, ty=it.top; ctx.fillStyle='#9c9282'; ctx.fillRect(tx-2.6,ty-7,5.2,7); ctx.fillStyle='#867c6c'; ctx.fillRect(tx+.8,ty-7,1.8,7);
      ctx.fillStyle='#55524f'; ctx.beginPath(); ctx.moveTo(tx-3.4,ty-7); ctx.lineTo(tx,ty-13); ctx.lineTo(tx+3.4,ty-7); ctx.closePath(); ctx.fill(); ctx.fillStyle='#2e3440'; ctx.fillRect(tx-.6,ty-5,1.2,1.8); continue; }
    if(it.flame!==undefined){ drawFlame(ctx,it.x,it.y,it.h,it.flame); continue; }
    if(it.torn){ drawTornado(ctx,it.x,it.gy); continue; }
    if(it.truck){ drawTruck(ctx,it.x,it.gy,it.truck); continue; }
    if(it.damw!==undefined){ drawDamWall(ctx,it.x,it.gy,it.damw); continue; }
    if(it.nest){ drawNest(ctx,it.x,it.gy,it.nest); continue; }
    if(it.arch||it.cave){ const s=rockSprite(it.arch?'arch':'cave'), w=CW*(it.arch?2.9:3.6), h=w*s.height/s.width; ctx.drawImage(s,it.x-w/2,it.y-h*.94,w,h); continue; }
    if(it.s){ const w=it.w, jg=it.jg||0, h=it.sq?w:w*(40+jg)/32; ctx.globalAlpha=it.a; ctx.drawImage(it.s,it.x-w/2,it.y-h*(it.sq?.95:(38+jg)/(40+jg)),w,h); ctx.globalAlpha=1; continue; }
    const a=it.an, sp=a.sp, dw=it.sz*1.45, dh=dw*.75;
    let y=it.gy;
    const hang=sp.arboreal && isTree(cellOf(a.x,a.y));                         // sloths cling to tree trunks; on open ground they crawl
    const onIce=frozen(cellOf(a.x,a.y));
    const water=sp.habitat==='water'||(sp.habitat==='amph'&&S.terr[cellOf(a.x,a.y)]===WATER&&!onIce);
    const swim=!water&&!it.fly&&sp.habitat==='land'&&!sp.walkOnWater&&!onIce&&S.terr[cellOf(a.x,a.y)]===WATER;   // land animal swimming: only George stands on the water
    if(it.fly){ y-=AIRLIFT+Math.sin((S.tick+a.id*7)*.3)*1.5;
      ctx.fillStyle='rgba(0,0,0,.16)'; E(ctx,it.x,it.gy,dw*.22,dw*.07); ctx.fill(); }
    else if(!water&&!swim&&!hang&&!it.onNest){ ctx.fillStyle='rgba(0,0,0,.2)'; E(ctx,it.x,y,dw*.26,dw*.08); ctx.fill(); }
    if(water && sp.habitat==='water') ctx.globalAlpha=onIce?.3:.82;          // fish under the ice are only faintly visible
    const sleep=a.state==='dormant', inCave=sleep&&a.denned&&S.terr[cellOf(a.x,a.y)]===CAVE;
    if(sleep){ ctx.globalAlpha=inCave?.85:.7;
      if(inCave){ const ci=cellOf(a.x,a.y); it.x=(ci%COLS+.5)*CW+((a.id*37)%7-3)*1.3; y=TOP+(((ci/COLS)|0)+.82)*CY-lift(ci); }   // curled up in the cave mouth
      else if(a.denned && denStyle(sp)==='mud'){ ctx.fillStyle='#6b5238'; E(ctx,it.x,y-1,dw*.3,dw*.12); ctx.fill(); ctx.globalAlpha=.45; } }   // buried in the mud
    if(hang){ const ti=cellOf(a.x,a.y), p=S.plants[S.plant[ti]], jg=p.jungle||0, tw=p.tall?CW*3:CW*2.3, tgy=TOP+(((ti/COLS)|0)+.75)*CY-lift(ti);
      const bs=.55+.45*Math.round(S.bio[ti]*2)/2;   // smaller trees are drawn smaller
      const trunkH=(16+jg)*bs/32*tw, tx=(ti%COLS+.5)*CW, ty=tgy-trunkH*.5+dh*.5;   // cling halfway up the bare trunk
      if(!a.wasHang){ a.hx=tx; a.hy=ty; } else { a.hx+=(tx-a.hx)*.05; a.hy+=(ty-a.hy)*.05; }   // ease slowly from one trunk to the next
      it.x=a.hx; y=a.hy;
      const bw=Math.max(2,2.4/32*tw*bs), cy=y-dh*.5, L=dh*.55, g=ctx.createLinearGradient(0,cy-L,0,cy+L);   // the bit of trunk it's holding, so the grip shows through the leaves
      g.addColorStop(0,'rgba(94,65,44,0)'); g.addColorStop(.25,'rgba(94,65,44,1)'); g.addColorStop(.75,'rgba(94,65,44,1)'); g.addColorStop(1,'rgba(94,65,44,0)');
      ctx.fillStyle=g; ctx.fillRect(a.hx-bw/2,cy-L,bw,2*L); ctx.fillStyle='rgba(60,40,26,.5)'; ctx.fillRect(a.hx-bw*.15,cy-L*.6,Math.max(.6,bw*.18),L*1.2); }
    else if(a.perch==='tree') y-=CY*1.6+8;                                      // up in the tree
    else if(a.settled && !sleep && hides(S.terr[cellOf(a.x,a.y)])) ctx.globalAlpha=.35;  // tucked inside a cave or burrow
    a.wasHang=hang;
    const img=animalSprite(sp,it.f,hang?a.id%2===1:a.face<0,sp.arboreal&&!hang);
    if(swim){ const wl=y-dh*.08;   // waterline: legs and belly are under water
      ctx.save(); ctx.beginPath(); ctx.rect(it.x-dw,wl-dh*2,dw*2,dh*2); ctx.clip(); ctx.drawImage(img,it.x-dw/2,y-dh*44/48+dh*.3,dw,dh); ctx.restore();
      ctx.strokeStyle='rgba(230,245,255,.7)'; ctx.lineWidth=1; E(ctx,it.x,wl,dw*.3,dw*.07); ctx.stroke(); }
    else if(sleep){ const sw=dw*(inCave?.62:1), sh=dh*(inCave?.62:.85); ctx.drawImage(animalSprite(sp,0,a.face<0),it.x-sw/2,y-sh*44/48,sw,sh); }   // lying still
    else ctx.drawImage(img,it.x-dw/2,y-dh*44/48+(water?dh*.15:0),dw,dh);
    ctx.globalAlpha=1;
    if(sleep && (a.denned||a.weight>.3)){ const ph=((frame*.012+a.id*.29)%1);                // floating "z z" while it sleeps
      ctx.fillStyle=`rgba(255,255,255,${(.9*(1-ph)).toFixed(2)})`; ctx.font=`700 ${Math.round(7+ph*4)}px system-ui,sans-serif`; ctx.fillText('z',it.x+dw*.18+ph*5,y-dh*.55-ph*10);
      ctx.font='700 6px system-ui,sans-serif'; ctx.fillStyle=`rgba(255,255,255,${(.6*(1-ph)).toFixed(2)})`; ctx.fillText('z',it.x+dw*.12+ph*3,y-dh*.4-ph*6); }
    if(a===S.follow){ ctx.strokeStyle='#ffd23f'; ctx.lineWidth=2; E(ctx,it.x,it.gy,dw*.42+3,dw*.16+2); ctx.stroke();
      if(a.tgt && typeof a.tgt==='object' && !a.tgt.dead){ ctx.setLineDash([3,3]); ctx.strokeStyle=a.state==='flee'?'#ff6b6b':'#ffd23f'; ctx.beginPath(); ctx.moveTo(it.x,y-dh*.4); ctx.lineTo(a.tgt.x*CW,groundY(a.tgt.x,a.tgt.y)-8); ctx.stroke(); ctx.setLineDash([]); }
      ctx.font='600 11px system-ui,sans-serif'; const tw=ctx.measureText(a.name).width, ly=y-dh-4;
      ctx.fillStyle='rgba(20,30,25,.85)'; ctx.fillRect(it.x-tw/2-4,ly-12,tw+8,14); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(a.name,it.x,ly-1); ctx.textAlign='start'; }
  }
  // night, weather, drought
  const dark=(1-S.vis)*.42; if(dark>.01){ ctx.fillStyle=`rgba(10,18,46,${dark})`; ctx.fillRect(0,0,W,H); }
  if(S.drought>0){ ctx.fillStyle='rgba(255,150,40,.08)'; ctx.fillRect(0,0,W,H); }
  if(S.tornado){ ctx.fillStyle='rgba(40,44,56,.16)'; ctx.fillRect(0,0,W,H); }
  if(S.o2<18){ ctx.fillStyle=`rgba(120,110,60,${clamp((18-S.o2)*.06,0,.3)})`; ctx.fillRect(0,0,W,H); }
  if(S.raining){
    if(S.temp<0){ ctx.fillStyle='rgba(255,255,255,.85)'; for(let k=0;k<170;k++) ctx.fillRect(R()*W,R()*H,2,2); }
    else { ctx.strokeStyle='rgba(200,220,255,.45)'; ctx.lineWidth=1; ctx.beginPath(); for(let k=0;k<170;k++){ const x=R()*W, y=R()*H; ctx.moveTo(x,y); ctx.lineTo(x-2,y+7); } ctx.stroke(); }
  }
  if(hover && tool==='inspect' && S.places.length){ const i=hover.y*COLS+hover.x, p=S.pid[i]; if(p>=0 && !/^(Rock ledge)$/.test(S.places[p])){ const nm=S.places[p], lx=(hover.x+.5)*CW, ly=TOP+hover.y*CY-lift(i)-4;
      ctx.font='600 11px system-ui,sans-serif'; const tw=ctx.measureText(nm).width, bx=clamp(lx-tw/2-4,2,W-tw-10); ctx.fillStyle='rgba(20,30,25,.85)'; ctx.fillRect(bx,ly-13,tw+8,15); ctx.fillStyle='#fff'; ctx.fillText(nm,bx+4,ly-2); } }
  if(hover && tool!=='inspect'){ const r=BRUSH[tool], gy=TOP+(hover.y+.5)*CY-lift(hover.y*COLS+hover.x);
    ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.2; E(ctx,(hover.x+.5)*CW,gy,(r+.5)*CW,(r+.5)*CY); ctx.stroke(); }
}

// --- graph --------------------------------------------------------------------------
function lineColor(c){ const v=toArr(c), l=(v[0]*.3+v[1]*.59+v[2]*.11)/255; return l>.72?rgb(mix(v,[60,60,60],.45)):rgb(v); }
const plantCss=p=>rgb(p.kind==='grass'||p.kind==='algae'?mix(p.color,[0,0,0],.1):p.color);
const TRAIT_COLORS=['#7a5a3a','#d0533b','#3b82c4','#a03ab0','#2aa0a0','#6a8a2a'];
const RANGES={week:7,season:DPS,year:YEAR};
function graphData(src){   // the samples for the chosen time range
  const now=S.tick/TPD;
  if(graphRange==='all'){ const a=(S.histAll||[]).slice(); const last=src[src.length-1]; if(last&&(!a.length||a[a.length-1].d<last.d)) a.push(last); return a; }
  const from=now-RANGES[graphRange]; return src.filter(e=>e.d>=from); }
function drawGraph(){
  const h=graphData(S.history), g=gctx, L=40, T=8, PW=GW-L-44, PH=GH-T-22;
  g.clearRect(0,0,GW,GH);
  if(h.length<2) return;
  const d0=h[0].d, d1=h[h.length-1].d, span=Math.max(1,d1-d0), X=d=>L+(d-d0)/span*PW;
  const bands=['#eef6e6','#fbf3db','#f6e8da','#e7eef6'];
  for(let day=Math.floor(d0); day<d1; day++){ const s=Math.floor((day%YEAR)/DPS); g.fillStyle=bands[s]; const x0=X(Math.max(day,d0)), x1=X(Math.min(day+1,d1)); g.fillRect(x0,T,x1-x0+.5,PH); }
  g.font='11px system-ui,sans-serif'; g.lineWidth=1;
  const axis=(vals,Y,right,fmt)=>{ g.fillStyle='#7c867f'; g.strokeStyle='#d9d2c2'; for(const v of vals){ g.beginPath(); g.moveTo(L,Y(v)); g.lineTo(L+PW,Y(v)); g.stroke(); const t=fmt?fmt(v):String(v); g.fillText(t,right?L+PW+4:4,Y(v)+4); } };
  g.fillStyle='#7c867f'; g.fillText('day '+Math.floor(d0),L,GH-6); const lab='day '+Math.floor(d1); g.fillText(lab,L+PW-g.measureText(lab).width,GH-6);
  const line=(arr,color,Y,w)=>{ g.strokeStyle=color; g.lineWidth=w||1.8; g.beginPath(); let st=false; arr.forEach(([d,v])=>{ if(v==null) return; const x=X(d), y=Y(v); st?g.lineTo(x,y):g.moveTo(x,y); st=true; }); g.stroke(); };
  if(graphMode==='air'){
    const cs=h.map(e=>e.co2), lo=Math.floor(Math.min(...cs,400)/10)*10, hi=Math.ceil(Math.max(...cs,440)/10)*10, Y=v=>T+PH-(v-lo)/(hi-lo)*PH;
    axis([lo,Math.round((lo+hi)/2),hi],Y,false);
    const os=h.map(e=>e.o2), olo=Math.min(...os,20.9)-.02, ohi=Math.max(...os,21)+.02, Y2=v=>T+PH-(v-olo)/(ohi-olo)*PH;
    g.fillStyle='#3b82c4'; g.fillText(ohi.toFixed(2)+'%',L+PW+4,T+8); g.fillText(olo.toFixed(2)+'%',L+PW+4,T+PH);
    line(h.map(e=>[e.d,e.co2]),'#7a5a3a',Y); line(h.map(e=>[e.d,e.o2]),'#3b82c4',Y2);
    g.fillStyle='#7a5a3a'; g.fillText('CO₂ (ppm)',L+6,T+12); g.fillStyle='#3b82c4'; g.fillText('O₂ (%)',L+80,T+12);
    return;
  }
  if(graphMode==='evo'){
    const id=selEvoId(), th=id&&S.thist[id], base=id&&S.base[id];
    if(!th||th.length<2){ g.fillStyle='#7c867f'; g.fillText('Select an animal species in the list (or follow an animal) to see how its traits change.',L+10,T+40); return; }
    const series=TRAITS.map(([k],j)=>th.map(e=>[e.d, j<3?(e[k]/base[k]-1)*100:(e[k]-base[k])*100]));
    let m=10; for(const s of series) for(const [,v] of s) m=Math.max(m,Math.abs(v)); m=Math.ceil(m/5)*5;
    const Y=v=>T+PH/2-v/m*PH/2;
    axis([-m,0,m],Y,false,v=>(v>0?'+':'')+v);
    series.forEach((s,j)=>{ if(!hidden.has('trait'+j)) line(s.filter(([d])=>d>=d0),TRAIT_COLORS[j],Y); });
    g.fillStyle='#4a564f'; g.fillText(S.def[id].name+': change since first measured (size/speed/vision in %, others in points)',L+6,T+12);
    return;
  }
  const items=graphMode==='animals'?S.species.filter(s=>S.everAlive[s.id]).map(s=>({id:s.id,color:lineColor(s.model.c||'#777'),get:e=>e.c[s.id]})):S.plants.filter(p=>S.everAlive[p.id]).map(p=>({id:p.id,color:plantCss(p),get:e=>e.p[p.id]}));
  let max=5; for(const it of items) if(!hidden.has(it.id)) for(const e of h){ const v=it.get(e)||0; if(v>max) max=v; }
  max=Math.ceil(max*1.1); const Y=v=>T+PH-(v/max)*PH;
  axis([0,Math.round(max/2),max],Y,false);
  for(const [id,day] of Object.entries(S.introduced)){ if(day<d0) continue; const x=X(day); g.strokeStyle='#b8442a'; g.setLineDash([4,3]); g.beginPath(); g.moveTo(x,T); g.lineTo(x,T+PH); g.stroke(); g.setLineDash([]); g.fillStyle='#b8442a'; g.fillText(S.def[id].name,x+3,T+11); }
  for(const it of items){ if(hidden.has(it.id)) continue; line(h.map(e=>[e.d,it.get(e)||0]),it.color,Y); }
}
function selEvoId(){ if(selected && S.def[selected] && S.def[selected].type==='animal') return selected; if(S.follow) return S.follow.sp.id; return null; }
function buildLegend(){
  let items;
  if(graphMode==='air'){ $('legend').innerHTML='<span><i class="sw" style="background:#7a5a3a"></i>CO₂ — goes up at night (no photosynthesis) and with fires; down when plants grow</span><span><i class="sw" style="background:#3b82c4"></i>O₂</span>'; return; }
  if(graphMode==='evo') items=TRAITS.map(([k,n],j)=>({id:'trait'+j,name:n,color:TRAIT_COLORS[j]}));
  else if(graphMode==='animals') items=S.species.filter(s=>S.everAlive[s.id]).map(s=>({id:s.id,name:s.name,color:lineColor(s.model.c||'#777')}));
  else items=S.plants.filter(p=>S.everAlive[p.id]).map(p=>({id:p.id,name:p.name,color:plantCss(p)}));
  legendIds=items.map(it=>it.id);
  $('legend').innerHTML=`<button class="btn small" data-all="1">Select all</button><button class="btn small" data-all="0">Deselect all</button>`+
    items.map(it=>`<span data-id="${it.id}" class="${hidden.has(it.id)?'off':''}"><i class="sw" style="background:${it.color}"></i>${it.name}</span>`).join('');
}
let legendIds=[];
$('legend').onclick=e=>{
  const all=e.target.closest('[data-all]');
  if(all){ for(const id of legendIds) all.dataset.all==='1'?hidden.delete(id):hidden.add(id); buildLegend(); drawGraph(); return; }
  const sp=e.target.closest('span[data-id]'); if(!sp) return; const id=sp.dataset.id; hidden.has(id)?hidden.delete(id):hidden.add(id); buildLegend(); drawGraph(); };
document.querySelectorAll('#gRange .btn').forEach(b=>b.onclick=()=>{ graphRange=b.dataset.r; document.querySelectorAll('#gRange .btn').forEach(x=>x.classList.toggle('on',x===b)); drawGraph(); });
for(const [id,mode] of [['gAnimals','animals'],['gPlants','plants'],['gAir','air'],['gEvo','evo']])
  $(id).onclick=()=>{ graphMode=mode; document.querySelectorAll('#gModes .btn').forEach(b=>b.classList.toggle('on',b.id===id)); buildLegend(); drawGraph(); };

// --- panels ---------------------------------------------------------------------------
const F=c=>Math.round(c*9/5+32);
function bar(label,v,txt,color){ return `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${clamp(v,0,1)*100}%;${color?'background:'+color:''}"></i></div><span class="cnt">${txt}</span></div>`; }
function updateBiomeCard(){
  const B=S.B;
  $('bName').textContent=B.name; $('bDesc').textContent=B.desc;
  const mic=S.micOn?S.history[S.history.length-1].mic:0;
  $('bStats').innerHTML=
    bar('Avg temp',(B.temp+20)/55,`${B.temp}°C / ${F(B.temp)}°F`,'#d9824a')+
    bar('Precipitation',B.precip,Math.round(B.precip*100)+'%','#4a90c8')+
    bar('Sunlight',B.sun,Math.round(B.sun*100)+'%','#e0b43a')+
    bar('Soil richness',B.soil,Math.round(B.soil*100)+'%','#8a6a44')+
    `<div class="muted" style="font-size:12px;margin:6px 0 8px;display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:4px;font-variant-numeric:tabular-nums;line-height:1.35"><div style="white-space:nowrap">Right now<br><b>${S.temp.toFixed(0)}°C (${F(S.temp)}°F)</b></div><div style="white-space:nowrap">Ground moisture<br><b>${Math.round(S.avgMoist*100)}%</b></div><div style="white-space:nowrap">Sunlight<br><b>${Math.round(S.sun*100)}%</b></div></div>`+   // fixed layout, so the panel never jumps when a number gets longer
    `<div class="sub">Air & nutrients</div>`+
    bar('CO₂',S.co2/1000,Math.round(S.co2)+' ppm',S.co2>600?'#b8442a':'#7a5a3a')+
    bar('O₂',(S.o2-15)/7,S.o2.toFixed(2)+'%',S.o2<18?'#b8442a':'#3b82c4')+
    bar('Soil nutrients',S.avgSoil,Math.round(S.avgSoil*100)+'%','#8a6a44')+
    bar('Decomposers',mic,S.micOn?Math.round(mic*100)+'%':'none','#9a7a5a')+
    bar('Pollination',S.poll,Math.round(S.poll*100)+'%','#e0b43a')+
    bar('Trees',S.treeCap?S.treeCount/S.treeCap:0,(S.treeCount||0)+' / '+(S.treeCap||0),'#3f7a3a')+
    (Math.abs(S.greenhouse)>.2?`<div class="muted" style="font-size:12px">Greenhouse effect: ${S.greenhouse>0?'+':''}${S.greenhouse.toFixed(1)}°C from the CO₂ change</div>`:'');
}
function updateClock(){
  $('cDay').textContent=S.day; $('cSeason').textContent=(S.B.seasonNames||SEASONS)[S.season];
  const hh=Math.floor(S.tod*24); $('cTime').textContent=String(hh).padStart(2,'0')+':00';
  $('cTemp').textContent=`${S.temp.toFixed(0)}°C / ${F(S.temp)}°F`;
  $('cWeather').textContent= S.tornado?'🌪️ Tornado': S.floodEv?'🌊 Flood': S.drought>0?'🔥 Drought': S.raining?(S.temp<0?'🌨️ Snow':'🌧️ Rain'): S.vis<.2?'🌙 Night':'☀️ Clear';
}
function role(d){ if(d.type==='plant') return 'Producer'; if(d.type==='microbe') return 'Decomposer'; const dec=d.layerDiet.length&&!d.eatsAnimals&&!d.eatsPlants;
  return dec?(d.layerDiet.includes('carrion')?'Scavenger':'Decomposer'):d.eatsAnimals&&d.forages?'Omnivore':d.eatsAnimals?'Carnivore':'Herbivore'; }
const icons={};
const iconImg=d=>`<img class="ico" src="${icons[d.id]||(icons[d.id]=iconFor(d))}" alt="">`;
const TAG={apex:'apex predator',keystone:'keystone',engineer:'engineer',pollinator:'pollinator',decomposer:'decomposer',scavenger:'scavenger',disperser:'seeds',migrant:'migrates'};
function buildSpeciesList(){
  const row=d=>{ const tags=(d.invasive?'<span class="tag warn">invasive</span>':'')+((d.roles||[]).map(r=>`<span class="tag ${r==='apex'?'warn':'t-'+r}">${r==='apex'?'⚠️ ':''}${TAG[r]}</span>`).join(''));
    return `<div class="sp-row ${selected===d.id?'sel':''}" data-id="${d.id}">${iconImg(d)}<span class="nm">${d.name}${tags}</span><span class="cnt" id="cnt-${d.id}"></span></div>`; };
  const decomp=S.species.filter(s=>(s.roles||[]).includes('decomposer'));
  const cons=S.species.filter(s=>!decomp.includes(s));
  $('spList').innerHTML='<div class="sp-group">Producers (plants)</div>'+S.plants.filter(p=>!p.invasive||S.introduced[p.id]!==undefined).map(row).join('')+
    '<div class="sp-group">Consumers (animals)</div>'+cons.map(row).join('')+
    '<div class="sp-group">Decomposers</div>'+row(S.micro)+decomp.map(row).join('');
  $('plantSel').innerHTML=S.plants.filter(p=>!p.invasive).map(p=>`<option value="${p.idx}">${p.name}</option>`).join('');
  buildLegend(); buildInvasives(); updateCounts(); showDetail();
}
$('spList').onclick=e=>{
  const add=e.target.closest('[data-add]');
  if(add && S.def[add.dataset.add].unique){ pendingInv={apexId:add.dataset.add}; const d=S.def[add.dataset.add];
    $('mTitle').textContent='⚠️ Warning: apex predator!'; $('mOk').textContent='Add him anyway';
    $('mBody').innerHTML=`<p><b>${d.name} is an apex predator.</b> Nothing on campus can hunt him.</p><p>He is just a human, but there can only be one of him, he never dies, he never has young, and he can walk on water. Instead he eats a lot of animals: rabbits, squirrels, deer, geese, fish, and even coyotes and bears.</p>`;
    $('modal').classList.remove('hidden'); return; }
  if(add){ addSpecies(add.dataset.add); sample(); updateCounts(); updateLog(); buildLegend(); if(selected===add.dataset.add) showDetail(); return; }
  const r=e.target.closest('.sp-row'); if(!r) return; selected=r.dataset.id;
  document.querySelectorAll('.sp-row').forEach(x=>x.classList.toggle('sel',x.dataset.id===selected)); showDetail(); if(graphMode==='evo') drawGraph(); };
function present(d){ if(d.type==='microbe') return S.micOn; if(d.type==='plant') return (S.pcounts[d.id]||0)>0; return (S.counts[d.id]||0)>0; }
function updateCounts(){
  const all=[...S.species,...S.plants,S.micro];
  for(const d of all){ const el=$('cnt-'+d.id); if(!el) continue;
    const away=(S.away[d.id]||[]).length;
    let n=d.type==='microbe'?(S.micOn?'on':0):d.type==='plant'?(S.pcounts[d.id]||0):(S.counts[d.id]||0);
    let html;
    if(n) html=String(n)+(away?` <span class="muted">+${away} away</span>`:'');
    else if(away) html=`<span class="muted">${away} away</span>`;
    else if(d.invasive) html='<span class="muted">gone</span>';
    else html=`<button class="btn small add" data-add="${d.id}">+ Add</button>`;
    if(el._h!==html){ el.innerHTML=html; el._h=html; }
    el.parentElement.classList.toggle('gone',!n&&!away); }
}
const names=ids=>ids.map(id=>LAYERS[id]?LAYERS[id].name:(S.def[id]?S.def[id].name:null)).filter(Boolean).join(', ')||'nothing';
const fmtH=m=>m<1?Math.round(m*100)+' cm':m.toFixed(2)+' m';
const fmtW=kg=>kg<.001?Math.round(kg*1e6)/1000+' g':kg<1?Math.round(kg*1000*10)/10+' g':kg<100?kg.toFixed(1)+' kg':Math.round(kg)+' kg';
function showDetail(){
  const el=$('detail'); const d=selected&&S.def[selected];
  if(!d){ el.className='muted'; el.innerHTML='Click a species to see what it eats, what eats it, and how it\'s doing. Use “+ Add” to bring a species into the world.'; return; }
  el.className='';
  const eatenBy=S.species.filter(s=>s.diet.includes(d.id)).map(s=>s.id);
  let h=`<p><b>${d.name}</b> · ${role(d)}${d.type==='animal'?' · trophic level '+trophic(d.id):''}</p>`;
  if(d.note) h+=`<p class="muted">${d.note}</p>`;
  if(d.type==='animal'&&d.real) h+=`<p class="muted" style="font-size:12px">${realLine(d)}</p>`;
  for(const r of (d.roles||[])) h+=`<p class="muted" style="font-size:12px">• ${ROLE_INFO[r]}</p>`;
  if(d.type==='animal') h+=`<p class="muted">Eats: ${names(d.diet)}<br>Eaten by: ${names(eatenBy)}<br>Lives: ${{land:'on land',water:'in water',air:'in the air (flies over everything)',amph:'on land and in water'}[d.habitat]}${d.ecto?' · cold-blooded (goes dormant in the cold)':''}</p>`;
  else if(d.type==='plant') h+=`<p class="muted">Eaten by: ${names(eatenBy)}<br>Grows ${d.aquatic?'in water':'on land'}, ${d.minT}–${d.maxT}°C, needs ${d.aquatic?'sunlight and nutrients':Math.round(d.water*100)+'% moisture'}${d.pollen?'<br>Needs pollinators to spread well':''}</p>`;
  else h+=`<p class="muted">Fungi and bacteria break down dead plants, carrion and dung, returning nutrients to the soil and CO₂ to the air. Without them, dead material piles up and the soil slowly runs out of nutrients.</p>`;
  if(d.type==='animal'){
    const list=S.animals.filter(a=>a.sp.id===d.id);
    if(list.length){ const avg=k=>list.reduce((s,a)=>s+a[k],0)/list.length; const gmax=Math.max(...list.map(a=>a.gen));
      h+=`<p class="muted">Average: ${fmtW(avg('weight'))}, speed ${Math.round(avg('speed')/d.speed*100)}%, cold tolerance ${Math.round(avg('coat')*100)}%, camouflage ${Math.round(avg('camo')*100)}%, aggression ${Math.round(avg('aggr')*100)}%. Up to generation ${gmax}.</p>`; }
    const dd=S.deaths[d.id]; if(dd){ const top=Object.entries(dd).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${k} (${v})`).join(', '); h+=`<p class="muted">Deaths so far: ${top}</p>`; }
    h+='<div class="row" style="margin-top:6px">'+(list.length?'<button class="btn small" data-act="champ">⭐ Follow champion</button><button class="btn small" data-act="evo">📈 Evolution</button>':'')+'<button class="btn small" data-act="add">+5</button>';
    h+= d.invasive?'<button class="btn small warn" data-act="tryrm">Try to remove</button>':'<button class="btn small" data-act="cull">Cull half</button><button class="btn small warn" data-act="rmall">Remove all</button>';
    h+='</div>';
  } else if(d.type==='plant'){
    h+=`<div class="row" style="margin-top:6px">${d.invasive?'':'<button class="btn small" data-act="seed">Plant 30 more</button>'}`;
    h+= d.invasive?`<button class="btn small warn" data-act="tryrm">Try to remove</button><span class="muted" style="font-size:12px">roots left: ${rhizomeCount(d.idx)}</span>`:'<button class="btn small" data-act="cull">Clear half</button><button class="btn small warn" data-act="rmall">Remove all</button>';
    h+='</div>';
  } else h+=`<div class="row">${S.micOn?'<button class="btn small warn" data-act="rmall">Remove decomposers</button>':'<button class="btn small" data-act="micadd">+ Add decomposers</button>'}</div>`;
  if(d.type==='plant'&&(d.kind==='tree'||d.kind==='pine')) h+=`<p class="muted" style="font-size:12px">Trees need lots of soil nutrients. Right now the land can support about ${S.treeCap} trees in total (there are ${S.treeCount}). Richer soil means more trees.</p>`;
  if(d.invasive) h+=`<p class="muted" style="font-size:12px">Invasive: each removal attempt only gets about ${Math.round(d.tough*100)}%${d.type==='plant'?', and roots can resprout':''}.</p>`;
  el.innerHTML=h;
}
$('detail').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const d=S.def[selected]; if(!d) return;
  const a=b.dataset.act;
  if(a==='champ'){ const list=S.animals.filter(x=>x.sp.id===d.id).sort((x,y)=>y.age-x.age); if(list[0]) setFollow(list[0]); }
  if(a==='evo'){ $('gEvo').click(); }
  if(a==='add'){ spawn(d,5,true); d.on=true; recount(); addLog(`Added 5 ${d.name.toLowerCase()}.`); }
  if(a==='seed'){ seedRandom(d,30); d.on=true; delete S.extinct[d.id]; }
  if(a==='micadd') addSpecies(d.id);
  if(a==='cull'){ const k=removeSome(d.id,.5); addLog(`Removed ${k} ${d.name.toLowerCase()}.`); }
  if(a==='rmall'){ removeSome(d.id,1); addLog(`You removed all ${d.name.toLowerCase()}.`); }
  if(a==='tryrm'){ const k=removeSome(d.id,d.tough); addLog(`Removal attempt: ${k} ${d.name.toLowerCase()} removed.`); }
  sample(); updateCounts(); showDetail(); updateLog(); buildLegend(); };

function setFollow(a){ S.follow=a; renderFollow(true); }
let followShown=null;
const NOFOLLOW='Nobody yet. Use 🔍 Inspect and click an animal, or pick a species and follow its champion.';
function renderFollow(force){
  const a=S.follow, el=$('follow');
  if(!a) return;
  const statusMap={wander:'Wandering',graze:'Eating',drink:'Heading to water',dormant:a.sp.hibernate?'Hibernating in its den for the winter':'Dormant, waiting out the cold',migrate:'Migrating south!',scout:'Climbing up high to look for prey'};
  const where=()=>{ const t=S.terr[cellOf(a.x,a.y)]; return a.perch==='tree'||(a.sp.arboreal&&isTree(cellOf(a.x,a.y)))?'up a tree':t===CAVE?'in a cave':t===BURROW?'in a burrow':t===ROCK?'up on the rocks':'somewhere safe'; };
  if(a.state==='hide') statusMap.hide=a.settled?'Hiding '+where()+'!':'Running for cover!';
  if(a.state==='rest') statusMap.rest=a.settled?'Sleeping '+where():'Heading somewhere safe for the night';
  if(a.state==='bask') statusMap.bask=a.settled?'Basking in the sun to warm up':'Looking for a sunny rock';
  if(a.state==='shade') statusMap.shade=a.settled?'Resting in the shade':'Looking for shade';
  let status=statusMap[a.state]||'';
  if(a.state==='hunt'&&a.tgt) status='Hunting '+a.tgt.name+' the '+a.tgt.sp.name.toLowerCase();
  if(a.state==='flee'&&a.tgt) status='Running from '+a.tgt.name+' the '+a.tgt.sp.name.toLowerCase()+'!';
  if(!a.dead && !RESTING.has(a.state) && S.terr[cellOf(a.x,a.y)]===ROCK) status+=' (climbing on rocks)';
  if(force||followShown!==a){ followShown=a;
    el.className=''; el.innerHTML=`<div class="follow-head"><img class="emo" src="${animalSprite(a.sp,0,false).toDataURL()}" alt=""><div><input id="fName" value="${a.name}" aria-label="Name" maxlength="18"${a.sp.unique?' readonly title="He is always George Pinkas"':''}><div class="muted" style="font-size:12px">${a.sp.name}${a.gen?' · generation '+a.gen:''}</div></div></div>
      <div id="fStatus" style="margin:6px 0;font-size:13px"></div><div id="fBars"></div><div class="kv" id="fKv"></div>
      <div class="row" style="margin-top:8px"><button class="btn small" id="fOther">Follow another ${a.sp.name.toLowerCase()}</button><button class="btn small" id="fStop">Stop following</button></div>`;
    $('fName').onchange=e=>{ if(a.sp.unique){ e.target.value=a.name; return; } a.name=e.target.value.trim()||a.name; };
    $('fStop').onclick=()=>{ S.follow=null; followShown=null; el.className='muted'; el.innerHTML=NOFOLLOW; };
    $('fOther').onclick=()=>{ const list=S.animals.filter(x=>x.sp===a.sp&&x!==a); if(list.length) setFollow(list[R()*list.length|0]); };
  }
  $('fStatus').innerHTML=a.away?'<b>🧭 Migrated south for the winter. Back in spring (if it survives the trip).</b>':a.dead?`<b style="color:var(--warn)">☠ Died on day ${a.diedDay}: ${a.cause}.</b>`:status;
  $('fBars').innerHTML=bar('Health',Math.max(0,a.health),Math.round(Math.max(0,a.health)*100)+'%','#d0533b')+bar('Food',a.energy,Math.round(a.energy*100)+'%','#3f9a5c')+(a.sp.drinks?bar('Water',a.water,Math.round(a.water*100)+'%','#4a90c8'):'');
  $('fKv').innerHTML=`<div><span>Age</span> ${(a.age/TPD).toFixed(1)} days</div><div><span>Height</span> ${fmtH(a.height)}</div><div><span>Weight</span> ${fmtW(a.weight)}</div><div><span>Speed</span> ${Math.round(a.speed/a.sp.speed*100)}%</div><div><span>Cold tolerance</span> ${Math.round(a.coat*100)}%</div><div><span>Camouflage</span> ${Math.round(a.camo*100)}%</div><div><span>Aggression</span> ${Math.round(a.aggr*100)}%</div><div><span>Babies</span> ${a.kids}</div>${a.sp.eatsAnimals?`<div><span>Catches</span> ${a.kills}</div>`:''}`;
}
function updateLog(){ $('log').innerHTML=S.log.map(l=>`<li>Day ${l.day}: ${l.t}</li>`).join(''); }

function buildInvasives(){
  const inv=S.B.invasives||[];
  $('invList').innerHTML=inv.map(d=>{ const done=S.introduced[d.id]!==undefined;
    return `<div style="margin-bottom:8px"><b>${d.name}</b><div class="muted" style="font-size:12.5px;margin:2px 0 4px">${d.note}</div>`+
      (done?`<span class="muted">Introduced on day ${S.introduced[d.id]}. Select it in the species list to try removing it.</span>`:`<button class="btn small warn" data-inv="${d.id}">Introduce…</button>`)+'</div>'; }).join('')||'<span class="muted">None set up for this biome yet.</span>';
}
let pendingInv=null;
$('invList').onclick=e=>{ const b=e.target.closest('[data-inv]'); if(!b) return; pendingInv=S.B.invasives.find(d=>d.id===b.dataset.inv); $('mTitle').textContent='⚠️ Introduce an invasive species?'; $('mOk').textContent='Introduce anyway';
  $('mBody').innerHTML=`<p><b>${pendingInv.name}</b> is an invasive species. ${pendingInv.note}</p><p><b>Once it's added, you can't remove it the way you can remove other species.</b> Each removal attempt only gets part of the population${pendingInv.plant?', and it can grow back from roots':''}.</p>`;
  $('modal').classList.remove('hidden'); };
$('mCancel').onclick=()=>{ $('modal').classList.add('hidden'); pendingInv=null; };
$('mOk').onclick=()=>{ $('modal').classList.add('hidden'); if(pendingInv&&pendingInv.apexId){ const id=pendingInv.apexId; pendingInv=null; addSpecies(id); addLog('⚠️ '+S.def[id].name+' (apex predator) is loose on campus!'); selected=id; sample(); buildSpeciesList(); updateLog(); return; }
  if(pendingInv){ introduce(pendingInv); selected=pendingInv.id; pendingInv=null; buildSpeciesList(); updateLog(); } };

// --- controls ---------------------------------------------------------------------------
$('biomeSel').innerHTML=Object.entries(BIOMES).map(([k,b])=>`<option value="${k}">${b.name}</option>`).join('');
$('tools').innerHTML=TOOLS.map(([k,l])=>`<button class="btn ${k===tool?'on':''}" data-tool="${k}">${l}</button>`).join('');
$('tools').onclick=e=>{ const b=e.target.closest('[data-tool]'); if(!b) return; tool=b.dataset.tool; document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x===b)); $('hint').textContent=TOOL_HINT[tool];
  $('sizeRow').classList.toggle('hidden',!(tool==='raise'||tool==='lower')); };
// brush sizes for the mountain / valley tools (radius in cells)
const SIZES=[['Small',1],['Medium',2],['Large',4],['Huge',7]]; let sizeIdx=1;
$('sizeSeg').innerHTML=SIZES.map(([l],i)=>`<button class="btn small ${i===sizeIdx?'on':''}" data-sz="${i}">${l}</button>`).join('');
$('sizeSeg').onclick=e=>{ const b=e.target.closest('[data-sz]'); if(!b) return; sizeIdx=+b.dataset.sz; BRUSH.raise=BRUSH.lower=SIZES[sizeIdx][1];
  document.querySelectorAll('[data-sz]').forEach(x=>x.classList.toggle('on',x===b)); };
const fmtSpd=m=>String(m<1?+m.toFixed(2):m<10?Math.round(m*10)/10:Math.round(m));
function setSpeed(){ speedT=spdT(+$('speedSl').value); if(document.activeElement!==$('speedNum')) $('speedNum').value=fmtSpd(speedT/.25); }
$('speedSl').value=100*Math.log(4)/Math.log(192); setSpeed();
$('speedSl').oninput=()=>{ setSpeed(); if(paused) togglePause(); };
// typed speed: any number from 0.25× to 48×; the slider follows
function typedSpeed(final){ const v=parseFloat($('speedNum').value); if(!isFinite(v)||v<=0){ if(final) $('speedNum').value=fmtSpd(speedT/.25); return; }
  const m=clamp(v,.25,48); speedT=m*.25; $('speedSl').value=100*Math.log(speedT/.0625)/Math.log(192); if(final) $('speedNum').value=fmtSpd(m); if(paused) togglePause(); }
$('speedNum').oninput=()=>typedSpeed(false);
$('speedNum').onchange=()=>typedSpeed(true);
$('speedNum').onkeydown=e=>{ if(e.key==='Enter'){ typedSpeed(true); $('speedNum').blur(); } e.stopPropagation(); };
function togglePause(){ paused=!paused; $('playBtn').textContent=paused?'▶ Play':'⏸ Pause'; $('playBtn').classList.toggle('on',paused); }
$('playBtn').onclick=togglePause;
$('viewBtn').onclick=()=>{ TILT=!TILT; if(fsCard.classList.contains('fs')) fsFit(); else setView(TILT); $('viewBtn').textContent=TILT?'🗺️ Top-down':'🏔️ 2.5D'; };
function startWorld(){ newWorld($('biomeSel').value); selected=null; hidden.clear(); followShown=null;
  S.sealed=$('sealChk').checked; S.climate=+$('climate').value;
  $('follow').className='muted'; $('follow').innerHTML=NOFOLLOW;
  terrDirty=true; buildSpeciesList(); updateBiomeCard(); updateLog(); drawGraph(); }
$('biomeSel').onchange=startWorld; $('newBtn').onclick=startWorld;
$('mutSel').onchange=e=>{ MUT=+e.target.value; };
$('weatherChk').onchange=e=>{ SET.weather=e.target.checked; addLog(SET.weather?'🪨 Rock weathering is on: rain and frost will slowly wear down rocks.':'Rock weathering is off.'); updateLog(); };
$('sealChk').onchange=e=>{ S.sealed=e.target.checked; addLog(S.sealed?'🫙 The air is now sealed off from the rest of the planet.':'The air mixes with the rest of the planet again.'); updateLog(); };
$('climate').oninput=e=>{ S.climate=+e.target.value; $('climateV').textContent=(S.climate>0?'+':'')+S.climate+'°C'; };
$('evDrought').onclick=()=>{ S.drought=15; addLog('☀️ A drought begins (15 days): no rain, fast evaporation.'); updateLog(); };
$('evFire').onclick=()=>{ S.fireDebt=Math.max(S.fireDebt||0,S.landN*.045*Math.pow(fireDryness(),1.9));   // dry fuel has built up: much more of it after a drought
  for(let k=0;k<3;k++){ for(let t=0;t<300;t++){ const i=R()*N|0; if(S.plant[i]>=0&&S.terr[i]===LAND){ const x=i%COLS, y=(i/COLS)|0; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const X=x+dx, Y=y+dy; if(X>=0&&Y>=0&&X<COLS&&Y<ROWS&&S.plant[Y*COLS+X]>=0) ignite(Y*COLS+X); } break; } } }
  const d=fireDryness(); addLog(d>=1.8?'🔥 A wildfire breaks out, and the land is bone dry. It will spread fast!':d>=1.3?'🔥 A wildfire breaks out in the dry brush.':'🔥 A wildfire breaks out.'); updateLog(); };
$('evRain').onclick=()=>{ S.drought=0; S.storm=Math.max(S.storm,2); addLog('🌧️ A two-day rainstorm rolls in.'); rainSoak(.9); terrDirty=true; updateLog(); };   // storm after storm can flood the river
$('evTornado').onclick=()=>{ if(S.tornado){ addLog('A tornado is already on the ground.'); updateLog(); return; } startTornado(); updateLog(); };
$('evFlood').onclick=()=>{ startFlood(); terrDirty=true; updateLog(); };

function evPos(e){ const r=cv.getBoundingClientRect(); return {sx:(e.clientX-r.left)/r.width*W, sy:(e.clientY-r.top)/r.height*H}; }
cv.addEventListener('pointerdown',e=>{ const {sx,sy}=evPos(e); const {x,y}=screenToCell(sx,sy);
  if(tool==='inspect'){
    let best=null, bd=14;
    for(const a of S.animals){ if(a.state==='dormant') continue; const ay=groundY(a.x,a.y)-(a.sp.habitat==='air'?AIRLIFT:0)-6, d=Math.hypot(a.x*CW-sx,ay-sy); if(d<bd){ bd=d; best=a; } }
    if(best){ setFollow(best); selected=best.sp.id; document.querySelectorAll('.sp-row').forEach(r=>r.classList.toggle('sel',r.dataset.id===selected)); showDetail(); if(graphMode==='evo') drawGraph(); }
    else { const i=y*COLS+x, pi=S.plant[i], t=S.terr[i];
      const nm=S.pid[i]>=0?S.places[S.pid[i]]:null; const what=t===BUILD?nm:nm&&t!==CAVE&&t!==BURROW&&t!==ARCH?nm:t===WATER?'Water':t===ROCK?'Rock':t===CAVE?'Cave':t===ARCH?'Stone arch':t===BURROW?'Burrow':'Land';
      if(t===BUILD){ $('hint').textContent=nm+' · a campus building. Animals go around it; birds fly over.'; return; }
      $('hint').textContent=`${what}${pi>=0?' · '+S.plants[pi].name+' '+Math.round(S.bio[i]*100)+'%':''} · soil nutrients ${Math.round(S.soil[i]*100)}% · moisture ${Math.round(S.moist[i]*100)}% · dead matter ${Math.round(S.det[i]*100)}% · decomposers ${Math.round(S.mic[i]*100)}% · elevation ${Math.round(S.elev[i]*100)}%${S.litter[i]>.05?' · litter!':''}`; }
    return; }
  painting=true; cv.setPointerCapture(e.pointerId); paintAt(tool,x,y,+$('plantSel').value); terrDirty=true;
});
cv.addEventListener('pointermove',e=>{ const {sx,sy}=evPos(e); hover=screenToCell(sx,sy);
  if(painting && !['raise','lower','cave','arch','fire'].includes(tool)){ paintAt(tool,hover.x,hover.y,+$('plantSel').value); terrDirty=true; } });
cv.addEventListener('pointerup',()=>{ painting=false; });
cv.addEventListener('pointerleave',()=>{ hover=null; });

// --- main loop -----------------------------------------------------------------------------
// Timing: the simulation speed follows real time (so a 120 Hz screen doesn't run it twice as fast),
// and the map is drawn at most 30 times a second, or about 7 times a second while paused and untouched.
let lastT=0, lastR=0;
function loop(now){
  const dt=lastT?Math.min(100,now-lastT):16.7; lastT=now;
  if(!paused){ acc+=speedT*dt/16.67; const t0=performance.now(); while(acc>=1){ step(); acc-=1; if(performance.now()-t0>14){ acc%=1; break; } } }   // at top speed, stop after 14 ms so the computer gets a break } }
  if(painting && hover && (tool==='raise'||tool==='lower')){ paintAt(tool,hover.x,hover.y,0); terrDirty=true; }
  const idle=paused && !hover && !painting && !S.follow;
  if(now-lastR>=(idle?140:31) || terrDirty){ render(paused?1:clamp(acc,0,1)); lastR=now; }
  frame++;
  if(frame%8===0){ updateClock(); updateCounts(); if(S.follow) renderFollow(false); }
  if(frame%15===0){ drawGraph(); updateBiomeCard(); updateLog(); if(selected && frame%45===0) showDetail(); }
  if(frame%60===0) buildLegend();
  if(frame%30===0) webUpdate(false);
  requestAnimationFrame(loop);
}
const setHdr=()=>document.documentElement.style.setProperty('--hdrH',document.querySelector('header').offsetHeight+'px');
addEventListener('resize',setHdr); setHdr();
$('biomeSel').value='nobles';
setView(true);
startWorld();
$('hint').textContent=TOOL_HINT.inspect;
requestAnimationFrame(loop);

// ---------- Real data & sources panel ----------
let srcTab='how';
const SRC_KEYS=Object.keys(SRC).filter(k=>k!=='est');
const escH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const yrTxt=v=>v>=1?(+v.toFixed(1))+' yr':Math.max(1,Math.round(v*12))+' mo';
const SEAS=['spring','summer','fall','winter'];
const kgTxt=v=>v>=1?(+v.toFixed(v>=10?0:1))+' kg':Math.round(v*1000)+' g';
function srcLinks(keys){ return (keys||[]).map(k=>{ if(k==='est') return '<span class="est">estimate</span>'; const r=SRC[k]; if(!r) return '';
  return `<a href="${escH(r.u)}" target="_blank" rel="noopener" title="${escH(r.t)}">[${SRC_KEYS.indexOf(k)+1}]</a>`; }).join(' '); }
function realAnimals(sp){ return S.animals.reduce((s,a)=>s+(!a.dead&&a.sp===sp?(a.n||1):0),0); }
function realLine(sp){   // short summary used in the species card
  const r=sp.real||{}; if(sp.unique) return `A human, not real-world data. Only one of him, never dies, never has young. Eats ~${kgTxt(sp.eatKg)} of food a day.`;
  if(sp.swarm) return `One dot = a swarm of about ${sp.rep.toLocaleString()}. ${r.note||''} Breeding is simplified for swarms.`;
  let t=`Real life: lives ~${yrTxt(r.life)} in the wild, first breeds at ${yrTxt(r.mat)}, `+(r.fish?`spawns ${r.per>1?r.per+' times a year':'once a year'}`:`${+r.lit.toFixed(1)} young × ${r.per<1?'every '+Math.round(1/r.per)+' years':r.per+' litter'+(r.per>1?'s':'')+' a year'}`)+`, born in ${r.born.map(i=>SEAS[i]).join('/')}.`;
  if(sp.eatKg&&sp.preyDiet.size) t+=` Needs ~${kgTxt(sp.eatKg)} of food a day (${sp.eatHow}).`;
  if(sp.rep>1) t+=` One dot = ${sp.rep.toLocaleString()} animals.`;
  const ef=(r.estF||[]).map(f=>({life:'lifespan',mat:'age at first breeding',per:'breeding rate',lit:'litter size',eat:'food per day'})[f]);
  return t+(r.est?' <span class="est">estimate</span>':ef.length?` <span class="est">${ef.join(', ')}: estimate</span>`:'')+' '+srcLinks(r.src);
}
function renderSources(){
  document.querySelectorAll('#srcTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===srcTab));
  const br=BIOREAL[S.key]||{}; let h='';
  if(srcTab==='how'){
    h+=`<p>Numbers marked <span class="ok">data</span> come from the sources listed (click a [number] to open it). Numbers marked <span class="est">estimate</span> are typical textbook values that haven't been checked against a source yet. Some things are tuned only to keep the world stable, and those are listed at the bottom.</p><ul>`+SIM_RULES.map(r=>`<li style="margin:5px 0">${r}</li>`).join('')+'</ul>';
    h+=`<p class="muted" style="font-size:12.5px">Why squeeze time? A real oak takes decades to grow and a bear lives 20 years. If one simulated day were one real day, you would never see a single season change. So life cycles run about 6× faster than real time (one year in 60 days), while eating and hunting run at real daily rates.</p>`;
  } else if(srcTab==='animals'){
    h+=`<table class="srct"><tr><th>Animal</th><th>Lifespan</th><th>First breeds</th><th>Young per year</th><th>Born</th><th>Food / day</th><th>One dot =</th><th>Here now</th><th>Sources</th></tr>`;
    for(const sp of S.species){ const r=sp.real||{}; const n=realAnimals(sp);
      if(sp.unique){ h+=`<tr><td>${sp.name}</td><td colspan="7" class="muted">A human, added for fun: not real-world data. One of him, never dies, never breeds, eats ~${kgTxt(sp.eatKg)} a day.</td><td></td></tr>`; continue; }
      if(sp.swarm){ h+=`<tr><td>${sp.name}</td><td colspan="5" class="muted">Swarm: breeding simplified. ${r.note||''}</td><td class="n">${sp.rep.toLocaleString()}</td><td class="n">${n?n.toLocaleString():'–'}</td><td>${srcLinks(r.src)}</td></tr>`; continue; }
      const E=f=>(r.estF||[]).includes(f)?' <span class="est" title="estimate: no source found yet">est.</span>':'';
      const young=(r.fish?`spawns ${r.per}×/yr`:`${+r.lit.toFixed(1)} × ${+r.per.toFixed(2)}`)+E('per')+E('lit');
      const food=sp.eatKg&&sp.preyDiet.size?`${kgTxt(sp.eatKg)}${E('eat')}<br><span class="muted" style="font-size:11px">${sp.eatHow}</span>`:'<span class="muted">plants</span>';
      h+=`<tr><td>${sp.name}${r.est?' <span class="est">estimate</span>':' <span class="ok">data</span>'}</td><td class="n">${yrTxt(r.life)}${E('life')}</td><td class="n">${yrTxt(r.mat)}${E('mat')}</td><td class="n">${young}</td><td>${r.born.map(i=>SEAS[i]).join(', ')}</td><td>${food}</td><td class="n">${sp.rep.toLocaleString()}</td><td class="n">${n?n.toLocaleString():'–'}</td><td>${srcLinks(r.src)}</td></tr>`; }
    h+=`</table><p class="muted" style="font-size:12px"><span class="est">est.</span> marks a single number with no source yet (usually lifespan: few studies measure average wild lifespan). "Young per year" is young per litter × litters per year, for each female. In the simulation those become: first breeding at age × 60 days, births only in the real birth season, and the real number of litters spread over that season.</p>`;
  } else if(srcTab==='world'){
    const ys=S.yrStats||[], last=ys.slice(-3), avg=k=>last.reduce((s,y)=>s+y[k],0)/(last.length||1);
    h+=`<div class="sub">Plant production in this biome</div>`;
    if(br.anpp) h+=`<p>Real: about <b>${br.anpp} g</b> of new plant matter per m² per year ${srcLinks([br.anppSrc])}. This world: ${last.length?'<b>'+Math.round(avg('anpp'))+' g</b> (average of the last '+last.length+' sim year'+(last.length>1?'s':'')+')':'measuring… (wait one sim year = 60 days)'}.</p>`;
    else h+=`<p>Ocean plant growth isn't compared per m². Giant kelp grows up to 60 cm a day (about 2% of its mass) ${srcLinks(['reed_kelp'])}, which is why kelp is the fastest-growing plant in this biome.</p>`;
    if(S.key==='nobles'||S.key==='campus') h+=`<p class="muted" style="font-size:12.5px">Known gap: real New England forest makes ~700 g/m²/yr, mostly as wood. Our trees don't keep adding wood, so the simulation only reaches ~300–400.</p>`;
    if(S.key==='campus') h+=`<p class="muted" style="font-size:12.5px">Campus layout traced from the school's own map and descriptions ${srcLinks(['nobles_map','nobles_campus','nobles_ath','sah_nobles'])}. The map is turned so north is on the left. Buildings and roads are placed to within about one grid square.</p>`;
    if(S.key==='desert') h+=`<p class="muted" style="font-size:12.5px">Deserts range from 30 to 300 g/m²/yr ${srcLinks(['sonoran'])}. Ours runs on the high side so pollinators and seed-eaters can survive on such a small map.</p>`;
    { const ps=S.B.plants.filter(p=>p.src); if(ps.length) h+=`<div class="sub">Newer plants in this world</div><p class="srcref">${ps.map(p=>`<b>${p.name}</b>: ${p.fact} ${srcLinks([p.src])}`).join('<br>')}</p>`; }
    h+=`<div class="sub">Plant growth facts used</div><p class="srcref">Young red oaks grow 1–2 ft a year ${srcLinks(['isu_oak'])} and riverside willows about 1 m a year ${srcLinks(['willow'])}, so trees spread slowly. Japanese knotweed grows up to 8 cm a day ${srcLinks(['unh_knotweed'])}, which is why it is the fastest-spreading plant at Nobles.</p>`;
    h+=`<div class="sub">Wildfire</div><p>Real fire return interval: ${br.friTxt} ${srcLinks([br.friSrc])}.`;
    if(br.fri) h+=` That means about <b>${(100/br.fri).toFixed(br.fri>50?2:0)}%</b> of the land burns per year on average. This world: ${last.length?'<b>'+(avg('burned')*100).toFixed(1)+'%</b> burned per year recently.':'measuring…'} Fires only start on dry days in summer and fall, so some years have none and some have big ones.`;
    h+='</p>';
  } else if(srcTab==='check'){
    h+=`<p>For every hunter in this world: how much food it has actually eaten per day so far, compared with what the real animal needs. If the simulation works like the real world, these should be close. Plant-eating omnivores (bears, foxes eating berries) show only the meat part.</p><table class="srct"><tr><th>Hunter</th><th>Eats here (kg/day)</th><th>Real need (kg/day)</th><th>Match</th><th>Main prey caught (animals)</th></tr>`;
    let any=false;
    for(const sp of S.species){ const k=S.kstat[sp.id]; if(!k||k.days<1||!sp.eatKg) continue; any=true;
      const ate=k.ate/k.days, ratio=ate/sp.eatKg, tag=plantFirst(sp)?'<span class="muted" style="font-size:12px">mostly eats plants</span>':ratio>.75&&ratio<1.33?'<span class="ok">close</span>':`<span class="est">${Math.round(ratio*100)}%</span>`;
      const prey=Object.entries(k.by).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,v])=>`${S.def[id]?S.def[id].name:id} ${Math.round(v).toLocaleString()}`).join(', ');
      h+=`<tr><td>${sp.name}</td><td class="n">${ate<1?ate.toFixed(3):ate.toFixed(2)}</td><td class="n">${sp.eatKg<1?sp.eatKg.toFixed(3):sp.eatKg.toFixed(2)}<br><span class="muted" style="font-size:11px">${sp.eatHow}</span></td><td>${tag}</td><td style="font-size:12px">${prey}</td></tr>`; }
    h+='</table>'+(any?'':'<p class="muted">No hunters have eaten yet. Let the world run a few days.</p>');
  } else {
    h+='<ol style="padding-left:22px">'+SRC_KEYS.map(k=>`<li class="srcref">${escH(SRC[k].t)} — <a href="${escH(SRC[k].u)}" target="_blank" rel="noopener">${SRC[k].u.includes('scholar.google')?'search for it':'link'}</a></li>`).join('')+'</ol>';
    h+=`<p class="muted" style="font-size:12px">"Search for it" links open a Google Scholar search for papers whose exact web address wasn't checked.</p>`;
  }
  $('srcBody').innerHTML=h;
}
$('srcBtn').onclick=()=>{ renderSources(); $('srcModal').classList.remove('hidden'); };
$('srcClose').onclick=()=>$('srcModal').classList.add('hidden');
$('srcModal').onclick=e=>{ if(e.target.id==='srcModal') $('srcModal').classList.add('hidden'); };
$('srcTabs').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; srcTab=b.dataset.t; renderSources(); };
