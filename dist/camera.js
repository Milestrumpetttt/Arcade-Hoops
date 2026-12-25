// Arcade Hoops: live basket-facing camera. The simulation stays in its
// original court coordinates; only rendering and human input are projected.
let cameraMode='sideline'
try{const saved=localStorage.getItem('rbbl.camera');if(['sideline','endline','courtside','behindHigh','behindLow','director'].includes(saved))cameraMode=saved}catch{}
let preferredCamera=cameraMode
let camYaw=-Math.PI/2,camTilt=.70,camCos=0,camSin=-1,camCo=Math.sqrt(1-.7*.7)
const cameraNames={sideline:'SIDELINE',endline:'BROADCAST',courtside:'FLOOR BROADCAST',behindHigh:'BEHIND HIGH',behindLow:'BEHIND LOW',director:'DIRECTOR'}
let camBowl=null,camFanAtlas=null,camAtlasTheme='',camSign=1,camX=320,camY=224,camD=420,camBlend=0,camPending=0,camTrackAt=0,camClock=0,camFloors=null,camMatch=-1,perfectRun=0,perfectRunAt=-100
function perspectiveOn(){return cameraMode!=='sideline'}
function refreshCameraLabels(){
 for(const id of ['cameraSetting','cameraLobby']){const e=$(id);if(e)e.textContent='CAMERA: '+cameraNames[cameraMode]}
 const b=$('cameraToggle');if(b){b.textContent='CAM';b.title=cameraNames[cameraMode]+' (K to change)';b.setAttribute('aria-label','Change camera: '+cameraNames[cameraMode])}
}
function cycleCamera(){
 const values=['sideline','endline','courtside','behindHigh','behindLow','director'],previous=cameraMode;cameraMode=values[(values.indexOf(cameraMode)+1)%values.length]
 if(previous==='sideline'&&state==='play'){camTilt=.96;camCo=Math.sqrt(1-.96*.96);camCos=0;camSin=-1;camD=570;camYaw=-Math.PI/2;camX=320;camY=224}
 preferredCamera=cameraMode;try{localStorage.setItem('rbbl.camera',cameraMode)}catch{}
 camSign=1;camBlend=0;camPending=0;refreshCameraLabels()
 if(state==='play')say(cameraNames[cameraMode]+' CAMERA',.85)
}
function resetCamera(){
 cameraMode=preferredCamera;refreshCameraLabels()
 camSign=1;camYaw=-Math.PI/2;camTilt=.70;camCos=0;camSin=-1;camCo=Math.sqrt(1-.7*.7);camX=320;camY=224;camD=620;camBlend=camPending=0;camTrackAt=time;camClock=time;camFloors=null;camMatch=-1;camBowl=null;camFanAtlas=null;camAtlasTheme='';perfectRun=0;perfectRunAt=-100
}
function resetMenuCamera(){cameraMode=preferredCamera;refreshCameraLabels()}
function cameraInput(x,y){
 // Behind views use screen-relative movement, including during camera swivels.
 // Broadcast and 2D views keep their existing court-relative controls.
 if(cameraMode!=='behindHigh'&&cameraMode!=='behindLow')return [x,y]
 return [-camSin*x-camCos*y, camCos*x-camSin*y]
}
function followCamera(){
 const dt=clamp(time-camClock,1/120,.1);camClock=time
 // Keep left and right tied to the court; a broadcast swivel never reverses input.
 const subject=tip?{x:320,y:224}:looseBall||owner||focus||{x:320,y:224}
 const shot=flight?.shot,highlight=lock>0&&lastMade?.dunk
 const behind=cameraMode==='behindHigh'||cameraMode==='behindLow',k=1-Math.exp(-dt*3.7),x=clamp(subject.x,150,490),directorPhase=Math.floor(time/7)%4,directorYaw=[-1.2,-1.9,.15,Math.PI-.15][directorPhase],wantYaw=cameraMode==='director'?directorYaw:behind?(owner?.t?Math.PI:0):-Math.PI/2+(x-320)/340*(cameraMode==='courtside'?.38:.22)
 let yawDelta=Math.atan2(Math.sin(wantYaw-camYaw),Math.cos(wantYaw-camYaw));camYaw+=yawDelta*k;camCos=Math.cos(camYaw);camSin=Math.sin(camYaw)
 camTilt+=((cameraMode==='behindLow'?.48:cameraMode==='behindHigh'?.82:cameraMode==='courtside'?.58:.76)+(tip?.04:0)-camTilt)*k;camCo=Math.sqrt(1-camTilt*camTilt)
 const crowdPan=cameraMode==='director'&&(dead||throwIn||timeoutLeft)&&directorPhase===3;camX+=((crowdPan?280:x)-camX)*k;camY+=((crowdPan?100:224+(subject.y-224)*.23)-camY)*k
 camD+=((cameraMode==='behindLow'?590:cameraMode==='behindHigh'?750:cameraMode==='courtside'?510:650)+(tip?45:0)-(highlight?40:shot?18:0)-camD)*k
 camSign=1;camBlend=0
}
function cameraDepth(x,y,z=0){
 const v=(x-camX)*camCos+(y-camY)*camSin
 return camD+v*camCo-z*camTilt
}
function cameraProject(x,y,z=0){
 const v=(x-camX)*camCos+(y-camY)*camSin,co=camCo
 const depth=cameraDepth(x,y,z),s=500/Math.max(108,depth)
 const u=(y-camY)*camCos-(x-camX)*camSin
 return {x:320+u*1.14*s,y:203+(-v*camTilt-z*co)*s,s,depth}
}
function camPolygon(points,color,outline){
 const depth=p=>cameraDepth(...p)
 // Clip at the near plane rather than letting behind-camera stands stretch
 // across the entire picture.
 const clipped=[]
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],d=depth(p),e=depth(q),inside=d>=110,next=e>=110
  if(inside)clipped.push(p)
  if(inside!==next){const k=(110-d)/(e-d);clipped.push(p.map((v,j)=>v+(q[j]-v)*k))}
 }
 if(clipped.length<3)return
 const q=clipped.map(p=>cameraProject(...p))
 if(q.every(p=>p.x<0)||q.every(p=>p.x>640)||q.every(p=>p.y<0)||q.every(p=>p.y>360))return
 c.beginPath();q.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color;c.fill()
 if(outline){c.strokeStyle=outline;c.lineWidth=1;c.stroke()}
}
function camLine(a,b,color,w=1){
 const p=cameraProject(...a),q=cameraProject(...b)
 if(p.depth<90&&q.depth<90)return
 line(p.x,p.y,q.x,q.y,color,w)
}
function prepareCameraFloor(){
 camFloors=[1,-1].map(sign=>{
  const t=document.createElement('canvas');t.width=286;t.height=640
  const g=t.getContext('2d')
  g.imageSmoothingEnabled=false;g.fillStyle=teams[home][3];g.fillRect(0,0,286,640)
  // Texture uses the actual home court, including its logo, lines, endline
  // lettering and wood; not a screenshot or enlarged image of gameplay.
  g.save()
  if(sign===1){g.translate(-81,640);g.rotate(-Math.PI/2)}else{g.translate(367,0);g.rotate(Math.PI/2)}
  g.drawImage(bg,22,110,596,228,22,110,596,228)
  g.restore()
  return t
 });camMatch=home
}
function camFloor(){
 // Tessellate the original hardwood into textured triangles so the court
 // swivels as a 3D plane rather than stretching an endline screenshot.
 function tri(A,B,C,p,q,r){
  if(Math.min(p.depth,q.depth,r.depth)<112)return
  if(Math.max(p.x,q.x,r.x)<0||Math.min(p.x,q.x,r.x)>640||Math.max(p.y,q.y,r.y)<0||Math.min(p.y,q.y,r.y)>360)return
  const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx
  const a=((q.x-p.x)*vy-(r.x-p.x)*uy)/det,b=((q.y-p.y)*vy-(r.y-p.y)*uy)/det,cc=((r.x-p.x)*ux-(q.x-p.x)*vx)/det,d=((r.y-p.y)*ux-(q.y-p.y)*vx)/det
  c.save();c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineTo(r.x,r.y);c.closePath();c.clip()
  c.transform(a,b,cc,d,p.x-a*A[0]-cc*A[1],p.y-b*A[0]-d*A[1]);c.drawImage(bg,0,0);c.restore()
 }
 c.save();c.imageSmoothingEnabled=false
 camPolygon([[22,96,0],[618,96,0],[618,360,0],[22,360,0]],teams[home][3])
 for(let y=96;y<360;y+=33)for(let x=22;x<618;x+=59){
  const X=Math.min(618,x+59),Y=Math.min(360,y+33),A=[x,y],B=[X,y],C=[X,Y],D=[x,Y]
  const p=cameraProject(...A),q=cameraProject(...B),r=cameraProject(...C),t=cameraProject(...D)
  tri(A,B,C,p,q,r);tri(A,C,D,p,r,t)
 }
 c.restore()
}
function prepareMatchArena(){buildCamBowl();buildCamFanAtlas();prepareCameraFloor()}
// Same spectator/seat and marching-band art that the 2D camera uses.
// Build a small sprite atlas once, so a tightly packed bowl can be rendered
// with one draw call per person rather than hundreds of individual limbs.
function buildCamFanAtlas(){
 const old=c,t=document.createElement('canvas');t.width=24*60;t.height=34*6
 const g=t.getContext('2d');g.imageSmoothingEnabled=false
 try{c=g
  for(let n=0;n<60;n++){
   const x=n*24+12,i=n%30,isAway=n>=30,team=teams[isAway?away:home]
   crowdPerson(x,31,team,i,true,'down')
   crowdPerson(x,65,team,i,true,'right')
   crowdChair(x,99);standingFan({x,y:99,i,group:'fan',away:isAway},0,true)
   bandFan({x,y:133,i,row:0,group:'band'},false)
   crowdPerson(x,167,team,i,true,'up')
   crowdChair(x,201);standingFan({x,y:201,i,group:'fan',away:isAway},0,false)
  }
 }finally{c=old}
 camFanAtlas=t;camAtlasTheme=home+':'+away+':'+crowdTheme
}
function camFan(f,waves){
 const p=cameraProject(...f.p);if(p.depth<115||p.x<-25||p.x>665||p.y<-22||p.y>390)return
 const s=clamp(p.s*1.04,.30,1.55),i=f.i,n=i%30+(f.group==='away'?30:0),bandGroup=f.group==='band',student=f.group==='student'
 const surge=crowdEvent?time-crowdEvent.at-Math.abs(f.p[0]-crowdEvent.x)/270-f.row*.055:-1
 const wave=waveDistance(waves,f.p[0],f.p[1])<.28,local=time*(time<crowdBoostUntil?6:2.5)+i*.27
 const standing=!bandGroup&&(student||wave||surge>=0&&surge<5.2&&i%5!==0||time<crowdBoostUntil&&Math.sin(local)>.65)
 const lateral=(320-f.p[0])*(-camSin)+(224-f.p[1])*camCos,forward=(320-f.p[0])*camCos+(224-f.p[1])*camSin
 const which=bandGroup?3:standing?(wave||surge>=0&&surge<5.2?2:5):Math.abs(lateral)>Math.abs(forward)*.7?1:forward>0?4:0
 const jump=bandGroup&&typeof bandActive!=='undefined'&&bandActive?Math.sin(local*2)*s*1.4:standing&&(wave||time<crowdWildUntil)?Math.max(0,Math.sin(local*1.9))*s*4:0
 const w=Math.max(7,24*s),h=Math.max(10,34*s)
 if(lateral<0&&which===1){c.save();c.translate(p.x,p.y-jump);c.scale(-1,1);c.drawImage(camFanAtlas,n*24,which*34,24,34,-w/2,-31*s,w,h);c.restore()}
 else c.drawImage(camFanAtlas,n*24,which*34,24,34,p.x-w/2,p.y-31*s-jump,w,h)
}
function buildCamBowl(){
 const profile=arenaProfile(),{rows,md}=profile,ring=arenaRing
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const entries=[],walls=[]
 let radius=0,z=0,west=0,wz=0
 for(let row=0;row<rows;row++){
  const spec=arenaRowSpec(profile,row),{step:depth,rise,westStep,westRise}=spec
  const inner=ring(radius,z,west,wz),outer=ring(radius+depth,z,west+westStep,wz),up=ring(radius+depth,z+rise,west+westStep,wz+westRise)
  for(let j=0;j<8;j++){
   const k=(j+1)%8,A=inner[j],B=inner[k],C=outer[k],D=outer[j],length=Math.hypot(B[0]-A[0],B[1]-A[1])
   const sections=arenaSectionCount(j,length,profile),concourse=spec.gap&&!(md&&j>=5)
   const fans=[],aisles=[]
   for(let n=0;n<sections;n++){
    const a=n/sections,b=(n+1)/sections,outerLength=Math.hypot(C[0]-D[0],C[1]-D[1]),[lo,hi,olo,ohi]=arenaSeatBounds(n,sections,length,outerLength,row)
    if(hi<=lo)continue
    // Dedicated gap through every row forms a continuous stair aisle.
    if(n>0)aisles.push([mix(A,B,a),mix(A,B,lo),mix(D,C,olo),mix(D,C,a)])
    if(n<sections-1)aisles.push([mix(A,B,hi),mix(A,B,b),mix(D,C,b),mix(D,C,ohi)])
    if(concourse)continue
    const P=mix(A,B,lo),Q=mix(A,B,hi),R=mix(D,C,olo),S=mix(D,C,ohi),L=mix(P,R,.64),T=mix(Q,S,.64),count=Math.max(1,Math.round(Math.hypot(T[0]-L[0],T[1]-L[1])/(j%2?5.5:6.8)))
    for(let seat=0;seat<count;seat++){
     const p=mix(mix(P,R,.64),mix(Q,S,.64),(seat+.5)/count)
     // College band sits in one lower-bowl block, student section alongside.
     // NBA games never render either special section.
     let group=arenaFanGroup(profile,row,j,n,sections)
     if(group==='fan'&&awayFanSeat(j,n,row,seat))group='away'
     fans.push({p,i:(row*83+j*47+n*19+seat*7)%210,row,side:j===0?-1:j===4?1:0,group})
    }
   }
   entries.push({j,row,concourse,face:[A,B,C,D],riser:[D,C,up[k],up[j]],aisles,fans,mid:mix(mix(A,B,.5),mix(C,D,.5),.5)})
  }
  radius+=depth;z+=rise;west+=westStep;wz+=westRise
 }
 const inner=ring(radius,z,west,wz),outer=ring(radius+4,z+56,west+4,wz+56)
 for(let j=0;j<8;j++){const k=(j+1)%8;walls.push({j,face:[inner[j],inner[k],outer[k],outer[j]]})}
 camBowl={entries,walls,rows}
}
function cameraVisibleSegment(j){return j>=0&&j<8}
function camBenchPerson(x,y,t,i,type){
 const p=cameraProject(x,y);if(p.depth<120||p.x<-45||p.x>685||p.y>385||p.y<60)return
 const s=clamp(p.s*.88,.38,1.7),face=y<224?camSign:-camSign,kit=teamUniform(t)
 c.save();c.translate(p.x,p.y);c.scale(s*face,s)
 if(type==='bench'){
  const r=benchRosters[t][i],look=playerLook({t,i,lineup:[r]})
  // Real reserves in their team kit, with seated profile and knees facing
  // the hardwood. Molded backrest is behind, not in front of their legs.
  oval(0,0,9,2,'#10172088');box(-8,-21,4,20,'#111820');box(-7,-20,2,15,'#637285')
  box(-8,-7,15,4,'#10161e');box(-7,-7,13,2,'#6a7684');box(-7,-4,2,5,'#161d26');box(4,-4,2,5,'#161d26')
  limb(-2,-10,5,-8,7,ink);limb(-2,-10,5,-8,5,kit.shorts);limb(5,-8,5,-2,4,ink);limb(5,-8,5,-2,2,look.skin)
  limb(2,-8,9,-6,6,ink);limb(2,-8,9,-6,4,kit.shorts);limb(9,-6,9,-1,4,ink);limb(9,-6,9,-1,2,look.light)
  box(3,-3,4,2,kit.socks);box(7,-3,4,2,kit.socks);box(3,-1,7,2,kit.shoes);box(7,0,7,2,kit.shoes)
  box(-6,-19,10,12,ink);box(-5,-18,8,10,kit.jersey);box(-5,-18,1,9,kit.trim);box(2,-18,1,9,kit.trim)
  c.save();c.translate(-1,-15);c.scale(face,1);jerseyDigits(r?.number||i+1,0,0,kit.number);c.restore()
  limb(0,-17,5,-13,4,ink);limb(0,-17,5,-13,2,look.skin);limb(5,-13,9,-10,2,look.light)
  c.save();c.translate(-1,-24);c.scale(.68,.68);playerHead(look,kit);c.restore()
 }else{
  sidelinePerson(0,0,teams[t?away:home],i,type)
 }
 c.restore()
}
function camArena(){
 const a=teams[home],far=camSign,base=far===1?640:0,v=currentVenue()
 box(0,0,640,360,'#141b26')
 if(!camBowl)buildCamBowl()
 if(!camFanAtlas||camAtlasTheme!==home+':'+away+':'+crowdTheme)buildCamFanAtlas()
 // Bowl exterior, tiers, continuous steps and integrated stair aisles.
 for(const w of camBowl.walls)if(cameraVisibleSegment(w.j))camPolygon(w.face,'#303945','#202833')
 const entries=camBowl.entries.filter(e=>e.face.some(p=>cameraDepth(...p)>110)).sort((a,b)=>cameraDepth(...b.mid)-cameraDepth(...a.mid))
 const waves=crowdWaves()
 for(const e of entries){
  const projected=e.face.map(p=>cameraProject(...p));if(projected.every(p=>p.depth>115)&&(projected.every(p=>p.x<-40)||projected.every(p=>p.x>680)||projected.every(p=>p.y<-38)||projected.every(p=>p.y>400)))continue
  camPolygon(e.riser,e.concourse?a[3]:e.row%2?'#333d4b':'#28323e')
  if(e.concourse){camPolygon(e.face,'#66717d');camLine(e.face[0],e.face[1],a[2],2);camLine(e.face[3],e.face[2],'#111821',2)}
  else{
   camPolygon(e.face,e.row%2?'#535e6c':'#485361')
   for(let i=0;i<e.aisles.length;i++){
    const aisle=e.aisles[i];camPolygon(aisle,'#62666b');camLine(aisle[0],aisle[1],'#989a9b',.55);camLine(aisle[3],aisle[2],'#394450',.5)
    // Continuous steel handrails run along one side of each aisle.
    if(i%2===0&&e.row%3===0){const p=aisle[0],q=aisle[3],a=[p[0],p[1],p[2]+11],b=[q[0],q[1],q[2]+20]
     camLine(a,b,'#929aa4',.45);if(e.row%3===0)camLine(p,a,'#9ca9b5',.45)}
   }
   for(const f of e.fans)camFan(f,waves)
  }
 }
 // A dark concourse wall and ribbon board hug the entire court.
 const X=base+far*11
 camPolygon([[X,80,0],[X,368,0],[X,368,15],[X,80,15]],a[3])
 camLine([X,80,15],[X,368,15],a[2],2)
 for(const y of [128,320]){
  const p=cameraProject(X,y,18),name=teams[home][1].slice(0,16)
  if(p.depth>130&&p.y>82&&p.y<275){const w=Math.min(106,name.length*5+12);box(p.x-w/2,p.y-9,w,12,'#171d27');txt(name,p.x,p.y-7,1,white)}
 }
 camFloor()
 // Courtside benches have proper seats, player legs, coaches, coolers,
 // scorers and cheerleaders, all positioned outside the painted line.
 const benchY=97
 for(let t=0;t<2;t++){
  const start=t?371:96,rosterTeam=teams[t?away:home]
  camPolygon([[start-12,82,0],[start+166,82,0],[start+166,104,0],[start-12,104,0]],'#20272f')
  for(let i=0;i<8;i++)camBenchPerson(start+i*21,benchY,t,i,'bench')
  camBenchPerson(start-17,103,t,t,'coach');camBenchPerson(start+168,103,t,t+5,'coach')
  const cooler=cameraProject(start+153,85,0);if(cooler.depth>130&&cooler.y>80&&cooler.y<360){box(cooler.x-5*cooler.s,cooler.y-7*cooler.s,10*cooler.s,7*cooler.s,'#ce6c2d');box(cooler.x-5*cooler.s,cooler.y-9*cooler.s,10*cooler.s,2*cooler.s,white)}
 }
 camPolygon([[279,82,0],[361,82,0],[361,97,0],[279,97,0]],'#26303d')
 camPolygon([[279,97,0],[361,97,0],[361,97,9],[279,97,9]],'#101720')
 camLine([279,97,10],[361,97,10],a[2],2)
 for(let i=0;i<4;i++)camBenchPerson(291+i*18,87,0,i,'coach')
 for(let t=0;t<2;t++)for(let i=0;i<4;i++)camBenchPerson((t?480:65)+i*20,351,t,i,'cheer')
 // Baseline floor seats behind the stanchion, with clear inbound lanes.
 for(const X of [17,623])for(let y=119;y<=329;y+=14){if(Math.abs(y-224)<42)continue;camFan({p:[X,y,0],i:(y*3+X)%210,row:0,side:0,group:'fan'},waves)}
}
function camHoop(t){
 const h=rim(t),d=dir(t),base=h.x+d*51
 const ground=cameraProject(base,224),rimP=cameraProject(h.x,224,60),board=cameraProject(h.x+d*12,224,83)
 if(ground.depth<110||rimP.depth<110||rimP.y>430)return
 // Actual baseline support, vertical backboard, and level rim. Near basket
 // is translucent only if it would obstruct the playable court.
 c.save();if(cameraMode==='courtside'&&ground.depth<250)c.globalAlpha=.6
 camPolygon([[base-11,208,0],[base+11,208,0],[base+11,240,0],[base-11,240,0]],'#26344a','#101625')
 camLine([base,224,2],[base,224,66],'#101927',Math.max(4,11*ground.s))
 camLine([base,224,62],[h.x+d*13,224,83],'#7c899c',Math.max(3,5*board.s))
 camPolygon([[h.x+d*13,198,63],[h.x+d*13,250,63],[h.x+d*13,250,98],[h.x+d*13,198,98]],'#e1e5ea','#141c2a')
 camPolygon([[h.x+d*12,213,70],[h.x+d*12,235,70],[h.x+d*12,235,86],[h.x+d*12,213,86]],'#cbdce3','#4b5968')
 const s=rimP.s,age=time-netSwish[t],swing=age>=0&&age<.65?Math.sin(age*26)*3*(1-age/.65):0,stretch=age>=0&&age<.35?Math.sin(age/.35*Math.PI)*5:0
 drawPixelNet(rimP.x,rimP.y+2*s,s,swing,stretch)
 const ring=[]
 for(let i=0;i<=24;i++){const a=i*Math.PI*2/24;ring.push(cameraProject(h.x+10*Math.cos(a),224+10*Math.sin(a),60))}
 for(let i=1;i<ring.length;i++)line(ring[i-1].x,ring[i-1].y,ring[i].x,ring[i].y,'#e96225',Math.max(1,2*s))
 c.restore()
}
function camSprite(p){
 const pos=cameraProject(p.x,p.y)
 if(pos.depth<112||pos.x<-60||pos.x>700||pos.y<-35||pos.y>420)return
 const s=clamp(pos.s,.45,2.2),face=p.face
 // The exact live sprite renderer, including dribbles, jersey number,
 // crossover, jumps and falls. Billboard stays vertical at every depth.
 c.save();c.translate(pos.x,pos.y);c.scale(s,s);c.translate(-p.x,-p.y)
 if(p===owner&&(hold!==null||p.jump>0||flight?.p===p))p.face=Math.sign(dir(p.t)*(-camSin))||face
 else if(Math.abs(p.vy)>13)p.face=Math.sign(p.vy)*camSign
 else if(p===owner)p.face=Math.sign(dir(p.t)*(-camSin))||face
 else p.face=Math.sign((owner?.y??224)-p.y)*camSign||face
 try{sprite(p)}finally{p.face=face;c.restore()}
 // Soft floor reflection gives the timber depth without obscuring markings.
 if(p===focus&&!tip){const parts=playerName(p).split(' '),name=parts[/^(JR\.?|SR\.?|II|III|IV)$/i.test(parts.at(-1))?parts.length-2:parts.length-1].toUpperCase().replace(/[^A-Z0-9'-]/g,'').slice(0,12)
  if(pos.y<333){box(pos.x-(name.length*6+5)/2,pos.y+9,name.length*6+5,10,'#101725cc');txt(name,pos.x,pos.y+11,1,white)}
 }
 if(!tip&&owner&&!owner.t&&!flight&&!free&&ready()){
  const index=receivers.indexOf(p);if(index>=0){c.save();c.globalAlpha=throwIn?.9:.2+.6*(1-clamp(age/2,0,1));box(pos.x-6,pos.y+5,12,12,ink);txt(index+1,pos.x,pos.y+7,1,white);c.restore()}
 }
}
function camBall(x,y,z,scale=1){
 const pos=cameraProject(x,y,z);if(pos.depth>100)ball(pos.x,pos.y,Math.max(2,6*pos.s*scale))
}
function cameraFlightPoint(f,u){
 const a=clamp(u,0,1),gx=f.x+(f.q.x-f.x)*a,gy=f.y+(f.q.y-f.y)*a
 let x=gx,z
 if(f.shot&&!f.bounce){
  z=f.z*(1-a)+60*a+(f.dunk?12:f.layup?30:68)*4*a*(1-a)
  if(f.finishStyle==='bank'&&a>.72&&u<=1){const b=(a-.72)/.28,contact=Math.max(0,1-Math.abs(b-.48)/.52);x+=dir(f.p.t)*contact*22;z+=contact*11}
  if(u>1){const rattle=f.finishStyle==='rattle';x=f.q.x;z=60
   if(rattle&&u<1.16){x+=Math.sin((u-1)/.16*Math.PI*2)*7;z+=Math.sin((u-1)/.16*Math.PI)*3}
   else z-=clamp((u-(rattle?1.16:1))/.30,0,1)*22
  }
 }else z=f.z*(1-a)+(f.bounce?6:18)*a+(f.bounce?18:12)*4*a*(1-a)
 return [x,gy,z]
}
function camMeter(){
 if((hold===null&&meterLife<=0)||!owner)return
 const p=cameraProject(hold!==null?owner.x:meterX,hold!==null?owner.y:meterY),u=clamp(hold??meterValue,0,.88),h=clamp(chargeProfile.height,30,64),x=clamp(p.x+22*p.s,12,608),y=clamp(p.y-h-12,90,286)
 if(meterDirection==='vertical'){
  box(x-2,y-3,12,h+6,ink);box(x-1,y-2,10,h+4,white)
  for(let i=0;i<h;i++)box(x,y+h-1-i,8,1,meterColor(i/(h-1)*.88))
  const fill=y+h-Math.round(u/.88*h)
  box(x,y,8,Math.max(0,fill-y),'#10141e66');box(x-4,clamp(fill,y,y+h)-1,16,3,ink);box(x-3,clamp(fill,y,y+h),14,1,white)
 }else{
  const w=clamp(chargeProfile.width,32,98),l=clamp(p.x-w/2,8,632-w),top=clamp(p.y-65*p.s,90,322)
  box(l-3,top-3,w+6,14,ink);box(l-1,top-1,w+2,10,white)
  for(let i=0;i<w;i++)box(l+i,top,1,8,meterColor(i/(w-1)*.88))
  const k=Math.round(w*u/.88);box(l+k,top,w-k,8,'#10141e66');box(l-2+k,top-4,5,16,ink);box(l-1+k,top-3,3,14,white)
 }
 if(hold===null&&meterFeedback){
  const label=meterFeedback==='PERFECT!'&&perfectRun>1?'PERFECT X'+perfectRun:meterFeedback,w=label.length*6+10,px=clamp(p.x,w/2+5,635-w/2),py=clamp(p.y+24,96,339)
  box(px-w/2,py-2,w,12,'#111521ee');txt(label,px,py,1,meterColor(meterValue))
 }
}
function camTip(){
 const t=tip.time,y=210-Math.round(Math.max(0,t)*60),p=cameraProject(320,y)
 if(t<1){
  c.save();c.translate(p.x,p.y);c.scale(p.s,p.s)
  oval(0,0,10,3,'#0005');for(let d of [-1,1]){limb(d*3,-16,d*5,-1,5,ink);limb(d*6,-27,d*9,t<0?-35:-41,4,'#b4704c')}
  box(-8,-31,16,18,ink);for(let i=-6;i<8;i+=4)box(i,-30,2,14,white);box(-6,-43,12,13,ink);box(-5,-40,10,9,'#c28258');c.restore()
 }
 const u=clamp(t/.83,0,1),v=clamp((t-.83)/.4,0,1)
 camBall(320+(tip.winner===null?0:-dir(tip.winner)*111*v),224,50+16*u+204*u*(1-u)-47*v+53*v*(1-v))
 const hit=t>=.37&&t<=.71,label=t<0?'TIP OFF  /  SPACE OR TAP':t>=.83?(tip.winner?'CPU TIP':'YOUR TIP'):tip.user!==null?'JUMP!':hit?'JUMP NOW!':'WAIT FOR GREEN'
 box(234,55,172,21,ink);txt(label,320,62,1,hit?mint:white)
}
function drawPerspectiveGame(){
 if(state==='play')followCamera()
 camArena()
 camHoop(camSign===1?0:1)
 camHoop(camSign===1?1:0)
 ;[...players].sort((a,b)=>cameraDepth(b.x,b.y)-cameraDepth(a.x,a.y)).forEach(camSprite)
 paintHeldBall()
 if(lock>0&&owner){const h=rim(owner.t);camBall(h.x,h.y,38-34*clamp(1-lock/.72,0,1))}
 if(controlSwap&&time-controlSwap.at<.42){const pos=cameraProject(controlSwap.p.x,controlSwap.p.y),t=(time-controlSwap.at)/.42;c.save();c.globalAlpha=1-t;oval(pos.x,pos.y,14+18*t,4+8*t,gold,2);c.restore()}
 if(looseBall){const p=cameraProject(looseBall.x,looseBall.y);oval(p.x,p.y,6*p.s,2*p.s,'#100e2966');camBall(looseBall.x,looseBall.y,6+Math.abs(Math.sin((looseBall.age||0)*13))*Math.max(0,12-(looseBall.age||0)*10))}
 if(flight){
  if(flight.perfect&&!flight.block&&!flight.bounce&&flight.u<1.22)for(let j=14;j>=1;j--){const pt=cameraFlightPoint(flight,Math.max(0,flight.u-j*.026)),p=cameraProject(...pt),r=Math.max(1,(15-j)*.55*p.s);oval(p.x,p.y,r+3,r+2,'#2aff6070');oval(p.x,p.y,r+1,r+1,'#77ff5ca8');box(p.x-r*.5,p.y-r*.5,r,r,j%3?'#baff7a':'#f6ffb1')}
  const pt=cameraFlightPoint(flight,flight.u),p=cameraProject(...pt);camBall(...pt)
  if(flight.shot&&!flight.bounce&&flight.u>=.97&&pt[2]<=64&&pt[2]>=43){
   const h=flight.q,pts=[]
   for(let i=0;i<=24;i++){const a=i*Math.PI*2/24;pts.push(cameraProject(h.x+10*Math.cos(a),h.y+10*Math.sin(a),60))}
   for(let i=1;i<pts.length;i++)if((pts[i].depth+pts[i-1].depth)/2<p.depth)line(pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y,'#ff863a',Math.max(1,2*p.s))
  }
  if(flight.shot&&!flight.bounce&&flight.u>=1&&pt[2]<60&&pt[2]>40){const r=cameraProject(flight.q.x,flight.q.y,60);for(let i=-8;i<=8;i+=4)line(r.x+i*r.s,r.y+3*r.s,r.x+i*.5*r.s,r.y+17*r.s,'#f5f3eb',1)}
 }
 if(rimBurst&&time-rimBurst.at<.95){const e=rimBurst,p=cameraProject(e.x,e.y+60,60),u=clamp((time-e.at)/.95,0,1),r=(e.poster?83:e.perfect?76:46)*u*p.s
  for(let k=0;k<28;k++){let a=k*Math.PI*2/28,d=r*(.75+k%4*.09),s=Math.max(1,Math.round((1-u)*4));box(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.66,s,s,(e.perfect?['#62ff37','#caff78',white,'#39df5a']:[mint,gold,white,orange])[k%4])}
  if(e.perfect&&u<.5){c.save();c.globalAlpha=1-u/.5;oval(p.x,p.y,8*p.s+r,5*p.s+r*.6,'#6dff32',Math.max(1,3*p.s));c.restore()}
 }
 if(tip)camTip();else camMeter()
 if(injuryLeft>0&&injuryPending){const p=injuryPending;for(const offset of [-14,14]){const pos=cameraProject(p.x,p.y+offset);c.save();c.translate(pos.x,pos.y);c.scale(pos.s,pos.s);sidelinePerson(0,0,teams[p.t?away:home],0,'coach');c.restore()}txt('TRAINERS ON COURT',320,92,1,gold)}
 if(camBlend>0){c.save();c.globalAlpha=camBlend*.43;box(0,80,640,280,'#101720');c.restore()}
}
function cameraClick(x,y){
 let best=null,min=32
 for(const p of side(0)){if(p===owner)continue;const pt=cameraProject(p.x,p.y),d=Math.hypot(pt.x-x,pt.y-22*pt.s-y);if(d<min){min=d;best=p}}
 return best
}
