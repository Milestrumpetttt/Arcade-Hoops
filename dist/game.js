'use strict'
const $=s=>document.getElementById(s),canvas=document.querySelector('canvas'),
ink='#100e29',white='#fff7dd',gold='#ffda43',mint='#45ffcd',orange='#ff652a',
teams=`LOS ANGELES|LAKERS|FDB927|552583|LAL
BOSTON|CELTICS|45cf82|006139|BOS
ATLANTA|HAWKS|ff4a49|961525|ATL
BROOKLYN|NETS|dddddd|242427|BKN
CHARLOTTE|HORNETS|13c4d1|321860|CHA
CHICAGO|BULLS|fc284c|880926|CHI
CLEVELAND|CAVALIERS|ffbd53|860038|CLE
DALLAS|MAVERICKS|56b6ff|00538c|DAL
DENVER|NUGGETS|fec524|12264c|DEN
DETROIT|PISTONS|ff364f|1d428a|DET
GOLDEN STATE|WARRIORS|ffc72c|1d428a|GSW
HOUSTON|ROCKETS|ff4056|9f092e|HOU
INDIANA|PACERS|fdbb30|002d62|IND
LOS ANGELES|CLIPPERS|ff464e|142c5a|LAC
MEMPHIS|GRIZZLIES|8bb9e7|20345c|MEM
MIAMI|HEAT|ff454d|810127|MIA
MILWAUKEE|BUCKS|eee1c6|064b32|MIL
MINNESOTA|TIMBERWOLVES|78be20|0c355e|MIN
NEW ORLEANS|PELICANS|d7b578|082747|NOP
NEW YORK|KNICKS|ff8034|0060ad|NYK
OKLAHOMA CITY|THUNDER|36bfff|133976|OKC
ORLANDO|MAGIC|39baff|064684|ORL
PHILADELPHIA|76ERS|ff4058|006bb6|PHI
PHOENIX|SUNS|ff812c|371674|PHX
PORTLAND|TRAIL BLAZERS|ff4141|25252c|POR
SACRAMENTO|KINGS|b59bf4|522d81|SAC
SAN ANTONIO|SPURS|c4ced4|25252b|SAS
TORONTO|RAPTORS|ff384b|83122a|TOR
UTAH|JAZZ|95cbee|492b86|UTA
WASHINGTON|WIZARDS|fa4659|002b5c|WAS`.split('\n').map(row=>{let [a,b,c,d,e]=row.split('|');return [a,b,'#'+c,'#'+d,e]})
const renderScale=2;canvas.width=640*renderScale;canvas.height=360*renderScale
let c=canvas.getContext('2d');c.scale(renderScale,renderScale);c.imageSmoothingEnabled=false
let picking=-1
let home=0,away=1,state='menu',time=0,muted=false,audio,seed=44
try{muted=localStorage.getItem('rbbl.muted')==='true'}catch{}
let difficulty=1
function tone(f,d=.08,end=f,type='square',vol=.045){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+d)
}
function wake(){if(window.AudioContext){audio??=new AudioContext();audio.resume();fans()}}
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function pixel(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)}
function line(x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function oval(x,y,w,h,col,stroke=0){c.beginPath();c.ellipse(x,y,w,h,0,0,7);if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}}
const numberGlyph=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111']
const glyphs={}
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!:-+/<>?'.split('').forEach((k,i)=>glyphs[k]=[
'ehhvh hh','uhhuhhu','fgggggf','uhhhhhu','vgguggv','vgguggg','fggnhhf','hhhvhhh','e44444e','71111he','hikokih','ggggggv','hrllhhh','hptnjhh','ehhhhhe','uhhuggg','ehhhlid','uhhukih','fgg e11u','v444444','hhhhhhe','hhhhha4','hhhlllh','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11611u','26ain22','vggu11u','eggu hhe','v124888','ehhehhe','ehhf11e','0000066','4444404','0440440','000v000','004v400','11248gg','248g842','8421248','eh12404'][i].replaceAll(' ',''))
glyphs['%']='pq248bj';glyphs['#']='aavavaa';glyphs[',']='0000448';glyphs["'"]='4400000'
function txt(str,x,y,s,col=white,shadow=0,italic=false){
 str=String(str);if(shadow)txt(str,x,y+shadow,s,ink,0,italic)
 x-=Math.floor((str.length*6-1)*s/2)
 for(let ch of str){let g=glyphs[ch];if(g)for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(parseInt(g[j],32)&16>>i)box(x+i*s+(italic?Math.floor((6-j)*s*.24):0),y+j*s,s,s,Array.isArray(col)?col[j]:col);x+=s*6}
}
// Five panel styles in ten leather colorways, shared by every camera.
const ballPalettes=[
 ['#e98531','#ae4c1d','#f9a553','#a64a20'], // traditional
 ['#f1e6c6','#a82538','#284b91','#eee3ce'], // red white blue
 ['#e44348','#941b2b','#24262e','#f6c342'],
 ['#368cd8','#133d8a','#f1f4ff','#edaf35'],
 ['#783db8','#452078','#ebba39','#f5e5f6'],
 ['#248b58','#135234','#e4f6d7','#a9d34e'],
 ['#eee9db','#8f9baa','#1c2638','#f2b833'],
 ['#242b39','#0f1420','#f9b42f','#c4cbd6'],
 ['#f7cb39','#bd7718','#96343c','#fff2b4'],
 ['#e45a9e','#933b70','#53c4c9','#f9d6ea']
]
let ballPattern=0
try{const n=Number(localStorage.getItem('rbbl.ballPattern'));if(Number.isInteger(n)&&n>=0&&n<50)ballPattern=n}catch{}
function ball(x,y,r){
 const m=c.getTransform(),px=m.a*x+m.c*y+m.e,py=m.b*x+m.d*y+m.f
 const scale=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))||1
 c.save();c.setTransform(scale,0,0,scale,px,py)
 const [leather,edge,panel,accent]=ballPalettes[Math.floor(ballPattern/5)],pattern=ballPattern%5
 oval(.8,r*.98,r*.84,Math.max(1,r*.22),'#15131a55')
 oval(0,0,r+.65,r+.65,'#201820');oval(0,0,r,r,leather)
 c.save();c.beginPath();c.ellipse(0,0,r*.98,r*.98,0,0,Math.PI*2);c.clip()
 const seamColor=Math.floor(ballPattern/5)===7?'#ced3db':'#332333'
 const path=(color,fn)=>{c.beginPath();fn();c.fillStyle=color;c.fill()}
 const stroke=(fn)=>{c.beginPath();fn();c.strokeStyle=seamColor;c.lineWidth=Math.max(.65,r*.12);c.lineCap='round';c.stroke()}
 // Each style has a separate panel layout, not merely different seam lines.
 if(pattern===1){
  path(panel,()=>{c.moveTo(-r*.68,-r);c.quadraticCurveTo(-r*.08,0,-r*.68,r);c.lineTo(r*.68,r);c.quadraticCurveTo(r*.08,0,r*.68,-r);c.closePath()})
 }else if(pattern===2){
  path(panel,()=>{c.moveTo(-r,-r);c.lineTo(r,r);c.lineTo(-r,r);c.closePath()})
  path(accent,()=>{c.moveTo(-r,-r);c.lineTo(r,-r);c.lineTo(r,r);c.closePath()})
  path(leather,()=>{c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath()})
 }else if(pattern===3){
  path(panel,()=>{c.moveTo(-r,-r);c.lineTo(r,-r);c.lineTo(0,0);c.closePath()})
  path(accent,()=>{c.moveTo(-r,r);c.lineTo(r,r);c.lineTo(0,0);c.closePath()})
 }else if(pattern===4){
  path(panel,()=>{c.moveTo(-r,-r*.4);c.quadraticCurveTo(0,r*.58,r,-r*.4);c.lineTo(r,r*.28);c.quadraticCurveTo(0,r*1.24,-r,r*.28);c.closePath()})
  path(accent,()=>{c.moveTo(-r,-r);c.lineTo(r,-r);c.quadraticCurveTo(0,r*.22,-r,-r);c.closePath()})
 }else if(Math.floor(ballPattern/5)!==0){
  path(panel,()=>{c.moveTo(-r,-r);c.lineTo(-r*.55,-r);c.quadraticCurveTo(-r*.06,0,-r*.55,r);c.lineTo(-r,r);c.closePath()})
  path(accent,()=>{c.moveTo(r,-r);c.lineTo(r*.55,-r);c.quadraticCurveTo(r*.06,0,r*.55,r);c.lineTo(r,r);c.closePath()})
 }
 // Matte shaded sphere with slightly darkened lower-right edge.
 const shade=c.createRadialGradient(-r*.34,-r*.36,r*.12,r*.16,r*.20,r*1.2);shade.addColorStop(0,'#ffffff18');shade.addColorStop(.48,'#00000000');shade.addColorStop(1,'#00000068');c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2)
 if(pattern===2){stroke(()=>{c.moveTo(0,-r);c.lineTo(r,0);c.lineTo(0,r);c.lineTo(-r,0);c.closePath()});stroke(()=>{c.moveTo(-r,-r);c.lineTo(r,r);c.moveTo(-r,r);c.lineTo(r,-r)})}
 else if(pattern===3){stroke(()=>{c.moveTo(-r,-r);c.lineTo(r,r);c.moveTo(r,-r);c.lineTo(-r,r)});stroke(()=>{c.moveTo(0,-r);c.quadraticCurveTo(r*.24,0,0,r)})}
 else if(pattern===4){for(const v of [-.4,.28])stroke(()=>{c.moveTo(-r,r*v);c.quadraticCurveTo(0,r*(v+.98),r,r*v)});stroke(()=>{c.moveTo(0,-r);c.quadraticCurveTo(-r*.52,0,0,r)})}
 else{
  stroke(()=>{c.moveTo(0,-r);c.lineTo(0,r)})
  if(pattern===0)stroke(()=>{c.moveTo(-r,0);c.lineTo(r,0)})
  for(const d of [-1,1])stroke(()=>{c.moveTo(d*r*.68,-r);c.quadraticCurveTo(d*r*.08,0,d*r*.68,r)})
 }
 if(r>=8){c.fillStyle='#1a162322';for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if((i+j)%2===0&&i*i+j*j<12)c.fillRect(i*r*.23,j*r*.23,Math.max(.5,r*.065),Math.max(.5,r*.065))}
 c.restore();c.restore()
}

