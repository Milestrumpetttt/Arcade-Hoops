// Instant replay uses a rolling record of the live game, including player
// animation, ball flight, the net and crowd. It never advances the match.
(()=>{
 const modes=['OFF','HIGHLIGHTS','OFTEN','ALL FIELD GOALS']
 let frequency=1,frames=[],lastCapture=-Infinity,pending=null,active=null
 try{const v=localStorage.getItem('rbbl.replayFrequency');if(v!==null&&/^[0-3]$/.test(v))frequency=Number(v)}catch{}
 const skip=document.getElementById('skipReplay'),setting=document.getElementById('replayFrequency')
 const label=()=>modes[frequency]
 function refresh(){if(setting)setting.textContent='REPLAYS: '+label()}
 function cycle(){frequency=(frequency+1)%modes.length;if(!frequency)finish();try{localStorage.setItem('rbbl.replayFrequency',String(frequency))}catch{}refresh();return label()}
 const copy=o=>o?{...o}:null
 function capture(force=false){
  if(!frequency||state!=='play'||introLeft>0||halftimeLeft>0||tip||!players?.length||!owner||active)return
  if(!force&&time-lastCapture<1/30)return
  if(time<lastCapture){frames=[];lastCapture=-Infinity}
  lastCapture=time
  const shot=flight?{...flight,p:players.indexOf(flight.p),q:{x:flight.q.x,y:flight.q.y},poster:undefined,contester:undefined,chasers:undefined}:null
  const snap={at:time,elapsed,players:players.map(p=>({...p,fallPose:copy(p.fallPose)})),owner:players.indexOf(owner),shot,hold,lock,loose:copy(looseBall),dead:copy(dead),combo:copy(combo),netSwish:netSwish.slice(),rimBurst:copy(rimBurst),crowdEvent:copy(crowdEvent),crowdBoostUntil,crowdWildUntil,lastMade:copy(lastMade),score:score.slice()}
  if(frames.at(-1)?.at===time)frames[frames.length-1]=snap
  else frames.push(snap)
  while(frames.length&&time-frames[0].at>3.6)frames.shift()
 }
 function trigger(f){
  if(!frequency||!f||f.ft||frames.length<4||pending||active)return
  if(frequency===1&&!f.dunk&&!f.perfect&&!f.poster)return
  if(frequency===2&&!f.dunk&&!f.perfect&&!f.poster&&Math.random()>.35)return
  capture(true)
  pending={at:time,basketX:f.q.x,poster:!!f.poster,dunk:!!f.dunk,perfect:!!f.perfect,points:f.points,team:f.p.t,name:playerName(f.p),number:jerseyNo(f.p),end:time+(f.poster?.63:.40)}
 }
 function resetInput(){
  keys={};joy=[0,0];stick=[0,0];touchSprint=false;touchGuard=false
  if(typeof screenIntent!=='undefined'&&screenIntent){clearTimeout(screenIntent);screenIntent=0}
  if(typeof camMoveBasis!=='undefined')camMoveBasis=null
 }
 function begin(){
  if(!pending||active||time<pending.end)return
  capture(true)
  const start=pending.at-(pending.dunk?2.35:2.75),record=frames.filter(f=>f.at>=start)
  if(record.length<5){pending=null;return}
  active={...pending,frames:record,position:0,index:0,pass:0};pending=null;frames=[]
  skip.hidden=false;document.body.classList.add('replay-active');resetInput()
 }
 function finish(){
  const wasActive=!!active;active=null;pending=null;frames=[];lastCapture=-Infinity;skip.hidden=true;document.body.classList.remove('replay-active')
  if(wasActive)resetInput()
 }
 const lerp=(a,b,t)=>a+(b-a)*t
 function sample(r){
  const at=r.frames[0].at+r.position
  while(r.index+1<r.frames.length&&r.frames[r.index+1].at<=at)r.index++
  const a=r.frames[r.index],b=r.frames[r.index+1]
  if(!b)return a
  const u=clamp((at-a.at)/(b.at-a.at||1),0,1)
  const ps=a.players.map((p,i)=>{const next=b.players[i];if(!next)return {...p,fallPose:copy(p.fallPose)}
   const q={...p,fallPose:copy(p.fallPose)}
   for(const k of ['x','y','vx','vy','walk','jump','reach','fall','stamina'])if(Number.isFinite(p[k])&&Number.isFinite(next[k]))q[k]=lerp(p[k],next[k],u)
   return q
  })
  let shot=a.shot?{...a.shot,q:{...a.shot.q}}:null
  if(shot&&b.shot&&shot.p===b.shot.p&&shot.shot===b.shot.shot&&shot.bounce===b.shot.bounce&&b.shot.u>=shot.u)shot.u=lerp(shot.u,b.shot.u,u)
  const combo=copy(a.combo)
  if(combo&&b.combo?.kind===combo.kind)combo.time=lerp(combo.time,b.combo.time,u)
  return {...a,at,elapsed:lerp(a.elapsed,b.elapsed,u),players:ps,shot,combo}
 }
 function draw(dt){
  if(!active)return false
  const r=active;r.position+=Math.min(dt,.1)*.77
  const duration=Math.max(.1,r.frames.at(-1).at-r.frames[0].at)
  if(r.position>duration+.23){
   if(r.pass===0&&(r.dunk||r.perfect||r.poster||r.points===3)){r.pass=1;r.index=0;r.position=Math.max(0,duration-2.3)}
   else{finish();return false}
  }
  const f=sample(r)
  const old={players,owner,focus,flight,hold,lock,tip,looseBall,dead,combo,controlSwap,camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camSign,camTargetZ,time,elapsed,netSwish,rimBurst,crowdEvent,crowdBoostUntil,crowdWildUntil,lastMade,heldBall,pick,free,throwIn,keys,padMode}
  try{
   players=f.players;owner=players[f.owner]||players[0];focus=null;hold=f.hold;lock=f.lock;tip=null;looseBall=f.loose;dead=f.dead;combo=f.combo;controlSwap=null;pick=free=throwIn=null;keys={};padMode=false
   time=f.at;elapsed=f.elapsed;netSwish=f.netSwish;rimBurst=f.rimBurst;crowdEvent=f.crowdEvent;crowdBoostUntil=f.crowdBoostUntil;crowdWildUntil=f.crowdWildUntil;lastMade=f.lastMade
   flight=f.shot?{...f.shot,p:players[f.shot.p]||owner}:null
   const progress=clamp(r.position/duration,0,1),sign=r.basketX>320?1:-1,ease=progress*progress*(3-2*progress)
   // A low baseline orbit for drives, longer sideline tracking for jump shots.
   const shooter=players.find(p=>p.t===r.team&&jerseyNo(p)===r.number)||owner
   if(r.pass===1){
    // An actual moving perspective camera follows behind the scorer, rises
    // toward shoulder height and banks toward the basket on the finish.
    const p=clamp((r.position-Math.max(0,duration-2.3))/Math.min(2.3,duration),0,1),smooth=p*p*(3-2*p)
    const attack=r.basketX>320?0:Math.PI
    camYaw=attack+sign*(-.27-.69*smooth);camTilt=.43+.20*smooth;camD=322-42*Math.sin(p*Math.PI)+32*smooth
    camX=shooter.x+(r.basketX-shooter.x)*(.10+.28*smooth);camY=shooter.y+(224-shooter.y)*.34;camTargetZ=22+9*smooth
   }else{
    const startYaw=r.dunk?-Math.PI/2+sign*.64:-Math.PI/2-sign*.37
    camYaw=startYaw+sign*(r.dunk?-.94:.67)*ease
    camTilt=r.dunk?.62+.10*ease:.75
    const x=flight?.shot?flight.x*.37+r.basketX*.63:shooter.x*.62+r.basketX*.38
    camX=clamp(x,130,510);camY=224;camD=r.dunk?455:525;camTargetZ=0
   }
   camCos=Math.cos(camYaw);camSin=Math.sin(camYaw);camCo=Math.sqrt(1-camTilt*camTilt);camSign=1
   c.save();try{
    drawPerspectiveGame(true)
    box(14,12,154,22,'#111923f5');box(14,12,4,22,teams[r.team?away:home][2]);txt(r.pass===1?'DRONE CAM':'INSTANT REPLAY',93,19,1,white)
    box(14,306,298,38,'#111923f5');box(14,306,4,38,teams[r.team?away:home][2])
    const name=r.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 .'-]/g,'').slice(0,31)
    txt('#'+r.number+' '+name,163,312,1,white)
    const title=r.poster?'POSTERIZER':r.dunk?'SLAM DUNK':r.perfect?'PERFECT RELEASE':r.points===3?'THREE POINTER':'MADE BASKET'
    txt(title,163,324,1,r.perfect?'#77ff42':gold)
    box(18,339,290,2,'#4b5361');box(18,339,290*progress,2,gold)
   }finally{c.restore()}
  }catch(err){console.error('Replay unavailable',err);finish()}
  finally{({players,owner,focus,flight,hold,lock,tip,looseBall,dead,combo,controlSwap,camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camSign,camTargetZ,time,elapsed,netSwish,rimBurst,crowdEvent,crowdBoostUntil,crowdWildUntil,lastMade,heldBall,pick,free,throwIn,keys,padMode}=old)}
  return !!active
 }
 skip.onclick=finish
 document.addEventListener('keydown',e=>{if(active&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();finish()}},true)
 if(setting)setting.onclick=cycle
 refresh()
 window.gameReplay={capture,trigger,begin,draw,finish,cycle,label,isActive:()=>!!active}
})()
