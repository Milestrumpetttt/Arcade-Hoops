// Arcade Hoops: live basket-facing camera. The simulation stays in its
// original court coordinates; only rendering and human input are projected.
let cameraMode='sideline'
try{const saved=localStorage.getItem('rbbl.camera');if(['sideline','endline','broadcastHigh','broadcastBaseline','courtside','behindHigh','behindLow','director','drone'].includes(saved))cameraMode=saved}catch{}
let preferredCamera=cameraMode
let camTargetZ=0,directorView='wide',directorNext=0,directorPossession=-1,directorCrowd=null,directorCrowdStart=-1,camMoveBasis=null
let camYaw=-Math.PI/2,camTilt=.70,camCos=0,camSin=-1,camCo=Math.sqrt(1-.7*.7)
const cameraNames={sideline:'SIDELINE',endline:'BROADCAST',broadcastHigh:'HIGH BROADCAST',broadcastBaseline:'BASELINE BROADCAST',courtside:'FLOOR BROADCAST',behindHigh:'BEHIND HIGH',behindLow:'BEHIND LOW',director:'DIRECTOR',drone:'DRONE CAM'}
let camBowl=null,camBowlKey='',camSign=1,camX=320,camY=224,camD=420,camBlend=0,camPending=0,camTrackAt=0,camClock=0,camFloors=null,camMatch=-1,perfectRun=0,perfectRunAt=-100
function perspectiveOn(){return cameraMode!=='sideline'}
function refreshCameraLabels(){
 for(const id of ['cameraSetting','cameraLobby']){const e=$(id);if(e)e.textContent='CAMERA: '+cameraNames[cameraMode]}
 const b=$('cameraToggle');if(b){b.textContent=cameraNames[cameraMode];b.title=cameraNames[cameraMode]+' (K to change)';b.setAttribute('aria-label','Change camera: '+cameraNames[cameraMode])}
}
function cycleCamera(){
 const values=['sideline','endline','broadcastHigh','broadcastBaseline','courtside','behindHigh','behindLow','director','drone'],previous=cameraMode;cameraMode=values[(values.indexOf(cameraMode)+1)%values.length]
 if(previous==='sideline'&&state==='play'){camTilt=.96;camCo=Math.sqrt(1-.96*.96);camCos=0;camSin=-1;camD=570;camYaw=-Math.PI/2;camX=320;camY=224}
 preferredCamera=cameraMode;try{localStorage.setItem('rbbl.camera',cameraMode)}catch{}
 camSign=1;camBlend=0;camPending=0;camMoveBasis=null;directorNext=0;directorCrowd=null;refreshCameraLabels()
 if(state==='play')say(cameraNames[cameraMode]+' CAMERA',.85)
}
function resetCamera(){
 cameraMode=preferredCamera;refreshCameraLabels()
 camTargetZ=0;directorView='wide';directorNext=0;directorPossession=-1;directorCrowd=null;directorCrowdStart=-1;camMoveBasis=null;camSign=1;camYaw=-Math.PI/2;camTilt=.70;camCos=0;camSin=-1;camCo=Math.sqrt(1-.7*.7);camX=320;camY=224;camD=620;camBlend=camPending=0;camTrackAt=time;camClock=time;camFloors=null;camMatch=-1;camBowl=null;camBowlKey='';perfectRun=0;perfectRunAt=-100
}
function resetMenuCamera(){cameraMode=preferredCamera;refreshCameraLabels()}
function cameraInput(x,y){
 // Behind views are screen relative. Latch the direction basis until the
 // stick / movement keys are released so a swivel cannot reverse a drive.
 if(cameraMode!=='behindHigh'&&cameraMode!=='behindLow'){camMoveBasis=null;return [x,y]}
 if(Math.hypot(x,y)<.08){camMoveBasis=null;return [0,0]}
 const [sin,cos]=camMoveBasis??=[camSin,camCos]
 return [-sin*x-cos*y,cos*x-sin*y]
}
const directorAngles={
 wide:{yaw:-Math.PI/2,tilt:.84,distance:790},
 sideline:{yaw:-Math.PI/2,tilt:.75,distance:505},
 wing:{yaw:-1.10,tilt:.73,distance:645},
 baseline:{yaw:-2.03,tilt:.69,distance:650},
 drive:{yaw:-1.32,tilt:.62,distance:430},
 shot:{yaw:-1.96,tilt:.62,distance:455}
}
function directorTarget(subject){
 const possession=owner?.t??0,sign=possession?-1:1
 const stopped=timeoutLeft>3||injuryLeft>1.15
 if(stopped&&camBowl&&!(free||tip||flight)){
  if(!directorCrowd){
   const section=camBowl.entries.filter(e=>e.j===0&&e.row>=3&&e.row<=8&&e.fans.length)
   const fans=section.flatMap(e=>e.fans).filter(f=>f.p[0]>190&&f.p[0]<480)
   const seat=fans[Math.floor(fans.length*.52)]
   if(seat){directorCrowd=seat.p.slice();directorCrowdStart=time}
  }
  if(directorCrowd&&time-directorCrowdStart<5){
   directorView='crowd'
   return {yaw:-1.57,tilt:.61,distance:340,x:directorCrowd[0],y:directorCrowd[1],z:directorCrowd[2]+19}
  }
 }else{directorCrowd=null;directorCrowdStart=-1}
 const isFinish=flight?.shot&&(flight.dunk||flight.layup)
 if(flight?.shot&&flight.directorClose===undefined)flight.directorClose=!!isFinish||(Math.floor(time*10)+score[0]+score[1])%3===0
 const desired=tip||timeoutLeft||injuryLeft?'wide':flight?.shot&&flight.directorClose?(isFinish?'drive':'shot'):'sideline'
 directorView=desired;directorPossession=possession
 const a=directorAngles[desired]||directorAngles.wide
 // Keep all live angles looking from the same sideline so court-relative
 // controls remain consistent. Replays are free to move behind the basket.
 let x=clamp(subject.x,124,516),y=224+(subject.y-224)*.30,z=0;if(desired==='drive'){x=clamp(subject.x*.70+rim(possession).x*.30,90,550);z=18}
 if(flight?.shot&&flight.directorClose){const h=rim(flight.p.t);x=clamp(flight.x*.22+h.x*.78,83,557);z=24}
 else if(throwIn||free)x=clamp(subject.x,150,490)
 if(tip){x=320;y=224}
 const yaw=desired==='sideline'?-Math.PI/2+(x-320)/340*.24:desired==='drive'?-Math.PI/2+sign*.30:desired==='wing'||desired==='baseline'?-Math.PI/2+(a.yaw+Math.PI/2)*sign:a.yaw
 return {yaw,tilt:a.tilt,distance:a.distance,x,y,z}
}
function followCamera(){
 const dt=clamp(time-camClock,1/120,.1);camClock=time
 const subject=tip?{x:320,y:224}:looseBall||owner||focus||{x:320,y:224}
 const x=clamp(subject.x,124,516),behind=cameraMode==='behindHigh'||cameraMode==='behindLow'
 const sideAngle=cameraMode==='broadcastBaseline'?.68:cameraMode==='courtside'?.40:.24
 const normal={yaw:behind?(owner?.t?Math.PI:0):-Math.PI/2+(x-320)/340*sideAngle,
 tilt:cameraMode==='behindLow'?.48:cameraMode==='behindHigh'?.82:cameraMode==='courtside'?.52:cameraMode==='broadcastHigh'?.88:cameraMode==='broadcastBaseline'?.65:.75,
 distance:cameraMode==='behindLow'?590:cameraMode==='behindHigh'?750:cameraMode==='courtside'?470:cameraMode==='broadcastHigh'?675:cameraMode==='broadcastBaseline'?515:505,
 x:tip?320:x,y:224+(subject.y-224)*.30,z:0}
 if(tip&&cameraMode==='endline')normal.distance=645
 const drone=cameraMode==='drone',attack=owner?.t?-1:1,orbit=Math.sin(time*.33)*.62
 const droneTarget={yaw:(attack===1?0:Math.PI)-attack*(.62+orbit),tilt:flight?.shot ? .63 :.49+Math.sin(time*.43)*.06,distance:tip?665:flight?.shot?470:395+42*Math.sin(time*.30),x:tip?320:clamp(subject.x+attack*25,88,552),y:tip?224:subject.y*.55+224*.45,z:tip?0:28}
 const target=cameraMode==='director'?directorTarget(subject):drone?droneTarget:normal
 const k=1-Math.exp(-dt*(cameraMode==='director'?2.8:3.7))
 const dyaw=Math.atan2(Math.sin(target.yaw-camYaw),Math.cos(target.yaw-camYaw))
 camYaw+=dyaw*k;camCos=Math.cos(camYaw);camSin=Math.sin(camYaw)
 camTilt+=(clamp(target.tilt+(tip?.035:0),.4,.96)-camTilt)*k;camCo=Math.sqrt(1-camTilt*camTilt)
 camX+=(target.x-camX)*k;camY+=(target.y-camY)*k;camTargetZ+=(target.z-camTargetZ)*k
 camD+=(target.distance+(tip?36:0)-(cameraMode!=='director'&&flight?.shot?18:0)-camD)*k
 camSign=1;camBlend=0
}
// The requested framing is a virtual lens target. Place the actual optical
// center inside the arena envelope, then compensate with the lens instead of
// pushing the camera through the ceiling or outside the walls.
let camRenderD=420,camRenderTilt=.70,camRenderCo=Math.sqrt(1-.7*.7),camLens=500,camEye=[320,224,0]
function fitInteriorCamera(){
 const roof=camBowl?.roof||[],dx=-camCos,dy=-camSin
 let boundary=Infinity
 for(const section of roof){
  const A=section.A,B=section.B,ex=B[0]-A[0],ey=B[1]-A[1],den=dx*ey-dy*ex
  if(Math.abs(den)<1e-6)continue
  const ax=A[0]-camX,ay=A[1]-camY,t=(ax*ey-ay*ex)/den,u=(ax*dy-ay*dx)/den
  if(t>=0&&u>=0&&u<=1)boundary=Math.min(boundary,t)
 }
 const ceiling=roof.length?Math.min(...roof.map(r=>r.A[2])):310
 // Keep the eye over the inner seats, with a clearance from the back wall
 // and roof beams. Lower the tilt in compact gyms instead of clipping seats.
 const maxH=Number.isFinite(boundary)?Math.max(45,boundary*.78):400
 const maxV=Math.max(28,ceiling-camTargetZ-24)
 const h=Math.max(12,Math.min(camD*camCo,maxH)),v=Math.max(14,Math.min(camD*camTilt,maxV))
 camRenderD=Math.hypot(h,v);camRenderTilt=v/camRenderD;camRenderCo=h/camRenderD
 camLens=500*camRenderD/Math.max(130,camD)
 camEye=[camX+dx*h,camY+dy*h,camTargetZ+v]
}
function cameraDepth(x,y,z=0){
 const v=(x-camX)*camCos+(y-camY)*camSin
 return camRenderD+v*camRenderCo-(z-camTargetZ)*camRenderTilt
}
function cameraProject(x,y,z=0){
 const v=(x-camX)*camCos+(y-camY)*camSin,co=camRenderCo
 const depth=cameraDepth(x,y,z),s=camLens/Math.max(64,depth)
 const u=(y-camY)*camCos-(x-camX)*camSin
 return {x:320+u*1.14*s,y:203+(-v*camRenderTilt-(z-camTargetZ)*co)*s,s,depth}
}
function camPolygon(points,color,outline){
 const depth=p=>cameraDepth(...p)
 // Clip at the near plane rather than letting behind-camera stands stretch
 // across the entire picture.
 const clipped=[]
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],d=depth(p),e=depth(q),inside=d>=64,next=e>=64
  if(inside)clipped.push(p)
  if(inside!==next){const k=(64-d)/(e-d);clipped.push(p.map((v,j)=>v+(q[j]-v)*k))}
 }
 if(clipped.length<3)return
 const q=clipped.map(p=>cameraProject(...p))
 if(q.every(p=>p.x<0)||q.every(p=>p.x>640)||q.every(p=>p.y<0)||q.every(p=>p.y>360))return
 c.beginPath();q.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=color;c.fill()
 if(outline){c.strokeStyle=outline;c.lineWidth=1;c.stroke()}
}
function camLine(a,b,color,w=1){
 let d=cameraDepth(...a),e=cameraDepth(...b)
 if(d<64&&e<64)return
 if(d<64){const k=(64-d)/(e-d);a=a.map((x,i)=>x+(b[i]-x)*k)}
 else if(e<64){const k=(64-e)/(d-e);b=b.map((x,i)=>x+(a[i]-x)*k)}
 const p=cameraProject(...a),q=cameraProject(...b)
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
  if(Math.min(p.depth,q.depth,r.depth)<65)return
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
function prepareMatchArena(){buildCamBowl()}
// All spectators are volumetric low-poly models in world space. The tiny
// distant models use simplified cuboids; foreground spectators have separate
// chairs, thighs, shins, shoes, arms, heads and instruments. No flat sprites
// are used for people in a 3D stadium view.
const fanFaceColors=new Map()
function fanPaint(color){
 if(!fanFaceColors.has(color))fanFaceColors.set(color,[shadeHex(color,.27),shadeHex(color,.12),color])
 return fanFaceColors.get(color)
}
function fanAppearance(i,group){
 const band=group==='band',skin=['#b97550','#e5ad82','#794a37','#efc298','#a26147'][i%5],
 hair=['#302621','#241f25','#634734','#a7774a','#3f2d24'][i%5]
 return {shirt:fanPaint(band?studentShirt():group==='student'?studentShirt():fanColor(teams[group==='away'?away:home],i)),
 skin:fanPaint(skin),hair:fanPaint(hair),pants:fanPaint(['#27313d','#3b4755','#46515d','#25303e'][i%4]),
 shoes:fanPaint(['#d9d4c7','#2c333a','#686e72','#292d35','#ada79a'][i%5]),
 chair:fanPaint(['#283340','#35414d','#404a56'][i%3]),brass:fanPaint('#d9aa4d'),trim:fanPaint(teams[home][2])}
}
function makeCamFan(p,i,row,group){
 const dx=320-p[0],dy=224-p[1],len=Math.hypot(dx,dy)||1
 return {p,i,row,group,fx:dx/len,fy:dy/len,angle:crowdAngle(p[0],p[1]),colors:fanAppearance(i,group)}
}
function fanFace(batch,color,a,b,d,e){
 let path=batch.get(color);if(!path){path=[];batch.set(color,path)}
 path.push(a[0],a[1],b[0],b[1],d[0],d[1],e[0],e[1])
}
function flushFanFaces(batch){
 for(const [color,points] of batch){c.fillStyle=color;c.beginPath()
  for(let j=0;j<points.length;j+=8){c.moveTo(points[j],points[j+1]);c.lineTo(points[j+2],points[j+3]);c.lineTo(points[j+4],points[j+5]);c.lineTo(points[j+6],points[j+7]);c.closePath()}
  c.fill()
 }
 batch.clear()
}
function camFan(f,waves,batches){
 const p=cameraProject(...f.p);if(p.depth<122||p.x<-35||p.x>675||p.y<-35||p.y>420)return
 const [X,Y,Z]=f.p,fx=f.fx,fy=f.fy,rx=fy,ry=-fx,band=f.group==='band',student=f.group==='student',i=f.i
 const surge=crowdEvent?time-crowdEvent.at-Math.abs(X-crowdEvent.x)/270-f.row*.055:-1
 const wave=waves.some(a=>{const d=Math.abs(f.angle-a);return Math.min(d,Math.PI*2-d)<.28})
 const local=time*(time<crowdBoostUntil?6:2.5)+i*.27
 const standing=!band&&(student||wave||surge>=0&&surge<5.2&&i%5!==0||time<crowdBoostUntil&&Math.sin(local)>.65)
 const jump=standing&&(wave||time<crowdWildUntil)?Math.max(0,Math.sin(local*1.9))*2.7:0
 const colors=f.colors,detail=p.s>.86,close=p.s>1.7
 // The projected basis is the first derivative of the perspective camera at
 // this seat. It preserves the depth, facing and foreshortening of every box.
 // It is substantially cheaper than transforming all eight vertices per limb.
 const F=cameraProject(X+fx,Y+fy,Z),R=cameraProject(X+rx,Y+ry,Z),U=cameraProject(X,Y,Z+1)
 const Ax=R.x-p.x,Ay=R.y-p.y,Bx=F.x-p.x,By=F.y-p.y,Cx=U.x-p.x,Cy=U.y-p.y
 const point=(x,y,z)=>[p.x+Ax*x+Bx*y+Cx*z,p.y+Ay*x+By*y+Cy*z]
 const front=F.depth<p.depth,side=R.depth<p.depth
 function part(layer,x0,x1,y0,y1,z0,z1,color){
  const a=point(x0,y0,z0),b=point(x1,y0,z0),d=point(x0,y1,z0),e=point(x1,y1,z0),A=point(x0,y0,z1),B=point(x1,y0,z1),D=point(x0,y1,z1),E=point(x1,y1,z1)
  const batch=batches[layer]
  fanFace(batch,color[0],...(side?[b,e,E,B]:[d,a,A,D]))
  fanFace(batch,color[1],...(front?[e,d,D,E]:[a,b,B,A]))
  fanFace(batch,color[2],A,B,E,D)
 }
 const height=standing?jump:0,seat=standing?0:2.6
 // The chair back is physically behind the fan and visible from the back.
 const chairLayer=front?0:5
 part(chairLayer,-3.1,3.1,-2.7,-1.9,1.0,7.1,colors.chair)
 if(detail){part(0,-3.1,3.1,-2.5,2.2,2.4,3.1,colors.chair);part(0,-2.6,-2.0,-2.0,-1.4,0,2.6,colors.chair);part(0,2.0,2.6,-2.0,-1.4,0,2.6,colors.chair)}
 if(standing){
  if(detail){for(const d of [-1,1]){const leg=d*1.35;part(1,leg-1.0,leg+1.0,-.7,.8,height+.6,height+6.5,colors.pants);part(1,leg-1.1,leg+1.1,-.75,1.75,height,height+.75,colors.shoes)}}
  else part(1,-2.2,2.2,-.8,.9,height,height+5.8,colors.pants)
 }else if(detail){
  for(const d of [-1,1]){const leg=d*1.35;part(1,leg-1.05,leg+1.05,-1.1,2.1,2.8,4.15,colors.pants);part(1,leg-.78,leg+.78,1.25,2.45,.75,3.1,colors.pants);part(1,leg-1,leg+1,1.0,3.0,0,.8,colors.shoes)}
 }else part(1,-2.2,2.2,-1.1,2.4,1.1,3.9,colors.pants)
 const hip=standing?6.15+height:3.8,chest=hip+4.85,head=chest+.25
 part(2,-2.4,2.4,-1.25,1.35,hip,chest,colors.shirt)
 if(detail){
  const raised=standing&&(wave||surge>=0&&surge<5.2||student&&Math.sin(local)>.35)
  for(const d of [-1,1]){
   const x=d*2.8
   if(raised){part(3,x-.7,x+.7,-.4,.8,chest-1,chest+3.1,colors.skin)}
   else{part(3,x-.7,x+.7,-.6,1.3,hip+.45,chest-.45,colors.skin)}
  }
  if(band){part(3,-.65,.65,1.35,1.55,hip+.35,chest-.2,colors.trim);part(3,-.2,2.9,1.4,2.6,chest-2.1,chest-.95,colors.brass);part(3,2.0,3.0,1.0,3.1,chest-2.4,chest-.65,colors.brass)}
 }
 part(4,-1.72,1.72,-1.24,1.24,head,head+3.25,colors.skin)
 part(4,-1.8,1.8,-1.32,1.32,head+2.65,head+3.55,colors.hair)
 if(student)part(2,-.65,.65,1.35,1.55,hip+1.8,hip+3.4,fanPaint(arenaInk(studentShirt())))
 if(close&&front){
  // Small individually projected eyes, and the front of the home jersey.
  const A=point(-.95,1.25,head+1.8),B=point(-.48,1.25,head+1.8),D=point(-.48,1.25,head+1.45),E=point(-.95,1.25,head+1.45)
  fanFace(batches[4],'#23212a',A,B,D,E)
  const a=point(.48,1.25,head+1.8),b=point(.95,1.25,head+1.8),d=point(.95,1.25,head+1.45),e=point(.48,1.25,head+1.45);fanFace(batches[4],'#23212a',a,b,d,e)
 }
}
function drawFanRow(fans,waves){
 const batches=Array.from({length:6},()=>new Map())
 for(const f of fans)camFan(f,waves,batches)
 for(const batch of batches)flushFanFaces(batch)
}
function buildCamBowl(){
 const profile=arenaProfile(),{rows,md}=profile,ring=(r,z,w,wz)=>arenaRing(r,z,w,wz,profile)
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const entries=[],walls=[],architecture=[]
 let radius=0,z=0,west=0,wz=0
 for(let row=0;row<rows;row++){
  const spec=arenaRowSpec(profile,row),{step:depth,rise,westStep,westRise}=spec
  const inner=ring(radius,z,west,wz),outer=ring(radius+depth,z,west+westStep,wz),up=ring(radius+depth,z+rise,west+westStep,wz+westRise)
  for(let j=0;j<8;j++){
   const k=(j+1)%8,A=inner[j],B=inner[k],C=outer[k],D=outer[j],length=Math.hypot(B[0]-A[0],B[1]-A[1])
   const sections=arenaSectionCount(j,length,profile),concourse=spec.gap&&!(md&&j>=1&&j<=3),suite=concourse&&spec.type==='suite',fans=[],aisles=[]
   for(let n=0;n<sections;n++){
    const a=n/sections,b=(n+1)/sections,outerLength=Math.hypot(C[0]-D[0],C[1]-D[1]),[lo,hi,olo,ohi]=arenaSeatBounds(n,sections,length,outerLength,row)
    if(hi<=lo)continue
    if(n>0)aisles.push([mix(A,B,a),mix(A,B,lo),mix(D,C,olo),mix(D,C,a)])
    if(n<sections-1)aisles.push([mix(A,B,hi),mix(A,B,b),mix(D,C,b),mix(D,C,ohi)])
    if(concourse)continue
    const P=mix(A,B,lo),Q=mix(A,B,hi),R=mix(D,C,olo),S=mix(D,C,ohi),L=mix(P,R,.64),T=mix(Q,S,.64),count=Math.max(1,Math.round(Math.hypot(T[0]-L[0],T[1]-L[1])/(spec.tier===1?8.8:j%2?6.5:7.2)))
    for(let seat=0;seat<count;seat++){
     const p=mix(L,T,(seat+.5)/count)
     let group=arenaFanGroup(profile,row,j,n,sections)
     if(group==='fan'&&awayFanSeat(j,n,row,seat))group='away'
     fans.push(makeCamFan(p,(row*83+j*47+n*19+seat*7)%210,row,group))
    }
   }
   if(concourse){
    const U=up[j],V=up[k]
    for(let n=0;n<sections;n++){
     const lo=(n+.14)/sections,hi=(n+.86)/sections,p=mix(D,C,lo),q=mix(D,C,hi),P=mix(U,V,lo),Q=mix(U,V,hi)
     const inset=(a,b,t)=>{const v=mix(a,b,t);v[0]+=(320-v[0])*.0014;v[1]+=(224-v[1])*.0014;return v}
     architecture.push({poly:[inset(p,P,.10),inset(q,Q,.10),inset(q,Q,.74),inset(p,P,.74)],color:suite?'#294453':'#18212a'})
     if(suite)for(let m=1;m<=2;m++){const a=mix(p,q,m/3),b=mix(P,Q,m/3);architecture.push({poly:[inset(a,b,.12),inset(mix(a,q,.025),mix(b,Q,.025),.12),inset(mix(a,q,.025),mix(b,Q,.025),.74),inset(a,b,.74)],color:'#65717c'})}
    }
    architecture.push({poly:[mix(D,U,.82),mix(C,V,.82),mix(C,V,.91),mix(D,U,.91)],color:profile.primary})
    architecture.push({poly:[mix(D,U,.94),mix(C,V,.94),V,U],color:'#b4bcc5'})
   }
   entries.push({j,row,concourse,suite,tier:spec.tier,type:spec.type,face:[A,B,C,D],riser:[D,C,up[k],up[j]],aisles,fans,mid:mix(mix(A,B,.5),mix(C,D,.5),.5)})
  }
  radius+=depth;z+=rise;west+=westStep;wz+=westRise
 }
 const inner=ring(radius,z,west,wz),outer=ring(radius+8,z+48,west+8,wz+48)
 const tall=['dome','round','halo'].includes(profile.kind)||profile.shape==='round'
 const eaves=ring(radius+13,z+53,west+13,wz+53)
 // Closed roof: all eight sections run to a central ridge, then a full
 // central cap closes the span. The camera sees translucent panels only when
 // the viewing ray would otherwise be blocked by the ceiling.
 const ridge=eaves.map(P=>[320+(P[0]-320)*.19,224+(P[1]-224)*.19,z+(tall?132:94)])
 const center=[320,224,z+(tall?140:97)]
 const roof=[]
 for(let j=0;j<8;j++){const k=(j+1)%8;walls.push({j,face:[inner[j],inner[k],outer[k],outer[j]]})
  const A=eaves[j],B=eaves[k],C=ridge[k],D=ridge[j]
  roof.push({j,A,B,C,D,center,mid:mix(A,B,.5)})
 }
 camBowl={entries,walls,architecture,roof,rows,profile,courtside:[17,623].flatMap(X=>Array.from({length:16},(_,i)=>119+i*14).filter(y=>y<=329&&Math.abs(y-224)>=42).map(y=>makeCamFan([X,y,0],(y*3+X)%210,0,'fan')))};camBowlKey=home+':'+away+':'+crowdTheme
}
function cameraVisibleSegment(j){return j>=0&&j<8}
function camBenchPerson(x,y,t,i,type){
 const p=cameraProject(x,y);if(p.depth<120||p.x<-45||p.x>685||p.y>385||p.y<60)return
 const s=clamp(p.s*.88,.38,1.7),face=Math.sign((224-y)*camCos)||1,kit=teamUniform(t)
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
// The wide camera uses a depth-tested WebGL2 bowl. Each spectator is an
// instanced solid model with a seated and a standing pose; every seat stays
// populated while the camera swivels. The 2D canvas renderer is the fallback.
let bowlGpu=null,bowlGpuFailed=false
function gpuRgb(hex){const n=parseInt(hex.slice(1,7),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
const bowlVertexShared=`
uniform vec4 view; // camera X, Y, distance, target height
uniform vec4 angle; // cosine, sine, tilt, vertical cosine
uniform float focal;
vec4 projectWorld(vec3 p){
 vec3 d=p-vec3(view.xy,view.w);
 float v=dot(d.xy,angle.xy),u=dot(d.xy,vec2(-angle.y,angle.x));
 float z=view.z+v*angle.w-d.z*angle.z;
 return vec4(u*1.78125*focal,-.1277778*z+(v*angle.z+d.z*angle.w)*2.7777778*focal,z-128.0,z);
}
`
function createBowlGpu(){
 const stage=document.createElement('canvas');stage.width=640;stage.height=360
 const gl=stage.getContext('webgl2',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:true})
 if(!gl||!gl.createShader)return null
 const fragment='#version 300 es\nprecision mediump float; in vec3 paint; out vec4 outColor; void main(){outColor=vec4(paint,1.);}'
 function program(source){
  function shader(type,code){const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));return shader}
  const p=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,'#version 300 es\nprecision highp float;\n'+bowlVertexShared+source),fs=shader(gl.FRAGMENT_SHADER,fragment)
  gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);gl.deleteShader(vs);gl.deleteShader(fs)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p
 }
 const stands=program(`layout(location=0) in vec3 pos;layout(location=1) in vec3 color;out vec3 paint;void main(){gl_Position=projectWorld(pos);paint=color;}`)
 const people=program(`
 layout(location=0) in vec4 cube; // unit cube and face lighting
 layout(location=1) in vec4 origin; // seat XYZ, facing cosine
 layout(location=2) in vec4 poseInfo; // facing sine, around-bowl angle, row, seed
 layout(location=3) in vec3 seatedCenter;
 layout(location=4) in vec3 seatedSize;
 layout(location=5) in vec3 stoodCenter;
 layout(location=6) in vec3 stoodSize;
 layout(location=7) in vec4 pigment; // RGB and part type (chair/student/band flag encoded separately)
 uniform vec4 action; // time, boost, wild, event time
 uniform vec4 waveInfo; // event X, wave 1, wave 2, preview
 out vec3 paint;
 void main(){
  float t=action.x,seed=poseInfo.w,localTime=t*(action.y>t?6.:2.5)+seed*.27;
  float d1=abs(poseInfo.y-waveInfo.y),d2=abs(poseInfo.y-waveInfo.z);
  bool wave=(waveInfo.y>=0.&&min(d1,6.283185-d1)<.28)||(waveInfo.z>=0.&&min(d2,6.283185-d2)<.28);
  float surge=t-action.w-abs(origin.x-waveInfo.x)/270.-poseInfo.z*.055;
  float group=mod(pigment.w,10.);
  bool student=group==1.,band=group==2.,chair=pigment.w>=10.&&pigment.w<20.;
  bool excited=!band&&!chair&&(student||wave||(action.w>=0.&&surge>=0.&&surge<5.2&&mod(seed,5.)!=0.)||(action.y>t&&sin(localTime)>.65));
  bool raised=excited&&(wave||(action.w>=0.&&surge>=0.&&surge<5.2)||student&&sin(localTime)>.35);
  float standing=excited?1.:0.;
  if(pigment.w>=20.)standing=raised?1.:0.;
  vec3 offset=mix(seatedCenter,stoodCenter,standing)+cube.xyz*mix(seatedSize,stoodSize,standing);
  if(pigment.w>=20.&&excited&&!raised)offset.z+=2.33;
  if(excited&&(wave||action.z>t))offset.z+=max(0.,sin(localTime*1.9))*2.7;
  vec3 world=origin.xyz+vec3(poseInfo.x*offset.x+origin.w*offset.y,-origin.w*offset.x+poseInfo.x*offset.y,offset.z);
  gl_Position=projectWorld(world);paint=pigment.rgb*cube.w;
 }`)
 const sa=gl.createVertexArray(),sb=gl.createBuffer(),unit=gl.createBuffer(),index=gl.createBuffer(),ib=gl.createBuffer()
 gl.bindVertexArray(sa);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12)
 const cube=[],indices=[]
 function face(a,b,c,d,light){const b0=cube.length/4;for(const p of [a,b,c,d])cube.push(...p,light);indices.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}
 const A=[-.5,-.5,-.5],B=[.5,-.5,-.5],C=[.5,.5,-.5],D=[-.5,.5,-.5],E=[-.5,-.5,.5],F=[.5,-.5,.5],G=[.5,.5,.5],H=[-.5,.5,.5]
 face(A,B,F,E,.86);face(D,C,G,H,.93);face(A,D,H,E,.73);face(B,C,G,F,.81);face(E,F,G,H,1);face(A,B,C,D,.68)
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,unit);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cube),gl.STATIC_DRAW)
 // Indexed cube shares each face's vertices, reducing shader work by a third.
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(indices),gl.STATIC_DRAW)
 gl.bindVertexArray(null);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const uniforms=p=>Object.fromEntries(['view','angle','action','waveInfo','focal'].map(k=>[k,gl.getUniformLocation(p,k)]))
 return {stage,gl,stands,people,sa,sb,unit,index,ib,su:uniforms(stands),pu:uniforms(people),source:null,triCount:0,groups:[]}
}
function prepareGpuBowl(g,bowl){
 const {gl,sb,ib}=g,tri=[],a=teams[home],seatCount=bowl.entries.reduce((n,e)=>n+e.fans.length,0)+bowl.courtside.length,instances=new Float32Array(seatCount*25*24);let cursor=0
 for(const group of g.groups){gl.deleteVertexArray(group.far.vao);gl.deleteVertexArray(group.near.vao)}g.groups=[]
 function quad(points,color){const rgb=gpuRgb(color);for(const i of [0,1,2,0,2,3])tri.push(...points[i],...rgb)}
 function rail(a,b,color){const dx=b[0]-a[0],dy=b[1]-a[1],den=Math.hypot(dx,dy)||1,x=dy/den*.45,y=-dx/den*.45;quad([[a[0]+x,a[1]+y,a[2]+.15],[b[0]+x,b[1]+y,b[2]+.15],[b[0]-x,b[1]-y,b[2]+.15],[a[0]-x,a[1]-y,a[2]+.15]],color)}
 for(const w of bowl.walls)quad(w.face,'#303945')
 for(const e of bowl.entries){
  quad(e.riser,e.concourse?(e.suite?'#1e2936':'#383f48'):e.tier===2?'#283340':e.row%2?'#333d4b':'#28323e')
  quad(e.face,e.concourse?'#66717d':e.tier===1?'#4e515d':e.tier===2?'#46515e':e.row%2?'#535e6c':'#485361')
  if(e.concourse){rail(e.face[0],e.face[1],a[2]);rail(e.face[3],e.face[2],'#111821')}
  else for(const aisle of e.aisles){quad(aisle,'#62666b');rail(aisle[0],aisle[1],'#989a9b');rail(aisle[3],aisle[2],'#394450')}
 }
 for(const panel of bowl.architecture)quad(panel.poly,panel.color)
 function fan(f,detail){
  const {p,fx,fy,colors}=f,band=f.group==='band',student=f.group==='student',group=student?1:band?2:0,origin=[...p,fx,fy,f.angle,f.row,f.i]
  function part(center,size,up,sizeUp,color,flag=0){instances.set([...origin,...center,...size,...up,...sizeUp,...gpuRgb(color[2]),group+flag],cursor);cursor+=24}
  const fixed=(p,s,col)=>part(p,s,p,s,col,10)
  fixed([0,-2.4,4],[6.1,.8,6.3],colors.chair)
  if(detail)fixed([0,-.15,2.7],[6.1,4.7,.7],colors.chair)
  part([0,.1,6.25],[4.8,2.65,4.85],[0,.1,8.58],[4.8,2.65,4.85],colors.shirt)
  part([0,0,10.46],[3.45,2.5,3.25],[0,0,12.79],[3.45,2.5,3.25],colors.skin)
  part([0,0,11.8],[3.6,2.65,.9],[0,0,14.13],[3.6,2.65,.9],colors.hair)
  for(const d of [-1,1]){
   const x=d*1.35,arm=d*2.8
   if(detail){
    part([x,.55,3.45],[1.95,3.2,1.35],[x,0,3.45],[1.8,1.4,6],colors.pants)
    part([x,1.85,1.85],[1.5,1.35,2.8],[x,0,1.85],[1.5,1.35,2.8],colors.pants)
    part([x,2.1,.45],[2.0,2.0,.9],[x,.6,.45],[2.0,2.0,.9],colors.shoes)
   }else part([x,1.05,2.25],[1.7,2.6,3.45],[x,0,3.25],[1.7,1.5,6.1],colors.pants)
   part([arm,.4,6.2],[1.4,1.5,3.8],[arm,.4,11.5],[1.4,1.5,4.1],colors.skin,20)
  }
  if(student)part([0,1.44,7.1],[1.2,.3,1.6],[0,1.44,9.43],[1.2,.3,1.6],fanPaint(arenaInk(studentShirt())))
  if(band&&f.i%5===0){fixed([0,2.0,5.5],[4.8,2.2,3.5],colors.trim);fixed([0,3.2,5.5],[4.2,.5,2.9],fanPaint('#e8e6dc'))}else if(band){fixed([.4,2,7],[3.8,1.3,1.4],colors.brass);fixed([2.2,2.3,7],[1.1,2.1,1.9],colors.brass);fixed([0,0,12.7],[.7,.7,1.5],colors.trim)}
 }
 // Keep individual 3D models even at the farthest tier. Use fewer boxes
 // for distant spectators and prepare row-level draw ranges for frustum culling.
 function group(fans,bounds){
  if(!fans.length)return
  const result={bounds}
  for(const detail of [false,true]){
   const start=cursor/24
   for(const f of fans)fan(f,detail)
   result[detail?'near':'far']={start,count:cursor/24-start,vao:null}
  }
  g.groups.push(result)
 }
 for(const e of bowl.entries)group(e.fans,e.face)
 group(bowl.courtside,[[17,119,0],[623,119,0],[623,329,0],[17,329,0]])
 gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,instances.subarray(0,cursor),gl.STATIC_DRAW)
 for(const group of g.groups)for(const range of [group.far,group.near]){
  const vao=range.vao=gl.createVertexArray();gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,g.unit);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.index);gl.bindBuffer(gl.ARRAY_BUFFER,ib)
  let off=0;for(const [loc,n] of [[1,4],[2,4],[3,3],[4,3],[5,3],[6,3],[7,4]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,96,range.start*96+off*4);gl.vertexAttribDivisor(loc,1);off+=n}
 }
 gl.bindVertexArray(null);g.triCount=tri.length/6;g.source=bowl
}
function drawGpuBowl(){
 if(bowlGpuFailed)return false
 try{
  if(!bowlGpu){bowlGpu=createBowlGpu();if(!bowlGpu){bowlGpuFailed=true;return false}}
  const g=bowlGpu,{gl}=g
  if(gl.isContextLost())return false
  if(g.source!==camBowl)prepareGpuBowl(g,camBowl)
  gl.viewport(0,0,640,360);gl.clearColor(20/255,27/255,38/255,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const setView=u=>{gl.uniform4f(u.view,camX,camY,camRenderD,camTargetZ);gl.uniform4f(u.angle,camCos,camSin,camRenderTilt,camRenderCo);gl.uniform1f(u.focal,camLens/500)}
  gl.useProgram(g.stands);setView(g.su);gl.bindVertexArray(g.sa);gl.drawArrays(gl.TRIANGLES,0,g.triCount)
  gl.useProgram(g.people);setView(g.pu);const waves=crowdWaves()
  gl.uniform4f(g.pu.action,time,crowdBoostUntil,crowdWildUntil,crowdEvent?.at??-1)
  gl.uniform4f(g.pu.waveInfo,crowdEvent?.x??320,waves[0]??-1,waves[1]??-1,0)
  for(const group of g.groups){
   const pts=group.bounds.map(p=>cameraProject(...p))
   if(pts.every(p=>p.depth<90))continue
   // Include the model height, and keep any rows crossing the near plane.
   if(pts.every(p=>p.depth>115)&&(pts.every(p=>p.x<-36)||pts.every(p=>p.x>676)||pts.every(p=>p.y<-28)||pts.every(p=>p.y>416)))continue
   const detail=pts.some(p=>p.depth>115&&p.s>1.25),r=detail?group.near:group.far
   gl.bindVertexArray(r.vao);gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_BYTE,0,r.count)
  }
  gl.bindVertexArray(null)
  c.drawImage(g.stage,0,0,640,360);return true
 }catch(err){console.warn('3D crowd GPU unavailable; using canvas geometry',err);bowlGpuFailed=true;return false}
}

