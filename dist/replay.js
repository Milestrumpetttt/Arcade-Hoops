// Short, local snapshots of actual plays. The simulation is paused during playback.
(()=>{
 const modes=['OFF','HIGHLIGHTS','OFTEN','ALL FIELD GOALS']
 let frequency=1,frames=[],lastCapture=0,pending=null,active=null
 try{const v=localStorage.getItem('rbbl.replayFrequency');if(v!==null&&/^[0-3]$/.test(v))frequency=Number(v)}catch{}
 const skip=document.getElementById('skipReplay')
 const label=()=>modes[frequency]
 function refresh(){const b=document.getElementById('replayFrequency');if(b)b.textContent='REPLAYS: '+label()}
 function cycle(){frequency=(frequency+1)%modes.length;if(!frequency)frames=[];try{localStorage.setItem('rbbl.replayFrequency',String(frequency))}catch{}refresh();return label()}
 function capture(force=false){
  if(!frequency||state!=='play'||introLeft>0||tip||!players?.length||!owner||active)return
  if(!force&&time-lastCapture<1/22)return
  lastCapture=time
  const index=players.indexOf(owner),shot=flight?{...flight,p:players.indexOf(flight.p),q:{x:flight.q.x,y:flight.q.y}}:null
  frames.push({at:time,players:players.map(p=>({...p,fallPose:p.fallPose?{...p.fallPose}:p.fallPose})),owner:index,shot})
  while(frames.length&&time-frames[0].at>2.7)frames.shift()
 }
 function trigger(f){
  if(!frequency||!f||f.ft||frames.length<5)return
  if(frequency===1&&!f.dunk&&!f.perfect&&!f.poster)return
  if(frequency===2&&!f.dunk&&!f.perfect&&!f.poster&&Math.random()>.35)return
  capture(true);pending={frames:frames.slice(),basketX:f.q.x,poster:!!f.poster,dunk:!!f.dunk,perfect:!!f.perfect}
 }
 function begin(){if(!pending||active)return;active={...pending,position:0};pending=null;frames=[];skip.hidden=false;keys={};joy=[0,0]}
 function finish(){active=null;pending=null;frames=[];skip.hidden=true;keys={};joy=[0,0]}
 function draw(dt){
  if(!active)return false
  const r=active;r.position+=Math.min(dt,.1)*.68
  const duration=Math.max(.1,r.frames.at(-1).at-r.frames[0].at)
  if(r.position>duration+.55){finish();return false}
  let frame=r.frames[0];for(const f of r.frames){if(f.at-r.frames[0].at>r.position)break;frame=f}
  const old={players,owner,focus,flight,hold,lock,tip,looseBall,dead,combo,controlSwap,camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camSign}
  try{
   players=frame.players;owner=players[frame.owner]||players[0];focus=null;hold=null;lock=0;tip=null;looseBall=null;dead=null;combo=null;controlSwap=null
   flight=frame.shot?{...frame.shot,p:players[frame.shot.p]||owner}:null
   const progress=Math.min(1,r.position/duration),sign=r.basketX>320?1:-1
   camYaw=(sign>0?.1:Math.PI+.1)+(-.32+progress*.64);camCos=Math.cos(camYaw);camSin=Math.sin(camYaw);camTilt=.72;camCo=Math.sqrt(1-camTilt*camTilt);camX=r.basketX-sign*95;camY=224;camD=570;camSign=1
   c.save();try{camArena();camHoop(0);camHoop(1);[...players].sort((a,b)=>cameraDepth(b.x,b.y)-cameraDepth(a.x,a.y)).forEach(camSprite)
   if(flight){const point=cameraFlightPoint(flight,flight.u);camBall(...point)}else if(owner)camBall(owner.x+(owner.dribbleHand||1)*11,owner.y,18)
   box(16,13,150,25,'#111820ee');txt('INSTANT REPLAY',91,21,1,gold);txt(r.poster?'POSTER':r.dunk?'DUNK':r.perfect?'PERFECT SHOT':'SCORE',91,31,1,white)}finally{c.restore()}
  }catch(err){console.error('Replay unavailable',err);finish()}
  finally{({players,owner,focus,flight,hold,lock,tip,looseBall,dead,combo,controlSwap,camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camSign}=old)}
  return !!active
 }
 skip.onclick=finish
 document.addEventListener('keydown',e=>{if(active&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();finish()}},true)
 document.getElementById('replayFrequency').onclick=cycle
 refresh()
 window.gameReplay={capture,trigger,begin,draw,finish,cycle,label,isActive:()=>!!active}
})()