const ids=[47,38,37,51,66,41,39,42,43,65,44,45,54,46,63,48,49,50,40,52,60,53,55,56,57,58,59,61,62,64]
const marks=ids.map(n=>{let img=new Image();img.src='logos/'+n+'.svg';return img})
function crest(t,x,y,size){
 let img=marks[t]
 if(!img?.naturalWidth)return false
 if(t>=30||[3,5,6,10,13,14,15,18,24,26,28].includes(t))oval(x,y,size*.47,size*.47,'#f6f3e9')
 c.drawImage(img,Math.round(x-size/2),Math.round(y-size/2),size,size)
 return true
}
// Fit the original mark without a forced circular backing or stretching.
function fitTeamMark(t,x,y,w,h){
 const img=marks[t];if(!img?.naturalWidth||!img.naturalHeight)return false
 const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight)
 const W=img.naturalWidth*scale,H=img.naturalHeight*scale
 c.drawImage(img,x-W/2,y-H/2,W,H);return true
}
// Team, colored jersey, trim, primary and alternate coverage, closing speed
const styles=[
 'FDB927 552583 021 132','007A33 FFFFFF 113 145','C8102E FDB927 301 140','17171b FFFFFF 110 137','00788C 9C89C9 203 131',
 'CE1141 111111 031 136','860038 FDBB30 002 137','00538C C4CED4 120 134','0E2240 FEC524 004 138','1D428A ED174C 310 143',
 '1D428A FFC72C 114 144','CE1141 FFFFFF 331 149','002D62 FDBB30 304 144','1D2842 D42A44 101 138','5D76A9 12173F 340 146',
 '98002E F9A01B 224 140','00471B EEE1C6 002 134','0C2340 78BE20 003 144','0C2340 B4975A 140 137','006BB6 F58426 041 144',
 '007AC1 FFFFFF 331 153','0077C0 C4CED4 311 149','006BB6 ED174C 024 137','1D1160 E56020 102 135','CE1141 111111 341 140',
 '5A2D81 C4CED4 120 136','19191c C4CED4 004 142','CE1141 151515 441 145','4E2583 A6D5F5 020 131','002B5C E31837 204 133'
].map(s=>{let [base,trim,plan,pace]=s.split(' ');return {base:'#'+base,trim:'#'+trim,plan,pace:+pace}})
// Editable original team-color uniform sets. Each team remembers its four
// distinct colorways, independently of the other team.
const uniformFields=['jersey','shorts','shoes']
let uniformSelections={}
try{const saved=JSON.parse(localStorage.getItem('rbbl.uniforms')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))uniformSelections=saved}catch{}
function saveUniforms(){try{localStorage.setItem('rbbl.uniforms',JSON.stringify(uniformSelections))}catch{}}
function jerseyLuma(h){const n=parseInt(h.slice(1),16);return (n>>16)*.2126+(n>>8&255)*.7152+(n&255)*.0722}
function shadeHex(h,amount=.25){const n=parseInt(h.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v*(1-amount)).toString(16).padStart(2,'0')).join('')}
function uniformPreset(team,index){
 const a=teams[team],kit=styles[team]||{base:a[3],trim:a[2]},base=kit.base,trim=kit.trim
 const proAlternates=['#552583','#101820','#151515','#a1a1a4','#1d1160','#ffffff','#041e42','#002b5c','#8b2131','#e03a3e','#ffcd34','#c8102e','#fdbb30','#d6c6aa','#12173f','#f9a01b','#eee1c6','#78be20','#c8102e','#f58426','#ef3b24','#b0b7bc','#ed174c','#e56020','#000000','#a9a9b1','#c4ced4','#8a1830','#71c5e8','#e31837']
 const alt=team<30?proAlternates[team]:trim
 const altColor=jerseyLuma(alt)>228||alt.toLowerCase()===base.toLowerCase()?shadeHex(base,.38):alt
 let dark=jerseyLuma(base)<38?'#535d6e':'#171b23'
 let palette=[base,'#fffdf5',altColor,dark],names=['PRIMARY','WHITE','ALTERNATE','DARK']
 const fallback=[shadeHex(base,.45),'#687587','#b3b9c3','#242839','#9c926f']
 for(let i=1;i<4;i++)if(palette.slice(0,i).some(c=>c.toLowerCase()===palette[i].toLowerCase()))palette[i]=fallback.find(c=>!palette.slice(0,i).some(a=>a.toLowerCase()===c.toLowerCase()))
 if(a[4]==='MD'){palette=['#e03a3e','#fffdf5','#ffcc00','#161616'];names=['RED','WHITE','GOLD','BLACK']}
 let color=palette[index]||palette[0],accent=index===1||index===3?base:trim
 if(a[4]==='MD')accent=index===0?'#30252a':index===1?'#e03a3e':index===2?'#161616':'#e03a3e'
 if(Math.abs(jerseyLuma(color)-jerseyLuma(accent))<40)accent=arenaInk(color)==='#131925'?'#151923':'#fffdf0'
 return {name:names[index]||names[0],jersey:color,shorts:color,trim:accent,shoes:index===3?'#1a1b20':'#fffdf5',socks:index===3?'#1a1b20':'#fffdf5'}
}
function uniformFor(team,def=0){
 const saved=uniformSelections[team]||{},slot=Number.isInteger(saved.slot)&&saved.slot>=0&&saved.slot<4?saved.slot:def,kit=uniformPreset(team,slot)
 const edits=saved.edits?.[slot]||{}
 for(const field of uniformFields)if(/^#[0-9a-f]{6}$/i.test(edits[field]))kit[field]=edits[field]
 kit.socks=kit.shoes
 const matching=field=>[0,1,2,3].map(i=>uniformPreset(team,i)).find(p=>p[field].toLowerCase()===kit[field].toLowerCase())
 const jerseyMatch=matching('jersey'),shortsMatch=matching('shorts')
 if(jerseyMatch)kit.trim=jerseyMatch.trim
 kit.shortsTrim=shortsMatch?.trim||kit.trim
 if(Math.abs(jerseyLuma(kit.shorts)-jerseyLuma(kit.shortsTrim))<35)kit.shortsTrim=arenaInk(kit.shorts)
 if(Math.abs(jerseyLuma(kit.jersey)-jerseyLuma(kit.trim))<35)kit.trim=arenaInk(kit.jersey)
 kit.slot=slot;kit.number=Math.abs(jerseyLuma(kit.jersey)-jerseyLuma(kit.trim))>=120?kit.trim:arenaInk(kit.jersey);kit.shade=shadeHex(kit.jersey,.23)
 return kit
}
function teamUniform(t){return uniformFor(t?away:home,t?1:0)}
let benchRosters=[[],[]]
const plans=['DROP','SWITCH','2-3 ZONE','PRESS','TRAP','MAN TO MAN','3-2 ZONE','1-3-1','BOX + ONE']
let userDefense=-1
let turns=[0,0],lastPressure=[false,false],scheme=0,dead=null,pick=null,combo=null,help=false,helpPause=false,stick=[0,0],padMode=false,prev=[],padIndex=null
function schemeFor(t){
 if(!t&&userDefense>=0)return userDefense
 let style=styles[t?away:home],n=turns[t]++,preferred=[...style.plan].map(Number)
 let standard=preferred.filter(v=>v<3)
 if(!standard.length)standard=[1,0,2]
 const late=half>=(rules==='nba'?4:2)&&gameClock<30&&score[t]<score[1-t]
 const pressure=preferred.filter(v=>v>=3)
 // Pressure is situational, not a permanent team strategy.
 const call=!lastPressure[t]&&late&&score[1-t]-score[t]>=3&&n%3===0
 lastPressure[t]=!!call
 return call?(pressure.length?pressure[n%pressure.length]:3):n%5===4?[5,6,7,8][(n+t+home+away)%4]:standard[n%standard.length]
}
let shotChallenger=null
function chooseChallenger(shooter){
 return side(1-shooter.t).filter(b=>!(b.fall>0)).sort((a,b)=>{
  const rank=p=>dist(p,shooter)+Math.max(0,-dir(shooter.t)*(p.x-shooter.x)-5)*.6
  return rank(a)-rank(b)
 })[0]||null
}
function challengeWindup(p,dt){
 if(!p.t||owner.t||hold===null||flight||free||p.fall>0||scheme!==3&&dir(owner.t)*(owner.x-320)<0)return false
 if(!shotChallenger||shotChallenger.fall>0||dist(shotChallenger,owner)>95)shotChallenger=chooseChallenger(owner)
 if(p!==shotChallenger||dist(p,owner)>47)return false
 const d=dir(owner.t),gap=dist(p,owner),speed=[108,122,162,180][difficulty]||155
 move(p,clamp(owner.x+d*19,54,586),clamp(owner.y,121,327),speed,dt)
 p.face=Math.sign(owner.x-p.x)||p.face
 // A closeout is only a jump if the defender commits to it. Roll once per shot.
 if(p.contestCharge!==chargeStart&&hold>=[.52,.44,.32,.24][difficulty]&&gap<30){
  p.contestCharge=chargeStart
  if(Math.random()<[.13,.20,.34,.48][difficulty]&&shotContest(owner,p,chargeMotion)>.2){
   p.jump=.54;p.reach=.32;p.slam=false
  }
 }
 return true
}
function defend(p,dt){
 if(challengeWindup(p,dt))return
 let team=side(p.t),opp=side(owner.t),style=styles[p.t?away:home],d=dir(owner.t),goal=rim(owner.t)
 let available=p.t?team:team.filter(b=>b!==focus)
 let userGuard=!p.t&&dist(focus,owner)<42
 // Prefer the matched defender, switching only when another defender is
 // substantially closer. No off-ball defender chases the ball unnecessarily.
 let matched=available.find(b=>b.i===owner.i)
 let candidates=available.slice().sort((a,b)=>dist(a,owner)-(a===matched?24:0)-dist(b,owner)+(b===matched?24:0))
 let closest=candidates[0],second=candidates[1],on=p===closest&&!userGuard
 let mark=on?owner:opp[p.i]
 if(!on&&mark===owner)mark=opp[(closest||focus).i===owner.i?(owner.i+1)%5:(closest||focus).i]
 let close=dist(owner,goal),pace=style.pace,front=d*(owner.x-320)
 const helpDouble=front>35&&!userGuard&&second&&dist(second,owner)<91&&(scheme===4||close<79&&age>.45&&Math.floor(elapsed/3.6)%3!==2||scheme===5&&Math.abs(owner.y-224)>78&&age>1.2&&Math.floor(elapsed/5)%4===0)

 // A help defender can establish legal guarding position in the paint.
 if(p!==focus&&elapsed>(p.chargeAfter||0)&&close<132&&Math.abs(owner.y-224)<47&&Math.abs(p.y-224)<39&&dist(p,goal)>28&&dist(p,goal)<102&&dist(p,owner)>43&&dist(p,owner)<105&&d*(p.x-owner.x)>28&&Math.abs(p.y-owner.y)<14&&d*owner.vx>85&&Math.random()<dt*.23){
  p.chargeAIUntil=elapsed+1.12;p.chargeAfter=elapsed+8;p.vx=p.vy=0;p.plantedFor=0;return
 }
 let pressure=scheme===3&&front<15&&age<6
 let tx=mark.x+d*(on?40:50),ty=mark.y+(224-mark.y)*.22
 if(scheme===0&&!on&&p.i===4){tx=goal.x-d*43;ty=224+(owner.y-224)*.32}
 if(scheme===2&&!on){
 tx=goal.x-d*[130,130,50,50,25][p.i]+(owner.x-goal.x)*.07
 ty=[171,277,149,298,224][p.i]+(owner.y-224)*.23
 }
 if(!on&&scheme>=6){
  const zones=scheme===6?[[125,145],[150,224],[125,303],[48,172],[48,277]]:scheme===7?[[170,224],[92,145],[92,224],[92,303],[30,224]]:[[115,165],[115,283],[42,165],[42,283],[70,224]]
  tx=goal.x-d*zones[p.i][0];ty=zones[p.i][1]+(owner.y-224)*.20
 }
 if(scheme===5){tx=mark.x+d*(on?20:25);ty=mark.y}
 if(!pressure){
  // Get back over half court. One guard waits near midcourt;
  // everyone else sets up help defense between their man and the rim.
  const depth=on?32:(p.i===4?170:108)
  if(front<0){tx=320+d*Math.max(depth,d*(tx-320));ty=on?clamp(owner.y,144,304):[224,150,298,185,267][p.i]}
  else {tx=320+d*Math.max(12,d*(tx-320));if(on)tx=owner.x+d*(close<100?27:36)}
 }else{
  tx=mark.x+d*(on?19:34);pace+=6
 }
 if(helpDouble&&p===second){
  tx=owner.x+d*17;ty=owner.y+(owner.y>224?-25:25)
 }
 if(helpDouble&&p!==second&&!on&&dist(mark,owner)<58){tx=goal.x-d*78;ty=224+(owner.y-224)*.22}
 if(close<61&&on){tx=owner.x+d*18;ty=owner.y}
 // Shade the baseline while remaining between the handler and the basket.
 if(on&&close<150&&Math.abs(owner.y-224)>57){tx=owner.x+d*17;ty=owner.y+Math.sign(owner.y-224)*13}
 if(!on&&p===second&&close<100&&Math.abs(owner.y-224)>65&&dist(p,owner)<90){tx=goal.x-d*42;ty=224+(owner.y-224)*.55}

 if(pick?.set&&dist(p,pick.player)<30&&pick.time>.63){
  // Only the nearest on-ball defender is screened; other defenders
  // keep their own assignments instead of all collapsing onto the ball.
  if(on)pace=scheme===1?pace*.65:34
 }
 if(combo&&dist(p,owner)<48)pace*=.56
 pace*=([.69,.85,1.12,1.32][difficulty]||1)*(elapsed<transitionUntil?.78:1)
 move(p,clamp(tx,61,579),clamp(ty,123,326),pace*defensiveSkill(p,owner),dt)

}
function outside(p){return p.x<=42||p.x>=598||p.y<=110||p.y>=338}
let autoSwitch=false,throwIn=null,free=null,fouls=[0,0],contact=0
try{autoSwitch=localStorage.getItem('rbbl.switch')==='on'}catch{}
function changeSwitch(){
 autoSwitch=!autoSwitch
 try{localStorage.setItem('rbbl.switch',autoSwitch?'on':'off')}catch{}
 if(autoSwitch&&owner?.t)selectControl(nearest(side(0),owner))
 tone(530)
}
// Animate the restart without running either possession timer.
function stageRestart(dt){
 const call=dead
 if(!call.paths){
 const from=players.map(p=>({x:p.x,y:p.y}))
 inbound()
 dead=call
 call.paths=players.map((p,i)=>({from:from[i],x:p.x,y:p.y,face:p.face}))
 call.duration=call.wait=Math.max(call.wait,...call.paths.map(p=>dist(p,p.from)/345))
 }
 call.wait-=dt
 const u=clamp(1-call.wait/call.duration,0,1),k=u*u*(3-2*u)
 players.forEach((p,i)=>{
 const b=call.paths[i],a=b.from
 p.x=a.x+(b.x-a.x)*k;p.y=a.y+(b.y-a.y)*k
 p.vx=(b.x-a.x)*6*u*(1-u)/call.duration;p.vy=(b.y-a.y)*6*u*(1-u)/call.duration
 p.walk+=Math.hypot(p.vx,p.vy)*dt*.075
 if(Math.abs(p.vx)>10)p.face=Math.sign(p.vx)
 if(u===1){p.face=b.face;p.walk=0}
 })
 if(call.wait<=0)dead=null
}
function grab(b){
 if(!ready()||flight||throwIn||free||b.t===owner.t||dist(b,owner)>29||b.jump||b.fall>0)return
 b.grip=.32;b.face=Math.sign(owner.x-b.x)||1
 if(hold!==null&&hold>.28){shot();flight.fouler=b;flight.block=false;return}
 foul(b,'HOLDING')
}
let frontcourt=false,gather=null,injuryPending=null,injuryLeft=0
function stopBall(t,label,x,y,shots=0){
 gather=null;frontcourt=false;lastAssist=null;attackPlan=null;for(const p of players||[]){p.chargeAIUntil=0;p.plantedFor=0}
 if(label!=='INBOUND')runningMade=false
 pendingFoul=null;entryAssist=null;dead={t,label,x,y,shots,wait:1.13}
 looseBall=null;pick=combo=flight=hold=throwIn=free=null;meterLife=burst=ttl=lock=0
 if(label!=='INBOUND'){
 tone(2030,.37,1900,'sine',.105);tone(2130,.32,2020,'sine',.07)
 }
}
function whistle(){
 stopBall(1-owner.t,'OUT OF BOUNDS',clamp(owner.x,42,598),clamp(owner.y,110,338))
}
function outsideArc(p,t){
 const h=rim(t),dx=dir(t)*(h.x-p.x),dy=Math.abs(p.y-h.y)
 return dy>99||(dx>0&&Math.hypot(dx/141,dy/102)>1.025)
}
function toward(p,b){
 return ((b.x-p.x)*p.vx+(b.y-p.y)*p.vy)/Math.max(1,dist(p,b))
}
// Arcade approximation of NBA Rule 12-B and Comments on the Rules, Block-Charge.
// A stumble starts at the feet, carries momentum across the floor, then recovers.
function knockdown(p,source,kind='stumble',moveKind=0,turn=1){
 const dx=kind==='ankle'&&Math.abs(p.vx)>12?p.vx:((p.x-(source?.x??p.x))||source?.vx||p.face)*45
 const dy=kind==='ankle'?p.vy:((p.y-(source?.y??p.y))||source?.vy||0)*18
 const mag=Math.hypot(dx,dy)||1, speed=kind==='poster'?125:66
 const duration=kind==='ankle'?2.65:1.48
 const slideX=kind==='ankle'&&moveKind===1?-(source?.face||1)*78:dx/mag*speed
 const slideY=kind==='ankle'&&moveKind===0?turn*54:kind==='ankle'&&moveKind===2?-turn*76:dy/mag*speed
 p.fall=duration;p.jump=p.reach=0;p.fallPose={kind,moveKind,turn,duration,dir:Math.sign(slideX)||p.face||1,vx:slideX,vy:slideY}
 p.vx=p.vy=0
}
function tickFall(p,dt){
 if(!(p.fall>0))return
 const f=p.fallPose
 if(f&&p.fall>.17){
  const drag=Math.exp(-(f.kind==='poster'?3.8:5)*dt)
  p.x=clamp(p.x+f.vx*dt,42,598);p.y=clamp(p.y+f.vy*dt,110,338)
  f.vx*=drag;f.vy*=drag
 }
 p.fall=Math.max(0,p.fall-dt)
 if(!p.fall)p.fallPose=null
}
function fallPose(p){
 if(!p.fallPose||!p.fall)return null
 const duration=p.fallPose.duration||1.48,age=duration-p.fall
 const trip=clamp(age/.29,0,1),down=clamp((age-.16)/.39,0,1),recover=clamp((age-(duration-.49))/.49,0,1)
 const ease=v=>v*v*(3-2*v)
 return {trip:Math.sin(Math.PI*trip),down:ease(down)*(1-ease(recover)),dir:p.fallPose.dir,kind:p.fallPose.kind,moveKind:p.fallPose.moveKind,turn:p.fallPose.turn,age}
}
function planted(p){
 return !!(state==='play'&&!tip&&!dead&&!pendingFoul&&!looseBall&&!free&&!throwIn&&owner?.t&&p===focus&&!p.jump&&!p.fall&&(keys.KeyV||prev[4]||chargeTouch>0))
}
function chargeContact(a,b){
 if(!(planted(b)||b!==focus&&b.chargeAIUntil>elapsed)||(b.plantedFor||0)<.5||outsideArc(b,a.t)||a.t===b.t||a.jump&&!(flight?.dunk||flight?.layup))return false
 let speed=Math.hypot(a.vx,a.vy),gap=dist(a,b)
 if(speed<72||gap>25||gap<.1)return false
 let dx=b.x-a.x,dy=b.y-a.y,ux=a.vx/speed,uy=a.vy/speed
 if(dx*ux+dy*uy<gap*.75||Math.abs(dx*uy-dy*ux)>12)return false
 // No charge on a secondary defender standing in the restricted area.
 const h=rim(a.t)
 if(b!==initialGuard&&dist(b,h)<25&&!caughtLow)return false
 knockdown(b,a,'charge');b.face=Math.sign(a.x-b.x)||b.face
 if(flight?.p===a&&flight.shot){flight.good=false;flight.fouler=null;flight.block=false}
 foul(a,'CHARGE');return true
}
function driveCall(a,b){
 const speed=Math.hypot(a.vx,a.vy),gap=dist(a,b)
 if(gap>=21||speed<105||a.jump||b.jump)return
 const ux=a.vx/speed,uy=a.vy/speed
 const ahead=(b.x-a.x)*ux+(b.y-a.y)*uy
 const lateral=Math.abs((b.x-a.x)*uy-(b.y-a.y)*ux)
 const closing=-(b.vx*ux+b.vy*uy)
 if(ahead<15||lateral>10)return
 // Only whistle a hard collision, never a normal slide or a retreat.
 if(closing>119&&toward(b,a)>110&&speed+closing>255&&gap<20)return 'BLOCKING'
 const h=rim(a.t),helper=b!==initialGuard
 const restricted=Math.hypot((b.x-h.x)/24,(b.y-h.y)/18)<1
 const driving=(h.x-a.x)*ux+(h.y-a.y)*uy>dist(a,h)*.8
 if(helper&&restricted&&driving&&!caughtLow)return
 if(speed>166&&closing<=5&&speed+closing>156&&lateral<7&&toward(b,a)<10&&!outsideArc(b,a.t)&&(b===focus?(b.plantedFor||0)>=.5:(b.setFeet||0)>=.5))return 'CHARGE'
}
let initialGuard,caughtLow,pendingFoul=null,chargeTouch=0
function foul(p,label,shots=0){
 if(pendingFoul||dead)return
 // Finish the visible motion before starting the whistle and restart.
 if(label==='CHARGE'&&flight?.shot){flight.good=false;flight.fouler=null}
 const remaining=flight?Math.max(0,((flight.good&&flight.shot?1.28:1)-flight.u)*flight.d):0
 pendingFoul={p,label,shots,t:Math.max(shots?.24:.62,remaining+.16),x:owner.x,y:owner.y}
}
function settleFoul(dt){
 const call=pendingFoul
 if(!call)return
 call.t-=dt
 for(let p of players){
  p.jump=Math.max(0,p.jump-dt);p.swipe=Math.max(0,(p.swipe||0)-dt)
  p.x=clamp(p.x+p.vx*dt,52,588);p.y=clamp(p.y+p.vy*dt,121,327)
  p.walk+=Math.hypot(p.vx,p.vy)*dt*.108
  p.vx*=Math.exp(-5*dt);p.vy*=Math.exp(-5*dt)
 }
 if(flight)flight.u=Math.min(flight.good&&flight.shot?1.28:1,flight.u+dt/flight.d)
 if(looseBall){looseBall.age=(looseBall.age||0)+dt;looseBall.x+=looseBall.vx*dt;looseBall.y+=looseBall.vy*dt;looseBall.vx*=Math.exp(-5*dt);looseBall.vy*=Math.exp(-5*dt)}
 if(call.t<=0){pendingFoul=null;applyFoul(call.p,call.label,call.shots,call.x,call.y)}
}
let lateTeamFouls=[0,0]
function bonusState(t){
 if(rules==='ncaa')return fouls[1-t]>=10?'BONUS+':fouls[1-t]>=7?'BONUS':''
 const d=1-t,limit=half>4?3:4
 return fouls[d]>=limit||(gameClock<=120&&lateTeamFouls[d]>=1)?'BONUS':''
}
function applyFoul(p,label,shots=0,x=owner.x,y=owner.y){
 p.pf=(p.pf||0)+1;playerStat(p,'pf')
 const offensive=label==='PUSH OFF'||label==='CHARGE'||label==='MOVING SCREEN'
 if(!offensive||rules==='ncaa'){
  fouls[p.t]++
  if(rules==='nba'&&gameClock<=120)lateTeamFouls[p.t]++
 }
 const bonus=!offensive&&(p.t!==owner.t||label==='LOOSE BALL')&&!shots&&(
  rules==='ncaa'?fouls[p.t]>=7:fouls[p.t]>(half>4?3:4)||(gameClock<=120&&lateTeamFouls[p.t]>=2))
 const oneAndOne=bonus&&rules==='ncaa'&&fouls[p.t]<10
 stopBall(1-p.t,label+(bonus?(oneAndOne||rules==='nba'?' BONUS':' BONUS+') :''),clamp(x,154,486),y<224?110:338,bonus?2:shots)
 dead.front=oneAndOne
 dead.wait=1.65;dead.detail=teams[p.t?away:home][4]+'  NO. '+jerseyNo(p)+'   PF '+p.pf
 if(p.pf===(rules==='ncaa'?5:6)){swapRoster(p,true);dead.detail+='  FOULED OUT'}
}
function place(p,x,y){
 Object.assign(p,{x,y,vx:0,vy:0,walk:0,jump:0,reach:0,face:dir(p.t)})
}
function inbound(){
 let {t,x,y,shots,front}=dead;dead=null;contact=1;clock=20
 if(shots){if(owner.t!==t)setOwner(nearest(side(t),owner));lineup(shots);free.front=front;return}
 let d=dir(t),base=x===42||x===598,team=side(t),other=side(1-t)
 let a=team[4],sx=base?(x===42?1:-1):d
 place(a,base?x-sx*32:x,base?clamp(y,138,306):y===110?102:348)
 a.face=sx
 for(let i=0;i<4;i++){
 let X=base?x+sx*[82,132,178,221][i]:clamp(x,202,438)+d*[-55,58,-135,136][i]
 let Y=base?[188,281,146,244][i]:224+(y===110?1:-1)*[-48,-40,58,54][i]
 place(team[i],X,Y);place(other[i],X+sx*29,Y+11)
 }
 place(other[4],base?x+sx*34:x,base?a.y:y===110?143:305)
 setOwner(a,true)
 // On a backcourt inbound, set up in the defending half unless a press was called.
 const backcourt=d*(a.x-320)<-20,retreat=scheme!==3&&backcourt
 if(backcourt){
  // An inbounder and primary guard stay back. Three teammates fill lanes
  // across midcourt. Against a press, two more outlets come back.
  const attackX=retreat?[Math.max(118,Math.min(277,d===1?a.x+100:740-a.x)),359,392,450]:[128,191,255,389]
  const ys=[clamp(a.y+52,151,299),145,304,194]
  for(let i=0;i<4;i++)place(team[i],d===1?attackX[i]:640-attackX[i],ys[i])
  if(retreat)for(const p of other)place(p,320+d*[32,100,100,145,172][p.i],[224,147,300,187,261][p.i])
  else for(let i=0;i<4;i++)place(other[i],clamp(team[i].x+d*29,55,585),team[i].y+8)
 }
 throwIn={time:5,cpu:.8+Math.random()*.85,retreat,backcourt}
}
function runInbound(dt){
 let t=owner.t,b=throwIn;b.time-=dt;elapsed+=dt
 if(b.time<=0){stopBall(1-t,'5 SECOND VIOLATION',clamp(owner.x,42,598),clamp(owner.y,110,338));return}
 for(let p of players)if(p!==owner){
 if(p===focus){let [x,y]=axis();move(p,p.x+x*90,p.y+y*90,151,dt)}
 else if(p.t===t)move(p,p.x,p.y+Math.cos(elapsed*3+p.i)*10,57,dt)
 else if(b.retreat){move(p,320+dir(t)*[32,100,100,145,172][p.i],[224,147,300,187,261][p.i],115,dt)}
 else if(p.i!==4){let m=side(t)[p.i];move(p,m.x+dir(t)*29,m.y,85,dt)}
 p.x=clamp(p.x,55,585);p.y=clamp(p.y,131,318)
 }
 if(t&&b.time<5-b.cpu){
  const outlets=side(t).filter(p=>p!==owner&&(!b.backcourt||dir(t)*(p.x-320)<0))
  launch((outlets.length?outlets:side(t).filter(p=>p!==owner)).sort((a,b)=>inboundRating(b,owner)-inboundRating(a,owner))[0])
 }
}
function lineup(n){
 let t=owner.t,h=rim(t),d=dir(t)
 free={n,time:5};flight=hold=null;meterLife=0
 place(owner,h.x-d*84,224)
 const offense=side(t).filter(p=>p!==owner),defense=side(1-t)
 for(let k=0;k<2;k++){
  const y=k===0?168:280
  place(defense[k*2],h.x-d*28,y)
  place(offense[k],h.x-d*51,y)
  place(defense[k*2+1],h.x-d*74,y)
 }
 place(offense[2],h.x-d*164,149);place(offense[3],h.x-d*164,299)
 place(defense[4],h.x-d*189,224)
}
function shootFree(){
 let u=hold??0,tier=timingTier(u),good=owner.t?Math.random()<.77:Math.random()<[.06,.20,.88,1][tier]
 if(!owner.t){recordRelease(owner,u);say(timingText(u),.95)}
 if(free.time<=0&&!owner.t)good=false
 flight={p:owner,x:owner.x,y:224,z:40,q:rim(owner.t),u:0,d:.6,shot:true,points:1,good,ft:true}
 hold=null;tone(380,.12,620)
}
// Pick two active rebounders on each team (without making a stationary human
// controller the only chaser on their side).
function boarders(target,t){
 return side(t).filter(p=>p!==focus&&p!==flight?.p&&!(p.fall>0)).sort((a,b)=>
  dist(a,target)-(a.i===4?12:a.i===3?5:0)-dist(b,target)+(b.i===4?12:b.i===3?5:0)
 ).slice(0,t!==owner.t?3:((t?away:home)>=30||attackPlan?.kind==='HIGH LOW'?3:2))
}
function contestRelease(p,f,dt){
 if(p!==f.contester||p.fall>0||f.bounce||f.block||f.fouler)return false
 const d=dir(f.p.t),finish=f.dunk||f.layup
 if(f.u>=(finish?.45:.23))return false
 const x=finish?f.p.x+d*10:f.x,y=finish?f.p.y:f.y
 move(p,clamp(x,54,586),clamp(y,121,327),[145,155,170,185][difficulty]||155,dt)
 p.face=Math.sign(f.p.x-p.x)||p.face
 const gap=dist(p,{x,y}),limit=finish?19:15
 if(!p.jump&&!f.contestJump&&gap<limit+3&&f.u<(finish?.22:.12)){
  f.contestJump=true
  if(Math.random()<[.23,.32,.41,.5][difficulty]){p.jump=.54;p.reach=.32;p.slam=false}
 }
 // Only a hand already near the release can touch the ball. One attempt per shot.
 if(!f.contestTried&&p.reach>0&&p.jump>0&&gap<limit&&f.u<(finish?.31:.16)){
  f.contestTried=true
  const odds=([.08,.12,.17,.22][difficulty]||.12)*clamp((limit+5-gap)/10,0,1)*(f.points===3&&f.motion!=='set'&&f.motion?Math.max(.12,f.contest||0):1)
  if(Math.random()<odds){f.block=true;f.good=false;say('BLOCK!',.65)}
 }
 return true
}
function reboundMove(p,dt){
 const f=flight,h=rim(f.p.t),def=p.t!==f.p.t,landing=f.bounce?f.q:h,teamSpeed=def?1.10:1.05
 if(p===f.p&&(!f.bounce||f.u<.75)){move(p,p.x,p.y,0,dt);return}
 if(p===focus){let [x,y]=axis();move(p,p.x+x*100,p.y+y*100,177,dt);return}
 if(def&&contestRelease(p,f,dt))return
 const d=dir(f.p.t),runners=f.chasers?.[p.t]||boarders(landing,p.t),rank=runners.indexOf(p)
 const opponents=side(1-p.t).filter(q=>q!==f.p&&!q.fall),mark=opponents.length?nearest(opponents,p):null
 const seal=def&&mark&&dist(mark,p)<36&&dist(p,landing)<73&&dist(p,landing)+5<dist(mark,landing)&&!p.jump
 if(seal){p.boxUntil=elapsed+.22;p.face=Math.sign(landing.x-p.x)||p.face}
 if(f.bounce){
  if(rank>=0){
   const near=dist(p,landing),offset=rank===0?0:rank===1?-13:13
   const blocked=!def&&mark&&(mark.boxUntil??0)>elapsed&&dist(mark,p)<30&&dist(mark,landing)<near
   move(p,landing.x-(rank===0?0:d*10),landing.y+offset+(blocked?Math.sign(p.y-mark.y||1)*11:0),180*teamSpeed*(blocked?.82:1),dt)
   if(f.u>.54&&near<33&&!p.jump){p.jump=.54;p.slam=false;p.reach=.46;p.boardJumpAt=elapsed}
  }else if(seal){move(p,p.x,p.y,0,dt)}else move(p,landing.x-d*(60+p.i*6),clamp(landing.y+(p.i-2)*38,137,311),113,dt)
  return
 }
 let x=h.x-d*(rank>=0?(def?24:37):80),y=h.y+(rank>=0?(rank===0?-18:rank===1?18:0):(p.i-2)*37)
 if(def&&mark&&(rank<0||seal)){const r=Math.max(1,dist(mark,h));x=mark.x+(h.x-mark.x)*Math.min(.85,22/r);y=mark.y+(h.y-mark.y)*Math.min(.85,22/r)}
 move(p,clamp(x,55,585),clamp(y,129,319),seal?85:rank>=0?184*teamSpeed:126,dt)
}
function ready(){return state==='play'&&!timeoutLeft&&!tip&&!dead&&!pendingFoul&&!looseBall&&lock<=0}
function callScreen(cpu=false){
 if(throwIn||free)return
 if(!!owner.t!==cpu)return
 if(!ready()||flight||hold!==null||pick)return
 let m=nearest(side(1-owner.t),owner),player=nearest(side(owner.t).filter(p=>p!==owner),m)
 pick={player,x:clamp(m.x+dir(owner.t)*6,62,578),y:clamp(m.y+(owner.y>224?-20:20),129,319),time:2.65,set:false}
 if(!cpu){say('SCREEN',.5);tone(480)}
}
function jump(){
 if(throwIn||free)return
 if(tip)return tapTip()
 if(!ready()||focus.jump>0||cool>0)return
 if(owner.t){press();return}
 if(flight&&!flight.shot||hold!==null)return
 combo=null;focus.slam=false;focus.jump=.54;cool=.48;tone(220,.12,420,'triangle')
}
function steal(){
 if(looseBall){
  if((looseBall.age||0)>.12&&dist(focus,looseBall)<26){
   const b=looseBall,prior=owner.t;setOwner(focus);looseBall=null
   if(b.shooter)playerStat(focus,'reb');else if(b.stealer?.t===focus.t)playerStat(b.stealer,'stl')
   if(focus.t!==prior)clock=20;say('BALL RECOVERED!',.9)
  }else say('GET CLOSER',.4)
  return
 }
 if(throwIn||free||!ready()||!owner.t||flight||cool>0||focus.fall||focus.jump)return
 const defender=focus,handler=owner,gap=dist(defender,handler)
 cool=.48;defender.swipe=.28
 if(gap>36){tone(135,.08,55,'triangle');return}
 const behind=(defender.x-handler.x)*handler.face<-7,lunging=toward(defender,handler)>95
 const shielded=tryProtectBall(handler,defender),ballPos=dribbleBallPosition(handler),reach=dist(defender,ballPos)
 const foulRisk=gap<27?(behind?.20:.055)+(lunging?.12:0):.015
 const roll=Math.random()
 if(gap<18&&reach>13||roll<foulRisk){foul(defender,'REACH IN');return}
 const clean=(reach<25?(behind?.17:.34):reach<37?.20:.065)*(shielded?.38:1)
 if(roll<foulRisk+clean){setOwner(defender);playerStat(defender,'stl');clock=20;say('STEAL!',.9);tone(600,.15,930);return}
 if(roll<foulRisk+clean+(shielded?.09:.28)){
  looseBall={x:ballPos.x,y:ballPos.y,vx:(defender.x-handler.x)*2.3,vy:(defender.y-handler.y)*2.3,time:2.3,lastTouch:defender.t,stealer:defender}
  say('POKED LOOSE!',.9);tone(600,.19,930);return
 }
 tone(135,.1,55,'triangle')
}
// Ball security depends on the handler's role, experience and size.
function ballHandling(p){
 const r=playerRecord(p),pos=String(r?.position||'').toUpperCase(),role=[.87,.79,.67,.53,.41][p.i]??.60
 return clamp(role+(pos.includes('G')?.055:0)+(Math.min(r?.exp||0,10)-3)*.008-(r?.height>83?.055:0),.24,.96)
}
function dribbleBallPosition(p,hand=p.dribbleHand||1){
 return {x:p.x+(p.face||dir(p.t))*hand*12,y:p.y+4}
}
function tryProtectBall(handler,defender,rng=Math.random){
 if(!handler||handler!==owner||flight||gather||hold!==null||combo||elapsed-(handler.shieldAt??-100)<.45)return false
 const current=handler.dribbleHand||1,near=dribbleBallPosition(handler,current),far=dribbleBallPosition(handler,-current)
 if(dist(far,defender)<=dist(near,defender)+3)return false
 const skill=ballHandling(handler),chance=clamp(.24+skill*.64-(Math.hypot(handler.vx,handler.vy)>155?.20:0),.12,.88)
 handler.shieldAt=elapsed
 if(rng()>=chance)return false
 handler.shield={from:current,to:-current,at:elapsed,duration:.19};handler.dribbleHand=-current
 return true
}
function dribbleSpamDrop(p,rng=Math.random){
 const recent=(p.dribbleSpam||[]).filter(t=>elapsed-t<1.9)
 if(recent.length&&elapsed-recent.at(-1)<.09)return false
 recent.push(elapsed);p.dribbleSpam=recent
 const defender=nearest(side(1-p.t),p),pressure=defender?clamp((46-dist(defender,p))/34,0,1):0
 const risk=recent.length<4?0:clamp((recent.length-3)*(.045+.10*(1-ballHandling(p))+.075*pressure),0,.58)
 if(!risk||rng()>=risk)return false
 const b=dribbleBallPosition(p);combo=null;hold=null;looseBall={x:b.x,y:b.y,vx:(p.vx||0)*.43+dir(p.t)*38,vy:(p.vy||0)*.43+(p.dribbleHand||1)*45,time:1.6,lastTouch:p.t,age:0}
 say('LOST HANDLE!',.75);tone(135,.12,65,'triangle');return true
}
function dribble(kind,sideDir=0){
 if(throwIn||free)return
 if(!ready()||owner.t||flight||focus.jump>0)return
 if(gather){stopBall(1,'DOUBLE DRIBBLE',owner.x,338);return}
 if(hold!==null)return
 if(dribbleSpamDrop(owner))return
 if(kind===1||kind===4)owner.stepbackAt=elapsed
 let y=axis()[1],turn=sideDir||(Math.abs(y)>.2?Math.sign(y):0)
 if(combo){
 if(combo.queue.length<2){if(kind===4&&combo.kind===1){combo.kind=4;combo.duration=.40;combo.time=.40;combo.queue.length=0}else combo.queue.push({kind,turn})}
 }else beginMove(kind,turn,[])
}
function beginMove(kind,turn,queue){
 if(!turn)turn=combo&&combo.kind===0?-combo.turn:owner.y>224?-1:1
 const defender=nearest(side(1-owner.t),owner)
 const interior=!outsideArc(owner,owner.t),nearHelp=side(1-owner.t).filter(b=>b!==defender&&dist(b,owner)<66&&!b.fall).length
 const dSkill=defensiveSkill(defender,owner),defRecord=playerRecord(defender),experience=clamp((defRecord?.exp||0)*.018,0,.16)
 const isoFactor=interior?(nearHelp?.24:.53):nearHelp?.66:1
 const recent=(owner.moveHistory||[]).filter(m=>elapsed-m.at<2.8),repeated=recent.filter(m=>m.kind===kind).length
 const variation=repeated>1?.09:repeated===1?.32:1
 owner.moveHistory=[...recent,{kind,at:elapsed}]
 const breakerChance=(queue.length&&!repeated?.16:kind===2?.13:.085)*variation*isoFactor*clamp(1.52-dSkill*.86-experience,.23,.95)*(.62+.46*ballHandling(owner))
 if(dist(defender,owner)<35&&!defender.fall&&elapsed-(defender.lastAnkleAt??-100)>7&&Math.hypot(defender.vx,defender.vy)>36&&Math.random()<breakerChance){
  defender.lastAnkleAt=elapsed;knockdown(defender,owner,'ankle',kind,turn);say('ANKLE BREAKER!',.8);crowdBoostUntil=time+3.5
 }
 const duration=kind===2?.38:kind===3?.34:kind===4?.40:.30
 const from=owner.dribbleHand||1,to=kind===1?from:-from
 combo={kind,turn,queue,duration,time:duration,fromHand:from,toHand:to}
 tone([165,135,215,180,155][kind],.15,50,'sine',.24)
}
function action(n){
 if(window.gameReplay?.isActive()){window.gameReplay.finish();return}
 if(halftimeLeft>0&&state==='play')return
 if(introLeft>0&&state==='play'){introLeft=0;return}
 if(n===0)pass()
 if(n===1)owner.t?steal():dribble(0)
 if(n===2)padMode&&prev[7]&&!owner.t&&!free&&!tip?finish('layup'):press()
 if(n===3)owner.t||tip?jump():finish(prev[7]||burst>0?'drive':'standing')
 if(n===4){if(owner.t){chargeTouch=.85;focus.vx=focus.vy=0}else if(!padMode||prev[7])callScreen();else dribble(padMode&&(prev[6]||combo?.kind===1)?4:3)}
 if(n===5&&!owner.t&&!padMode)dribble(2)
 if(n===6)dribble(1)
 if(n===7)dash()
}
function guide(){
 box(0,0,640,360,'#10141e');txt('CONTROLS',320,27,3,gold)
 txt('KEYBOARD',159,71,1,gold);txt('ACTION',320,71,1,gold);txt('GAMEPAD',482,71,1,gold)
 ;[['WASD','MOVE','LEFT STICK'],['SHIFT (HOLD)','SPRINT','RT (HOLD)'],['E','SHOOT / FREE THROW','X'],['SPACE','DUNK / JUMP','Y'],['SHIFT + SPACE','DRIVING DUNK','RT + Y'],['SHIFT + E','DRIVING LAYUP','RT + X'],['1-4 / Q','PASS / SWITCH','A'],['Z / C','CROSS LEFT / RIGHT','B'],['X','STEP BACK','LT'],['Z X C','SPIN','RB'],['F','POST / GUARD','HOLD RB'],['V','SCREEN / TAKE CHARGE','RT + LB'],['Z / C + V','BETWEEN LEGS','LB'],['X + V','CROSSOVER STEPBACK','LT + LB'],['G','GRAB','-'],['R','STEAL','B'],['T','TIMEOUT','-'],['P','PAUSE','START']].forEach(([key,name,pad],i)=>{
 let y=84+i*11;if(!(i%2))box(90,y-3,460,11,'#242e3d')
 txt(key,159,y,1);txt(name,320,y,1);txt(pad,482,y,1)
 })
 txt('HOLD SHOOT AND RELEASE ON GREEN  /  K CHANGE CAMERA',320,310,1,gold)
 txt('< BACK',320,330,2)
}
function instructions(){
 if(state==='menu')$('lobby').hidden=!help
 if(help){help=false;if(helpPause)mode('play');helpPause=false}
 else{helpPause=state==='play';if(helpPause)mode('pause');help=true}
}
function pollPad(){
 let gp
 try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected)}catch{return}
 if(!gp){if(padIndex!==null){stick=[0,0];prev=[];padMode=false;padIndex=null;if(window.gameReplay?.isActive())window.gameReplay.finish();else if(state==='play'&&!halftimeLeft)toggle()}return}
 padIndex=gp.index
 let b=gp.buttons.map(v=>v.pressed||v.value>.55),hit=i=>b[i]&&!prev[i]
 let axis=i=>Math.abs(gp.axes[i])>.18?gp.axes[i]:0
 stick=[axis(0)+Number(!!b[15])-Number(!!b[14]),axis(1)+Number(!!b[13])-Number(!!b[12])]
 if(b.some(Boolean)||stick.some(Boolean))padMode=true
 if(state==='menu'&&typeof menuSide!=='undefined'&&menuSide){
  if(hit(1))closeMenuSide();else if(hit(12)||hit(14)||hit(13)||hit(15))navigateSide(hit(12)||hit(14)?-1:1);else if(hit(0))activateSide();prev=b;return
 }
 if(window.gameReplay?.isActive()){if(hit(0)||hit(1)||hit(3)||hit(9))window.gameReplay.finish();prev=b;stick=[0,0];return}
 if(halftimeLeft>0&&state==='play'){if(hit(0))skipHalftime();prev=b;stick=[0,0];return}
 if(introLeft>0&&state==='play'){if(b.some((v,i)=>v&&!prev[i]))introLeft=0;prev=b;return}
 if(state==='menu'&&!help&&page!=='exhibition'){
 if(page==='intro'){if(b.some(Boolean)||stick.some(Boolean))showPage('front')}
 else if(hit(12)||hit(13))navigateMenu(hit(12)?-1:1)
 else if(hit(0)||hit(9))activateMenu()
 else if(hit(1))showPage('front')
 prev=b;return
 }
 if(hit(8)||help&&(hit(1)||hit(9)||hit(0)))instructions()
 else if(!help){
 if(state==='menu'){
 if(hit(1))showPage('front');else if(hit(3))switchLeague(1-league)
 if(hit(14)||hit(15))cycle(0,hit(14)?-1:1)
 if(hit(12)||hit(13))cycle(1,hit(12)?-1:1)
 if(hit(0)||hit(9)){picking=-1;start()}
 }else if(hit(9))toggle()
 else if(state!=='play'){if(hit(3))changeSwitch();else if(hit(0))state==='pause'?toggle():start();else if(hit(1))mode('menu')}
 else{if(prev[5]&&!b[5]&&!owner.t&&time-rbDown<.2)dribble(2);if(hit(5))rbDown=time;for(let i=0;i<8;i++)if(hit(i))action(i);if(prev[2]&&!b[2])release()}
 }
 prev=b
}