// Opaque interior ceiling. Long-span roof trusses run across the building,
// rather than forming a dense translucent spiderweb over the spectators.
function camRoof(){
 const roof=camBowl?.roof;if(!roof?.length)return
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const sorted=roof.slice().sort((a,b)=>cameraDepth(...b.mid)-cameraDepth(...a.mid))
 for(const {A,B,C,D,center,j} of sorted){
  camPolygon([A,B,C,D],j%2?'#242e3a':'#293543')
  camPolygon([D,C,center],'#26313e')
  camLine(A,B,'#657382',1.4)
 }
 const north=roof[0],south=roof[4],count=camBowl.profile.capacity>10000?9:6
 for(let i=1;i<count;i++){
  const f=i/count,aa=mix(north.A,north.B,f),bb=mix(south.B,south.A,f)
  const a=[aa[0],aa[1],aa[2]-10],b=[bb[0],bb[1],bb[2]-10]
  const A=[a[0],a[1],a[2]+15],B=[b[0],b[1],b[2]+15]
  camLine(a,b,'#627181',1.7);camLine(A,B,'#4e5d6c',1.2)
  for(let j=0;j<8;j++){
   const p=mix(a,b,j/8),q=mix(A,B,(j+1)/8)
   camLine(p,q,'#526373',.8)
   if(j%2===1){const l=mix(a,b,(j+.5)/8),x=cameraProject(l[0],l[1],l[2]-4)
    if(x.depth>70&&x.x>0&&x.x<640&&x.y>0&&x.y<360){
     const w=Math.max(2,8*x.s);box(x.x-w/2,x.y-1,w,3,'#141b25');box(x.x-w/2+1,x.y,w-2,1.5,'#fff4d5')
    }
   }
  }
 }
}
function camArena(){
 const a=teams[home],far=camSign,base=far===1?640:0,v=currentVenue()
 box(0,0,640,360,'#141b26')
 if(!camBowl||camBowlKey!==home+':'+away+':'+crowdTheme)buildCamBowl()
 fitInteriorCamera()
 const gpu=drawGpuBowl()
 if(!gpu){
 // Bowl exterior, tiers, continuous steps and integrated stair aisles.
 for(const w of camBowl.walls)if(cameraVisibleSegment(w.j))camPolygon(w.face,'#303945','#202833')
 const entries=camBowl.entries.filter(e=>e.face.some(p=>cameraDepth(...p)>64)).sort((a,b)=>cameraDepth(...b.mid)-cameraDepth(...a.mid))
 const waves=crowdWaves()
 for(const e of entries){
  const projected=e.face.map(p=>cameraProject(...p));if(projected.every(p=>p.depth>115)&&(projected.every(p=>p.x<-40)||projected.every(p=>p.x>680)||projected.every(p=>p.y<-38)||projected.every(p=>p.y>400)))continue
  camPolygon(e.riser,e.concourse?(e.suite?'#1e2936':'#383f48'):e.tier===2?'#283340':e.row%2?'#333d4b':'#28323e')
  if(e.concourse){camPolygon(e.face,'#66717d');camLine(e.face[0],e.face[1],a[2],2);camLine(e.face[3],e.face[2],'#111821',2)}
  else{
   camPolygon(e.face,e.row%2?'#535e6c':'#485361')
   for(let i=0;i<e.aisles.length;i++){
    const aisle=e.aisles[i];camPolygon(aisle,'#62666b');camLine(aisle[0],aisle[1],'#989a9b',.55);camLine(aisle[3],aisle[2],'#394450',.5)
    // Continuous steel handrails run along one side of each aisle.
    if(i%2===0&&e.row%3===0){const p=aisle[0],q=aisle[3],a=[p[0],p[1],p[2]+11],b=[q[0],q[1],q[2]+20]
     camLine(a,b,'#929aa4',.45);if(e.row%3===0)camLine(p,a,'#9ca9b5',.45)}
   }
   drawFanRow(e.fans,waves)
  }
 }
 for(const panel of camBowl.architecture)camPolygon(panel.poly,panel.color)
 }
 camRoof()
 // Low, continuous baseline boards stand outside both endlines.
 for(const X of [11,629]){
  camPolygon([[X,80,0],[X,368,0],[X,368,12],[X,80,12]],a[3])
  camLine([X,80,12],[X,368,12],a[2],1.5)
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
 if(!gpu)drawFanRow(camBowl.courtside,crowdWaves())
}
function camRimParts(t){
 const h=rim(t),age=time-netSwish[t],swing=age>=0&&age<.65?Math.sin(age*26)*3*(1-age/.65):0,stretch=age>=0&&age<.35?Math.sin(age/.35*Math.PI)*5:0
 const rings=[]
 for(let row=0;row<5;row++){
  const v=row/4,r=10-4.7*v
  rings.push(Array.from({length:12},(_,i)=>{const a=(i+(row%2)*.5)*Math.PI/6;return cameraProject(h.x+Math.cos(a)*r+swing*v,224+Math.sin(a)*r,60-(18+stretch)*v)}))
 }
 return rings
}
function camNet(t,frontOnly=false){
 const rings=camRimParts(t),center=cameraProject(rim(t).x,224,60),s=center.s
 if(center.depth<64)return
 for(let row=0;row<4;row++)for(let i=0;i<12;i++){
  const a=rings[row][i]
  for(const j of [i,(i+(row%2?1:11))%12]){
   const b=rings[row+1][j],front=(a.depth+b.depth)/2<cameraDepth(rim(t).x,224,60-(row+.5)*4.5)
   if(frontOnly&&!front)continue
   line(a.x,a.y,b.x,b.y,front?'#f6f3e7':'#aab5c2',Math.max(.65,s*(front?1:.72)))
  }
 }
 const ring=[]
 for(let i=0;i<=48;i++){const a=i*Math.PI/24;ring.push(cameraProject(rim(t).x+10*Math.cos(a),224+10*Math.sin(a),60))}
 for(let i=1;i<ring.length;i++){
  if(frontOnly&&(ring[i-1].depth+ring[i].depth)/2>=center.depth)continue
  line(ring[i-1].x,ring[i-1].y,ring[i].x,ring[i].y,'#923d18',Math.max(1.3,3*s))
  line(ring[i-1].x,ring[i-1].y-.35*s,ring[i].x,ring[i].y-.35*s,'#fa8236',Math.max(.9,1.8*s))
 }
}
function camHoop(t){
 const h=rim(t),d=dir(t),base=h.x+d*51
 const ground=cameraProject(base,224),rimP=cameraProject(h.x,224,60),board=cameraProject(h.x+d*13,224,83)
 if(ground.depth<64||rimP.depth<64||rimP.y>430)return
 c.save()
 if((cameraMode==='courtside'||cameraMode==='behindLow')&&ground.depth<250)c.globalAlpha=.62
 camPolygon([[base-11,208,0],[base+11,208,0],[base+11,240,0],[base-11,240,0]],'#26344a','#101625')
 camLine([base,224,2],[base,224,66],'#101927',Math.max(4,11*ground.s))
 camLine([base,224,62],[h.x+d*13,224,83],'#7c899c',Math.max(3,5*board.s))
 camPolygon([[h.x+d*13,198,63],[h.x+d*13,250,63],[h.x+d*13,250,98],[h.x+d*13,198,98]],'#dce7eb',time<hoopHornUntil?'#ff2c26':'#141c2a')
 camPolygon([[h.x+d*12,213,68],[h.x+d*12,235,68],[h.x+d*12,235,85],[h.x+d*12,213,85]],'#c5d9e3','#718694')
 camLine([h.x+d*14,224,60],[h.x+d*9,224,60],'#d35b21',Math.max(2,3*rimP.s))
 camNet(t)
 const X=h.x+d*14,F=X-d*2.4,B=X+d*3.2
 const quad=(x,l,r,bot,top)=>[[x,224+l,bot],[x,224+r,bot],[x,224+r,top],[x,224+l,top]]
 camLine([X,224,98],[X,224,101],'#697786',2)
 camPolygon([[F,211,116],[F,237,116],[B,237,116],[B,211,116]],'#515b67')
 camPolygon([[F,211,100],[B,211,100],[B,211,116],[F,211,116]],'#242f3c')
 camPolygon([[F,237,100],[B,237,100],[B,237,116],[F,237,116]],'#242f3c')
 const cameraX=camEye[0],front=(cameraX-F)*d<0
 camPolygon(quad(front?F:B,-13,13,100,116),'#1b232c','#0d131c')
 if(front){
  camPolygon(quad(F-d*.12,-12,12,101,115),time<hoopHornUntil?'#b12521':'#596577')
  camPolygon(quad(F-d*.24,-11,11,102,114),'#141820')
  const digits=shotClockReadout()
  for(let i=0;i<digits.length;i++){
   const glyph=varsityDigits[Number(digits[i])]
   if(!glyph)continue
   for(let row=0;row<7;row++)for(let col=0;col<4;col++)if(parseInt(glyph[row],16)&(8>>col)){
    const y=d*(-9+i*10+col*2),y2=y+d*1.65,z=112-row*1.43
    camPolygon(quad(F-d*.4,Math.min(y,y2),Math.max(y,y2),z-1.3,z),'#ff594c')
   }
  }
 }
 c.restore()
}
function camSprite(p){
 const pos=cameraProject(p.x,p.y)
 if(pos.depth<65||pos.x<-60||pos.x>700||pos.y<-35||pos.y>420)return
 const s=clamp(pos.s,.45,2.2),face=p.face
 // The exact live sprite renderer, including dribbles, jersey number,
 // crossover, jumps and falls. Billboard stays vertical at every depth.
 c.save();c.translate(pos.x,pos.y);c.scale(s,s);c.translate(-p.x,-p.y)
 const vx=p===owner&&(hold!==null||p.jump>0||flight?.p===p)?dir(p.t)*80:Math.hypot(p.vx,p.vy)>12?p.vx:p===owner?dir(p.t)*50:(owner?.x??320)-p.x
 const vy=p===owner&&(hold!==null||p.jump>0||flight?.p===p)?0:Math.hypot(p.vx,p.vy)>12?p.vy:p===owner?0:(owner?.y??224)-p.y
 p.face=Math.sign(-vx*camSin+vy*camCos)||face
 try{sprite(p)}finally{p.face=face;c.restore()}
 // Soft floor reflection gives the timber depth without obscuring markings.
 if(p===focus&&!tip){const parts=playerName(p).split(' '),name=parts[/^(JR\.?|SR\.?|II|III|IV)$/i.test(parts.at(-1))?parts.length-2:parts.length-1].toUpperCase().replace(/[^A-Z0-9'-]/g,'').slice(0,12)
  if(pos.y<333){box(pos.x-(name.length*6+5)/2,pos.y+9,name.length*6+5,10,'#101725cc');txt(name,pos.x,pos.y+11,1,white)}
 }
 if(!window.gameReplay?.isActive()&&!tip&&owner&&!owner.t&&!flight&&!free&&ready()){
  const index=receivers.indexOf(p);if(index>=0){c.save();c.globalAlpha=throwIn?.9:.2+.6*(1-clamp(age/2,0,1));box(pos.x-6,pos.y+5,12,12,ink);txt(index+1,pos.x,pos.y+7,1,white);c.restore()}
 }
}
function camBall(x,y,z,scale=1){
 const pos=cameraProject(x,y,z);if(pos.depth>64)ball(pos.x,pos.y,Math.max(2,6*pos.s*scale))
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
  for(let i=0;i<h;i++)box(x,y+h-1-i,8,1,meterColor(i===Math.round(shotCenter/.88*(h-1))?shotCenter:i/(h-1)*.88))
  const fill=y+h-Math.round(u/.88*h)
  box(x,y,8,Math.max(0,fill-y),'#10141e66');box(x-4,clamp(fill,y,y+h)-1,16,3,ink);box(x-3,clamp(fill,y,y+h),14,1,white)
 }else{
  const w=clamp(chargeProfile.width,32,98),l=clamp(p.x-w/2,8,632-w),top=clamp(p.y-65*p.s,90,322)
  box(l-3,top-3,w+6,14,ink);box(l-1,top-1,w+2,10,white)
  for(let i=0;i<w;i++)box(l+i,top,1,8,meterColor(i===Math.round(shotCenter/.88*(w-1))?shotCenter:i/(w-1)*.88))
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
function drawPerspectiveGame(replay=false){
 heldBall=null
 if(state==='play'&&!replay)followCamera()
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
  if(flight.shot&&!flight.bounce&&flight.u>=.94&&pt[2]<=64&&pt[2]>=37)camNet(flight.p.t,true)
 }
 if(rimBurst&&time-rimBurst.at<.95){const e=rimBurst,p=cameraProject(e.x,e.y+60,60),u=clamp((time-e.at)/.95,0,1),r=(e.poster?83:e.perfect?76:46)*u*p.s
  for(let k=0;k<28;k++){let a=k*Math.PI*2/28,d=r*(.75+k%4*.09),s=Math.max(1,Math.round((1-u)*4));box(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.66,s,s,(e.perfect?['#62ff37','#caff78',white,'#39df5a']:[mint,gold,white,orange])[k%4])}
  if(e.perfect&&u<.5){c.save();c.globalAlpha=1-u/.5;oval(p.x,p.y,8*p.s+r,5*p.s+r*.6,'#6dff32',Math.max(1,3*p.s));c.restore()}
 }
 if(!replay){if(tip)camTip();else camMeter()}
 if(injuryLeft>0&&injuryPending){const p=injuryPending;for(const offset of [-14,14]){const pos=cameraProject(p.x,p.y+offset);c.save();c.translate(pos.x,pos.y);c.scale(pos.s,pos.s);sidelinePerson(0,0,teams[p.t?away:home],0,'coach');c.restore()}txt('TRAINERS ON COURT',320,92,1,gold)}
 if(!replay&&cameraMode==='director'&&camTargetZ>12&&(timeoutLeft||injuryLeft)){box(16,307,167,26,'#111923e8');box(16,307,3,26,teams[home][2]);txt('DIRECTOR CAM',100,313,1,gold);txt('HOME CROWD',100,323,1,white)}
 if(camBlend>0){c.save();c.globalAlpha=camBlend*.43;box(0,80,640,280,'#101720');c.restore()}
}
function cameraClick(x,y){
 let best=null,min=32
 for(const p of side(0)){if(p===owner)continue;const pt=cameraProject(p.x,p.y),d=Math.hypot(pt.x-x,pt.y-22*pt.s-y);if(d<min){min=d;best=p}}
 return best
}