function logo(t,x,y){
 if(crest(t,x,y,96))return
 let a=teams[t]
 oval(x,y,39,39,ink);oval(x,y,37,37,a[2])
 for(let i of [-1,1]){oval(x+i*35,y,20,31,ink,2)}
 line(x,y-36,x,y+36,ink,2)
 box(x-47,y-17,94,34,ink);box(x-45,y-15,90,30,a[3])
 txt(a[4],x-2,y-11,3,white,2,true)
}
function picker(){
 box(0,0,640,360,'#0c0b24f8');txt(picking?'CPU TEAM':'YOUR TEAM',320,21,3,gold)
 teams.forEach((a,i)=>{
 let x=70+i%6*100,y=57+Math.floor(i/6)*51,active=i===(picking?away:home)
 box(x-48,y-2,96,48,active?gold:ink);box(x-46,y,92,44,a[3]);box(x-46,y+41,92,3,a[2])
 crest(i,x-26,y+15,30);txt(a[4],x+15,y+9,2,white,2);txt(a[1],x,y+31,1,white)
 })
 txt('< BACK',320,326,2,white)
}
let bg=document.createElement('canvas');bg.width=640;bg.height=360
let crowdTheme='team'
try{const v=localStorage.getItem('rbbl.crowdTheme');if(['team','whiteout','blackout'].includes(v))crowdTheme=v}catch{}
function crowdPalette(a){
 if(a===teams[home]&&crowdTheme==='whiteout')return ['#f5f4ee']
 if(a===teams[home]&&crowdTheme==='blackout')return ['#222329']
 const official=[a[3],a[2]].filter((v,i,all)=>/^#[0-9a-f]{6}$/i.test(v)&&all.indexOf(v)===i)
 // Prefer the team's chromatic colors over white, black or gray. Neutral-only
 // teams keep their own official palette (e.g. the Nets and Spurs).
 const vivid=official.filter(v=>{
  const n=parseInt(v.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255
  return Math.max(r,g,b)-Math.min(r,g,b)>25
 })
 return vivid.length?vivid:official.length?official:['#77787d']
}
function studentShirt(){return crowdTheme!=='team'?crowdPalette(teams[home])[0]:teams[home][4]==='MD'?'#e21833':crowdPalette(teams[home])[0]}
function fanColor(a,i){
 const palette=crowdPalette(a)
 const base=palette.length===1||i%5<3?palette[0]:palette[1],variant=Math.abs(i*17+Math.floor(i/7))%5
 if(variant===0)return shadeHex(base,.12)
 if(variant===1){const n=parseInt(base.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*.09).toString(16).padStart(2,'0')).join('')}
 return base
}
let animatedFans=[],crowdBoostUntil=0,crowdWildUntil=0,crowdEvent=null,rimBurst=null,netSwish=[-100,-100],lastMade=null
let introLeft=0
function arenaInk(hex){const n=parseInt(hex.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return (.2126*r+.7152*g+.0722*b)>166?'#131925':'#fff9e9'}
function awayFanSeat(j,section,row,index){
 if(home===away)return false
 const popular=/LAKERS|CELTICS|KNICKS|WARRIORS|DUKE|KENTUCKY|NORTH CAROLINA|KANSAS|UCONN/i.test(teams[away][0])
 const cityA=String(venueRecords[home]?.[1]||''),cityB=String(venueRecords[away]?.[1]||'')
 const stateA=cityA.match(/,\s*([A-Z]{2})\b/)?.[1],stateB=cityB.match(/,\s*([A-Z]{2})\b/)?.[1],near=!!stateA&&stateA===stateB
 const n=Math.abs((index*17+row*13+j*7+home*11+away*31)%101)
 const sectionCount=popular?(near?2:1):0,inSection=(j===2&&section<sectionCount)||(j===4&&sectionCount>1&&section===0)
 const takeover=popular&&near&&!/LAKERS|CELTICS|DUKE|KENTUCKY|KANSAS/i.test(teams[home][0])&&(home*17+away*23)%29===0
 return takeover?n<76:inSection?n<58:n<(popular?4:2)
}
function crowdSection(x,row){
 if(teams[home][4]==='MD')return row>=2?'student':'fan'
 if(awayFanSeat(0,Math.floor(x/90),row,Math.floor(x/9)))return 'away'
 if(home<30)return 'fan'
 if(x>=505&&x<629&&row>=1)return 'band'
 if(x>=14&&x<142&&row>=1)return 'student'
 return 'fan'
}
function court(target=canvas){
 seed=23;animatedFans=[];box(0,0,640,360,'#1c2230')
 let homeKit=teams[home],letter=arenaInk(homeKit[3])
 // A packed, steep lower bowl, with aisle stairs and a home-color whiteout.
 for(let r=0;r<6;r++){
 let y=r*12-5
 box(0,y+12,640,3,'#333a46');box(0,y+14,640,1,'#0f151e')
 for(let x=4+r%2*4;x<640;x+=9){
  if([48,314,580].some(a=>Math.abs(a-x)<5))continue
  const i=Math.floor(rand()*90);if(x>12&&x<628){animatedFans.push({x,y:y+14,i,row:r,group:crowdSection(x,r)});crowdChair(x,y+14)}else crowdPerson(x,y+14,homeKit,i,true)
 }
 for(let x of [43,309,575]){box(x+2,y,5,12,'#626572');box(x+2,y+9,5,2,'#aeb0b3')}
 }
 // Lower-bowl railing, scorer's table and hardwood apron.
 box(0,72,640,4,'#111720');box(0,72,640,1,homeKit[2]);box(0,76,640,34,'#2b303a')
 // Continuous painted surround ties all four corners together.
 // Paint the entire accessible apron, including both endlines and corners.
 box(0,96,640,264,homeKit[3]);box(0,96,22,264,'#252b37');box(618,96,22,264,'#252b37')
 box(22,96,596,264,homeKit[3])
 box(22,96,596,2,homeKit[2]);box(22,358,596,2,homeKit[2])
 box(22,96,2,264,homeKit[2]);box(616,96,2,264,homeKit[2])
 box(39,108,562,2,homeKit[2]);box(39,338,562,2,homeKit[2])
 // Courtside rows continue into both corners behind the benches.
 for(let x of [8,20,32,44,56,68,572,584,596,608,620,632]){
  box(x-5,78,10,27,'#111720');box(x-4,79,8,11,'#59626e');box(x-4,94,8,9,'#59626e')
  crowdPerson(x,90,homeKit,(x*7)%90,true);crowdPerson(x,104,homeKit,(x*3+11)%90,true)
 }
 // Courtside seats behind both baselines. Leave a clear lane at the
 // stanchion and along the inbound boundary.
 for(let d of [0,1]){
 c.save();if(d){c.translate(640,0);c.scale(-1,1)}
 for(let y=116;y<=338;y+=12){
  for(let x of [6,17]){
   if(y>=164&&y<=230&&x===17)continue // actual padded basket support occupies this space
   if(d&&homeKit[4]==='MD'&&x===6&&y>=236&&y<=296&&y%24===20){crowdChair(x,y);animatedFans.push({x:640-x,y,i:(x+y)%83,row:1,group:'band',baseline:true})}else crowdPerson(x,y,homeKit,(x+y+d*5)%83,true,'right',d&&homeKit[4]==='MD'?studentShirt():null)
  }
 }
 box(21,110,1,228,'#10152070')
 c.restore()
 }
 for(let j=0;j<38;j++)for(let x=42-j%3*18;x<598;x+=54){
 let start=Math.max(42,x),w=Math.min(x+54,598)-start
 if(home===1){for(let xx=start;xx<start+w;xx+=6){let grain=(Math.floor(xx/24)+Math.floor(j/4))%2;box(xx,110+j*6,Math.min(6,start+w-xx),6,grain?'#e3ad73':'#eabd85');if(grain)box(xx,110+j*6,1,6,'#c58a58');else box(xx,110+j*6,Math.min(6,start+w-xx),1,'#d39b64')}continue}
 box(start,110+j*6,w,6,['#e8a261','#efae6e','#f6ba78','#edaa63','#f4b172'][Math.floor(rand()*5)])
 box(start,110+j*6,w,1,'#a548221c');box(start+3,113+j*6,Math.max(0,w-12),1,'#ffe39830')
 }
 let W='#fffae4'
 for(let d of [1,-1]){
 c.save();if(d<0){c.translate(640,0);c.scale(-1,1)}
 box(42,186,112,76,homeKit[3]);box(42,191,106,66,homeKit[3]);oval(154,224,38,38,W,2)
 c.strokeStyle=W;c.lineWidth=2;c.strokeRect(42,186,112,76)
 c.beginPath();c.ellipse(70,224,141,102,0,-1.25,1.25);c.stroke()
 for(let j of [-1,1]){line(42,224+j*97,115,224+j*97,W,2);for(let i=0;i<3;i++)box(96+i*23,j<0?179:262,3,7,W)}
 c.restore()
 }
 c.strokeStyle=W;c.lineWidth=2;c.strokeRect(42,110,556,228);line(320,110,320,338,W,2);oval(320,224,36,36,W,2)
 if(!fitTeamMark(home,320,224,94,72))txt(homeKit[4],318,214,3,homeKit[2],3,true);
 // Behind the sideline: individual chair backs, seated reserve players,
 // towels, water cooler, standing coaches and scorer's-table staff.
 for(let t=0;t<2;t++){
  let a=teams[t?away:home],start=t?365:97
  box(start-7,77,174,31,'#10151f');box(start-7,77,174,2,a[2])
  for(let i=0;i<8;i++){let x=start+7+i*19;box(x-8,80,16,22,'#090d13');box(x-7,81,14,14,'#56616d');box(x-6,82,12,11,'#39434e');box(x-8,94,16,6,'#6b7784');box(x-7,100,2,6,'#151b24');box(x+5,100,2,6,'#151b24');sidelinePerson(x,107,a,i,'bench')}
  sidelinePerson(start-16,108,a,t,'coach');sidelinePerson(start+163,108,a,t+2,'coach')
  box(start+146,79,10,8,'#d57030');box(start+145,78,12,2,white);box(start+149,82,4,2,white)
 }
 for(let k=0;k<4;k++)crowdPerson(292+k*18,89,homeKit,k+23,false)
 box(277,90,86,17,'#111626');box(279,91,82,3,'#414a58');box(279,95,82,9,'#252e3e');txt('SCORERS',320,96,1,white)
 // Painted sideline text reads at normal camera zoom. Front row sits
 // behind the lettering instead of leaving disconnected black spaces.
 const name=homeKit[0]+' '+homeKit[1]
 const floorLabel=name.length<=20?name:homeKit[1].length<=20?homeKit[1]:homeKit[4]
 const wordSize=floorLabel.length<=18?3:2
 const textHalf=floorLabel.length*6*wordSize/2+12
 txt(floorLabel,320,wordSize===3?338:342,wordSize,letter,letter===white?1:0)
 for(let x=7;x<640;x+=11){
  if(Math.abs(x-320)<textHalf)continue
  box(x-5,348,10,12,'#111720');box(x-4,349,8,9,'#626b74');crowdPerson(x,360,homeKit,(x*7)%90,true,'up')
 }
 for(let t=0;t<2;t++){
  let a=teams[t?away:home],start=t?560:42
  for(let i=0;i<3;i++){
   c.save();c.translate(start+i*20,359);c.scale(.72,.72);sidelinePerson(0,0,a,i,'cheer');c.restore()
  }
 }
 // Endline wordmarks fill the strip between the seating and court line.
 for(let d of [1,-1]){
  c.save();c.translate(d===1?33:607,224);c.rotate(d===1?-Math.PI/2:Math.PI/2)
  const label=homeKit[1].length<=15?homeKit[1]:homeKit[4]
  txt(label,0,-7,2,letter,letter===white?1:0);c.restore()
 }

 bg.getContext('2d').drawImage(target,0,0,640,360)
}
court()
function crowdPerson(x,y,a,i,homeFan,facing='down',shirtOverride=null){
 const skin=['#b97550','#e5ad82','#794a37','#efc298','#a26147'][i%5]
 const shirt=shirtOverride||(homeFan?fanColor(a,i):['#252b38','#546477','#e7e3d6'][i%3])
 const hair=['#695046','#242027','#483124','#bd9150','#30212c'][i%5],pants=['#293340','#344458','#49505a','#25364c'][i%4],shoes=['#dedad0','#3b4148','#777e83','#242a33','#bdb6a7'][i%5]
 // Molded chair: rear frame, backrest, seat pan, rails and four feet.
 if(facing==='right'){
  box(x-5,y-12,3,11,'#121822');box(x-4,y-11,2,8,'#65707d')
  box(x-5,y-4,9,3,'#111720');box(x-4,y-4,7,2,'#73808c');box(x-4,y-1,1,2,'#151921');box(x+2,y-1,1,2,'#151921')
  box(x-3,y-10,6,6,shirt);box(x-4,y-15,7,6,ink);box(x-3,y-14,5,4,skin);box(x-4,y-15,5,2,hair);box(x+2,y-12,1,1,ink)
  limb(x-1,y-5,x+4,y-4,4,ink);limb(x-1,y-5,x+4,y-4,3,pants);limb(x+4,y-4,x+4,y-1,3,ink);limb(x+4,y-4,x+4,y-1,2,pants);box(x+3,y-1,4,2,shoes)
  limb(x,y-8,x+4,y-6,2,skin);box(x-1,y-2,2,2,pants);return
 }
 if(facing==='up'){
  // Rear view: shoes point into the court, chair back nearer camera.
  box(x-4,y-14,3,2,shoes);box(x+1,y-14,3,2,shoes)
  box(x-4,y-12,3,5,pants);box(x+1,y-12,3,5,pants)
  box(x-4,y-12,8,9,shirt);box(x-3,y-17,6,7,ink);box(x-2,y-16,4,5,hair);box(x-2,y-11,4,1,skin)
  box(x-5,y-5,10,5,'#111720');box(x-4,y-5,8,3,'#65717f')
  box(x-5,y-2,3,3,pants);box(x+2,y-2,3,3,pants)
  box(x-6,y,4,2,shoes);box(x+2,y,4,2,shoes);return
 }
 box(x-5,y-16,10,12,'#161e29');box(x-4,y-15,8,10,'#596672');box(x-4,y-5,8,3,'#7c8590')
 box(x-4,y-3,1,4,'#111720');box(x+3,y-3,1,4,'#111720')
 // Thighs, knees, shins and shoes extend toward the floor.
 box(x-4,y-7,3,5,pants);box(x+1,y-7,3,5,pants);box(x-4,y-3,3,3,pants);box(x+1,y-3,3,3,pants);box(x-5,y-1,4,2,shoes);box(x+1,y-1,4,2,shoes)
 box(x-4,y-12,8,7,ink);box(x-3,y-11,6,6,shirt);box(x-4,y-10,1,5,skin);box(x+3,y-10,1,5,skin)
 box(x-3,y-17,6,7,ink);box(x-2,y-16,4,5,skin);box(x-3,y-17,6,2,hair)
 if(i%9===1){box(x-4,y-17,2,5,hair);box(x+2,y-17,2,5,hair)}
 if(i%9===3)box(x-2,y-18,4,1,hair)
 if(i%8===4){box(x-2,y-14,4,1,'#232833');box(x,y-13,1,1,skin)}
 if(i%4===2){box(x-3,y-11,1,5,shadeHex(shirt,.24));box(x+2,y-11,1,4,shadeHex(shirt,.24))}
 if(i%6===0){const contrast=arenaInk(shirt);box(x-1,y-10,3,1,contrast);box(x,y-9,1,2,contrast)}
 box(x-1,y-14,1,1,ink);box(x+1,y-14,1,1,ink);box(x-1,y-12,2,1,skin)
 if(i%7===0){const accent=fanColor(a,i+2);box(x-4,y-17,8,2,accent);box(x-4,y-15,3,1,accent)}
 if(homeFan&&i%6===0){box(x-1,y-10,3,3,shirt);box(x,y-10,1,3,arenaInk(shirt))}
}
function crowdChair(x,y){
 box(x-5,y-16,10,12,'#161e29');box(x-4,y-15,8,10,'#596672');box(x-4,y-5,8,3,'#7c8590')
 box(x-4,y-3,1,4,'#111720');box(x+3,y-3,1,4,'#111720')
}
function roarAt(x,big=true){
 crowdEvent={at:time,x,big}
 crowdBoostUntil=Math.max(crowdBoostUntil,time+(big?7:4))
 if(big)crowdWildUntil=Math.max(crowdWildUntil,time+6)
}
function bandFan(f,playing){
 const x=f.x,y=f.y,i=f.i+f.row,skin=['#b97550','#e5ad82','#794a37','#efc298','#a26147'][i%5]
 const kit=teams[home],j=playing?Math.round(Math.sin(time*7+i*.6)):0,b=y+j
 // Coordinated uniforms, chairs and brass/percussion silhouettes.
 if(!f.onCourt)crowdChair(x,y)
 if(f.onCourt&&f.marching){const gait=Math.sin(time*8+i*.35);for(const d of [-1,1]){const foot=x+d*2+gait*d*2,fy=b-1-Math.max(0,d*gait)*2;limb(x+d*2,b-7,foot,fy,3,'#202633');box(foot-1,fy,3,2,white)}}
 else{box(x-4,b-6,3,6,'#202633');box(x+1,b-6,3,6,'#202633');box(x-4,b-1,4,2,white);box(x+1,b-1,4,2,white)}
 box(x-4,b-14,8,9,ink);box(x-3,b-13,6,7,kit[3]);box(x-3,b-12,6,2,kit[2]);box(x-1,b-12,2,6,'#efe8c6');box(x-3,b-7,6,1,'#e6bc52');box(x+2,b-13,1,5,'#f4da82')
 box(x-3,b-20,6,7,ink);box(x-2,b-19,4,5,skin);box(x-3,b-21,6,3,kit[3]);box(x-4,b-18,8,1,kit[2]);box(x-1,b-25,3,4,'#eae0d0');box(x,b-27,2,3,'#fef5e5');box(x-2,b-22,5,1,'#e5bf57');box(x-3,b-13,2,2,'#e5bf57');box(x+2,b-13,2,2,'#e5bf57')
 if(i%5===0){
  box(x-5,b-10,10,8,'#1d2732');box(x-4,b-9,8,6,'#d8d9d7');box(x-3,b-8,6,4,kit[2]);box(x-5,b-6,10,1,'#8d9298')
  line(x-4,b-15,x-1,b-9,'#fff0bc',1);line(x+4,b-15,x+1,b-9,'#fff0bc',1)
 }else if(i%5===1){
  oval(x+1,b-12,6,7,'#8c5a21',2);oval(x+1,b-12,5,6,'#e4b34f',1);oval(x+4,b-18,5,4,'#986524');oval(x+4,b-18,4,3,'#f9d77d');
  oval(x+3,b-14,4,5,'#8c5a21');oval(x+3,b-14,3,4,'#f7d270');oval(x+3,b-14,1.5,2.5,'#6c4217');line(x+2,b-12,x-2,b-6,'#e5ba52',2)
 }else{
  const lift=playing?0:3
  limb(x-3,b-11,x+1,b-14+lift,2,skin);limb(x+3,b-11,x+5,b-14+lift,2,skin)
  box(x,b-15+lift,6,2,'#edc35e');box(x+5,b-17+lift,2,6,'#ebbd53');box(x+5,b-17+lift,1,6,'#fff2b0')
 }
}
function standingFan(f,jump,arms){
 const x=f.x,y=f.y,skin=['#b97550','#e5ad82','#794a37','#efc298','#a26147'][f.i%5]
 const shirt=f.group==='student'?studentShirt():fanColor(teams[f.away||f.group==='away'?away:home],f.i),pants=['#293340','#344458','#49505a','#25364c'][f.i%4],hair=['#695046','#242027','#483124','#bd9150','#30212c'][f.i%5]
 const base=y-jump
 oval(x,y,4,1,'#10131d88')
 for(const d of [-1,1]){
  limb(x+d*2,base-8,x+d*3,base-4,3,pants);limb(x+d*3,base-4,x+d*3,base-1,2,pants);box(x+d*3-2,base-1,4,2,white)
 }
 box(x-4,base-16,8,9,ink);box(x-3,base-15,6,8,shirt);box(x-3,base-21,6,6,ink);box(x-2,base-20,4,4,skin);box(x-3,base-21,6,2,hair)
 for(const d of [-1,1]){
  limb(x+d*3,base-14,x+d*5,base-15-(arms?3:0),2,skin);limb(x+d*5,base-15-(arms?3:0),x+d*6,base-(arms?23:12),2,skin)
 }
 if(f.group==='student'||f.i%6===0)box(x,base-13,1,3,arenaInk(shirt))
 if(f.group==='student'&&arms&&f.i%8===0){box(x-6,base-27,12,5,ink);box(x-5,base-26,10,3,teams[home][2]);box(x-4,base-25,8,1,arenaInk(teams[home][2]))}
}
// Wave position follows the full oval around the court.
function crowdAngle(x,y){return (Math.atan2((y-224)/145,(x-320)/300)+Math.PI*2)%(Math.PI*2)}
function crowdWaves(pre=false){
 if(pre)return []
 const age=(elapsed+7)%64,fronts=age>38&&age<50?[(age-38)/12*Math.PI*2]:[]
 const reaction=crowdEvent?time-crowdEvent.at:-1
 if(crowdEvent?.big&&reaction>.35&&reaction<12.35)fronts.push((crowdAngle(crowdEvent.x,76)+(reaction-.35)/12*Math.PI*2)%(Math.PI*2))
 return fronts.slice(0,2)
}
function waveDistance(waves,x,y){
 if(!waves.length)return Infinity
 const angle=crowdAngle(x,y)
 return Math.min(...waves.map(a=>{let d=Math.abs(a-angle);return Math.min(d,Math.PI*2-d)}))
}
function cheerCrowd(pre=false){
 const boosted=!pre&&time<crowdBoostUntil,wild=!pre&&time<crowdWildUntil,waves=crowdWaves(pre)
 const bandPlaying=pre||typeof bandActive!=='undefined'&&bandActive
 for(const f of animatedFans){
  if(f.group==='band'){if(f.baseline){c.save();c.translate(f.x,f.y);c.scale(.70,.70);bandFan({...f,x:0,y:0},bandPlaying);c.restore()}else bandFan(f,bandPlaying);continue}
  const local=time*(boosted?5.5:2.3)+f.x*.025+f.row*.4
  const eventAge=crowdEvent?time-crowdEvent.at-Math.abs(f.x-crowdEvent.x)/270-f.row*.06:-1
  const surge=!pre&&eventAge>=0&&eventAge<(crowdEvent?.big?5.2:2.6)
  const waveGap=waveDistance(waves,f.x,f.y)
  const waveHit=waveGap<.28,group=Math.sin(local+Math.floor(f.x/45)*.6)
  const student=f.group==='student'
  const stand=student&&(pre||group>-.35)||waveHit||surge&&(wild||f.i%4!==0)||boosted&&group>.45||!boosted&&!pre&&group>.94&&f.i%5===0
  if(stand){
   const jump=waveHit?Math.round(Math.sin(Math.PI*clamp(1-waveGap/.28,0,1))*3):surge&&wild?Math.round(Math.max(0,Math.sin(eventAge*11+f.i%3*.45))*7):surge||boosted||student&&!pre?Math.round(Math.max(0,Math.sin(local))*3):0
   standingFan(f,jump,student||waveHit||surge||group>.65)
  }else crowdPerson(f.x,f.y,teams[f.group==='away'?away:home],f.i,true,'down',student?studentShirt():null)
 }
}
function sidelinePerson(x,y,a,i,type){
 let skin=['#b4754f','#e5aa7b','#774631','#c88c63'][i%4],bench=type==='bench',cheer=type==='cheer',top=bench?y-20:y-24
 oval(x,y,7,2,'#100e2999')
 box(x-5,top,10,8,ink);box(x-4,top+2,8,6,skin);box(x-4,top-1,8,3,ink)
 box(x-5,top+8,10,9,ink);box(x-4,top+9,8,7,type==='coach'?'#4b4b60':a[3]);box(x-3,top+10,6,1,a[2])
 box(x-5,top+16,4,5,ink);box(x+1,top+16,4,5,ink)
 if(bench){
  let t=a===teams[away]?1:0,kit=teamUniform(t),jersey=kit.jersey,trim=kit.trim,look=benchRosters[t][i]?playerLook({t,i,lineup:[benchRosters[t][i]]}):{skin,light:skin,hairColor:['#201b20','#3c2924','#78553b','#30233e'][i%4],hair:i%10,beard:false,headband:i%3===2};skin=look.skin
  // Seat frame behind the hips, bent thighs and separate shins in front.
  box(x-8,top-2,16,19,'#141b25');box(x-7,top-1,14,16,'#515d6a');box(x-6,top,12,13,'#3c4652')
  box(x-8,top+15,16,4,'#0d131c');box(x-7,top+15,14,2,'#7d8791');box(x-7,top+18,2,3,ink);box(x+5,top+18,2,3,ink)
  limb(x-3,top+13,x-4,top+17,4,kit.shorts);limb(x+3,top+13,x+4,top+17,4,kit.shorts)
  limb(x-5,top+17,x-5,y-3,4,skin);limb(x+5,top+17,x+5,y-3,4,skin)
  box(x-7,y-3,4,2,kit.socks);box(x+3,y-3,4,2,kit.socks);box(x-8,y-1,6,2,kit.shoes);box(x+2,y-1,6,2,kit.shoes)
  box(x-6,top+7,12,9,ink);box(x-5,top+8,10,8,jersey);box(x-5,top+8,1,7,trim);box(x+4,top+8,1,7,trim);box(x-3,top+8,6,1,trim)
  jerseyDigits(benchRosters[t][i]?.number||[11,4,36,8,40,13,22,55][i%8],x,top+10,kit.number)
  limb(x-6,top+9,x-7,top+13,3,skin);limb(x-7,top+13,x-4,top+16,3,skin)
  limb(x+6,top+9,x+7,top+13,3,skin);limb(x+7,top+13,x+4,top+16,3,skin)
  c.save();c.translate(x,top+3);c.scale(.73,.73);playerHead(look,kit);c.restore()
 }
 else if(cheer){box(x-6,top+15,12,4,a[2]);line(x-5,top+10,x-10,top+5,skin,3);line(x+5,top+10,x+10,top+5,skin,3);box(x-13,top+1,6,7,a[2]);box(x-14,top+3,8,3,a[2]);box(x-12,top,3,1,white);box(x+7,top+1,6,7,a[3]);box(x+6,top+3,8,3,a[3]);box(x+9,top,3,1,white);box(x-4,top-3,8,3,'#49302b');box(x+3,top+1,3,6,'#49302b');box(x-3,top+11,6,2,white);box(x-4,y-3,3,3,white);box(x+2,y-3,3,3,white)}
 else{box(x+5,top+10,3,6,skin);box(x-8,top+9,4,7,'#f8e3b6');box(x-4,y-3,4,3,ink);box(x+1,y-3,4,3,ink)}
}
function drawPixelNet(x,y,scale=1,swing=0,stretch=0){
 const cord=(a,b,color)=>{const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));for(let n=0;n<=steps;n++){const t=n/steps;box(a[0]+dx*t,a[1]+dy*t,Math.max(1,scale),Math.max(1,scale),color)}}
 const rows=[]
 for(let row=0;row<5;row++){
  const f=row/4,width=(10-5*f)*scale,yy=y+(14+stretch)*scale*f,shift=swing*scale*f
  rows.push(Array.from({length:5},(_,i)=>[x+shift-width+i*width/2,yy]))
 }
 for(let row=0;row<4;row++)for(let i=0;i<4;i++){
  const a=rows[row][i],b=rows[row][i+1],d=rows[row+1][i],e=rows[row+1][i+1]
  cord(a,e,'#a9b2c0');cord(b,d,'#a9b2c0')
  if(row<3){cord([a[0],a[1]-scale*.45],[e[0],e[1]-scale*.45],'#f7f6e9');cord([b[0],b[1]-scale*.45],[d[0],d[1]-scale*.45],'#f7f6e9')}
 }
 for(const point of rows[4])box(point[0],point[1],Math.max(1,scale),Math.max(1,scale),'#edf0e8')
}
function hoop(d){
 c.save();if(d){c.translate(640,0);c.scale(-1,1)}
 // Ground plane ends at x=42. Padded support and base stay outside it.
 oval(19,226,15,5,'#11112688');box(5,216,28,10,ink);box(7,217,24,7,'#394a70')
 box(10,173,12,45,ink);box(12,175,8,41,'#4d628b');line(17,174,48,151,ink,7);line(17,174,48,151,'#8394aa',3)
 box(46,138,8,43,ink);box(48,140,4,39,white);box(52,146,2,25,'#90cee7');if(time<hoopHornUntil){box(46,138,8,2,'#ff3027');box(46,179,8,2,'#ff3027');box(46,138,2,43,'#ff3027')}
 // Rim center is x=70, ground center y=224 and rim height=60.
 const age=time-netSwish[d?0:1],swing=age>=0&&age<.65?Math.sin(age*26)*4*(1-age/.65):0,stretch=age>=0&&age<.35?Math.sin(age/.35*Math.PI)*6:0
 drawPixelNet(70,165,1,swing,stretch)
 oval(70,164,12,3,ink,2);oval(70,164,11,2.5,orange,2);c.restore()
 const x=d?590:50
 box(x-11,117,22,20,'#10151d');box(x-10,118,20,18,time<hoopHornUntil?'#ed2f28':'#515c68');box(x-8,120,16,14,'#191b1e')
 txt(shotClockReadout(),x,123,1,'#ff5545')
}
function menu(){box(0,0,640,360,ink)}
let uiPointer=null
function button(label,y,w,lit){
 const over=uiPointer&&Math.abs(uiPointer.x-320)<=w/2&&uiPointer.y>=y&&uiPointer.y<=y+29
 box(317-w/2,y-3,w+6,35,'#080b10');box(320-w/2,y,w,29,lit?'#a66a23':'#485469');box(320-w/2,y,w,25,lit?(over?'#ffe9a0':'#ffd65a'):(over?'#374454':'#1b2230'));box(320-w/2,y,w,2,lit?'#fff1b9':over?'#ffd65a':'#697589')
 txt(label,320,y+6,2,lit?ink:white)
}
const meterDefaults=['#e34c42','#eec447','#359b51','#72ff24']
const shotCenter=.55,shotSpan=.88,shotWindows=[.145,.100,.009],meterSpeeds=[1.3,1,.77],meterSpeedNames=['SLOW','NORMAL','FAST']
let meterDirection='vertical',meterColors=meterDefaults.slice(),meterSpeed=1,meterFeedback=''
try{
 let settings=JSON.parse(localStorage.getItem('rbbl.meter')||'null')
 if(settings?.direction==='horizontal')meterDirection='horizontal'
 if(Number.isInteger(settings?.speed)&&settings.speed>=0&&settings.speed<=2)meterSpeed=settings.speed
 if(settings?.colors?.length===4&&settings.colors.every(v=>/^#[0-9a-f]{6}$/i.test(v)))meterColors=settings.colors
}catch{}
function saveMeter(){
 try{localStorage.setItem('rbbl.meter',JSON.stringify({direction:meterDirection,colors:meterColors,speed:meterSpeed}))}catch{}
}
function refreshMeter(){
 $('meterDirection').textContent='METER: '+meterDirection.toUpperCase()
 $('meterSpeed').textContent='TIMING: '+meterSpeedNames[meterSpeed]
 for(let i=0;i<4;i++){$('meterColor'+i).value=meterColors[i];$('meterColor'+i).style.borderLeftColor=meterColors[i]}
 refreshMeterSwatch()
}
function refreshMeterSwatch(){
 let stops=[],limits=[0,shotCenter-shotWindows[0],shotCenter-shotWindows[1],shotCenter-shotWindows[2],shotCenter+shotWindows[2],shotCenter+shotWindows[1],shotCenter+shotWindows[0],shotSpan]
 let levels=[0,1,2,3,2,1,0]
 for(let i=0;i<levels.length;i++)stops.push(meterColors[levels[i]]+' '+(limits[i]/shotSpan*100).toFixed(2)+'% '+(limits[i+1]/shotSpan*100).toFixed(2)+'%')
 $('meterPreview').style.background='linear-gradient(90deg,'+stops.join(',')+')'
}
function timingTier(u){
 let error=Math.abs(u-shotCenter),perfect=chargeProfile?.perfectWindow??shotWindows[2],good=chargeProfile?.goodWindow??shotWindows[1],yellow=chargeProfile?.yellowWindow??shotWindows[0]
 return perfect>0&&error<=perfect?3:good>0&&error<=good?2:yellow>0&&error<=yellow?1:0
}
function meterColor(u){return meterColors[timingTier(u)]}
function timingText(u){
 let tier=timingTier(u),side=u<shotCenter?'EARLY':'LATE'
 return tier===3?'PERFECT!':tier===2?'SL '+side:tier===1?side:'VERY '+side
}
// Timing progress stays normalized so the accuracy bands and custom colors remain consistent.
function deepThreeFeet(p){
 const h=rim(p.t),dx=Math.max(0,dir(p.t)*(h.x-p.x)),dy=Math.abs(p.y-h.y)
 const ellipse=Math.hypot(dx/141,dy/102)/1.025
 const feet=Math.hypot(dx/5.9,dy/4.56)
 return Math.max(0,ellipse>1?feet*(1-1/ellipse):0,dy>99?(dy-99)/4.56:0)
}
// Game archetypes, not measured real-life shooting percentages.
function rangeShooter(p){
 const r=playerRecord(p),name=String(r?.name||'')
 return /Stephen Curry|Damian Lillard|Klay Thompson|Devin Booker|Trae Young|Duncan Robinson|Grayson Allen|Desmond Bane|Kevin Durant|Tyler Herro|Lauri Markkanen|Michael Porter|Sam Merrill|Aden Holloway|Josh Hubbard|Milan Momcilovic/i.test(name)
}
function shotProfile(p,kind='',ft=false){
 const d=dist(p,rim(p.t)),range=clamp(d/150,0,1),three=outsideArc(p,p.t)
 const role=p.i,roleFactor=three?[1.12,1.24,.94,.94,.68][role]:kind==='layup'||d<70?[1.08,.96,1.22,1.10,1.16][role]:[1.08,1.16,1.00,1.04,.87][role]
 const r=playerRecord(p),individual=r?clamp(.90+Math.min(r.exp,8)*.018+(three&&r.position.includes('G')?.035:0)+(d<70&&r.height>80?.035:0),.9,1.12):1
 const contest=ft?0:shotPressure(p,kind===''&&p===owner&&!p.t?chargeMotion:'set').contest,maxRange=([247,264,229,238,207][role])-((p.t?away:home)>=30?13:0)
 const position=(r?.position||'').toUpperCase(),isGuard=position.includes('G'),bigThree=three&&role>=3&&!isGuard
 const bad=!ft&&d>maxRange+25,hard=!ft&&(contest>.72||d>maxRange)
 let window=bad?0:bigThree?(d>maxRange||contest>.08?0:Math.max(.0035,.008*(1-contest*.6))):hard?.005:clamp(.030*roleFactor*individual*(three&&isGuard?1.10:1)*(ft?1.12:three?clamp(1-(d-150)*.004,.60,1.02):1.30-.31*range)*(1-contest*.52),.012,.047)
 let goodWindow=bad||bigThree||(!ft&&contest>.94&&d>95)?0:hard?clamp(.019*(1-contest*.60),.005,.019):clamp(.100*(1-contest*.60),.038,.100)
 if(!ft&&contest>.94&&d>95)window=0
 if(!ft&&three){
  const deep=deepThreeFeet(p),college=(p.t?away:home)>=30,sharp=rangeShooter(p)
  if(deep>0){
   const veryDeep=clamp((deep-.5)/1.5,0,1)
   const floor=sharp?(college?.40:.55):isGuard?(college?.13:.24):(college?.045:.085)
   const rangeScale=(1-veryDeep*(1-floor))*Math.exp(-Math.max(0,deep-2)*(sharp?.22:.48))
   goodWindow*=rangeScale;window*=Math.sqrt(rangeScale)
   if(deep>3.5&&!sharp&&!isGuard){goodWindow=0;window=0}
   if(deep>6&&!sharp){goodWindow=0;window=0}
  }
 }
 if(!ft&&p===owner){
  const moving=chargeMotion==='stepback'? .48:chargeMotion==='drift'? .58:chargeMotion==='fade'? .66:1
  window*=three?moving:Math.sqrt(moving);goodWindow*=three?moving:Math.sqrt(moving)
 }
 window*=.32 // Narrow timing windows for ordinary shots; stepback/drift threes are smaller still.

 const yellowWindow=bigThree?window:Math.max(window,goodWindow)+(goodWindow>0?Math.min(.045,.045*Math.sqrt(goodWindow/.10)*(1-contest*.78)):window>0?.004:0)
 if(ft)return {duration:.62,height:49,width:73,perfectWindow:window,goodWindow,yellowWindow}
 if(kind==='layup')return {duration:.28,height:32,width:48,perfectWindow:window,goodWindow,yellowWindow}
 if(three)return {duration:[.60,.57,.67,.74,.80][role],height:64,width:94,perfectWindow:window,goodWindow,yellowWindow}
 return {duration:(.36+.36*range)*[.81,.78,.91,.96,1][role],height:Math.round(36+20*range),width:Math.round(52+30*range),perfectWindow:window,goodWindow,yellowWindow}
}
function beginCharge(kind=''){
 const jumper=kind===''&&!free,stepback=combo?.kind===1||combo?.kind===4||elapsed-(owner.stepbackAt??-100)<.72
 const away=owner.vx*dir(owner.t)<-30,drifting=Math.hypot(owner.vx,owner.vy)>68&&Math.abs(owner.vy)>42
 chargeMotion=jumper?(stepback?'stepback':away?'fade':drifting?'drift':'set'):'set'
 chargeFade=jumper&&(stepback||away)
 chargeDrift=[owner.vx||0,owner.vy||0]
 shotChallenger=owner.t||free?null:chooseChallenger(owner)
 combo=null;hold=0;chargeStart=performance.now();chargeKind=kind
 chargeProfile=shotProfile(owner,kind,!!free)
 meterX=meterY=0;meterLife=0;meterFeedback=''
}
function chargeValue(){return clamp((performance.now()-chargeStart)/(1000*chargeProfile.duration*(2/3)*meterSpeeds[meterSpeed])*shotSpan,0,shotSpan)}
function recordRelease(p,u){
 meterX=p.x;meterY=p.y;meterValue=u;meterFeedback=timingText(u);meterLife=.62
}
let chargeStart,chargeKind='',chargeFade=false,chargeMotion='set',chargeDrift=[0,0],chargeProfile={duration:.8,height:64,width:94},meterX,meterY,meterLife=0,meterValue,burst=0,recover=0
let players,owner,focus,flight,clock,age,hold,score,lock,toast,ttl,cool,decide,elapsed,stats,keys={},joy=[0,0]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),rim=t=>({x:t?70:570,y:224}),side=t=>players.filter(p=>p.t===t),dir=t=>t?-1:1
let rbDown=0,touchGuard=false
function guarding(p){
 return !!(ready()&&owner.t&&p===focus&&!free&&!flight?.shot&&!p.jump&&!p.swipe&&(keys.KeyF||prev[5]||touchGuard))
}
function mode(s){
 if(s==='menu'){window.gameReplay?.finish();clearArenaCues()}else if(s==='pause'&&window.gameReplay?.isActive())window.gameReplay.finish()
 touchGuard=false;touchSprint=false
 if(s==='menu'){if(typeof resetMenuCamera==='function')resetMenuCamera();showPage('front')}state=s;$('lobby').hidden=state!=='menu'||help;mix();document.body.className=s==='play'?'playing':'';$('pause').hidden=s!=='play'
 keys={};joy=[0,0];hold=null;$('stick').firstChild.style.transform=''
}
let tip=null
function toss(){
 tip={time:-1.05,user:null,cpu:.56+(Math.random()<.5?-1:1)*(.09+Math.random()*.15),winner:null}
 for(let p of players){
 p.x=320-dir(p.t)*[111,57,63,144,12][p.i];p.y=[224,158,291,284,224][p.i]
 }
 focus=players[4];$('shoot').textContent='TIP';tone(550,.15,790)
}
function tapTip(){
 if(state==='play'&&tip.user===null&&tip.time>=0&&tip.time<.83){
 tip.user=tip.time;focus.jump=.54;tone(240,.1,510)
 }
}
function advanceTip(dt){
 let old=tip.time,t=tip.time+=dt
 for(let p of players)p.jump=Math.max(0,p.jump-dt)
 if(old<0&&t>=0)tone(1360,.14,1130,'sine')
 if(old<tip.cpu&&t>=tip.cpu)players[9].jump=.54
 if(t>=.83&&tip.winner===null){
 tip.winner=tip.user!==null&&Math.abs(tip.user-.56)<Math.abs(tip.cpu-.56)?0:1
 tone(165,.12,55,'sine',.24)
 }
 if(t>=1.23){
 let win=tip.winner;tip=null;owner=null;turns=[0,0];lastPressure=[false,false];setOwner(side(win)[0])
 say(win?'CPU BALL':'YOUR BALL  >',1.1)
 }
}
function drawTip(){
 let t=tip.time
 // Referee retreats as the ball goes up.
 let y=210-Math.round(Math.max(0,t)*60)
 if(t<1){
 oval(320,y,10,3,'#0004')
 for(let d of [-1,1]){
 limb(320+d*3,y-16,320+d*5,y-1,5,ink)
 limb(320+d*6,y-27,320+d*9,y-(t<0?35:41),4,'#b4704c')
 }
 box(312,y-31,16,18,ink)
 for(let i=314;i<328;i+=4)box(i,y-30,2,14,white)
 box(314,y-43,12,13,ink);box(315,y-40,10,9,'#c28258')
 box(317,y-37,2,2,ink);box(322,y-37,2,2,ink)
 }
 let u=clamp(t/.83,0,1),v=clamp((t-.83)/.4,0,1)
 ball(320+(tip.winner===null?0:-dir(tip.winner)*111*v),174-16*u-204*u*(1-u)+47*v-53*v*(1-v),6)
 let hit=t>=.37&&t<=.71
 let label=t<0?(padMode?'TIP OFF   /   Y TO JUMP':'TIP OFF   /   SPACE OR TAP'):t>=.83?(tip.winner?'CPU TIP':'YOUR TIP'):tip.user!==null?'JUMP!':hit?'JUMP NOW!':padMode?'WAIT FOR GREEN':'WAIT FOR GREEN'
 box(234,55,172,21,ink);txt(label,320,62,1,hit?mint:white)
}

const arenaCueFiles={buzzer:'buzzer.mp3',roar:'crowd-roar.mp3',cheer:'crowd-cheer.mp3',miss:'crowd-miss.mp3'}
let lastCrowdCue=-99,activeArenaCues=new Set(),lastCrowdKind=''
function playCrowdCue(kind){
 if(muted||!arenaCueFiles[kind]||(kind!=='buzzer'&&kind!=='roar'&&time-lastCrowdCue<1.8)||(kind==='roar'&&lastCrowdKind==='roar'&&time-lastCrowdCue<.8))return
 try{
  if(kind==='roar')for(const a of [...activeArenaCues])if(a.kind==='cheer'||a.kind==='miss'){a.pause();activeArenaCues.delete(a)}
  const a=new Audio(arenaCueFiles[kind]);a.kind=kind;a.volume=kind==='buzzer'?.72:kind==='roar'?.88:kind==='cheer'?.58:.43
  activeArenaCues.add(a);const cleanup=()=>activeArenaCues.delete(a);a.onended=cleanup;a.onerror=cleanup;a.play().catch(cleanup)
  if(kind!=='buzzer'){lastCrowdCue=time;lastCrowdKind=kind}
 }catch{}
}
function muteArenaCues(){for(const a of activeArenaCues)a.muted=muted}
function clearArenaCues(){for(const a of activeArenaCues)a.pause();activeArenaCues.clear();lastCrowdCue=-99;lastCrowdKind=''}
let halftimeLeft=0,halftimeTransition=0,halftimeDone=false,halftimeView=null,hoopHornUntil=-100,periodHorn=false,looseBall=null,gameClock=180,half=1,rules="nba"
let matchPeriodLength=180,matchSkipCeremonies=false
let runningMade=false
function buzzHoop(){hoopHornUntil=time+1.35;playCrowdCue('buzzer')}
function shotClockReadout(){return time<hoopHornUntil?'00':String(Math.max(0,Math.min(99,Math.ceil(Number.isFinite(clock)?clock:20)))).padStart(2,'0')}
function tickPeriod(dt){gameClock=Math.max(0,gameClock-dt);if(gameClock===0&&!periodHorn){periodHorn=true;buzzHoop()}}
function tickMade(dt){if(runningMade&&gameClock>60)gameClock=Math.max(60,gameClock-dt)}
function finishPeriod(){
 const regulation=rules==='nba'?4:2
 if(half<regulation){
  if(!periodHorn)buzzHoop();periodHorn=false;half++;gameClock=matchPeriodLength;runningMade=false
  if(rules==='nba'||half===2){fouls=[0,0];lateTeamFouls=[0,0]}
  if(!matchSkipCeremonies&&!halftimeDone&&half===(rules==='nba'?3:2)){halftimeLeft=home>=30?300:3;halftimeTransition=3.5;halftimeDone=true;halftimeView={yaw:camYaw,tilt:camTilt,d:camD,x:camX,y:camY,z:camTargetZ,classic:cameraMode==='sideline'};keys={};joy=[0,0]}
  stopBall(1-owner.t,'INBOUND',owner.t?42:598,224)
 }else if(score[0]===score[1]){
  if(!periodHorn)buzzHoop();periodHorn=false;half++;gameClock=60;runningMade=false
  if(rules==='nba'){fouls=[0,0];lateTeamFouls=[0,0]}
  stopBall(1-owner.t,'INBOUND',owner.t?42:598,224)
 }else{if(!periodHorn)buzzHoop();mode('end')}
}
let timeoutLeft=0,timeoutQueued=false,timeouts=4,timeoutLabel=''
function syncTimeout(){
 const el=$('timeout'),label=timeoutLeft>0?'RESUME':timeoutQueued?'TO QUEUED':'TIMEOUT '+timeouts
 if(el.textContent!==label)el.textContent=label
 el.hidden=state!=='play'||help||halftimeLeft>0||introLeft>0
 el.disabled=!timeoutLeft&&!timeouts
 $('timeoutCoach').hidden=state!=='play'||!timeoutLeft; if(timeoutLeft)$('coachClock').textContent=Math.ceil(timeoutLeft)+'s'
}
function endTimeout(){
 timeoutLeft=0;keys={};joy=[0,0];syncTimeout()
}
function callTimeout(){
 if(state!=='play'||tip||halftimeLeft>0)return
 if(timeoutLeft){endTimeout();return}
 if(!timeouts)return
 // Grant on controlling the ball or at a dead-ball opportunity. Don't stop
 // an opponent's live possession, shot, loose ball, or pending foul.
 timeoutQueued=true;syncTimeout()
 if(canTimeout())beginTimeout()
}
function canTimeout(){
 return !tip&&!pendingFoul&&!flight&&!looseBall&&(dead||lock>0||owner?.t===0||free&&!flight)
}
function beginTimeout(){
 timeoutQueued=false;timeouts--;timeoutLeft=12;timeoutLabel=teams[home][4]+' TIMEOUT';refreshCoach()
 hold=null;gather=null;meterLife=0;keys={};joy=[0,0];chargeTouch=0
 tone(2030,.3,1900,'sine',.08)
 syncTimeout()
}

// Depth chart snapshot (Dec 24, 2026): ESPN depth feed and RealGM college charts.
const namedStarters={"nba":{"ATL":["Kingston Flemings","Nickeil Alexander-Walker","Dyson Daniels","Jalen Johnson","Onyeka Okongwu"],"BOS":["Derrick White","Jordan Walsh","Jayson Tatum","Paul George","Neemias Queta"],"BKN":["Mikel Brown Jr.","Trey Murphy III","Danny Wolf","Julius Randle","Day'Ron Sharpe"],"CHA":["Coby White","Grayson Allen","Brandon Miller","Naz Reid","Moussa Diabate"],"CHI":["Josh Giddey","Norman Powell","Isaac Okoro","Matas Buzelis","Jalen Smith"],"CLE":["James Harden","Donovan Mitchell","Sam Merrill","Evan Mobley","Jarrett Allen"],"DAL":["Kyrie Irving","Caleb Martin","Cooper Flagg","Morez Johnson Jr.","Daniel Gafford"],"DEN":["Jamal Murray","Christian Braun","Cameron Johnson","Rui Hachimura","Nikola Jokic"],"DET":["Daniss Jenkins","Duncan Robinson","Ausar Thompson","John Collins","Jalen Duren"],"GSW":["Stephen Curry","Brandin Podziemski","Gui Santos","Yaxel Lendeborg","Draymond Green"],"HOU":["Fred VanVleet","Amen Thompson","Kevin Durant","Jabari Smith Jr.","Alperen Sengun"],"IND":["Andrew Nembhard","Aaron Nesmith","Jalen Slawson","Pascal Siakam","Ivica Zubac"],"LAC":["Darius Garland","Brandon Ingram","Max Strus","Aaron Gordon","Brook Lopez"],"LAL":["Luka Doncic","Austin Reaves","Matisse Thybulle","Jake LaRavia","Walker Kessler"],"MEM":["Cam Spencer","Cedric Coward","Jaylen Wells","Cameron Boozer","Zach Edey"],"MIA":["Davion Mitchell","Klay Thompson","Pelle Larsson","Giannis Antetokounmpo","Bam Adebayo"],"MIL":["Ryan Rollins","Tyler Herro","Jaime Jaquez Jr.","Kyle Kuzma","Kel'el Ware"],"MIN":["LaMelo Ball","Ayo Dosunmu","Jonathan Kuminga","Jaden McDaniels","Rudy Gobert"],"NOP":["Jeremiah Fears","Jalen Green","Michael Porter Jr.","Zion Williamson","Yves Missi"],"NYK":["Jalen Brunson","Josh Hart","Mikal Bridges","OG Anunoby","Karl-Anthony Towns"],"OKC":["Shai Gilgeous-Alexander","Jared McCain","Kenrich Williams","Alex Caruso","Isaiah Hartenstein"],"ORL":["Jalen Suggs","Desmond Bane","Tristan da Silva","Wendell Carter Jr.","Nikola Vucevic"],"PHI":["Tyrese Maxey","VJ Edgecombe","Jaylen Brown","LeBron James","Joel Embiid"],"PHX":["Dejounte Murray","Devin Booker","Dillon Brooks","Miles Bridges","Khaman Maluach"],"POR":["Ja Morant","Jayson Kent","Toumani Camara","Deni Avdija","Donovan Clingan"],"SAC":["Darius Acuff Jr.","Zach LaVine","De'Andre Hunter","Keegan Murray","Domantas Sabonis"],"SAS":["Dylan Harper","Stephon Castle","Julian Champagnie","Devin Vassell","Victor Wembanyama"],"TOR":["Immanuel Quickley","Jamal Shead","RJ Barrett","Allen Graves","Jakob Poeltl"],"UTA":["Keyonte George","Darryn Peterson","Lauri Markkanen","Jaren Jackson Jr.","Jusuf Nurkic"],"WAS":["Trae Young","Kyshawn George","AJ Dybantsa","Anthony Davis","Alex Sarr"]},"college":{"MARYLAND":["D.J. Wagner","Mike McNair, Jr.","Baba Oladotun","Tomislav Buljan","Pharrel Payne"],"DUKE":["Cayden Boozer","John Blackwell","Dame Sarr","Patrick Ngongba II","Joaquim Boumtje Boumtje"],"IOWA":["Kael Combs","Isaia Howard","Tate Sage","Cooper Koch","Trevin Jirak"],"MICHIGAN":["Elliot Cadeau","Roddy Gayle, Jr.","Trey McKenney","J.P. Estrella","Moustapha Thiam"],"ALABAMA":["Aden Holloway","Jaxon Richardson","Amari Allen","Brandon Garrison","Drew Fielder"],"ARKANSAS":["Jeremiah Wilkinson","Jordan Smith, Jr.","Billy Richmond III","Cooper Bowser","Miikka Muurinen"],"AUBURN":["Tahaad Pettiford","Thomas Dowd","Kevin Overton","Adam Olsen","Narcisse N'Goy"],"FLORIDA":["Urban Klavzar","Denzel Aberdeen","Thomas Haugh","Alex Condon","Rueben Chinyelu"],"GEORGIA":["Blue Cain","Marcus Millender","Kareem Stagg","Kanon Catchings","James Scott"],"KENTUCKY":["Zoom Diallo","Alex Wilkins","Milan Momcilovic","Ousmane N'Diaye","Malachi Moreno"],"LSU":["Donovan Dent","Skyy Clark","Saliou Niang","Mo Dioubate","Brice Dessert"],"MISSISSIPPI STATE":["Josh Hubbard","R.J. Johnson","Kimani Hamilton","Thomas Bassong","ND Okafor"],"MISSOURI":["Jason Crowe, Jr.","Kennard Davis, Jr.","Toni Bryant","Trent Pierce","Bryson Tiller"],"OKLAHOMA":["Pop Isaacs","Xzayvier Brown","B.J. Edwards","Derrion Reid","Kai Rogers"],"OLE MISS":["Adam Clark","Patton Pinkins","Ilias Kamardine","Roman Siulepa","Corey Stephenson"],"SOUTH CAROLINA":["Marcus Johnson","Kory Mincy","Camden Heide","Aleksas Bieliauskas","Juan Fernandez"],"TENNESSEE":["Terrence Hill, Jr.","Tyler Lundblade","Juke Harris","Miles Rubin","DeWayne Brown II"],"TEXAS":["Isaiah Johnson","Matas Vokietaitis","Austin Goosby","Elyjah Freeman","David Punch"],"TEXAS A&M":["Jordan Pope","P.J. Haggerty","Jalen Shelley","Zach Clemence","Mackenzie Mgbako"],"VANDERBILT":["Tyler Tanner","Ace Glass","Chandler Bing","Berke Buyuktuncel","Sebastian Williams-Adams"]}}
const positions=['PG','SG','SF','PF','C']
let lastAssist=null,extraRoster=[[],[]],lineupSelections={}
try{const raw=JSON.parse(localStorage.getItem('rbbl.lineups')||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))lineupSelections=raw}catch{}
function saveLineups(){try{localStorage.setItem('rbbl.lineups',JSON.stringify(lineupSelections))}catch{}}
function buildLineup(t){
 const team=t?away:home,pro=team<30,available=(realRosters[team]||[]).map((raw,idx)=>{const a=window.arcadeCommunity?.record(team,raw,idx)||raw;return {name:a[0],number:a[1],position:a[2],height:a[3],exp:a[4],age:a[5],weight:a[6],visual:a[7],idx,pts:0,reb:0,ast:0,stl:0,pf:0}})
 const slots=[['G',74],['G',77],['F',79],['F',81],['C',84]]
 const listed=pro?namedStarters.nba[teams[team][4]]:namedStarters.college[teams[team][0]]
 const norm=n=>String(n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')
 let names=(listed||[]).map(n=>available.find(a=>norm(a.name)===norm(n))||available.find(a=>{const words=n.replace(/[.,]/g,'').split(' ');return words[0].length===1&&norm(a.name).startsWith(norm(words[0]))&&norm(a.name).endsWith(norm(words.slice(1).join(' ')))}))
 const custom=lineupSelections[team]
 if(Array.isArray(custom)&&custom.length===5&&new Set(custom).size===5&&custom.every(i=>available.some(p=>p.idx===i)))names=custom.map(i=>available.find(p=>p.idx===i))
 function take(i,starter=false){
  if(starter&&names[i]&&available.includes(names[i]))return available.splice(available.indexOf(names[i]),1)[0]
  if(!available.length)return {name:'PLAYER '+(i+1),number:String(i+1),pts:0,reb:0,ast:0,stl:0,pf:0,idx:100+i}
  const [pos,h]=slots[i]
  const rank=a=> (a.position.includes(pos)?18:0)-Math.abs(a.height-h)*1.05+Math.min(pro?10:4,a.exp)*(pro?1.2:1.4)-(pro?Math.max(0,a.age-31)*.85:0)+(a.number!==''?1:0)
  available.sort((a,b)=>(starter?(names.includes(a)?1:0)-(names.includes(b)?1:0):0)||rank(b)-rank(a)||a.idx-b.idx)
  return available.shift()
 }
 const starters=slots.map((_,i)=>take(i,true)),reserves=slots.map((_,i)=>take(i))
 extraRoster[t]=available
 return starters.map((a,i)=>[a,reserves[i]])
}
function playerRecord(p){return p?.lineup?.[p.reserve?1:0]}
function playerName(p){return playerRecord(p)?.name||'PLAYER '+(p.i+1)}
function playerStat(p,stat,n=1){const r=playerRecord(p);if(r)r[stat]=(r[stat]||0)+n}
function swapRoster(p,forced=false){
 const current=playerRecord(p),nextIndex=p.reserve?0:1
 if(forced&&current)current.unavailable=true
 if(p.lineup?.[nextIndex]?.unavailable){
  if(!forced)return false
  const next=extraRoster[p.t].shift()
  if(!next)return false
  p.lineup[nextIndex]=next
 }
 p.reserve=!p.reserve;p.sub=(p.sub||0)+1
 p.pf=playerRecord(p)?.pf||0;p.jump=p.reach=p.fall=0;p.fallPose=null
 return true
}
function recordBasket(p,points){
 if(typeof perfectRun!=='undefined'&&!p.t&&points>1&&flight?.perfect&&!flight.dunk){perfectRun++;perfectRunAt=time}
 playerStat(p,'pts',points)
 if(points>1&&lastAssist?.to===p&&lastAssist.from!==p&&elapsed-lastAssist.at<3.2&&lastAssist.from.t===p.t)lastAssist.record&&(lastAssist.record.ast++)
 lastAssist=null
}
function playerHUD(){
 if(!focus||tip||focus.t)return
 const r=playerRecord(focus);if(!r)return
 let name=r.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 .'-]/g,'')
 if(name.length>20){const parts=name.split(' ');name=parts[0][0]+'. '+parts.slice(1).join(' ')}
 name=name.slice(0,20)
 box(4,54,130,45,'#09101df7');box(4,54,3,45,teams[home][2]);box(7,54,127,1,'#75849a')
 txt('#'+jerseyNo(focus)+'  '+positions[focus.i],69,57,1,gold)
 txt(name,69,67,1,white)
 box(10,76,118,1,'#536173')
 txt('PTS '+r.pts,36,79,1,'#e8f1fc');txt('RB '+r.reb,101,79,1,'#e8f1fc')
 txt('ASS '+r.ast,36,90,1,'#e8f1fc');txt('SOH '+r.stl,101,90,1,'#e8f1fc')
 if(typeof perfectRun!=='undefined'&&perfectRun>1&&time-perfectRunAt<3){box(4,100,130,12,'#102d1e');txt('PERFECT X'+perfectRun,69,102,1,'#72ff24')}
}
function refreshCoach(){
 $('defenseSelect').value=String(userDefense)
 for(let i=0;i<5;i++){const p=side(0)[i];$('sub'+i).textContent=positions[i]+' '+playerName(p)+' / '+(p.lineup?.[p.reserve?0:1]?.name||'SUB')}
}
function start(){
 clearArenaCues();window.gameReplay?.finish();if(typeof resetCamera==='function')resetCamera()
 if(typeof closeMenuSide==='function')closeMenuSide()
 userDefense=-1;frontcourt=false;gather=null;controlSwap=null;entryAssist=null;shotChallenger=null;injuryPending=null;injuryLeft=0;crowdWildUntil=0;crowdBoostUntil=0;crowdEvent=null;rimBurst=null;netSwish=[-100,-100];lastMade=null;introLeft=4.6;halftimeLeft=0;halftimeTransition=0;halftimeDone=false;halftimeView=null;hoopHornUntil=-100;periodHorn=false;looseBall=null;pendingFoul=null;chargeTouch=0;matchPeriodLength=window.arcadeCommunity?.periodLength()||180;matchSkipCeremonies=!!window.arcadeCommunity?.skipCeremonies();gameClock=matchPeriodLength;if(matchSkipCeremonies)introLeft=0;half=1;runningMade=false;timeoutLeft=0;timeoutQueued=false;timeouts=rules==='nba'?7:3
 fans()
 sequence='';band.pause();band.removeAttribute('src');band.load();resetBandGame()
 throwIn=free=null;contact=0;fouls=[0,0];lateTeamFouls=[0,0];dead=owner=combo=pick=null;turns=[0,0];lastPressure=[false,false];mode('play');score=window.arcadeCommunity?.startScores()||[0,0];elapsed=lock=ttl=cool=0;stats=[[0,0],[0,0]]
 lastAssist=null;attackPlan=null;transitionUntil=0;autoSwitchAt=-100;shotFeedback=null;touchSprint=false
 const lineups=[buildLineup(0),buildLineup(1)]
 benchRosters=lineups.map((team,t)=>[...team.map(pair=>pair[1]),...extraRoster[t]].slice(0,8));court()
 players=Array.from({length:10},(_,n)=>({t:+(n>=5),i:n%5,jump:0,reach:0,walk:0,stamina:1,lineup:lineups[+(n>=5)][n%5]}))
 reset(0,true);toss();if(typeof prepareMatchArena==='function')prepareMatchArena()
}
let receivers=[],controlSwap=null,entryAssist=null,attackPlan=null,transitionUntil=0,autoSwitchAt=-100,shotFeedback=null,touchSprint=false
function attackingX(p){return p.t?640-p.x:p.x}
function fromAttack(t,x){return t?640-x:x}
function inboundRating(p,handler){
 const gap=dist(p,handler),open=dist(nearest(side(1-p.t),p),p)
 return open*.55-gap*.34+(p.i===0?28:p.i===1?12:0)
}
function startPossession(p){
 transitionUntil=elapsed+1.15
 attackPlan=null
}
function planOffense(){
 if(!owner||free||throwIn||flight?.shot||tip||dead)return
 const t=owner.t,attack=attackingX(owner),front=attack>338
 if(!attackPlan||attackPlan.t!==t||attackPlan.front!==front||elapsed-attackPlan.at>3.7){
  const prev=attackPlan?.cycle??-1,cycle=prev+1
  const choices=['MOTION','BACKDOOR','PICK AND ROLL','HIGH LOW','SWING']
  const teammates=side(t).filter(p=>p!==owner&&!p.fall)
  const cutter=teammates.slice().sort((a,b)=>(a.i===2?-20:a.i===3?-8:0)+dist(a,rim(t))*.06-(b.i===2?-20:b.i===3?-8:0)-dist(b,rim(t))*.06)[cycle%Math.min(2,teammates.length)]||teammates[0]
  const screener=teammates.filter(p=>p!==cutter).sort((a,b)=>b.i-a.i)[0]
  const kind=front?choices[(cycle+teams[t?away:home][4].length+t)%choices.length]:'TRANSITION'
  const lane=owner.y<224?1:-1
  attackPlan={t,front,kind,at:elapsed,cycle,cutter,screener,lane,passes:attackPlan?.t===t?attackPlan.passes||0:0,lastFrom:attackPlan?.lastFrom||null,screened:false}
 }
 // Run a single planned pick and roll. Retain manual screen calls on the
 // user's team, and move their teammates into coordinated cuts and spacing.
 const plan=attackPlan
 if(owner.t&&plan.front&&plan.kind==='PICK AND ROLL'&&!plan.screened&&!pick&&elapsed-plan.at>.30&&attackingX(owner)<486){
  plan.screened=true;callScreen(true)
 }
}
function offBallTarget(p){
 const t=p.t,attack=attackingX(owner),h=attackPlan,front=h?.front&&attack>330
 const teammates=side(t).filter(q=>q!==owner)
 const wing=teammates.indexOf(p),phase=h?elapsed-h.at:0
 if(!front){
  const transition=[[400,224],[421,143],[421,305],[475,182],[485,265]]
  const base=transition[p.i]
  const x=Math.max(attackingX(p)-6,Math.min(base[0],attack+[78,144,160,190,205][p.i]))
  return {x:fromAttack(t,x),y:base[1],speed:elapsed<transitionUntil?118:146}
 }
 // Four players occupy distinct corners, wings and interior spots. The
 // ballhandler's lane remains open, with a rotating cutter and replacement.
 let spots=[[411,224],[463,139],[465,309],[533,145],[532,285]]
 let spot=spots[p.i],x=spot[0],y=spot[1],speed=126
 // Displace the strongest ball-side spot, rather than following the ball.
 if(Math.abs(spot[1]-owner.y)<31&&Math.abs(spot[0]-attack)<42){y=clamp(spot[1]+(spot[1]<224?-31:31),131,317);x-=24}
 if(h&&p===h.cutter){
  const cut=['BACKDOOR','MOTION','HIGH LOW'].includes(h.kind)
  if(cut&&phase>.60&&phase<2.45){
   const near=h.kind==='HIGH LOW'?515:548
   x=near;y=224+h.lane*(phase<1.3?31:10);speed=182
  }else if(cut&&phase>=2.45){x=493;y=h.lane>0?305:143;speed=143}
  else if(h.kind==='SWING'&&phase>.4&&phase<2.7){x=430;y=h.lane>0?284:161;speed=148}
 }
 if(h&&p===h.screener&&h.kind==='HIGH LOW'&&phase>.6&&phase<2.5){x=485;y=224-h.lane*22;speed=143}
 if(h&&p!==h.cutter&&p!==h.screener&&phase>1.2&&phase<3.2&&h.kind==='MOTION'){x=Math.max(403,x-26);speed=134}
 // If the handler drives inside, the guards relocate to open passing windows.
 if(attack>472&&p.i<3){
  // Spot up outside the arc, with a high slot and two distinct corner/wing lanes.
  const spots=[[399,224],[476,126],[476,322]]
  ;[x,y]=spots[p.i];speed=148
  if(!outsideArc({x:fromAttack(t,x),y},t))x=390
 }
 if(front&&p.i<4&&p!==h?.cutter&&scheme!==3&&elapsed-(h?.at||0)>.5){
  const defenders=side(1-t),trapped=defenders.filter(b=>dist(owner,b)<52).length>=2
  if(trapped){
   const spots=[[395,224],[479,126],[479,322],[403,owner.y>224?155:293]]
   ;[x,y]=spots[p.i];if(!outsideArc({x:fromAttack(t,x),y},t))x=390
   speed=155
  }
 }
 return {x:fromAttack(t,x),y,speed}
}
function passingLane(from,to){
 const dx=to.x-from.x,dy=to.y-from.y,l2=dx*dx+dy*dy||1
 let min=100
 for(const b of side(1-from.t)){
  if(b.fall)continue
  const v=((b.x-from.x)*dx+(b.y-from.y)*dy)/l2
  if(v>.10&&v<.91)min=Math.min(min,Math.hypot(b.x-from.x-dx*v,b.y-from.y-dy*v))
 }
 return min
}
function selectCpuPass(p,urgent=false){
 const h=rim(p.t),d=dist(p,h)
 let options=side(p.t).filter(b=>b!==p&&!b.fall&&dist(p,b)>24&&dist(p,b)<240&&(!frontcourt||attackingX(b)>331))
 const rated=options.map(b=>{
  const gap=dist(p,b),open=dist(nearest(side(1-p.t),b),b),bd=dist(b,h),lane=passingLane(p,b),cut=b===attackPlan?.cutter&&bd<83
  const good3=outsideArc(b,b.t)&&bd<205&&b.i<4
  let value=open*.90+Math.min(lane,55)*.75+(d-bd)*.17-gap*.12+(cut?24:0)+(good3?(open>36?22:7):0)
  if(b===attackPlan?.lastFrom&&age<1.3)value-=30
  if(lane<14)value-=55
  if(open<17)value-=27
  if(d<70&&bd>145&&open>34)value+=16
  return {b,value,lane,open}
 }).sort((a,b)=>b.value-a.value)
 const best=rated[0]
 return best&&best.lane>(urgent?9:16)&&best.value>(urgent?11:26)?best.b:null
}
function cpuBallMove(p,dt){
 if(flight){move(p,p.x,p.y,0,dt);return}
 const q=rim(p.t),d=dist(p,q),nearestDef=nearest(side(0),p),open=dist(nearestDef,p),attack=attackingX(p)
 const space=open>34,beyond=outsideArc(p,p.t),inRange=beyond&&d<208&&d>121,threeLook=[.9,1.5,.24,.65,.035][p.i]
 const recentBoard=elapsed-(p.boardTime??-100)<1.7
 if(p.aiPostUntil>elapsed){
  if(elapsed>p.aiPostUntil-.55){const outlet=open<24?selectCpuPass(p,true):null;if(outlet){p.aiPostUntil=0;launch(outlet);return}if(d<80){p.aiPostUntil=0;shot(d<48?'layup':'');return}}
  const backed=open<25?28:58;move(p,q.x-dir(p.t)*27,clamp(p.y+(224-p.y)*.2,135,313),backed,dt);return
 }
 if(p.i>=3&&d<105&&open<48&&age>.45&&clock>3&&!p.triedPost){p.triedPost=true;if(Math.random()<.48){p.aiPostUntil=elapsed+1.35;return}}
 if((clock<1.55||gameClock<1.35)&&(d>90||open<22)){shot('heave');return}
 if(clock<1.15||gameClock<.75){shot(d<60?'layup':'');return}
 if(gather?.p===p){
  if(gather.steps>=1||open>25||age>1.2){shot(p.i>=3&&d<33&&open>16?'drive':'layup');return}
  move(p,q.x-dir(p.t)*7,q.y,145,dt);return
 }
 // A rebounder reads the paint, takes a putback or distributes to an open
 // teammate. Forward progress is never reversed into a perimeter dribble.
 if(d<64&&(open>22||clock<4||recentBoard&&age>.75)){
  if(p.i>=3&&d<35&&open>16){shot('drive');return}
  if(d<48){gather={p,x:p.x,y:p.y,steps:0,travel:0};move(p,q.x-dir(p.t)*6,q.y,145,dt);return}
  if(age>.65&&open>25){shot('layup');return}
 }
 if(inRange&&space&&age>.45&&Math.random()<dt*threeLook*1.7){shot();return}
 const passTime=age>decide||recentBoard&&age>.35&&open<30
 if(passTime&&clock>2.1){
  const target=selectCpuPass(p,open<26||recentBoard)
  const likelyPass=recentBoard||open<31||age>1.7||attackPlan?.passes<2||attackPlan?.kind==='SWING'
  if(target&&likelyPass){launch(target);return}
  decide=age+.45+Math.random()*.45
 }
 // Advance through the frontcourt with a single lane, then attack a gap.
 // No continuous sinusoidal dribbling or forced retreat to the three-point line.
 let driveY=224
 if(open<44&&d>65){driveY=clamp(p.y+(p.y<nearestDef.y?-34:34),145,305)}
 else if(d>105)driveY=clamp(p.y,160,288)
 let desired=attack<350?402:inRange&&p.i<=1&&age<.9&&space?attack:Math.min(550,attack+65)
 if(d<109&&open<30&&clock>2.0){
  const outlet=selectCpuPass(p,true)
  if(age>.8&&outlet){launch(outlet);return}
  if(d<65&&age>1.35){shot('layup');return}
  desired=Math.min(550,attack+18);driveY=clamp(p.y+(p.y<nearestDef.y?-42:42),133,315)
 }
 move(p,fromAttack(p.t,Math.max(attack,desired)),driveY,elapsed<transitionUntil?115:open<25?103:134,dt)
 if(d<120&&age>1.1&&space&&Math.random()<dt*[.9,1.1,.58,.8,.35][p.i])shot(d<66?'layup':'')
}
function cpuStealAttempt(dt){
 if(!owner||flight||free||throwIn||dead||pendingFoul||looseBall||age<.45||elapsed<transitionUntil||hold!==null)return false
 const handler=owner,b=nearest(side(1-handler.t).filter(p=>p!==focus)||side(1-handler.t),handler)
 if(!b||b.fall||b.jump||b.grip>0||b.swipe>0||elapsed<(b.stealAfter||0))return false
 const gap=dist(handler,b),stationary=!outsideArc(handler,handler.t)&&age>1.3&&Math.hypot(handler.vx,handler.vy)<25&&!gather,poor=combo||stationary||Math.hypot(handler.vx,handler.vy)>205
 const skill=defensiveSkill(b,handler)
 if(gap>36||Math.random()>=dt*(stationary?1.05:poor?.42:.18)*skill)return false
 b.stealAfter=elapsed+(stationary?1.5:2.7);b.swipe=.28;b.face=Math.sign(handler.x-b.x)||b.face
 const shielded=tryProtectBall(handler,b),ballPos=dribbleBallPosition(handler),reach=dist(b,ballPos),r=Math.random()
 if(gap<18&&reach>13||gap<22&&r<.045){foul(b,'REACH IN');return true}
 if(reach<22&&r<(stationary?.18:poor?.11:.075)*skill*(shielded?.40:1)){
  setOwner(b);playerStat(b,'stl');clock=20;say(b.t?'CPU STEAL!':'YOUR TEAM STEAL!',.9);return true
 }
 if(reach<30&&r<(stationary?.42:poor?.29:.19)*skill*(shielded?.44:1)){
  looseBall={x:ballPos.x,y:ballPos.y,vx:(b.x-handler.x)*2,vy:(b.y-handler.y)*2,lastTouch:b.t,stealer:b,time:1.6}
  say('POKED LOOSE!',.8);return true
 }
 return false
}
function sprintHeld(){return !!(keys.ShiftLeft||keys.ShiftRight||prev[7]||touchSprint||burst>0)}
function mobility(p){
 const r=playerRecord(p),h=r?.height||[74,77,79,81,84][p.i],w=r?.weight||[185,195,210,230,250][p.i]
 return clamp([1.05,1.03,1,.94,.90][p.i]+(78-h)*.008+(210-w)*.0014,.82,1.15)
}
function focusPace(p,x,y,dt){
 p.stamina??=1
 const moving=Math.hypot(x,y)>.15,allowed=!p.fall&&!p.jump&&!gather&&hold===null&&!guarding(p)&&!planted(p)&&!free&&!throwIn
 const sprint=moving&&allowed&&sprintHeld()&&!p.tired&&p.stamina>.02
 if(sprint){p.stamina=Math.max(0,p.stamina-dt*.29);if(p.stamina<=.02)p.tired=true}
 else{p.stamina=Math.min(1,p.stamina+dt*(moving?.16:.23));if(p.stamina>.26)p.tired=false}
 p.sprinting=sprint
 return sprint?190:156
}
function sprintArc(p){
 if(p!==focus||tip||free||dead||state!=='play')return
 const amount=clamp(p.stamina??1,0,1)
 c.beginPath();c.ellipse(p.x,p.y+3,16,7,0,0,Math.PI);c.strokeStyle='#111824';c.lineWidth=3.5;c.stroke()
 c.beginPath();c.ellipse(p.x,p.y+3,16,7,0,Math.PI*(1-amount),Math.PI);c.strokeStyle=p.sprinting?'#83ff3d':amount<.25?'#f4ac4b':'#56d6b9';c.lineWidth=2;c.stroke()
}

function selectControl(p){
 const old=focus
 if(old!==p&&p){
  controlSwap={p,from:old&&players.includes(old)?{x:old.x,y:old.y}:null,at:time}
  focus=p
 }
}
function setOwner(p,inbounding=false){
 const previous=owner
 lastAssist=null
 sequence=""
 if(!p.t){
 // Give the passer the receiver's old slot so the other three keys stay stable.
 const slot=receivers.indexOf(p)
 if(owner&&!owner.t&&slot>=0&&owner!==p)receivers[slot]=owner
 else receivers=side(0).filter(q=>q!==p)
 }else receivers=[]
 if(!owner||p.t!==owner.t){scheme=schemeFor(1-p.t);frontcourt=false;startPossession(p)}
 gather=null;shotChallenger=null;entryAssist=null
 pick=combo=null
 $('jump').textContent=p.t?'JUMP':'DUNK';$('cross').textContent=p.t?'STEAL':'CROSS'
 $('screen').textContent=p.t?'CHARGE':'SCREEN';$('back').hidden=!!p.t
 $('spin').textContent=p.t?'GUARD':'SPIN'
 if(!p.t)touchGuard=false
 initialGuard=nearest(side(1-p.t),p)
 caughtLow=Math.abs(p.x-rim(p.t).x)<55&&Math.abs(p.y-224)<33
 owner=p;chargeMotion='set';chargeFade=false;p.dribbleSpam=[];p.moveHistory=[];p.shield=null;p.stepbackAt=-100;p.pumpFakeUntil=-1;p.aiPostUntil=0;p.triedPost=false;flight=null;age=0;hold=null;decide=.65+Math.random()*.65
 if(p.t){
  if(!players.includes(focus)||focus.t){selectControl(nearest(side(0),p));autoSwitchAt=elapsed}
  // On defense, wait for the transition to settle before a possible automatic switch.
 }else selectControl(p)
 if(!p.t&&!inbounding&&previous!==p){
  p.vx=p.vy=0
  // A just-caught pass or rebound can leave the receiver right at the line.
  // Bring their feet onto the floor, then guide them toward safe space.
  p.x=clamp(p.x,43,597);p.y=clamp(p.y,111,337)
  const x=clamp(p.x,67,573),y=clamp(p.y,135,313)
  if(Math.hypot(x-p.x,y-p.y)>.5)entryAssist={p,x,y,left:.34}
 }

 $('shoot').textContent=p.t?'BLOCK':'SHOOT';$('pass').textContent=p.t?'SWITCH':'PASS'
}
function reset(t,first=false){
 for(let p of players){
 let a=p.t===t,x=(first?260:115)+[0,62,70,144,160][p.i]+(a?0:47)
 p.vx=p.vy=0;p.face=dir(p.t);p.slam=false;p.x=t?640-x:x;p.y=[224,144,303,184,267][p.i];p.jump=p.reach=0;p.releaseStyle=null;p.releaseAt=-100
 }
 meterLife=burst=recover=0;clock=20;setOwner(side(t)[0])
}
function nearest(arr,p){return arr.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b)}
function say(s,n=.9){toast=s;ttl=n;if(/BLOCK|REBOUND|BOARD|PERFECT|SLAM|CHARGE|POKED|RECOVER|LOOSE/.test(s))crowdBoostUntil=Math.max(crowdBoostUntil,time+3.6)}
function axis(){let x=stick[0]+joy[0]+(+!!keys.ArrowRight||+!!keys.KeyD)-(+!!keys.ArrowLeft||+!!keys.KeyA),y=stick[1]+joy[1]+(+!!keys.ArrowDown||+!!keys.KeyS)-(+!!keys.ArrowUp||+!!keys.KeyW),m=Math.max(1,Math.hypot(x,y));return typeof cameraInput==='function'?cameraInput(x/m,y/m):[x/m,y/m]}
function target(){
 let [x,y]=axis(),best=-1e5,q
 for(let p of side(0))if(p!==owner){
 let d=dist(owner,p),v=((p.x-owner.x)*x+(p.y-owner.y)*y)/(d+1)*300+dist(nearest(side(1),p),p)*.55-d*.08+p.x*.08
 if(v>best){best=v;q=p}
 }return q
}
function drawControlSwap(){
 if(!controlSwap||tip||dead||free)return
 const a=controlSwap,t=clamp((time-a.at)/.42,0,1)
 if(t>=1){controlSwap=null;return}
 const p=a.p,k=1-t
 c.save();c.globalAlpha=k
 oval(p.x,p.y,15+17*t,5+8*t,gold,2)
 oval(p.x,p.y,10+10*t,3+5*t,white,1)
 if(a.from&&t<.6){
  const v=clamp(t/.45,0,1),x=a.from.x+(p.x-a.from.x)*v,y=a.from.y+(p.y-a.from.y)*v
  for(let i=0;i<4;i++){
   const m=Math.max(0,v-i*.065)
   box(a.from.x+(p.x-a.from.x)*m-1,a.from.y+(p.y-a.from.y)*m-1,3-i*.4,3-i*.4,gold)
  }
  oval(x,y,5,2,white,1)
 }
 c.restore()
}
function drawReceivers(){
 if(!ready()||owner.t||flight||free)return
 c.save()
 c.globalAlpha=throwIn?.9:.8-.6*clamp(age/2,0,1)
 receivers.forEach((p,i)=>{
 let x=Math.round(p.x),y=Math.round(p.y)+7
 box(x-8,y-2,16,18,ink)
 txt(i+1,x,y,2,white)
 })
 c.restore()
}
function launch(q){
 if(free||looseBall||!q||flight)return
 throwIn=null;runningMade=false;entryAssist=null
 combo=null;gather=null
 flight={p:owner,q,x:owner.x,y:owner.y,z:24,u:0,d:.13+dist(q,owner)/770,pass:true,deflected:false};hold=null;tone(260,.1,110,'triangle')
}
function pass(){
 if(free)return
 if(!ready())return
 if(owner.t){let p=flight?.q||owner;selectControl(nearest(side(0).filter(a=>a!==focus),p));autoSwitchAt=elapsed;tone(395)}else if(!flight)launch(target())
}
function press(){
 if(tip)return tapTip()
 if(!ready()||throwIn||free&&owner.t)return
 if(owner.t){
 if(cool>0)return
 cool=.64;focus.slam=false;focus.jump=.54;focus.reach=.45;tone(170,.1,390,'triangle')
 if(flight?.shot&&!flight.bounce&&!flight.fouler&&!flight.block&&flight.u<.19){
  const gap=dist(focus,flight.p)
  if(gap<18&&toward(focus,flight.p)>100){flight.fouler=focus;return}
  if(gap<17&&Math.random()<.68){flight.good=false;flight.block=true;say('BLOCK!',.65)}
 }
 }else if(!flight&&hold===null){beginCharge()}
}
function release(){
 if(state==='play'&&!pendingFoul&&hold!==null&&!flight&&!owner.t){
 hold=chargeValue()
 if(!free&&chargeKind===''&&performance.now()-chargeStart<105){
  hold=null;shotChallenger=null;meterLife=0;combo=null;entryAssist=null
  if(!gather)gather={p:owner,x:owner.x,y:owner.y,steps:0,travel:0,fake:true}
  owner.pumpFakeUntil=elapsed+.34
  for(const b of side(1-owner.t))if(dist(b,owner)<32&&!b.fall&&!b.jump&&Math.random()<.43){b.jump=.54;b.reach=.34}
  return
 }
 shot(chargeKind)
 }
}
let sequence='',lastMove=0,screenIntent=0
function post(p){
 return ready()&&p===owner&&(p.t?p.aiPostUntil>elapsed:(keys.KeyF||padMode&&prev[5]))&&!flight&&!free&&!throwIn&&!combo&&hold===null
}
function moveKey(k){
 if(owner.t||!ready()||flight||hold!==null)return
 if(screenIntent&&keys.KeyV){clearTimeout(screenIntent);screenIntent=0;sequence='';lastMove=0;dribble(k==='X'?4:3,k==='Z'?-1:k==='C'?1:0);return}
 let now=performance.now()
 if(now-lastMove>380)sequence=''
 lastMove=now;sequence=(sequence+k).slice(-3)
 if(sequence==='ZXC'){
 sequence='';combo=null;dribble(2);say('SPIN!',.4);return
 }
 dribble(k==='X'?1:0,k==='Z'?-1:k==='C'?1:0)
}
function finish(kind){
 if(!ready()||flight||owner.t||free||throwIn||owner.jump>0||hold!==null)return
 let d=dist(owner,rim(0))
 if(d>({standing:34,drive:106,layup:80})[kind]){say('GET CLOSER',.55);return}
 if(kind==='layup'){if(!gather)gather={p:owner,x:owner.x,y:owner.y,steps:0,travel:0};beginCharge(kind);return}
 combo=null;hold=shotCenter;shot(kind)
}
function shotPressure(p,motion='set'){
 let defender=nearest(side(1-p.t),p),contest=shotContest(p,defender,motion)
 for(const b of side(1-p.t)){const v=shotContest(p,b,motion);if(v>contest){defender=b;contest=v}}
 return {defender,contest}
}
function defensiveSkill(b,handler){
 const record=playerRecord(b),inside=dist(handler,rim(handler.t))<100
 const big=b.i>=3||(record?.height||0)>=81,quick=b.i<=2&&(record?.height||76)<81
 const stopper=/Alex Caruso|Matisse Thybulle|Dyson Daniels|OG Anunoby|Rudy Gobert|Victor Wembanyama|Evan Mobley|Jaden McDaniels|Toumani Camara|Derrick White|Bam Adebayo|Amen Thompson|Lu Dort/i.test(record?.name||'')
 return (inside?(big?1.16:.88):(quick?1.14:.83))*(stopper?1.20:1)
}
function shotContest(p,b,motion='set'){
 if(!b||b.fall>0)return 0
 const rawGap=dist(p,b),front=dir(p.t)*(b.x-p.x)
 let gap=rawGap,adjust=1
 if(outsideArc(p,p.t)&&['stepback','drift','fade'].includes(motion)){
  // Move the effective release point away from the original defender. A
  // help defender standing in the release path still provides a contest.
  let dx=0,dy=0
  if(motion==='stepback'||motion==='fade')dx=-dir(p.t)*(motion==='stepback'?20:10)
  else {const v=p.t?[p.vx||0,p.vy||0]:chargeDrift,len=Math.hypot(...v)||1;dx=v[0]/len*13;dy=v[1]/len*17}
  const projected=Math.hypot(p.x+dx-b.x,p.y+dy-b.y)
  if(projected>rawGap){
   gap=projected
   adjust=motion==='stepback'?.28:motion==='drift'?.64:.82
  }else if(motion==='stepback'&&front>=-4)adjust=.52
  // A defender right on the shooter with a hand up can still affect release.
  if(rawGap<9&&(b.jump>0||b.reach>0)){gap=Math.min(gap,rawGap+8);adjust=Math.max(adjust,.64)}
 }
 return clamp(clamp((37-gap)/25,0,1)*(front>=-4?1:front>-15?.45:.12)*(b.jump>0||b.reach>0?1:.75)*defensiveSkill(b,p)*adjust,0,1)
}
function shot(kind=''){
 gather=null; if(free)return shootFree()
 if(!owner.t&&(kind===''||kind==='layup')){const profile=shotProfile(owner,kind,false);chargeProfile.perfectWindow=profile.perfectWindow;chargeProfile.goodWindow=profile.goodWindow;chargeProfile.yellowWindow=profile.yellowWindow}
 let p=owner,q=rim(p.t),d=dist(p,q),three=outsideArc(p,p.t),
 def=!p.t&&shotChallenger&&dist(shotChallenger,p)<52&&!shotChallenger.fall?shotChallenger:nearest(side(1-p.t),p),close=dist(def,p),
 motion=kind?'set':p.t?(p.vx*dir(p.t)<-35?'fade':Math.abs(p.vy)>45?'drift':'set'):chargeMotion,
 contest=shotPressure(p,motion).contest,
 error=p.t?0:Math.abs(hold-shotCenter),tier=p.t?2:timingTier(hold),perfect=!p.t&&tier===3,layup=kind==='layup',dunk=!layup&&(p.t?kind==='drive'||d<32&&close>20&&p.i>=3:kind==='standing'||kind==='drive')
 let chance=(dunk?.99:three?.56:.77)-Math.max(0,d-175)*.0045-Math.max(0,27-close)*.009*(three&&motion!=='set'?Math.max(.15,contest):1)+([.15,0,-.08,-.16][difficulty]||0)-(p.reserve?.035:0)
 if(!p.t){
 if(!kind||layup)recordRelease(p,hold);else{meterLife=0;meterFeedback=''}
 chance+=[-.43,-.15,.25,.46][tier]-Math.max(0,error-.088)*.3
 const roleThree=[1.03,1.17,.88,.89,.62][p.i],lengthFactor=three?roleThree:1
 if(tier===0)chance=Math.min(chance,(d>84?.035:.075)*lengthFactor)
 if(tier===1)chance=Math.min(chance,(d>84?.12:.26)*lengthFactor)
 if(tier===2){chance=Math.min(chance,.94);if(close>32&&d<209)chance=Math.max(chance,.91-Math.max(0,error-.044)*1.1)}
 if(dunk)chance=(kind==='drive'?.90:.87)-Math.max(0,32-close)*.014
 if(layup)chance=[.09,.27,.88,1][tier]-Math.max(0,32-close)*.014
 if(perfect&&(!kind||layup))tone(990,.22,1450,'sine',.12)
 }
 else chance-=.1+(guarding(focus)?clamp((44-dist(focus,p))*.009,0,.18):0)
 // Apply pressure AFTER timing bonuses. Green open shots stay rewarding; a
 // close defender in the shooting lane can still force a miss.
 chance*=1-.32*contest
 // College players finish a little better near the rim but are less reliable
 // beyond the arc (league-wide 3PT rates differ by roughly two points).
 // A genuinely perfect release overrides all miss modifiers.
 if((p.t?away:home)>=30&&!dunk)chance+=three?-.025:d<84?.055:0
 const green=perfect&&!dunk
 if(typeof perfectRun!=='undefined'&&!p.t&&!dunk&&!green)perfectRun=0
 if(!p.t&&!dunk&&!green&&!chargeProfile.goodWindow)chance=Math.min(chance,d>84?.075:.19)
 if(!p.t&&!dunk&&!green&&tier<2&&d>85)chance=Math.min(chance,tier===0?.035:three?.095:.15)
 if(!p.t&&!dunk&&!green&&tier===1)chance*=Math.max(.10,1-contest*.90)
 // Skilled shooters retain a real chance on a well-timed contested regulation-range shot.
 const skilled=rangeShooter(p)||p.i<=1,regulationRange=!three||deepThreeFeet(p)<1.5
 if(!dunk&&skilled&&regulationRange&&contest<.90&&contest>.35&&tier>=2)chance=Math.max(chance,(three?.33:.45)*(1-contest*.52))
 if(!p.t&&!dunk&&(chargeFade||chargeMotion==='drift'))chance*=chargeFade?.55:.74
 if(p.t&&p.vx*dir(p.t)<-35&&!dunk)chance*=.55
 if(green)chance=1
 const bigThree=three&&p.i>=3&&!String(playerRecord(p)?.position||'').toUpperCase().includes('G')
 if(bigThree)chance=p.t?(contest>.08?.004:.04):green?1:0
 if(kind==='heave')chance=Math.min(chance,d>230?.035:.075)
 let block=false,tried=false
 // A nearby defender can block only on a well-timed jump at the release.
 // Distance alone never blocks a shot.
 if(def!==focus&&!def.fall&&def.jump>0&&def.reach>0&&close<(dunk||layup?21:16)&&contest>.25){
  tried=true
  block=Math.random()<[.08,.12,.17,.22][difficulty]
 }
 flight={kind,layup,p,x:p.x+dir(p.t)*8,y:p.y,z:43,q,contester:def!==focus&&close<26&&!def.fall?def:null,contestJump:!!def.jump,contestTried:tried,motion,contest,shot:true,points:(dunk||layup)?2:three?3:2,dunk,block,good:!block&&Math.random()<clamp(chance,bigThree?0:.025,1),d:layup?.39:dunk?kind==="drive"?Math.max(.34,d/210):.27:.4+d*.0013,u:0}
 // A late reaching contest can catch the shooter's arm. A set guard stays legal.
 let putback=elapsed-(p.boardTime??-100)<2.2&&d<110,late=def!==focus&&close<32&&!(def.fall>0)&&Math.random()<(putback?.004:d<90?.014:.012)
 if(late){def.swipe=.24;def.face=Math.sign(p.x-def.x)||1}
 if(late||close<18&&toward(def,p)>100&&(def.swipe>0||def.jump>0)&&Math.random()<(putback?.04:.14)){flight.fouler=def;flight.block=false;if(block)flight.good=bigThree?Math.random()<clamp(chance,0,1):green||Math.random()<.28}
 flight.perfect=green
 shotFeedback={name:playerName(p),contest:Math.round(contest*100),make:Math.round(clamp(chance,bigThree?0:.025,1)*100),at:time,perfect:green,t:p.t}
 flight.finishStyle=dunk?'dunk':layup&&Math.random()<.52?'bank':Math.random()<.21?'rattle':'swish'
 flight.poster=dunk&&flight.good&&contest>.27&&close<36&&Math.random()<.48?def:null
 stats[p.t][1]++;p.jump=.54;p.slam=dunk
 const style=!dunk&&!layup&&!kind?motion:'set'
 p.releaseStyle=style;p.releaseAt=elapsed;p.releaseVX=style==='fade'||style==='stepback'?-dir(p.t)*(style==='stepback'?38:53):style==='drift'?clamp(p.vx,-45,45):0;p.releaseVY=style==='drift'?clamp(p.vy,-90,90):0
 say(flight.fouler?'CONTACT!':block?'BLOCK!':p.t?'':kind?layup?'LAYUP':kind==='drive'?'DRIVING DUNK':'STANDING DUNK':timingText(hold),.65)
 hold=null;tone(240,.18,550,'triangle')
}
function dash(){
 if(throwIn||free)return
 if(!ready()||recover>0||lock>0||hold!==null)return
 burst=.25;recover=.25;tone(125,.13,260,'triangle')
}
function move(p,x,y,v,dt){
 let X=x-p.x,Y=y-p.y,m=Math.hypot(X,Y),speed=Math.min(v*mobility(p),m*9),k=1-Math.exp(-dt*(p===focus?23:13))
 if(p===owner&&!flight&&!gather&&!free&&!throwIn&&m>1&&players?.length){
  const opponents=side(1-p.t).filter(b=>!b.fall&&!b.jump),b=opponents.length?nearest(opponents,p):null,gap=b?dist(p,b):99
  const alignment=b&&gap>0?((b.x-p.x)*X+(b.y-p.y)*Y)/(gap*m):0
  if(gap<27&&alignment>.58)speed*=clamp(.28+(gap-15)*.035,.28,.72)
 }
 p.vx+=(X/(m||1)*speed-p.vx)*k;p.vy+=(Y/(m||1)*speed-p.vy)*k
 p.x+=p.vx*dt;p.y+=p.vy*dt
 p.walk+=dt*Math.hypot(p.vx,p.vy)*.108
 if(p===owner&&(p.jump>0||hold!==null||flight?.p===p&&flight.shot))p.face=dir(p.t)
 else if(Math.abs(p.vx)>26)p.face=Math.sign(p.vx)
 else if(p===owner)p.face=dir(p.t)
 else if(Math.abs(owner.x-p.x)>6)p.face=Math.sign(owner.x-p.x)
}
function update(dt){
 if(introLeft>0){introLeft=Math.max(0,introLeft-dt);return}
 if(injuryLeft>0){injuryLeft=Math.max(0,injuryLeft-dt);if(!injuryLeft&&injuryPending){swapRoster(injuryPending,true);injuryPending=null}return}
 if(timeoutLeft>0){timeoutLeft=Math.max(0,timeoutLeft-dt);if(!timeoutLeft)endTimeout();return}
 if(timeoutQueued&&canTimeout()){beginTimeout();return}
 if(tip)return advanceTip(dt)
 if(gameClock<=0&&!flight&&!pendingFoul){finishPeriod();return}
 if(pendingFoul){settleFoul(dt);return}
 chargeTouch=Math.max(0,chargeTouch-dt)
 for(let p of players){tickFall(p,dt);p.grip=Math.max(0,(p.grip||0)-dt)}
 if(dead){tickMade(dt);if(!players.some(p=>p.grip>0))stageRestart(dt);return}
 if(throwIn){tickMade(dt);runInbound(dt);return}
 contact-=dt
 if(combo&&(combo.time-=dt)<=0){
 owner.dribbleHand=combo.toHand||owner.dribbleHand||1
 let next=combo.queue.shift()
 if(next&&!flight&&!owner.t&&hold===null)beginMove(next.kind,next.turn,combo.queue)
 else combo=null
 }
 if(pick&&(pick.time-=dt)<=0)pick=null
 meterLife-=dt;burst-=dt;recover-=dt;ttl-=dt;cool-=dt
 if(lock>0){tickMade(dt);lock-=dt;if(lock<=0){stopBall(1-owner.t,"INBOUND",owner.t?42:598,224);dead.wait=.23}return}
 elapsed+=dt;age+=dt
 if(!looseBall&&!flight&&!throwIn&&!free&&!owner.t&&age>1&&(owner.bobbleCooldown||0)<=0&&Math.random()<dt*.003){owner.bobbleCooldown=4;looseBall={x:owner.x+owner.face*12,y:owner.y+4,vx:owner.vx*.3+owner.face*60,vy:owner.vy*.3,time:1.6};say('BALL LOOSE!',.7)}
 if(owner&&owner.bobbleCooldown>0)owner.bobbleCooldown-=dt
 if(looseBall){
  let b=looseBall;b.age=(b.age||0)+dt;b.lastTouch??=owner.t;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-3*dt);b.vy*=Math.exp(-3*dt);gameClock=Math.max(0,gameClock-dt);clock=Math.max(0,clock-dt);
  if(outside(b)){stopBall(1-b.lastTouch,"OUT OF BOUNDS",clamp(b.x,42,598),clamp(b.y,110,338));return}
  let chasers=new Set([...boarders(b,0),...boarders(b,1)])
  for(let p of players){if(p===focus){let [x,y]=axis();if(x||y)move(p,p.x+x*90,p.y+y*90,170,dt);else move(p,p.x,p.y,0,dt)}else if(chasers.has(p)&&!p.fall)move(p,b.x,b.y,p.t?172:210,dt);else move(p,p.x,p.y,0,dt)}
  let near=players.filter(p=>!p.fall&&!p.jump&&(p!==b.shooter||b.age>1.25)&&dist(p,b)<(b.age>.45?17:11)).map(p=>({p,d:dist(p,b)})).sort((a,b)=>a.d-b.d)[0]
  if(near&&b.age>.20){let previous=owner.t;setOwner(near.p);if(b.shooter){near.p.boardTime=elapsed;near.p.reboundAt=elapsed;playerStat(near.p,'reb')}else if(b.stealer?.t===near.p.t)playerStat(b.stealer,'stl');looseBall=null;if(previous!==near.p.t)clock=20;say(near.p.t?'CPU RECOVERS':'LOOSE BALL / RECOVERED',.8)}
  return
 }
 if(free&&!flight){
 free.time-=dt
 if(hold!==null){hold=chargeValue();if(hold>=.88)release()}
 if(!flight&&(free.time<=0||owner.t&&free.time<3.95))shootFree()
 return
 }
 if(!flight?.shot)clock-=dt
 if(!free)tickPeriod(dt)
 if(clock<=0&&!flight?.shot){buzzHoop();stopBall(1-owner.t,'SHOT CLOCK',owner.x,338);return}
 if(hold!==null){hold=chargeValue();const profile=shotProfile(owner,chargeKind,!!free);chargeProfile.perfectWindow=profile.perfectWindow;chargeProfile.goodWindow=profile.goodWindow;chargeProfile.yellowWindow=profile.yellowWindow;if(hold>=.88&&chargeKind!=='layup')release()}
 let [x,y]=axis(),t=owner.t,q=rim(t)
 if(!flight&&!free)planOffense()
 if(t&&autoSwitch&&!flight&&elapsed>transitionUntil&&elapsed-autoSwitchAt>1.4){
  const best=nearest(side(0).filter(p=>!p.fall).length?side(0).filter(p=>!p.fall):side(0),owner)
  if(best!==focus&&dist(focus,owner)>dist(best,owner)+52){selectControl(best);autoSwitchAt=elapsed}
 }
 const runPace=focusPace(focus,x,y,dt)
 for(let p of players){
 if(p!==focus){p.sprinting=false;p.stamina=Math.min(1,(p.stamina??1)+dt*.18);if(p.stamina>.26)p.tired=false}
 p.swipe=Math.max(0,(p.swipe||0)-dt);p.jump=Math.max(0,p.jump-dt);p.reach=Math.max(0,p.reach-dt)
 if(planted(p)||p!==focus&&p.t!==owner.t&&p.chargeAIUntil>elapsed&&!p.fall&&!p.jump){p.plantedFor=(p.plantedFor||0)+dt;p.vx=p.vy=0;p.face=Math.sign(owner.x-p.x)||p.face;continue}
 p.plantedFor=0;p.setFeet=Math.hypot(p.vx,p.vy)<12&&!p.jump&&!p.fall?(p.setFeet||0)+dt:0
 if(p.fall>0&&p!==owner)continue
 if(free&&flight?.ft&&!flight.bounce)continue
 if(flight?.shot&&p===flight.p&&!flight.dunk&&!flight.layup&&p.jump>0&&p.releaseStyle&&p.releaseStyle!=='set'){
  const carry=Math.max(0,p.jump/.54);p.vx=p.releaseVX*carry;p.vy=p.releaseVY*carry;p.x=clamp(p.x+p.vx*dt,27,613);p.y=clamp(p.y+p.vy*dt,99,350);p.face=dir(p.t);continue
 }
 if(flight?.shot&&(!flight.dunk&&!flight.layup||flight.bounce||p!==owner)){reboundMove(p,dt);continue}
 if(p===owner&&(flight?.dunk||flight?.layup)){
 move(p,q.x-dir(t)*(flight.layup?18:10),q.y,flight.kind==='standing'?55:214,dt)
 }else if(!p.t&&post(p)){
 move(p,p.x+x*70,p.y+y*70,74*Math.min(1,Math.hypot(x,y)),dt);p.face=-1
 let b=nearest(side(1),p)
 if(x>0&&b.x>p.x&&dist(b,p)<27&&b.x<580)b.x+=dt*55
 }
 else if(p===owner&&combo&&!flight){
 let {kind,time,turn}=combo
 move(p,p.x+(kind===1||kind===4?-dir(p.t)*57:dir(p.t)*(kind===0?18:kind===3?10:46)),p.y+(kind===1?0:turn*(kind===0?48:kind===3?31:kind===4?26:Math.cos((.34-time)*10)*40)),kind===1||kind===4?118:128,dt)
 if(kind===2&&time<.26&&time>.08)p.face=-1
 }
 else if(p===focus&&p===owner&&!flight&&!p.t&&entryAssist?.p===p&&entryAssist.left>0){
  const a=entryAssist;move(p,a.x,a.y,165,dt);a.left-=dt
  if(a.left<=0||Math.hypot(a.x-p.x,a.y-p.y)<2){entryAssist=null;p.vx=p.vy=0}
 }
 else if(p===focus){move(p,p.x+x*100,p.y+y*100,(pick?.set&&t&&dist(p,pick.player)<29?43:guarding(p)?126:hold!==null?(gather?150:38):gather?.fake?70:gather?0:runPace)*Math.min(1,Math.hypot(x,y)),dt)}
 else if(p===owner){
 cpuBallMove(p,dt)
 }else if(pick?.player===p){
 if(pick.time<.65)move(p,t?86:554,224,180,dt)
 else{move(p,pick.x,pick.y,205,dt);if(dist(p,pick)<9)pick.set=true}
 }else if(p.t===t){
 const spot=offBallTarget(p);move(p,spot.x,spot.y,spot.speed,dt)
 }else{
 defend(p,dt)
 }
 }
 if(!flight&&!free&&!throwIn&&owner){
  const sideOfHalf=dir(owner.t)*(owner.x-320)
  if(frontcourt&&sideOfHalf<-11){stopBall(1-owner.t,'BACKCOURT',320,338);return}
  if(sideOfHalf>15)frontcourt=true
  if(gather&&gather.p===owner){
   const dx=owner.x-gather.x,dy=owner.y-gather.y,stepDistance=Math.hypot(dx,dy),before=gather.travel,limit=gather.fake?11:38
   gather.travel+=stepDistance
   // A driving layup may finish its second step and release or pass before landing.
   // Clamp extra movement at the gather limit; holding the ball past the short
   // release window is still a travel. Pump fakes keep their tighter pivot rule.
   if(!owner.t&&!gather.fake&&chargeKind==='layup'&&hold!==null&&gather.travel>=limit){
    if(stepDistance>0){const allowed=clamp((limit-before)/stepDistance,0,1);owner.x=gather.x+dx*allowed;owner.y=gather.y+dy*allowed}
    gather.travel=limit;gather.limitAt??=elapsed;owner.vx=owner.vy=0
    if(elapsed-gather.limitAt>.24){stopBall(1-owner.t,'TRAVELING',owner.x,338);return}
   }else if(gather.travel>limit){stopBall(1-owner.t,'TRAVELING',owner.x,338);return}
   gather.x=owner.x;gather.y=owner.y;gather.steps=Math.floor(gather.travel/19)
  }
 }
 if(!flight||flight.dunk||flight.layup){
 for(const b of side(1-owner.t))if(chargeContact(owner,b))return
 }
 if(cpuStealAttempt(dt))return
 if(!free&&pick&&!pick.set&&!flight&&contact<=0&&Math.hypot(pick.player.vx,pick.player.vy)>100&&dist(pick.player,nearest(side(1-t),pick.player))<20){
 contact=.45
 if(toward(pick.player,nearest(side(1-t),pick.player))>140){foul(pick.player,'MOVING SCREEN');return}
 }
 if(flight?.bounce&&contact<=0){
 for(let p of players){
 let b=nearest(side(1-p.t),p)
 if(dist(p,b)<21&&dist(p,flight.q)<50&&dist(b,flight.q)<dist(p,flight.q)&&Math.hypot(p.vx,p.vy)>110){
 contact=.5
 if(dist(p,b)<18&&toward(p,b)>142&&toward(b,p)<5&&Math.random()<.035){foul(p,'LOOSE BALL');return}
 break
 }
 }
 }
 if(!flight&&!dead&&contact<=0&&age>.35){
 if(post(owner)&&age>.7&&axis()[0]>.1){
 let b=nearest(side(1),owner)
 if(dist(b,owner)<24&&b.x>owner.x&&owner.vx>45&&Math.abs(b.vx)<32){
 owner.backTime=(owner.backTime||0)+dt
 if(owner.backTime>.85){owner.backTime=0;foul(owner,'PUSH OFF');return}
 }else owner.backTime=0
 }else owner.backTime=0
 const defender=nearest(side(1-t),owner)
 if(defender!==focus&&!defender.fall&&!defender.jump&&dist(owner,defender)<28){
 contact=.75
 const okc=teams[defender.t?away:home][4]==='OKC'
 const roll=Math.random()
 if(roll<(okc?.075:.013)){grab(defender);return}
 if(roll<(okc?.38:.033)&&Math.hypot(owner.vx,owner.vy)>55&&!driveCall(owner,defender)){
 knockdown(defender,owner,'flop');say('FLOP / PLAY ON',.65)
 }
 }
 let b=nearest(side(1-t),owner)
 if(dist(owner,b)<21){
 contact=.62
 let call=driveCall(owner,b)
 if(call){if(call==='CHARGE'){knockdown(b,owner,'charge')}foul(call==='CHARGE'?owner:b,call);return}
 }
 }
 if(!flight&&outside(owner)){whistle();return}
 for(let p of players){
 for(let b of players)if(b!==p&&!p.fall&&!b.fall&&!(pick?.player===p&&pick.set)){let d=dist(p,b)||.1;if(d<23){p.x+=(p.x-b.x)/d*(23-d)*.5;p.y+=(p.y-b.y)/d*(23-d)*.5}}
 if(p===owner&&!flight&&!throwIn){
 p.x=clamp(p.x,42.1,597.9);p.y=clamp(p.y,110.1,337.9)
 }else{p.x=clamp(p.x,52,588);p.y=clamp(p.y,121,327)}
 }
 for(let t=0;t<2;t++){
  const h=rim(t),recent=time-netSwish[t]
  if(recent>.7&&players.some(p=>p.jump>0&&Math.abs(p.x-h.x)<13&&Math.abs(p.y-h.y)<16))netSwish[t]=time
 }
 if(flight){
 let f=flight
 // A blocked shot deflects away from the shooter, instead of travelling to
 // the hoop before rebounding. It stays a live, recoverable ball.
 if(f.block&&!f.bounce&&!f.fouler){
  if(typeof perfectRun!=='undefined'&&!f.p.t)perfectRun=0
  const x=f.p.x+dir(f.p.t)*10,y=f.p.y
  looseBall={x,y,vx:-dir(f.p.t)*(65+Math.random()*65),vy:(Math.random()-.5)*190,lastTouch:1-f.p.t,age:0,time:1.6,shooter:f.p}
  flight=null;say('BLOCKED!',.65);tone(140,.13,70,'triangle');return
 }
 const before=f.u
 f.u+=dt/f.d
 if(f.dunk&&f.good&&!f.poster&&!f.posterRead&&f.u>.43){
  f.posterRead=true
  const b=nearest(side(1-f.p.t),f.p)
  if(!b.fall&&dist(b,f.p)<27&&dist(b,f.q)<48&&Math.random()<.35)f.poster=b
 }
 if(f.shot&&f.good&&!f.bounce){
  const entry=f.finishStyle==='rattle'?1.16:1
  if(before<entry&&f.u>=entry){
   netSwish[f.p.t]=time
   if(f.perfect&&!f.perfectBurst){f.perfectBurst=true;rimBurst={x:f.q.x,y:f.q.y-60,at:time,perfect:true,poster:false};roarAt(f.q.x,true)}
  }
 }
 if(f.pass&&!f.deflected&&f.u>.12&&f.u<.92){
  let bx=f.x+(f.q.x-f.x)*f.u,by=f.y+(f.q.y-f.y)*f.u
  let defender=nearest(side(1-f.p.t),{x:bx,y:by})
  if(dist(defender,{x:bx,y:by})<17){f.deflected=true;if(Math.random()<(defender.swipe>0?.56:.24)){
   looseBall={x:bx,y:by,vx:(f.q.x-f.x)/f.d*.24,vy:(f.q.y-f.y)/f.d*.24+(Math.random()-.5)*115,lastTouch:defender.t};defender.swipe=.22;flight=null;say('PASS DEFLECTED!',.8);return
  }}
 }
 let finishAt=f.good&&f.shot?(f.finishStyle==='rattle'?1.5:1.30):1
 if(f.u>=finishAt){
 if(f.ft){
 let n=free.front&&!f.good?0:free.n-1;free=null
 if(f.good){score[t]++;recordBasket(f.p,1)}
 say(f.good?'GOOD +1':'MISS',.8)
 if(n){lineup(n);return}
 if(f.good){flight=null;lock=.68;runningMade=false;return}
 }
 if(f.fouler){
 if(f.good){score[t]+=f.points;stats[t][0]++;recordBasket(f.p,f.points)}
 foul(f.fouler,f.good?'AND ONE':'SHOOTING FOUL',f.good?1:f.points);return
 }
 if(!f.shot){
  if(f.pass&&Math.random()<.025){let dx=f.q.x-f.x,dy=f.q.y-f.y,len=Math.hypot(dx,dy)||1;looseBall={x:f.q.x,y:f.q.y,vx:dx/len*100,vy:dy/len*100+(Math.random()-.5)*65,lastTouch:f.p.t};flight=null;say('ERRANT PASS!',.8);return}
  setOwner(f.q);if(f.pass&&f.p.t===f.q.t&&attackPlan){attackPlan.passes++;attackPlan.lastFrom=f.p}
  if(f.pass&&f.p.t===f.q.t)lastAssist={from:f.p,to:f.q,record:playerRecord(f.p),at:elapsed};tone(145,.1,60,'sine')}
 else if(f.good){
 playCrowdCue(f.dunk||f.perfect||f.poster?'roar':t?'miss':'cheer');window.gameReplay?.trigger(f);score[t]+=f.points;stats[t][0]++;recordBasket(f.p,f.points);lock=.72;runningMade=true;flight=null;lastMade={x:q.x,y:q.y,dunk:f.dunk}
 if(f.poster){knockdown(f.poster,f.p,'poster');roarAt(q.x,true);if(Math.random()<.006)injuryPending=f.poster}
 if(f.dunk){roarAt(q.x,true);rimBurst={x:q.x,y:q.y-60,at:time,perfect:false,poster:!!f.poster}}
 if(f.dunk&&!injuryPending&&Math.random()<.0006)injuryPending=f.p
 if(injuryPending){injuryLeft=3.2;say('INJURY TIMEOUT',2)}
 say(!t&&f.perfect&&typeof perfectRun!=='undefined'&&perfectRun>1?'PERFECT X'+perfectRun:(f.poster?'POSTERIZER!':f.dunk?'SLAM!':teams[t?away:home][1])+' +'+f.points,1)
 if(crowd&&!muted){crowdBoostUntil=Math.max(crowdBoostUntil,time+3.5)}
 else if(audio&&!muted){
 let b=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),a=b.getChannelData(0),src=audio.createBufferSource(),v=0
 for(let i=0;i<a.length;i++){v=.87*v+.13*(Math.random()-.5);a[i]=v*Math.min(1,i/1800)*(1-i/a.length)}
 src.buffer=b;src.connect(audio.destination);src.start()
 }
 tone(520,.2,790);setTimeout(()=>tone(790,.27,1050),100)
 }else{
 if(!f.bounce){
 if(f.shot)playCrowdCue(t?'cheer':'miss')
 let b={x:q.x-dir(t)*(17+Math.random()*57),y:224+(Math.random()-.5)*120}
 flight={p:f.p,x:q.x,y:q.y,z:60,u:0,q:b,shot:true,bounce:true,d:.57,block:f.block,chasers:[boarders(b,0),boarders(b,1)]}
 tone(310,.12,105,'triangle');return
 }
 let ranked=players.filter(p=>!p.fall&&p!==f.p&&dist(p,f.q)<(p.jump>0?(p.t?35:40):22)).map(p=>({p,v:dist(p,f.q)-(p.jump>0?10:0)-p.i*.8-(p.t!==t?((t?away:home)>=30?5:8):0)-(p.i>=3?Math.max(0,((playerRecord(p)?.height||78)-78)*.6):0)+(p===focus?-1:0)+Math.random()*4})).sort((a,b)=>a.v-b.v)
 if(!ranked.length&&dist(f.p,f.q)<9&&Math.random()<.06)ranked=[{p:f.p,v:0}]
 if(ranked.length){let b=ranked[0].p;setOwner(b);b.boardTime=elapsed;b.reboundAt=elapsed;b.jump=Math.max(b.jump,.23);b.slam=false;playerStat(b,'reb');clock=20;say(b.t===t?'OFFENSIVE BOARD':b.t?'CPU REBOUND':'YOUR TEAM REBOUND',.85);tone(160,.15,70)}
 else{looseBall={x:f.q.x,y:f.q.y,vx:0,vy:0,age:.23,lastTouch:f.p.t,shooter:f.p};flight=null;say('LOOSE REBOUND',.6)}
 }
 }
 }else if(elapsed%.31416<dt)tone(135,.1,49,'sine',.12)
}
function limb(x,y,X,Y,w,color){
 let n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1
 for(let j=0;j<=n;j++)box(x+(X-x)*j/n-(w>>1),y+(Y-y)*j/n-(w>>1),w,w,color)
}
function jerseyNo(p){return playerRecord(p)?.number?? (p.reserve?[11,4,36,8,40][p.i]:[3,17,24,5,32,22,55,13,26,30][(p.i+(p.sub||0)*3)%10])}
function jerseyDigits(n,x,y,color,outline=null){
 const str=String(n).replace(/[^0-9]/g,'').slice(0,2),left=Math.round(x-(str.length*4-1)/2)
 if(outline)for(let j=0;j<str.length;j++)for(let k=0;k<15;k++)if(numberGlyph[+str[j]][k]==='1')box(left+j*4+k%3-1,y+Math.floor(k/3)-1,3,3,outline)
 for(let j=0;j<str.length;j++)for(let k=0;k<15;k++)if(numberGlyph[+str[j]][k]==='1')box(left+j*4+k%3,y+Math.floor(k/3),1,1,color)
}
function playerLook(p){
 const r=playerRecord(p),identity=(p.t?away:home)*13+(r?.idx??p.i)*7+(p.sub||0)*17
 if(r?._look)return r._look
 const complexion=identity%9,v=r?.visual
 const look={identity,skin:v?.[0]||['#a55532','#efac73','#81432e','#cb7949','#663728','#f0c3a0','#b17c55','#d69a77','#583529'][complexion],
  light:v?.[1]||['#d98750','#ffd69b','#ad603c','#f6aa6e','#995335','#ffdec3','#d7a173','#ffc6a3','#835640'][complexion],
  hairColor:v?.[2]||['#201b20','#3c2924','#78553b','#a77b45','#201b20'][identity%5],
  hair:v?.[3]??Math.floor(identity/3)%10,beard:v?!!v[4]:identity%3===0,
  height:clamp(1+((r?.height||78)-78)*.015,.88,1.16),
  width:clamp(1+((r?.weight||205)-(184+((r?.height||78)-72)*5))/95,.87,1.15),
  headband:!v&&identity%4===0}
 if(r)r._look=look
 return look
}
// Continuous, layered hair silhouette with a full crown and no rectangular
// black cap that chops off the real hairstyle.
function playerHead(look,kit,face=1){
 const {skin,light,hairColor,hair,beard,headband}=look
 if(hair===7||hair===3){
  box(-8,-6,15,4,ink);box(-7,-5,13,4,hairColor)
  for(let j=0;j<5;j++){let x=-8+j*2;box(x,-4,3,9+(j%3)*2,ink);box(x+1,-3,2,8+(j%3)*2,hairColor)}
 }
 // Ear and full cheek profile.
 box(-6,-5,12,12,ink);box(-4,6,9,2,ink);box(-5,-4,10,10,skin)
 box(0,-3,5,8,light);box(-3,4,7,3,skin);box(-6,1,2,3,light);box(5,2,2,2,skin)
 const brow=look.identity%3===0?-1:0
 box(0,brow,4,1,shadeHex(hairColor,.12));box(1,1,4,2,skin);box(2,1,2,1,'#e9d6c9');box(3,1,1,1,ink)
 box(4,2,2,2,light);box(5,3,1,1,shadeHex(skin,.25));box(2,5,3,1,shadeHex(skin,.43));box(1,6,3,1,light)
 box(-5,2,1,2,shadeHex(skin,.30))
 if(hair===6){
  box(-5,-5,10,2,skin);box(-4,-6,8,1,light);box(-6,-3,2,3,hairColor)
 }else{
  // Pixel-stepped top outline, longer styles extend behind the ears.
  const height=[1,0,2,1,0,1,0,3,1,2][hair]??1,top=-5-height
  const width=hair===7||hair===9?14:12
  // Stepped crown keeps tall hairstyles rounded instead of a flat cut-off.
  box(-width/2+1,top+1,width-2,height+4,ink)
  box(-width/2+2,top,width-4,2,ink)
  box(-width/2+2,top+2,width-4,height+2,hairColor)
  box(-width/2+3,top+1,width-6,2,hairColor)
  box(-6,-4,3,5,hairColor)
  if(hair===0||hair===9||hair===2){
   for(let j=0;j<4;j++){const xx=-5+j*3,yy=top+(j%2?0:1);box(xx,yy,hair===0?2:3,hair===0?1:2,hairColor)}
   box(-4,top+2,4,1,'#ffffff19')
  }else if(hair===5||hair===8){box(-5,top,7,2,hairColor);box(-3,top-1,4,1,hairColor)}
  else if(hair===1||hair===4){box(-4,-5,8,1,skin)}
  if(hair===3||hair===7)for(let j=0;j<3;j++){box(-8+j*2,-2,2,9+j%2*2,hairColor)}
 }
 if(headband)box(-6,-2,12,2,kit.trim||kit[2])
 if(beard){
  box(-3,5,8,3,hairColor);box(-4,2,2,5,hairColor);box(2,5,3,1,skin);box(4,4,1,2,hairColor)
 }
}
function fallenPlayer(p,x,y,look,kit,jersey,stripe,shade,fall){
 const {skin,light}=look,slide=fall.dir||p.face||1,u=fall.down,trip=fall.trip,cross=fall.kind==='ankle'?(fall.moveKind===1?trip*.2:fall.moveKind===2?trip*.7:trip):0
 const twist=fall.kind==='ankle'&&fall.moveKind===2?Math.sin(Math.min(1,fall.age/.65)*Math.PI)*fall.turn:0
 const back=fall.kind==='ankle'&&fall.moveKind===1
 const hip={x:trip*(back?-3:3)+u*2,y:-16+u*10+trip*5},shoulder={x:hip.x+u*(back?20:17)+trip*(back?-8:5)+twist*6,y:hip.y-13*(1-u)-1.5*u}
 const head={x:shoulder.x+u*11,y:shoulder.y-9*(1-u)-2*u}
 c.save();c.translate(x,y);c.scale(slide*look.width,look.height)
 for(const d of [-1,1]){
  const knee={x:hip.x+d*5-d*cross*12-u*(8+d*3),y:hip.y+7*(1-u)+u*2}
  const foot={x:d*6-d*cross*19-u*(21+d*5),y:-3-(d===1?cross*6:0)-u*(d===1?2:0)}
  limb(hip.x+d*2,hip.y,knee.x,knee.y,7,ink);limb(hip.x+d*2,hip.y,knee.x,knee.y,5,kit.shorts)
  limb(knee.x,knee.y,foot.x,foot.y,5,ink);limb(knee.x,knee.y,foot.x,foot.y,3,d===1?light:skin)
  box(foot.x-3,foot.y-1,8,4,ink);box(foot.x-2,foot.y-1,6,2,kit.shoes);box(foot.x-2,foot.y+1,6,1,kit.socks)
 }
 // Back arm braces against the floor first; front arm reaches out.
 function arm(d){
  const sy=shoulder.y+2,sx=shoulder.x+d*4
  const ex=sx+d*(7-3*u)+u*5+twist*d*7,ey=sy+5+trip*d*3+u*4-(back?trip*8:0)
  const hx=ex+d*(4+u*5),hy=ey+5-4*u
  limb(sx,sy,ex,ey,6,ink);limb(sx,sy,ex,ey,4,skin)
  limb(ex,ey,hx,hy,5,ink);limb(ex,ey,hx,hy,3,light)
 }
 arm(-1)
 limb(hip.x,hip.y,shoulder.x,shoulder.y,13,ink)
 limb(hip.x,hip.y,shoulder.x,shoulder.y,10,jersey)
 limb(hip.x-2,hip.y,shoulder.x-2,shoulder.y,2,stripe)
 const cx=(hip.x+shoulder.x)*.5,cy=(hip.y+shoulder.y)*.5
 c.save();c.translate(cx,cy);c.rotate(u*1.45+trip*.2);c.scale(slide,1);jerseyDigits(jerseyNo(p),0,-2,kit.number);c.restore()
 arm(1)
 c.save();c.translate(head.x,head.y);c.rotate(u*1.42+trip*.18);playerHead(look,kit);c.restore()
 c.restore()
}
// Four-column varsity digits. Two numbers and their gutter occupy nine pixels.
const varsityDigits=['6999996','2622227','e11688f','e11611e','999f111','f88e11e','688e996','f112244','6996996','6997116']
function chestNumber(n,color){
 const str=String(n).replace(/[^0-9]/g,'').slice(0,2)
 for(let i=0;i<str.length;i++){
  const rows=varsityDigits[+str[i]],left=(str.length===1?-2:-4)+i*5
  for(let y=0;y<7;y++)for(let x=0;x<4;x++)if(parseInt(rows[y],16)&(8>>x))box(left+x,y,1,1,color)
 }
}
// The hand position uses the sprite's local transform, including the perspective
// camera. Paint it after depth sorting to keep the dribble visible in traffic.
let heldBall=null
function paintHeldBall(){
 if(!heldBall)return
 const {matrix,x,y}=heldBall;heldBall=null
 c.save();c.setTransform(matrix);ball(x,y,6);c.restore()
}
function sprite(p,preview=false){
 let a=teams[p.t?away:home],look=playerLook(p),{identity,skin,light}=look,
 kit=teamUniform(p.t),jersey=kit.jersey,stripe=kit.trim,shade=kit.shade,
 x=Math.round(p.x),y=Math.round(p.y),velocity=Math.hypot(p.vx,p.vy),run=Math.min(1,velocity/135),gait=velocity>105?1:0,stride=[1.04,1.02,1,.96,.92][p.i]*(.96+(identity%3)*.025),step=Math.sin(p.walk*(gait?1.1:.82))*run*stride,
 jump=Math.sin(p.jump*5.815),has=!preview&&!tip&&p===owner&&!flight&&!looseBall&&!dead&&lock<=0,up=has&&(hold!==null||p.pumpFakeUntil>elapsed),defending=!preview&&(guarding(p)||planted(p)),postUp=!preview&&post(p),
 boxing=!preview&&!p.jump&&(p.boxUntil??-1)>elapsed,boardCatch=!preview&&has&&elapsed-(p.reboundAt??-100)<.23,crouch=up?3:postUp?4:boxing?6:defending?7:0,hip=-16+crouch+Math.round(Math.abs(step)),lean=Math.round(run*(gait?2:1)),
 shoulder=hip-13,head=shoulder-9,pop=Math.round(jump*(p.slam?31:20))
 oval(x,y,12,3,'#200c3055')
 if(!preview&&!owner.t&&pick?.player===p)oval(x,y,14,5,pick.set?mint:white,2)
 if(!preview&&padMode&&!tip&&!owner.t&&!flight&&!dead&&lock<=0&&p===target())oval(x,y,13,4,white,1)
 if(!preview&&p===focus){oval(x,y,14,4,planted(p)?mint:gold,2);sprintArc(p)}
 const release=!preview&&p.jump>0&&elapsed-(p.releaseAt??-100)<.64?p.releaseStyle:null
 const fade=release==='fade'||release==='stepback',drift=release==='drift',releaseU=clamp(1-p.jump/.54,0,1),arc=Math.sin(Math.PI*releaseU)
 if(fade){lean=-5*arc;hip-=2*arc;shoulder=hip-13;head=shoulder-9;pop+=3*arc}
 if(drift){lean=-2*arc;pop+=2*arc}
 const fall=preview?null:fallPose(p),movePose=!preview&&p===owner&&combo?combo:null
 const moveU=movePose?clamp(1-movePose.time/movePose.duration,0,1):0
 const protect=!preview&&p===owner&&p.shield&&elapsed-p.shield.at<p.shield.duration?p.shield:null,protectU=protect?clamp((elapsed-protect.at)/protect.duration,0,1):0
 const handSide=movePose?(movePose.fromHand+(movePose.toHand-movePose.fromHand)*(moveU*moveU*(3-2*moveU))):protect?protect.from+(protect.to-protect.from)*(protectU*protectU*(3-2*protectU)):(p.dribbleHand||1)
 const dribbleX=handSide*12,moveBounce=movePose?Math.sin(Math.PI*moveU):0
 if(fall&&p!==owner){fallenPlayer(p,x,y,look,kit,jersey,stripe,shade,fall);return}
 c.save();c.translate(x,y-pop);c.scale(p.face*look.width,look.height)
 for(let d of [-1,1]){
 let knee=2+d*4+step*d*(gait?3.3:2)+jump*3,foot=d*4+step*d*(gait?6:3.5)-jump*4,fy=-3-Math.max(0,-d*Math.cos(p.walk*(gait?1.1:.82))*run)*(gait?5:2.5)-jump*3
 // Cross the lead foot over the trail foot during a crossover or post pivot.
 if(movePose){
  let u=clamp(1-movePose.time/movePose.duration,0,1),s=Math.sin(Math.PI*u)
  if(movePose.kind!==1){const cross=movePose.kind===3?7:movePose.kind===4?8:10;foot+=s*(d===1?-cross:cross*.7);knee+=s*(d===1?-cross*.5:cross*.35);fy-=d===1?s*3:0}
  else{foot-=s*5;knee-=s*3}
 }
 if(boxing){foot=d*8;knee=d*5;fy=-2}
 if(fade){foot+=arc*(d===1?9:3);knee+=arc*(d===1?7:2);fy-=arc*(d===1?5:2)}
 if(drift){foot+=d*arc*5;knee+=d*arc*3;fy-=arc*(d===1?6:1)}
 if(postUp){
  const pivot=Math.sin(p.walk*.7)*Math.min(1,run*2)
  foot=d*8+d*pivot*7;knee=4+d*5+d*pivot*3;fy-=Math.max(0,d*pivot)*3
 }
 for(let b of [1,0]){
 limb(d*3,hip,knee,hip+7,4+b*2,b?ink:skin)
 limb(knee,hip+7,foot,fy,3+b*2,b?ink:d===1?light:skin)
 }
 limb(foot,fy,foot+1,fy-3,3,kit.socks)
 if((identity%4===1&&d===1)||(identity%5===2&&d===-1))limb(knee,hip+8,foot,fy-1,3,identity%2?white:ink)
 box(foot-2,fy-1,9,4,ink);box(foot-1,fy-1,7,2,kit.shoes);box(foot-1,fy+1,7,1,kit.socks);pixel(foot-1,fy+1.5,7,.5,shadeHex(kit.shoes,.30));pixel(foot+1,fy-.5,2,.5,arenaInk(kit.shoes));pixel(foot+2,fy,2,.5,arenaInk(kit.shoes))
 limb(d*3,hip-1,d*4+step*d*2,hip+3,6,ink);limb(d*3,hip-1,d*4+step*d*2,hip+3,4,kit.shorts)
 pixel(d*4+step*d*2-2,hip+4,5,.5,shadeHex(kit.shorts,.25));pixel(d*4+step*d*2+(d>0?1.5:-2),hip+1,.5,3.5,kit.shortsTrim)
 }
 function arm(d){
 let raise=p.jump>0||up,dribble=has&&d===(handSide<0?-1:1),
 ex=lean+d*9-step*d*2,ey=shoulder+5,hx=ex+4,hy=ey+4
 if(p.grip>0){ex=10;ey=shoulder+2;hx=21;hy=ey+d*4}
 else if(boxing){ex=d*11;ey=shoulder+6;hx=d*15;hy=shoulder+3}
 else if(boardCatch){ex=d*8;ey=shoulder-6;hx=5+d*4;hy=shoulder-13}
 else if(raise&&(fade||drift)){ex=lean+d*7;ey=shoulder-7;hx=lean+(d===1?10:3)+arc*3;hy=shoulder-(d===1?19:13);if(releaseU>.7&&d===-1){hy+=10*(releaseU-.7)/.3;hx-=4}}
 else if(raise){ex=lean+d*8;ey=shoulder-5;hx=lean+5+d*4;hy=shoulder-15}
 else if(dribble){ex=dribbleX*.65;ey=shoulder+6;hx=dribbleX;hy=hip+3+(movePose?moveBounce*4:Math.sin(elapsed*12)*3)}
 else if(p.swipe>0&&d===1){ex=10;ey=shoulder+3;hx=19;hy=ey+2}
 else if(defending){ex=lean+d*13;ey=shoulder-2+(d===1?2:-1);hx=ex+d*7;hy=ey-7}
 else if(!preview&&p.t!==owner.t){ex=lean+d*7-step*d*3;ey=shoulder+6;hx=ex+Math.round(run*4);hy=ey+5-run*6+step*d*3}
 else{hx=ex+(gait?4:3)+Math.round(step*d*(p.i<3?2.5:2));hy=ey+(gait?-4:2)+step*d*(gait?3:2)}
 for(let b of [1,0]){
 limb(lean+d*5,shoulder+2,ex,ey,3+b*2,b?ink:skin)
 limb(ex,ey,hx,hy,3+b*2,b?ink:light)
 }
 if(identity%4===0&&d===1)limb(ex,ey,hx,hy,3,identity%2?stripe:white)
 if(identity%3!==1)box(hx-1,hy-1,3,2,identity%2?ink:white)
 }
 arm(-1)
 // Cut-in shoulder straps, tapered side panels, ribbed collar and hem.
 const center=Math.round(lean*.5),accent=kit.number
 // Fill the stepped silhouette as two continuous paths, avoiding horizontal
 // raster seams from individually scaled one-pixel rows.
 for(const inset of [0,1]){
  c.beginPath()
  for(let j=0;j<15;j++){
   const w=j===0?5:j<3?6:j<12?8:7,l=j<3?lean:j<12?center:0
   c.rect(l-w+inset,shoulder+j,w*2+1-2*inset,1.05)
  }
  c.fillStyle=inset?jersey:ink;c.fill()
 }
 for(let j=0;j<15;j++){
  const w=j===0?5:j<3?6:j<12?8:7,l=j<3?lean:j<12?center:0
  for(const d of [-1,1]){
   const edge=l+d*(w-1)
   // Thin seam piping rather than blocks on the chest. Each half pixel
   // is one physical pixel on the 2x canvas.
   if(j>=3&&j<13){pixel(edge+(d>0?.5:0),shoulder+j,.5,1,stripe);pixel(edge-d*.5,shoulder+j,.5,1,d<0?shade:'#ffffff20')}
   if(j<3)pixel(edge,shoulder+j,.5,1,stripe)
   if(a[4]==='MD'&&j>=10&&j<12&&d<0)pixel(edge-d*.5,shoulder+j,.5,1,j===10?'#e03a3e':'#e3b640')
  }
 }
 // Natural V-neck opening and slim ribbing.
 pixel(lean-2.5,shoulder,5,.5,stripe);pixel(lean-2,shoulder+.5,4,.5,skin)
 pixel(lean-1.5,shoulder+1,3,.5,skin);pixel(lean-1,shoulder+1.5,2,.5,stripe)
 pixel(lean-.5,shoulder+2,1,.5,stripe)
 // Slight fabric folds at the bottom, with no bright full-width belt.
 pixel(center-5,shoulder+12,4,.5,shade);pixel(center+1,shoulder+13,4,.5,'#ffffff20')
 pixel(-6,hip,13,.5,shadeHex(kit.shorts,.28));box(-6,hip+1,13,1,kit.shorts)
 arm(1)
 c.save();c.translate(center,shoulder+5);c.scale(p.face,1)
 chestNumber(jerseyNo(p),accent);c.restore()
 if(has){
  const phase=(1-Math.cos(elapsed*12))/2,hand=hip+3+Math.sin(elapsed*12)*3
  const movingY=hip+3+Math.sin(Math.PI*moveU)*(movePose?.kind===3?12:9)
  heldBall={matrix:c.getTransform(),x:boardCatch?5:up?9:gather?10:dribbleX,y:boardCatch?shoulder-17:up?shoulder-20:gather?shoulder-2:throwIn||free?hip-8:movePose?movingY:hand+(-6-hand)*phase}
 }
 c.translate(lean+1,head)
 playerHead(look,kit)
 c.restore()
 if(!preview&&p===focus)for(let j=0;j<5;j++)box(x-5+j,y-pop-Math.round(58*look.height)+j*2,11-j*2,2,gold)

}
function renderUniformPlayer(target,t,index,lineup,facing=1){
 const g=target.getContext('2d'),old=c
 if(!g||!lineup?.[index])return
 try{
  c=g;c.save();c.clearRect(0,0,target.width,target.height);c.imageSmoothingEnabled=false
  const density=3,w=target.width/density,h=target.height/density
  c.scale(density,density)
  const x=w/2,y=h-9
  // The same in-game sprite, no separately generated character.
  oval(x,y+1,24,4,'#090e17aa');oval(x,y,19,2,'#344451')
  const scale=4/3
  c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y)
  sprite({t,i:index,x,y,vx:0,vy:0,walk:0,jump:0,face:facing,reach:0,fall:0,stamina:1,lineup:lineup[index]},true)
  c.restore();c.restore()
 }finally{c=old}
}
function overlay(){
 if(hold!==null||meterLife>0){
 let px=clamp(hold!==null?owner.x:meterX,42,598),py=hold!==null?owner.y:meterY,u=clamp(hold??meterValue,0,.88)
 if(meterDirection==='vertical'){
  const h=chargeProfile.height,x=px>568?px-34:px+24,y=clamp(py-h-3,83,297)
  box(x-2,y-3,12,h+6,ink);box(x-1,y-2,10,h+4,white)
  for(let i=0;i<h;i++)box(x,y+h-1-i,8,1,meterColor(i===Math.round(shotCenter/.88*(h-1))?shotCenter:i/(h-1)*.88))
  let fillY=y+h-Math.round(u/.88*h)
  box(x,y,8,Math.max(0,fillY-y),'#10141e66')
  box(x-4,clamp(fillY,y,y+h)-1,16,3,ink);box(x-3,clamp(fillY,y,y+h),14,1,white)
 }else{
  const w=chargeProfile.width,x=clamp(px,w/2+8,632-w/2),left=Math.round(x-w/2),y=py-75<85?Math.min(332,py+14):py-75
  box(left-3,y-3,w+6,14,ink);box(left-1,y-1,w+2,10,white)
  for(let i=0;i<w;i++)box(left+i,y,1,8,meterColor(i===Math.round(shotCenter/.88*(w-1))?shotCenter:i/(w-1)*.88))
  const progress=Math.round(w*u/.88)
  box(left+progress,y,w-progress,8,'#10141e66')
  box(left-2+progress,y-4,5,16,ink);box(left-1+progress,y-3,3,14,white)
 }
 }
 if(hold===null&&meterLife>0&&meterFeedback){
  let labelX=clamp(meterX,55,585),labelY=clamp(meterY+16,90,329),labelWidth=meterFeedback.length*6+10
  box(labelX-labelWidth/2,labelY-2,labelWidth,12,'#111521ee')
  txt(meterFeedback,labelX,labelY,1,meterColor(meterValue))
 }
 if(lock>0){
 let h=rim(owner.t),u=1-lock/.72
 ball(h.x,h.y-38+clamp(u,0,1)*34,6)
 for(let i=0;i<18;i++)box(h.x+Math.cos(i*2.4)*u*59,h.y-60+Math.sin(i*2.4)*u*46+u*u*45,3,3,[gold,white,mint][i%3])
 }
}

function currentVenue(){return venueRecords[home]||[teams[home][0]+' ARENA','',0,2000,'']}
// Physical arena world: raised platforms, stair sections, fascia and seating.
// All are projected by one moving perspective camera, including the court plane.
// NBA layouts: verified public seating-level guides (Visit Your Team, CC BY 4.0).
// College overrides: university facility maps; remaining schools use capacity/era archetypes.
// Counts are representative game rows rather than an exact seat inventory.
const nbaBowlPlans=[
 [13,5,12,'suite'],[14,5,12,'club'],[14,5,11,'club'],[15,0,13,'suite'],[15,0,13,'suite'],
 [14,5,13,'club'],[15,0,12,'suite'],[14,5,13,'club'],[14,5,12,'club'],[15,0,13,'suite'],
 [16,0,12,'suite'],[14,5,12,'club'],[15,0,12,'suite'],[13,5,14,'club'],[14,5,11,'club'],
 [14,3,12,'suite'],[15,0,12,'suite'],[16,0,13,'suite'],[14,5,11,'club'],[13,8,13,'mezz'],
 [13,5,12,'club'],[15,0,13,'suite'],[14,4,13,'club'],[15,0,11,'suite'],[14,5,12,'club'],
 [15,0,12,'suite'],[15,0,13,'suite'],[14,5,13,'club'],[16,0,12,'suite'],[13,6,14,'club']
]
const collegeBowlPlans={
 'Xfinity Center':[16,0,15,'wall','studentwall'],
 'Dean Smith Center':[18,0,15,'walk','round'],
 'Rupp Arena':[16,0,16,'walk','rect'],
 'Cameron Indoor Stadium':[5,0,12,'walk','fieldhouse'],
 'Allen Fieldhouse':[13,0,12,'walk','fieldhouse'],
 'Mackey Arena':[10,0,14,'walk','round'],
 'Crisler Center':[16,0,14,'walk','round'],
 'Breslin Center':[14,0,13,'walk','round'],
 'Gampel Pavilion':[11,0,10,'walk','round'],
 'M&T Bank Center at Gampel Pavilion':[11,0,10,'walk','round'],
 'Pauley Pavilion':[13,0,11,'walk','rect'],
 'Fiserv Forum':[15,0,12,'suite','modern'],
 'Simon Skjodt Assembly Hall':[14,0,16,'walk','fieldhouse'],
 'Assembly Hall':[14,0,16,'walk','fieldhouse'],
 'Bud Walton Arena':[16,0,15,'walk','round'],
 'Thompson–Boling Arena':[17,0,15,'walk','rect'],
 'Hinkle Fieldhouse':[10,0,9,'walk','fieldhouse'],
 'McKale Center':[14,0,13,'walk','rect'],
 'Neville Arena':[12,0,9,'walk','rect'],
 'McCarthey Athletic Center':[11,0,5,'walk','rect'],
 'KFC Yum! Center':[15,5,13,'club','modern'],
 'Marriott Center':[17,0,14,'walk','round'],
 'Coleman Coliseum':[15,0,13,'walk','round'],
 'Value City Arena':[16,0,15,'walk','round']
}
function arenaProfile(){
 const v=currentVenue(),capacity=v[2]||4500,md=teams[home][4]==='MD',kind=v[4]||''
 const college=collegeBowlPlans[v[0]]||Object.entries(collegeBowlPlans).find(([name])=>v[0].toLowerCase().includes(name.toLowerCase()))?.[1]
 const fallback=capacity>13500?[15,0,13,'walk']:capacity>8000?[12,0,9,'walk']:capacity>4800?[11,0,5,'walk']:[capacity>2600?10:7,0,0,'walk']
 const [lower,club,upper,divider,shape]=home<30?nbaBowlPlans[home]:md?[16,0,15,'wall','studentwall']:college||fallback
 const rowTypes=Array(lower).fill('lower')
 if(club)rowTypes.push('suite',...Array(club).fill('club'))
 if(upper)rowTypes.push(home<30&&!club?'suite':divider==='wall'?'wall':divider==='club'||divider==='suite'?'suite':'walk',...Array(upper).fill('upper'))
 const split=rowTypes.map((type,i)=>['walk','wall','suite'].includes(type)?i:-1).filter(i=>i>=0)
 return {rows:rowTypes.length,md,kind,shape:shape||(kind==='round'||kind==='bowl'||kind==='dome'||kind==='halo'?'round':kind==='fieldhouse'||kind==='windows'?'fieldhouse':'rect'),levels:1+!!club+!!upper,split,rowTypes,divider,primary:teams[home][3],capacity}
}
function arenaRing(r,z,westR=r,westZ=z,profile=arenaProfile()){
 const {md,shape,capacity}=profile,round=shape==='round',field=shape==='fieldhouse'
 const bevel=(md?31:round?78:field?17:capacity<5500?23:43)+r*(round?.88:field?.24:.53)
 const x0=11-r,x1=629+(md?westR:r),y0=76-r,y1=367+r,wz=md?westZ:z
 return [[x0+bevel,y0,z],[x1-bevel,y0,(wz+z)/2],[x1,y0+bevel,wz],[x1,y1-bevel,wz],[x1-bevel,y1,(wz+z)/2],[x0+bevel,y1,z],[x0,y1-bevel,z],[x0,y0+bevel,z]]
}
function arenaRowSpec(p,row){
 const type=p.rowTypes[row],gap=['walk','wall','suite'].includes(type),tier=type==='upper'?2:type==='club'?1:0
 const step=type==='suite'?21:type==='wall'?19:type==='walk'?16:type==='club'?12:type==='upper'?9.5:10
 const rise=type==='suite'?32:type==='wall'?18:type==='walk'?14:type==='upper'?11.8:type==='club'?9.5:7.1
 return {type,gap,tier,step,rise,westStep:p.md?10:step,westRise:p.md?7:rise}
}
function arenaSectionCount(j,length,p){
 if(j===0||j===4)return p.rows>=24?8:p.rows>=15?6:4
 if(j===2||j===6)return p.rows>=24?5:p.rows>=15?4:3
 return p.shape==='round'?Math.max(2,Math.round(length/90)):p.rows>=24?2:1
}
function arenaAisleMargin(length,row){return Math.min(.035,3.2/Math.max(1,length))}
function arenaSeatBounds(index,sections,length,outerLength,row){
 const a=index/sections,b=(index+1)/sections,m=arenaAisleMargin(length,row),n=arenaAisleMargin(outerLength,row)
 return [a+(index?m:0),b-(index<sections-1?m:0),a+(index?n:0),b-(index<sections-1?n:0)]
}
function arenaFanGroup(p,r,j,section,sections){
 if(home<30)return 'fan'
 if(p.md){if(j===2&&r<7&&section===Math.floor(sections/2)+1)return 'band';return j===2||((j===1||j===3)&&r<22)||r<10?'student':'fan'}
 if(r<8&&j===0&&section===sections-1)return 'band'
 if(r<7&&(j===2&&section===0||j===4&&section===sections-2))return 'student'
 return 'fan'
}
// The opening shot and team-selection preview use the full same geometry,
// seating and volumetric crowd as live Director Cam.
function drawArenaIntro(preview=false){
 const v=currentVenue(),a=teams[home],u=preview?0:clamp(1-introLeft/4.6,0,1),k=u*u*(3-2*u)
 const previous={camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camTargetZ,camSign}
 try{
  camYaw=preview?-Math.PI/2:-Math.PI/2-.26*(1-k);camCos=Math.cos(camYaw);camSin=Math.sin(camYaw)
  camTilt=preview?.48:.49+.22*k;camCo=Math.sqrt(1-camTilt*camTilt)
  camX=320;camY=224;camD=preview?1290:1110-480*k;camTargetZ=preview?33:35*(1-k);camSign=1
  camArena();camHoop(0);camHoop(1)
  if(!preview&&players?.length){for(const p of [...players].sort((a,b)=>cameraDepth(b.x,b.y)-cameraDepth(a.x,a.y)))camSprite(p);paintHeldBall()}
  // A quick dissolve aligns the original classic camera at the end of the
  // physical move. Other camera modes retain the actual 3D scene.
  if(!preview&&u>.86&&cameraMode==='sideline'){c.save();c.globalAlpha=(u-.86)/.14;c.drawImage(bg,0,0);cheerCrowd(true);for(const p of [...players].sort((a,b)=>a.y-b.y))sprite(p);hoop(0);hoop(1);c.restore()}
 }finally{({camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camTargetZ,camSign}=previous)}
 if(!preview&&u<.85){
  c.save();c.globalAlpha=clamp((.85-u)/.18,0,1)
  const label=v[0].toUpperCase().replace(/[^A-Z0-9 .!:-]/g,' '),sz=label.length<=28?2:1
  box(18,293,604,55,'#101923e8');box(18,293,604,2,a[2]);txt(label,320,302,sz,white,1)
  const location=v[1].toUpperCase().replace(/[^A-Z0-9 .:-]/g,' ')
  txt(location+(v[2]?'  /  CAPACITY '+v[2]:''),320,321,1,'#d0d7df')
  txt('PRESS ANY KEY OR TAP TO SKIP',320,336,1,gold);c.restore()
 }
}
function renderSetupArena(target){
 const old=c,g=target?.getContext?.('2d');if(!g)return
 const oldFans=animatedFans,oldBg=bg,oldBowl=camBowl,oldKey=camBowlKey,oldBench=benchRosters
 try{
  bg=document.createElement('canvas');bg.width=640;bg.height=360
  c=g;c.save();c.setTransform(target.width/640,0,0,target.height/360,0,0);c.imageSmoothingEnabled=false
  benchRosters=[0,1].map(t=>buildLineup(t).map(pair=>pair[1]))
  court(target);buildCamBowl();drawArenaIntro(true)
 }finally{g.restore();c=old;animatedFans=oldFans;bg=oldBg;camBowl=oldBowl;camBowlKey=oldKey;benchRosters=oldBench}
}
$('skipHalftimeButton').onclick=()=>{if(state==='play'&&halftimeLeft>0)skipHalftime()}
function skipHalftime(){
 halftimeTransition=halftimeLeft=0;halftimeView=null;keys={};joy=[0,0];stick=[0,0];$('skipHalftimeButton').hidden=true;document.body.classList.remove('halftime-show')
}
function halftimeFormation(i,shape){
 const row=Math.floor(i/12),col=i%12
 if(shape===1){const a=2*Math.PI*i/48;return [320+Math.cos(a)*171,224+Math.sin(a)*82]}
 if(shape===2){return [136+col*33,151+row*43+Math.abs(col-5.5)*6]}
 if(shape===3){const r=Math.floor(i/8),c=i%8;return [205+c*33+(r%2?12:0),145+r*32]}
 return [138+col*33,156+row*45]
}
function drawHalftimeShow(){
 const college=home>=30,transition=halftimeTransition>0,phase=college?300-halftimeLeft:3-halftimeLeft
 const old={camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camTargetZ,camSign}
 const p=transition?1-halftimeTransition/3.5:1,ease=p*p*(3-2*p)
 try{
  const prior=halftimeView,angle=college?Math.sin(phase*.14)*.40:0
  const lerp=(a,b,t)=>a+(b-a)*t
  const startYaw=prior?.classic?-Math.PI/2:prior?.yaw??-Math.PI/2,targetYaw=-Math.PI/2+angle
  camYaw=transition?startYaw+Math.atan2(Math.sin(targetYaw-startYaw),Math.cos(targetYaw-startYaw))*ease:targetYaw
  camCos=Math.cos(camYaw);camSin=Math.sin(camYaw);camTilt=transition?lerp(prior?.classic?.94:prior?.tilt??.76,.87,ease):.87-.10*Math.sin(phase*.10)**2;camCo=Math.sqrt(1-camTilt*camTilt)
  camX=transition?lerp(prior?.x??320,320,ease):320;camY=transition?lerp(prior?.y??224,224,ease):224
  camD=transition?lerp(prior?.classic?730:prior?.d??640,850,ease):850;camTargetZ=transition?lerp(prior?.z??0,0,ease):0;camSign=1
  camArena();camHoop(0);camHoop(1)
  if(transition&&p<.55){
   c.save();c.globalAlpha=1-clamp((p-.17)/.38,0,1)
   heldBall=null;for(const player of [...players].sort((a,b)=>cameraDepth(b.x,b.y)-cameraDepth(a.x,a.y)))camSprite(player)
   c.restore()
  }
  if(transition&&prior?.classic&&p<.25){c.save();c.globalAlpha=1-p/.25;c.drawImage(bg,0,0);cheerCrowd(true);for(const player of [...players].sort((a,b)=>a.y-b.y))sprite(player);hoop(0);hoop(1);c.restore()}
  if(college&&!transition){
   const section=Math.floor(phase/13)%4,progress=clamp((phase%13)/3.2,0,1),ease=progress*progress*(3-2*progress)
   const sprites=[]
   for(let i=0;i<48;i++){
    const prev=halftimeFormation(i,(section+3)%4),next=halftimeFormation(i,section)
    const x=phase<3.2?next[0]:prev[0]+(next[0]-prev[0])*ease
    const y=phase<3.2?352+(next[1]-352)*ease:prev[1]+(next[1]-prev[1])*ease
    const pos=cameraProject(x,y);sprites.push({pos,i,depth:pos.depth})
   }
   sprites.sort((a,b)=>b.depth-a.depth)
   for(const {pos,i} of sprites){if(pos.depth<110)continue;c.save();c.translate(pos.x,pos.y);c.scale(pos.s*1.27,pos.s*1.27);bandFan({x:0,y:0,i,row:Math.floor(i/12),onCourt:true,marching:progress<.98||phase<3.2},true);c.restore()}
  }
 }finally{({camYaw,camCos,camSin,camTilt,camCo,camX,camY,camD,camTargetZ,camSign}=old)}
 box(174,12,292,45,'#111923ef');box(174,12,292,2,teams[home][2]);txt('HALFTIME',320,19,2,gold)
 txt(teams[home][4]+'  '+score[0]+'   /   '+score[1]+'  '+teams[away][4],320,39,1,white)
 if(transition){box(225,329,190,15,'#101923e8');txt('END OF HALF',320,333,1,white)}
 if(!transition){
  box(172,309,296,35,'#101923e8')
  const seconds=Math.ceil(halftimeLeft)
  txt(college?'MARCHING BAND  /  '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'HALFTIME BREAK',320,315,1,gold)
  txt(padMode?'A / SKIP HALFTIME':'SKIP USING BUTTON',320,330,1,white)
 }
}
function game(){
 heldBall=null
 if(introLeft>0&&state==='play'){drawArenaIntro();return}
 if(halftimeLeft>0&&state==='play'){drawHalftimeShow();return}
 c.save();if(typeof perspectiveOn==='function'&&perspectiveOn()){drawPerspectiveGame()}else{if(lock>0&&lastMade?.dunk){const z=1+.045*Math.sin(lock/.72*Math.PI);c.translate(lastMade.x*(1-z),224*(1-z));c.scale(z,z)}
 c.drawImage(bg,0,0);cheerCrowd()
 ;[...players].sort((a,b)=>a.y-b.y).forEach(p=>sprite(p))
 hoop(0);hoop(1);drawControlSwap();drawReceivers();paintHeldBall()
 if(looseBall){oval(looseBall.x,looseBall.y,6,2,'#100e2966');ball(looseBall.x,looseBall.y-6-Math.abs(Math.sin((looseBall.age||0)*13))*Math.max(0,12-(looseBall.age||0)*10),6);box(252,57,136,16,ink);txt('LOOSE BALL!',320,61,1,gold)}
 if(flight){
 let {x,y,z,u,q,shot,dunk}=flight
 let a=clamp(u,0,1),bx=x+(q.x-x)*a,by
 if(shot&&!flight.bounce){
  let arc=dunk?12:flight.layup?30:68
  by=(y-z)*(1-a)+(q.y-60)*a-arc*4*a*(1-a)
  if(flight.finishStyle==='bank'&&a>.72&&u<=1){
  const b=(a-.72)/.28,contact=1-Math.abs(b-.48)/.52
  bx+=dir(flight.p.t)*Math.max(0,contact)*22;by-=Math.max(0,contact)*11
 }
 if(u>1){
  const rattle=flight.finishStyle==='rattle'
  if(rattle&&u<1.16){bx=q.x+Math.sin((u-1)/.16*Math.PI*2)*7;by=q.y-60-Math.sin((u-1)/.16*Math.PI)*3}
  else{bx=q.x;by=q.y-60+clamp((u-(rattle?1.16:1))/.30,0,1)*22}
 }

 }else by=y+(q.y-y)*a-z*(1-a)-(flight.bounce?6:18)*a-(flight.bounce?18:12)*4*a*(1-a)
 if(flight.perfect&&!flight.block&&!flight.bounce&&u<1.22){
  for(let j=14;j>=1;j--){
   const v=Math.max(0,a-j*.026),tx=x+(q.x-x)*v,ty=(y-z)*(1-v)+(q.y-60)*v-(dunk?12:flight.layup?30:68)*4*v*(1-v)
   const r=Math.max(1,Math.round((15-j)*.55));oval(tx,ty,r+3,r+2,'#2aff6070');oval(tx,ty,r+1,r+1,'#77ff5ca8');box(tx-r*.5,ty-r*.5,r,r,j%3?'#baff7a':'#f6ffb1')
  }
 }
 ball(bx,by,6)
 if(shot&&!flight.bounce&&Math.abs(bx-q.x)<12&&by>=q.y-66&&by<q.y-42){
  c.beginPath();c.ellipse(q.x,q.y-60,11,2.5,0,0,Math.PI);c.strokeStyle=orange;c.lineWidth=2;c.stroke()
 }
 if(shot&&!flight.bounce&&Math.abs(bx-q.x)<10&&by>=q.y-60&&by<q.y-40){for(let i=-8;i<=8;i+=4)line(q.x+i,q.y-57,q.x+i*.5,q.y-43,'#f4f5ef',1)}
 }
 if(rimBurst&&time-rimBurst.at<.95){
  const e=rimBurst,u=clamp((time-e.at)/.95,0,1),radius=(e.poster?83:e.perfect?76:46)*u
  for(let k=0;k<28;k++){
   let ang=k*Math.PI*2/28,dist=radius*(.75+(k%4)*.09),tx=e.x+Math.cos(ang)*dist,ty=e.y+Math.sin(ang)*dist*.66
   const size=Math.max(1,Math.round((1-u)*5));box(tx,ty,size,size,(e.perfect?['#62ff37','#caff78',white,'#39df5a']:[mint,gold,white,orange])[k%4])
   if(k%3===0)line(tx,ty,e.x+Math.cos(ang)*Math.max(0,dist-15),e.y+Math.sin(ang)*Math.max(0,dist-15)*.66,k%2?mint:gold,Math.max(1,3*(1-u)))
  }
  if(u<.5){c.save();c.globalAlpha=1-u/.5;oval(e.x,e.y,8+radius,5+radius*.6,e.perfect?'#6dff32':gold,3);if(e.perfect)oval(e.x,e.y,4+radius*.55,3+radius*.34,'#e6ffc1',2);c.restore()}
 }
 if(tip)drawTip();else overlay()
 if(pick&&!owner.t){oval(pick.x,pick.y,13,5,mint,1)}
 if(injuryLeft>0&&injuryPending){
  const p=injuryPending;for(const offset of [-14,14]){sidelinePerson(p.x+offset,p.y+6,teams[p.t?away:home],0,'coach')}
  box(210,147,220,32,'#111723ee');txt('INJURY TIMEOUT',320,153,2,gold);txt('TRAINERS ON COURT',320,170,1,white)
 }
 }
 c.restore()
 playerHUD()
 // Compact broadcast scorebar: logos and text always have their own lanes.
 box(142,8,356,43,'#111820');box(142,8,356,2,'#c8ced1')
 for(let t=0;t<2;t++){
  const id=t?away:home,a=teams[id],x=t?362:146,col=arenaInk(a[3])
  box(x,12,132,35,a[3])
  const logoX=t?x+115:x+17,nameX=t?x+73:x+59,scoreX=t?x+20:x+112
  box(logoX-15,14,30,30,'#f5f3e9');fitTeamMark(id,logoX,29,26,26)
  box(t?x:x+92,12,40,35,'#18222b')
  txt(a[4],nameX,a[4].length>4?24:22,a[4].length>4?1:2,col)
  txt(score[t],scoreX,19,score[t]>=100?2:3,white)
  box(x,46,132,2,a[2])
  if(!tip&&owner.t===t)box(t?x+41:x+34,47,49,2,gold)
 }
 box(278,12,84,35,'#101923')
 txt((half===1?'1ST':half===2?'2ND':rules==='nba'&&half===3?'3RD':rules==='nba'&&half===4?'4TH':'OT'),320,14,1,'#c1c9ce')
 txt(Math.floor(Math.ceil(gameClock)/60)+':'+String(Math.ceil(gameClock)%60).padStart(2,'0'),320,23,2,white)
 txt('SC '+Math.ceil(clock),320,39,1,clock<5?'#ff6747':gold)
 if(ttl>0&&toast&&hold===null&&meterLife<=0){box(252,57,136,17,ink);txt(toast,320,62,1,toast==='PERFECT!'?mint:gold)}
 for(let i=0;i<2;i++){
 let x=i?458:182
 box(x-45,52,90,13,ink);txt('F '+fouls[i]+(bonusState(i)?' '+bonusState(i):''),x,55,1,gold)
 }
 if(shotFeedback&&!dead&&!throwIn&&time-shotFeedback.at<2.35){
  const f=shotFeedback,name=f.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 .'-]/g,'').slice(0,26)
  const parts=[{text:name,color:white},{text:f.contest+'% CONTEST',color:f.contest>=60?'#ff776c':f.contest>=30?'#ffd36a':'#8df2a1'},{text:f.make+'% MAKE',color:f.make>=65?'#8df2a1':f.make>=35?'#ffd36a':'#ff8c82'}]
  const width=parts.reduce((n,p)=>n+p.text.length*6,0)+(parts.length-1)*12
  let x=320-width/2
  for(const part of parts){const center=x+(part.text.length*6-1)/2;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])txt(part.text,center+dx,71+dy,1,'#101010');txt(part.text,center,71,1,part.color);x+=part.text.length*6+12}

 }
 if(!dead&&(throwIn||free)&&hold===null){
 box(215,53,210,14,ink)
 txt(throwIn?((owner.t?'CPU INBOUND':'PASS 1-4')+'   '+Math.ceil(throwIn.time)):((free.front?'1 AND 1   ':'FREE THROW   '+free.n+' LEFT   ')+Math.max(0,Math.ceil(free.time))),320,56,1,gold)
 }
 if(dead){
 box(146,65,348,16,ink)
 let award=dead.front?'1 AND 1':dead.shots?dead.shots+' FT':teams[dead.t?away:home][4]+' BALL'
 let lineText=dead.label+'   '+(dead.detail?dead.detail+'   ':'')+award
 txt(lineText,320,69,1,gold)
 if(typeof perspectiveOn==='function'&&perspectiveOn()){const pt=cameraProject(dead.x,dead.y);oval(pt.x,pt.y,10*pt.s,6*pt.s,orange,2)}else oval(dead.x,dead.y,10,6,orange,2)
 }

 if(state!=='play'){
 box(0,0,640,360,'#080b13d9')
 txt(state==='pause'?'PAUSED':score[0]>score[1]?'YOU WIN!':'YOU LOSE',320,87,5,gold,5,true)
 txt(state==='pause'?((matchPeriodLength/60)+' MINUTE '+(rules==='nba'?'QUARTERS':'HALVES')):'FIELD GOALS  '+stats[0].join('/')+'    CPU  '+stats[1].join('/'),320,142,1)
 if(state==='pause'&&typeof currentBandTitle==='function'&&currentBandTitle())txt(('BAND: '+currentBandTitle()).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9 .!:/()-]/g,'').slice(0,90),320,155,1,'#d7deea')
 button(state==='pause'?'RESUME':'REMATCH',172,150,true);button('MAIN MENU',215,150,false)
 txt('DEFENSE  '+teams[home][4]+' '+plans[owner.t?scheme:1]+'   /   '+teams[away][4]+' '+plans[owner.t?1:scheme],320,267,1,gold)
 txt('SETTINGS   /   T OR GAMEPAD Y',320,284,1,white)
 button('AUTO SWITCH '+(autoSwitch?'ON':'OFF'),300,214,true)
 }
}
function toggle(){if(state==='play')mode('pause');else if(state==='pause')mode('play');syncTimeout()}
function cycle(i,d){
 let n=league?schools.length:30,base=league?30:0
 if(i){do away=base+(away-base+d+n)%n;while(away===home)}
 else{do home=base+(home-base+d+n)%n;while(home===away)}
 menuRefresh();tone(420,.1,680)
}
canvas.onpointermove=e=>{let r=canvas.getBoundingClientRect();uiPointer={x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*360/r.height}}
canvas.onpointerleave=()=>{uiPointer=null}
canvas.onpointerdown=e=>{
 if(introLeft>0&&state==='play'){introLeft=0;return}
 if(window.gameReplay?.isActive())return
 if(halftimeLeft>0&&state==='play')return
 if(timeoutLeft>0&&state==='play'){endTimeout();return}
 wake();let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*360/r.height
 if(help){instructions();return}
 if(state==='menu'){return
 }else if(state!=='play'&&Math.abs(x-320)<109){
 if(y>=295&&y<=334)changeSwitch()
 if(y>165&&y<207)state==='pause'?toggle():start()
 if(y>210&&y<251)mode('menu')
 }else if(tip)tapTip();else if(ready()&&!owner.t&&!flight){let p=typeof perspectiveOn==='function'&&perspectiveOn()?cameraClick(x,y):nearest(side(0),{x,y:y+18});if(p&&p!==owner&&((typeof perspectiveOn==='function'&&perspectiveOn())||dist(p,{x,y:y+18})<26))launch(p)}
}
onkeydown=e=>{
 if(introLeft>0&&state==='play'&&!e.repeat){introLeft=0;e.preventDefault();return}
 if(window.gameReplay?.isActive())return
 if(halftimeLeft>0&&state==='play'){if(e.target?.id!=='skipHalftimeButton'||!['Enter','Space'].includes(e.code))e.preventDefault();return}
 if(state==='menu'&&typeof menuSide!=='undefined'&&menuSide){if(e.code==='Escape'){e.preventDefault();closeMenuSide()}return}
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return
 if(state==='menu'&&!help){
 if(page==='intro'){e.preventDefault();showPage('front');return}
 if(e.repeat)return
 if(e.code==='Escape'){showPage(page==='front'?'intro':'front');return}
 if(page!=='exhibition'){
 if(['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();navigateMenu(e.code==='ArrowUp'?-1:1)}
 if(e.code==='Enter'||e.code==='Space'){e.preventDefault();activateMenu()}
 return
 }
 }
 if(state==='menu'&&e.target?.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.code;if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 wake();padMode=false;keys[k]=1
 if(k==='KeyH'||help){instructions();return}

 if(state==='play'&&k==='KeyK'&&typeof cycleCamera==='function'){cycleCamera();return}
 if(state==='play'&&k==='KeyT'){callTimeout();return}
 if(timeoutLeft&&state==='play'){if(k==='Escape'||k==='Enter'||k==='Space')endTimeout();return}
 if(state==='pause'&&k==='KeyT')changeSwitch()
 else if(k==='Escape'||k==='KeyP')toggle()
 else if(state==='menu'){
 if(k==='Enter'||k==='Space')start();if(k==='Tab')return
 if(k==='ArrowLeft'||k==='ArrowRight')cycle(0,k==='ArrowLeft'?-1:1)
 if(k==='ArrowUp'||k==='ArrowDown')cycle(1,k==='ArrowUp'?-1:1)
 }else if(state==='play'){
 if(tip){if(k==='Space'||k==='KeyE')tapTip();return}
 if(k==='Space'){if(owner.t)press();else finish(e.shiftKey?'drive':'standing')}
 if(k==='KeyE'&&!owner.t){
 if(e.shiftKey&&!free&&(axis()[0]>.1||owner.vx>35))finish('layup')
 else press()
 }
 if(k==='KeyQ')pass()
 if(['KeyZ','KeyX','KeyC'].includes(k))moveKey(k[3])
 if(/^(Digit|Numpad)[1-4]$/.test(k)&&ready()&&!owner.t&&!flight)launch(receivers[Number(k.slice(-1))-1])
 if(k==='KeyV'){
  if(owner.t&&ready()){focus.vx=focus.vy=0;say('TAKE CHARGE',.6)}
  else if(!owner.t&&ready()){
   const recent=performance.now()-lastMove<420&&/[ZXC]$/.test(sequence),held=keys.KeyZ||keys.KeyX||keys.KeyC
   if(recent||held){const stepback=!!keys.KeyX||recent&&sequence.endsWith('X');dribble(stepback?4:3);sequence='';lastMove=0;if(stepback)say('CROSS STEPBACK',.45)}
   else{clearTimeout(screenIntent);screenIntent=setTimeout(()=>{screenIntent=0;if(state==='play'&&owner&&!owner.t)callScreen()},130)}
  }
 }
 if(k==='KeyR'&&(owner.t||looseBall))steal()
 if(k==='KeyG'&&looseBall)steal();else if(k==='KeyG'&&owner.t)grab(focus);else if(k==='KeyG'&&ready()&&!flight&&!free&&!throwIn){if(gather){stopBall(1,'DOUBLE DRIBBLE',owner.x,338)}else{gather={p:owner,x:owner.x,y:owner.y,steps:0,travel:0};say('BALL GATHERED',.65)}}
 }
 else if(k==='Enter')state==='pause'?toggle():start()
}
onkeyup=e=>{delete keys[e.code];if(e.code==='KeyE')release()}
onblur=()=>{if(state==='play')toggle()}
$('timeout').onclick=()=>{wake();callTimeout()}
$('defenseSelect').onchange=()=>{
 if(!timeoutLeft)return
 userDefense=Number($('defenseSelect').value)
 if(owner?.t)scheme=userDefense>=0?userDefense:schemeFor(0)
}
for(let i=0;i<5;i++)$('sub'+i).onclick=()=>{
 if(!timeoutLeft)return
 const p=side(0)[i];swapRoster(p)
 refreshCoach()
}
$('coachResume').onclick=endTimeout

$('pause').onclick=toggle
$('waves').style.display=muted?'none':''
$('sound').onclick=()=>{wake();muted=!muted;try{localStorage.setItem('rbbl.muted',String(muted))}catch{};band.muted=muted;muteArenaCues();if(state!=='menu')mix();$('waves').style.display=muted?'none':'';tone(550)}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('guide').onclick=instructions
for(let [id,n] of Object.entries({screen:4,cross:1,back:6,jump:3}))$(id).onpointerdown=()=>action(n)
 $('dash').onpointerdown=e=>{touchSprint=true;$('dash').setPointerCapture?.(e.pointerId);action(7)}
 $('dash').onpointerup=$('dash').onpointercancel=$('dash').onlostpointercapture=()=>{touchSprint=false}
$('spin').onpointerdown=e=>{
 if(!owner.t){dribble(2);return}
 $('spin').setPointerCapture(e.pointerId);touchGuard=true
}
$('spin').onlostpointercapture=()=>{touchGuard=false}
// Keep each thumb attached to its own control until release or system cancellation.
for(let id of ['pass','shoot','stick']){
 const el=$(id)
 let active=null
 function drag(e){
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1
  const d=Math.hypot(x,y),gain=d<.11?0:Math.min(1,(d-.11)/.58)/d
  joy=[x*gain,y*gain];el.firstChild.style.transform='translate('+joy[0]*68+'%,'+joy[1]*68+'%)'
 }
 el.onpointerdown=e=>{
  if(active!==null||state!=='play'||timeoutLeft>0||halftimeLeft>0)return
  active=e.pointerId;el.setPointerCapture(e.pointerId)
  if(id==='stick')drag(e)
  else if(id==='pass')pass()
  else if(touchSprint&&!tip&&!free&&!owner.t&&dist(owner,rim(0))<=80)finish('layup')
  else press()
 }
 el.onpointermove=e=>{if(id==='stick'&&active===e.pointerId)drag(e)}
 function stop(e,cancel){
  if(active!==e.pointerId)return
  active=null
  if(id==='shoot'){if(cancel){hold=null;meterLife=0;shotChallenger=null}else release()}
  if(id==='stick'){joy=[0,0];el.firstChild.style.transform=''}
 }
 el.onpointerup=e=>stop(e,false)
 el.onpointercancel=el.onlostpointercapture=e=>stop(e,true)
}
if(typeof window!=='undefined'&&document.documentElement&&typeof window.addEventListener==='function'){
 const fitScreen=()=>{
  const viewport=window.visualViewport
  if(viewport?.scale && Math.abs(viewport.scale-1)>.02)return
  const height=Math.floor(viewport?.height||window.innerHeight)
  if(height>0)document.documentElement.style.setProperty('--viewH',height+'px')
 }
 const refit=()=>{fitScreen();requestAnimationFrame(fitScreen)}
 fitScreen()
 window.visualViewport?.addEventListener('resize',refit)
 for(const ev of ['resize','pageshow','orientationchange'])window.addEventListener(ev,refit)
 document.addEventListener('fullscreenchange',refit)
}
addEventListener('blur',()=>{
 touchSprint=touchGuard=false;chargeTouch=0;keys={};joy=[0,0];$('stick').firstChild.style.transform=''
 if(state==='play'&&!window.gameReplay?.isActive()&&!halftimeLeft&&!timeoutLeft)toggle()
})
let last=performance.now()
function frame(now){
 if(typeof syncBand!=='function'){requestAnimationFrame(frame);return}
 try{
 if(!window.arcadeCommunity?.isOpen())pollPad()
 let dt=clamp((now-last)/1000,0,.25);last=now
 if(window.gameReplay?.isActive()&&state==='play'){if(window.gameReplay.draw(dt)){requestAnimationFrame(frame);return}dt=0}
 time+=dt
 if(halftimeLeft>0&&state==='play'){if(halftimeTransition>0)halftimeTransition=Math.max(0,halftimeTransition-dt);else{halftimeLeft=Math.max(0,halftimeLeft-dt);if(!halftimeLeft)skipHalftime()}dt=0}
 while(state==='play'&&dt>0){let tick=Math.min(dt,1/60);update(tick);dt-=tick}
 if(state==='play'){window.gameReplay?.capture();window.gameReplay?.begin()}
 syncBand();document.body.classList.toggle('arena-intro',state==='play'&&introLeft>0);document.body.classList.toggle('halftime-show',state==='play'&&halftimeLeft>0);$('skipHalftimeButton').hidden=!(state==='play'&&halftimeLeft>0);if(state==='menu')menu();else game();if(help)guide();syncTimeout();if(state==='play'&&crowd&&!muted){let target=(timeoutLeft||halftimeLeft)?.36:time<crowdWildUntil?1:time<crowdBoostUntil?.78:(owner?.t?.54:.46)+Math.sin(time*1.6)*.045;crowd.volume=clamp(crowd.volume+(target-crowd.volume)*(time<crowdWildUntil?.22:.045),0,1)}
 }catch(err){console.error('Arcade Hoops game loop recovered',err);if(state==='play'){hold=null;combo=null;pick=null;throwIn=null;free=null;flight=null;contact=0;say('PLAY RESUMED',1)}last=performance.now()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
