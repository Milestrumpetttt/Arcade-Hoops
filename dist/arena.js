teams.push(...schools)
schools.forEach((a,i)=>styles.push({...styles[i%30],base:a[3],trim:a[2]===a[3]?white:a[2]}))
const band=new Audio(), shared=[92,134,137,166,111,120,125,129,151,164,165,167], tabs=[$('nba'),$('college')], choices=[[0,1],[101,231]]
const bandTrackTitles=["Hail New Mexico","Spartan Fight Song","Hail the Utah Aggies","Victory March","Hurricane Fight Song","Southern Miss to the Top","Eagles Fight Song","Fight Mass","U of Toledo","Forward Falcons","WMU Fight Song","Nevada Fight Song","Fight Temple Fight","Old Dominion University","MNSU Fight Song","Huskie Fight Song","Rice Fight Song","USF Fight Song","Trojans One and All","ASU Loyalty Song","SDSU Fight Song","The ULM Fight Song","Louisiana Tech Fight Song (Fight for Old Red & Blue)","Go FIU (Fight Song)","Fight Panthers","Win With The Rebels","The Cavalier Song","FAU Fight Song","Stand Up And Cheer","Go Tigers Go!","Sons of California","Fight Varsity","Akron Fight Song (Blue & Gold)","Miami March Song","MTSU Fight Song","UConn Husky","Kent State Fight Song","Fight","Central Fight Song","Stand Up And Cheer Ohio","Demon Deacon Joy","Fan The Flames","Down the Field","All Hail to Washington State","UTSA Fight Song","The Charlotte 49ers Fight Song","Fight Team Fight","El Paso Fight","Go! U Northwestern Go","Fight","Fight!","Ragin' Cajuns Fight Song","Fight Song","Go Bobcats","O’ Here’s To Wake Forest","Sons of Westwood","South!","Hail Purdue","E.C. Victory","Every True Son","for Boston","Maryland Fight Song","Iowa State Fights (ISU Fights)","Ragtime Cowboy Joe","KSU Fight Song","Cougar Fight Song","Cheer for Cincinnati","UAB Fight Song","Peruna Sequence","SHSU Fight Song","The Cougar Song","Hail To Old O.S.U.","Sons of Marshall","Fight for California","Baylor Fight Song","Washington State University Fight Song","Fight On Rams (CSU Fight Song)","Hi-Hi-y-ike-us","The Bells Must Ring","North Texas Fight Song","Come Join The Band","Tulane Fight Song","Hail State","Go State!","Fight U of L","Oskee Wow-Wow","Co-Ed","On U of K","The Chant","We're the Chanticleers (CCU Fight Song)","North Carolina State Fight Song","Wildcat Victory","Rock and Roll, pt. 2 (The Hey Song)","Our Indiana","Minnesota Rouser","Hail to Pitt","Hail West Virginia","Orange & Blue","Tech Triumph","Notre Dame!","TCU Fight Song","University of North Carolina Chapel Hill, I’m A Tar Heel Born - Hark The Sound","I'm a Jayhawk","The U.S. Air Force Song","Ride 'em Cowboys","Little Bow","James Madison University Fight Song","Noble Men of Kyle","Charge On (UCF Fight Song)","Iowa Fight Song","Utah Man","First Down","JSU Fight Song","Bandits","Fight Raiders Fight","Waving Song","Wabash Cannonball","Maroon and Gold","Geaux Tigers","Fight for CU","Hockey Cheer","Bow Down To Washington","Arkansas Fight Song","Dear Old Nebraska U (There Is No Place Like Nebraska)","Brave Old Army Team","Dynamite (When Vandy Starts To Fight)","Rebel March (Forward Rebels)","Step To The Rear","Mighty Bruins Theme","First Down Cheer","Ramblin' Wreck From Georgia Tech","Let's Go Blue (Version 2)","Let's Go Blue (Version 1)","Victory for MSU","Trombone Cheer","Wisconsin","War Eagle","Eat Em Up","University of Miami Fight Song","Anchors Aweigh","FSU Fight Song","Victory Clog","Roll Tide Roll","Fight On!","State!","The Orange and Blue","Fight For LSU","Tiger Rag","Boomer Sooner","Aggie War Hymn","Tribute To Troy","First Down","Tiger Rag","War Chant","Across the Field","Notre Dame Victory March","Go Gators","The Victors","Mighty Oregon","Yea Alabama","Buckeye Battle Cry","Rocky Top","Glory!","Texas Fight","Mars","Third Down","Talkin' Out Of The Side Of Your Neck","Dies Irae"]
let bandTrackId=-1
function currentBandTitle(){return bandActive&&!band.ended?(bandTrackTitles[bandTrackId]||'Band track '+(bandTrackId+1)):''}
let bandTeam=-1,crowd,league=0,preferredLeague=0,bandRotation={}
let setupArenaKey='',menuSide='',uniformTeam=-1,uniformDefault=0,uniformPart='jersey',uniformPreviewIndex=0,uniformPreviewRoster=[],uniformFace=1
let bandScene='',bandScenePlay=false,scoreCues=0,bandActive=false
let favoriteTeam=-1,favoriteDefault=false
try{const f=JSON.parse(localStorage.getItem('rbbl.favoriteTeam')||'null');if(f&&Number.isInteger(f.team)&&f.team>=0&&f.team<teams.length){favoriteTeam=f.team;favoriteDefault=!!f.default}}catch{}
function saveFavorite(){try{localStorage.setItem('rbbl.favoriteTeam',JSON.stringify({team:favoriteTeam,default:favoriteDefault}))}catch{}}
function themeColor(id){const a=teams[id]||teams[0],primary=a[3];return /^#[0-9a-f]{6}$/i.test(primary)?primary:'#ffd168'}
function applyTeamTheme(id){
 const color=themeColor(id),n=parseInt(color.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255
 // WCAG-style contrast choice for team colors.
 const l=[r,g,b].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),light=.2126*l[0]+.7152*l[1]+.0722*l[2]
 $('lobby').style.setProperty('--team-accent',color);$('lobby').style.setProperty('--team-text',light>.179?'#111111':'#ffffff')
 $('lobby').style.setProperty('--away-accent',themeColor(away))
}
const favoriteSelect=$('favoriteTeam')
for(const [label,start,end] of [['NBA',0,30],['COLLEGE',30,teams.length]]){
 const group=document.createElement('optgroup');group.label=label
 for(let i=start;i<end;i++){const option=document.createElement('option');option.value=String(i);option.textContent=teams[i][0]+' '+teams[i][1];group.append(option)}
 favoriteSelect.append(group)
}
favoriteSelect.value=String(favoriteTeam>=0?favoriteTeam:101)
$('favoriteDefault').checked=favoriteDefault
favoriteSelect.onchange=()=>{favoriteTeam=Number(favoriteSelect.value);saveFavorite();applyTeamTheme(favoriteTeam);if(favoriteDefault)setFavoriteDefault()}
$('favoriteDefault').onchange=()=>{favoriteTeam=Number(favoriteSelect.value);favoriteDefault=$('favoriteDefault').checked;saveFavorite();if(favoriteDefault)setFavoriteDefault();else applyTeamTheme(home)}
function setFavoriteDefault(){
 const l=favoriteTeam>=30?1:0;league=l;preferredLeague=l
 if(choices[l][1]===favoriteTeam)choices[l][1]=choices[l][0]===favoriteTeam?(l?30:0):choices[l][0]
 if(choices[l][1]===favoriteTeam)choices[l][1]=l?31:1
 choices[l][0]=favoriteTeam
 switchLeague(l)
}
const ballStyles=['CLASSIC','COLOR PANELS','DIAMOND','PINWHEEL','SWIRL']
const ballColors=['ORANGE','RED WHITE BLUE','RED BLACK','ROYAL BLUE','PURPLE GOLD','FOREST GREEN','IVORY','BLACK GOLD','YELLOW','PINK TEAL']
const ballPickers=['ballSetting','ballLobby'].map(id=>$(id))
function syncBallPickers(){
 const name=ballColors[Math.floor(ballPattern/5)]+' / '+ballStyles[ballPattern%5]
 for(const picker of ballPickers){
  picker.querySelector('.ball-selected-name').textContent=name
  picker.querySelectorAll('.ball-grid button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===ballPattern)))
 }
}
function makeBallPreview(index){
 const preview=document.createElement('canvas');preview.width=48;preview.height=48;preview.setAttribute('aria-hidden','true')
 const previousContext=c,previousPattern=ballPattern
 try{c=preview.getContext('2d');c.imageSmoothingEnabled=false;ballPattern=index;ball(24,23,17)}finally{c=previousContext;ballPattern=previousPattern}
 return preview
}
for(const picker of ballPickers){
 const grid=picker.querySelector('.ball-grid')
 for(let i=0;i<50;i++){
  const name=ballColors[Math.floor(i/5)]+' / '+ballStyles[i%5],option=document.createElement('button')
  option.type='button';option.setAttribute('aria-label',name);option.title=name;option.append(makeBallPreview(i))
  option.addEventListener('click',()=>{ballPattern=i;try{localStorage.setItem('rbbl.ballPattern',String(i))}catch{};syncBallPickers()
   if(picker.id==='ballLobby'&&window.matchMedia?.('(pointer:coarse),(max-width:799px),(max-height:540px),(display-mode:standalone)').matches){
    picker.open=false
    picker.querySelector('summary')?.focus({preventScroll:true})
   }
  })
  grid.append(option)
 }
}
syncBallPickers()

function restoreMatchup(){
 try{
  const saved=JSON.parse(localStorage.getItem('rbbl.matchups')||'null')
  if(!saved)return
  for(let l=0;l<2;l++){
   const pair=saved.choices?.[l]
   if(Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(i=>Number.isInteger(i)&&i>=0&&i<teams.length&&(i>=30)===(l===1)))choices[l]=pair.slice()
  }
  if(saved.league===0||saved.league===1)league=saved.league
 }catch{}
}
function saveMatchup(){
 try{localStorage.setItem('rbbl.matchups',JSON.stringify({league:preferredLeague,choices}))}catch{}
}
function nextBandTrack(i){
 const team=teams[i],own=team[4]==='MD'?[61,92]:(team[6]||[])
 const rot=bandRotation[i]??={turn:0,school:0,neutral:0,queue:[],last:-1,showTurn:0}
 const halftime=bandScene==='halftime',turn=rot.turn++
 const pool=shared.filter(n=>!own.includes(n))
 let next
 // Halftime is a concert: mostly varied shareable arrangements, occasionally
 // the home tune. Normal stoppages alternate repertoire and stadium tunes.
 const schoolCue=own.length&&(halftime?rot.showTurn++%5===4:turn%3===0)
 if(schoolCue)next=own[rot.school++%own.length]
 else{
  if(!rot.queue.length){
   rot.queue=(pool.length?pool:shared).slice()
   for(let j=rot.queue.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[rot.queue[j],rot.queue[k]]=[rot.queue[k],rot.queue[j]]}
   if(rot.queue.length>1&&rot.queue[0]===rot.last)[rot.queue[0],rot.queue[1]]=[rot.queue[1],rot.queue[0]]
  }
  next=rot.queue.shift()
 }
 if(next===rot.last&&pool.length>1){const alt=rot.queue.findIndex(n=>n!==rot.last);if(alt>=0){rot.queue.push(next);next=rot.queue.splice(alt,1)[0]}else next=pool.find(n=>n!==rot.last)}
 rot.last=next;return next
}
function playBand(i){
 if(i<30)return
 // Never replace a performance already underway in the same match.
 if((state==='play'||state==='pause'||state==='end')&&bandActive&&bandTeam===i&&!band.ended)return
 bandTeam=i;bandTrackId=nextBandTrack(i);band.src='band/'+bandTrackId+'.mp3'
 band.volume=.42;band.muted=muted;bandActive=true
 const src=band.src
 band.play().catch(()=>{if(band.src===src&&band.paused)bandActive=false})
}
function resetBandGame(){
 bandScene='';bandScenePlay=false;scoreCues=0;bandActive=false;bandTeam=-1;bandTrackId=-1;delete bandRotation[home]
}
function syncBand(){
 if(state==='pause')return
 let scene=''
 if(state==='play'&&league){
  if(halftimeLeft>0&&!halftimeTransition)scene='halftime'
  else if(timeoutLeft>0)scene='timeout'
  else if(introLeft>0||tip&&tip.time<0)scene='pregame'
  else if(!tip&&!flight&&!free&&!looseBall&&!pendingFoul){
   if(runningMade&&(lock>0||dead||throwIn))scene='score'
   else if(dead||throwIn)scene='dead'
  }
 }
 if(scene===bandScene)return
 bandScene=scene
 // Only begin new songs on eligible occasions. A song that has already
 // started keeps playing through every possession and stoppage to its end.
 bandScenePlay=!!scene&&(scene!=='score'||(++scoreCues%2===1))
 if(bandScenePlay&&!bandActive)playBand(home)
}
band.onended=()=>{
 bandActive=false
 if((state==='play'||state==='pause')&&bandScenePlay&&league)playBand(home)
 else $('listen').textContent='▶ BAND'
}
function fans(){
 if(crowd)return
 crowd=new Audio()
 crowd.src='crowd.mp3';crowd.loop=true;crowd.volume=.85
}
function crowdMix(){
 if(!crowd)return
 crowd.muted=muted
 if(state==='play')crowd.play().catch(()=>{})
 else crowd.pause()
}
function mix(){
 band.muted=muted
 crowdMix()
 if(state==='menu'){band.pause();bandActive=false;$('listen').textContent='▶ BAND'}
}
function imgURL(i){return i<30?'logos/'+ids[i]+'.svg':'schools/'+teams[i][5]+'.png'}
function drawMatchPreview(t){
 const team=t?away:home,a=teams[team],key=t?'away':'home',kit=teamUniform(t),lineup=buildLineup(t)
 const card=$(key+'Card'),canvas=$(key+'Preview'),preset=$(key+'Preset')
 card.style.setProperty('--team',a[3]);card.style.setProperty('--teamlight',a[2])
 $(key+'Watermark').src=imgURL(team)
 $(key+'Starter').textContent='#'+lineup[0][0].number+'  '+lineup[0][0].name.toUpperCase()
 preset.querySelector('i').style.background=kit.jersey;preset.querySelector('span').textContent=kit.name
 renderUniformPlayer(canvas,t,0,lineup,t?-1:1)
}
function cycleMatchKit(t){
 const team=t?away:home,kit=teamUniform(t),saved=uniformSelections[team]??={}
 saved.slot=(kit.slot+1)%4;saveUniforms();drawMatchPreview(t)
 if(menuSide==='uniformPanel'&&uniformTeam===team)uniformEditor()
}
function refreshSetupArena(){
 const key=home+':'+away+':'+crowdTheme
 if(key===setupArenaKey)return
 setupArenaKey=key
 renderSetupArena($('setupArena'));$('venueName').textContent=currentVenue()[0].toUpperCase()
 const mark=marks[home]
 if(mark&&!mark.complete&&typeof mark.addEventListener==='function'){
  const expected=home;mark.addEventListener('load',()=>{if(home===expected&&state==='menu'&&!$('exhibition').hidden){setupArenaKey='';refreshSetupArena()}},{once:true})
 }
}
function menuRefresh(){
 tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===league))
 $('listen').hidden=!league
 ;[home,away].forEach((id,i)=>{
 let b=$(i?'visitor':'host'),a=teams[id]
 b.style.borderBottomColor=a[2];b.querySelector('strong').textContent=a[0];b.querySelector('small').textContent=a[1]
 b.querySelector('img').src=imgURL(id)
 if(!marks[id]){marks[id]=new Image();marks[id].src=imgURL(id)}
 drawMatchPreview(i)
 })
 choices[league]=[home,away];saveMatchup();applyTeamTheme(home);if(!$('exhibition').hidden)refreshSetupArena()
 $('notice').textContent=league?(teams[home][6].length?'HOME BAND  /  '+teams[home][6].length+' TRACK'+(teams[home][6].length===1?'':'S'):'SHARED PEP BAND'):'30 TEAMS   /   PRO BASKETBALL'
}
function switchLeague(i){
 if(i!==0&&i!==1)return
 preferredLeague=i
 if(menuSide)closeMenuSide()
 band.pause();bandActive=false;$('listen').textContent='▶ BAND';league=i;[home,away]=choices[i];$('rules').value=i?'ncaa':'nba';menuRefresh()
}
function selectTeam(i){
 if(picking){if(i===home)home=away;away=i}else{if(i===away)away=home;home=i}
 band.pause();bandActive=false;$('listen').textContent='▶ BAND';menuRefresh();closeMenuSide()
}
function results(){
 let q=$('query').value.trim().toUpperCase(),list=$('list');list.replaceChildren()
 teams.forEach((a,i)=>{
 if((i>=30)!==!!league||![a[0]+' '+a[1],a[4],a[4]==='UNM'?'UNIVERSITY OF NEW MEXICO':a[4]==='MD'?'UNIVERSITY OF MARYLAND':''].join(' ').includes(q)||$('musicOnly').checked&&league&&!a[6].length)return
 let el=document.createElement('button');el.innerHTML='<img loading="lazy" alt=""><span></span><b></b>'
 el.firstChild.src=imgURL(i);el.children[1].textContent=a[0]+' '+a[1];el.lastChild.textContent=a[6]?.length?'♫':''
 if(i===(picking?away:home))el.setAttribute('aria-current','true');el.onclick=()=>selectTeam(i);list.append(el)
 })
 if(!list.childElementCount)list.textContent='No teams found. Try a different search.'
 list.scrollTop=0
}
function choose(i){
 picking=i;$('query').value='';$('musicOnly').checked=false;$('filter').hidden=!league
 $('chooseTitle').textContent=(i?'AWAY':'HOME')+'  /  '+(league?'D1 COLLEGE':'NBA')
 openMenuSide('picker');results();if(!window.matchMedia?.('(pointer:coarse)').matches)$('query').focus()
}
$('close').onclick=()=>closeMenuSide()
$('query').oninput=results;$('musicOnly').onchange=results
$('host').onclick=()=>choose(0);$('visitor').onclick=()=>choose(1)
$('homePreset').onclick=()=>cycleMatchKit(0);$('awayPreset').onclick=()=>cycleMatchKit(1)
$('homeRoster').onclick=()=>openRoster(0);$('awayRoster').onclick=()=>openRoster(1)
$('rosterDone').onclick=closeMenuSide
$('listen').onclick=()=>{
 if(!band.paused){band.pause();bandActive=false;$('listen').textContent='▶ BAND';return}
 muted=false;$('waves').style.display='';playBand(home);$('listen').textContent='Ⅱ BAND'
}
tabs.forEach((b,i)=>b.onclick=()=>switchLeague(i))
$('play').onclick=()=>{difficulty=$('difficulty').selectedIndex;rules=$('rules').value==='ncaa'?'ncaa':'nba';wake();start()}
$('how').onclick=()=>{closeMenuSide();instructions()}
restoreMatchup();preferredLeague=league;if(favoriteDefault&&favoriteTeam>=0)setFavoriteDefault();else switchLeague(league)
try{const saved=localStorage.getItem('rbbl.difficulty');if(saved!==null&&/^[0-3]$/.test(saved))$('difficulty').selectedIndex=Number(saved)}catch{}
$('difficulty').addEventListener('change',()=>{try{localStorage.setItem('rbbl.difficulty',String($('difficulty').selectedIndex))}catch{}})
let page='intro'
function showPage(next){
 const changed=page!==next;closeMenuSide();page=next
 band.pause();bandActive=false;$('listen').textContent='▶ BAND'
 $('lobby').classList.toggle('intro',page==='intro');$('lobby').classList.toggle('setup-screen',page==='exhibition')
 for(let name of ['front','exhibition','options','meterOptions','accountPage'])$(name).hidden=name!==page
 if(changed){$('match').scrollTop=0;$('ballLobby').open=false;$('panel').scrollTop=0;$('lobby').scrollTop=0}
 if(page==='exhibition'){drawMatchPreview(0);drawMatchPreview(1);refreshSetupArena()}
 if(page==='meterOptions')refreshMeter()
 if(page==='options'){
 applyTeamTheme(favoriteTeam>=0?favoriteTeam:home)
 $('auto').innerHTML='AUTO SWITCH <span>'+(autoSwitch?'ON':'OFF')+'</span>'
 $('audioBtn').innerHTML='SOUND <span>'+(muted?'OFF':'ON')+'</span>'
 $('crowdTheme').textContent='CROWD: '+({team:'TEAM COLORS',whiteout:'WHITEOUT',blackout:'BLACKOUT'})[crowdTheme]
 }
}
function navigateMenu(d){
 const items=Array.from($(page).querySelectorAll('button:enabled'))
 let i=items.indexOf(document.activeElement)
 items[i<0?0:(i+d+items.length)%items.length].focus()
}
function activateMenu(){
 const el=document.activeElement
 if($(page).contains(el)&&el.tagName==='BUTTON')el.click()
 else $(page).querySelector('button:enabled').click()
}
function reveal(){if(page==='intro'&&state==='menu')showPage('front')}
addEventListener('pointermove',reveal)
addEventListener('pointerdown',reveal)
$('lobby').addEventListener('click',reveal)
$('quick').onclick=()=>{wake();showPage('exhibition')}
$('exhibit').onclick=()=>showPage('exhibition')
$('settings').onclick=()=>showPage('options')
$('auto').onclick=()=>{changeSwitch();showPage('options')}
$('audioBtn').onclick=()=>{$('sound').click();showPage('options')}
$('crowdTheme').onclick=()=>{const themes=['team','whiteout','blackout'];crowdTheme=themes[(themes.indexOf(crowdTheme)+1)%themes.length];try{localStorage.setItem('rbbl.crowdTheme',crowdTheme)}catch{};showPage('options')}
$('keysBtn').onclick=()=>{closeMenuSide();instructions()}
$('return').onclick=$('backMenu').onclick=()=>showPage('front')
$('download').onclick=()=>location.assign('download.html')

$('meterSettings').onclick=()=>showPage('meterOptions')
$('meterDirection').onclick=()=>{meterDirection=meterDirection==='vertical'?'horizontal':'vertical';saveMeter();refreshMeter()}
$('meterReset').onclick=()=>{meterColors=meterDefaults.slice();saveMeter();refreshMeter()}
$('meterBack').onclick=()=>showPage('options')
for(let i=0;i<4;i++)$('meterColor'+i).oninput=e=>{let v=e.target.value.trim();if(!/^#[0-9a-f]{6}$/i.test(v))return;meterColors[i]=v;e.target.style.borderLeftColor=v;saveMeter();refreshMeterSwatch()}

$('meterSpeed').onclick=()=>{meterSpeed=(meterSpeed+1)%3;saveMeter();refreshMeter()}



// Exhibition side workspace. The team cards and Tip Off stay reachable.
function openMenuSide(name){
 menuSide=name
 if(name!=='picker')picking=-1
 if(name!=='uniformPanel')uniformTeam=-1
 $('menuSide').hidden=false
 $('picker').hidden=name!=='picker'
 $('uniformPanel').hidden=name!=='uniformPanel';$('rosterPanel').hidden=name!=='rosterPanel'
 $('lobby').classList.add('side-open');$('lobby').classList.toggle('uniform-open',name==='uniformPanel')
 $('menuSide').scrollTop=0
}
function closeMenuSide(){
 menuSide='';picking=-1;uniformTeam=-1
 $('menuSide').hidden=true;$('picker').hidden=true;$('uniformPanel').hidden=true;$('rosterPanel').hidden=true
 $('lobby').classList.remove('side-open','uniform-open')
}
function openRoster(t){
 const team=t?away:home,lineup=buildLineup(t),root=$('rosterRows')
 $('rosterLogo').src=imgURL(team);$('rosterTitle').textContent=teams[team][0]+' LINEUP'
 root.replaceChildren()
 function heading(label){const el=document.createElement('h3');el.className='roster-heading';el.textContent=label;root.append(el)}
 function row(r,position,slot=-1){
  const el=document.createElement('div');el.className='roster-row'
  for(const value of [position,'#'+(r.number||'–')]){const cell=document.createElement('span');cell.textContent=value;el.append(cell)}
  if(slot>=0){
   const select=document.createElement('select');select.className='lineup-select';select.setAttribute('aria-label','Starting '+position)
   ;(realRosters[team]||[]).forEach((base,i)=>{const raw=window.arcadeCommunity?.record(team,base,i)||base;const option=document.createElement('option');option.value=String(i);option.textContent=raw[0]+' · #'+raw[1];select.append(option)})
   select.value=String(r.idx)
   select.onchange=()=>{
    const next=Number(select.value),ids=lineup.map(pair=>pair[0].idx),previous=ids.indexOf(next)
    if(previous>=0&&previous!==slot)ids[previous]=ids[slot]
    ids[slot]=next
    if(new Set(ids).size!==5)return
    lineupSelections[team]=ids;saveLineups();drawMatchPreview(t);openRoster(t)
   }
   el.append(select)
  }else{const cell=document.createElement('span');cell.textContent=r.name;el.append(cell)}
  const height=document.createElement('span');height.textContent=Math.floor((r.height||78)/12)+"'"+((r.height||78)%12)+'"';el.append(height);root.append(el)
 }
 heading('STARTING FIVE');lineup.forEach((pair,i)=>row(pair[0],positions[i],i))
 const reset=document.createElement('button');reset.textContent='RESET STARTERS';reset.className='lineup-reset';reset.onclick=()=>{delete lineupSelections[team];saveLineups();drawMatchPreview(t);openRoster(t)};root.append(reset)
 heading('BENCH');lineup.forEach((pair,i)=>row(pair[1],positions[i]))
 extraRoster[t].forEach(r=>row(r,r.position||'–'))
 openMenuSide('rosterPanel')
}
function navigateSide(direction){
 const target=$(menuSide),items=Array.from(target.querySelectorAll('button:enabled,input:not([disabled]),select:not([disabled])'))
 if(!items.length)return
 const n=items.indexOf(document.activeElement)
 items[n<0?0:(n+direction+items.length)%items.length].focus()
}
function activateSide(){
 const el=document.activeElement
 if($(menuSide).contains(el)&&el.tagName==='BUTTON')el.click()
 else $(menuSide).querySelector('button:enabled')?.focus()
}
const uniformLabels={jersey:'JERSEY',shorts:'SHORTS',shoes:'SHOES + SOCKS'}
function uniformDraft(){
 const saved=uniformSelections[uniformTeam]??={}
 const active=uniformFor(uniformTeam,uniformDefault)
 saved.slot=active.slot;saved.edits??={};saved.edits[active.slot]??={}
 return saved.edits[active.slot]
}
function updateUniformParts(){
 if(uniformTeam<0)return
 const u=uniformFor(uniformTeam,uniformDefault)
 for(const field of uniformFields){
  const el=$('uniformPart'+field[0].toUpperCase()+field.slice(1))
  el.setAttribute('aria-pressed',String(field===uniformPart))
  el.querySelector('i').style.background=u[field]
  el.querySelector('code').textContent=u[field].toUpperCase()
 }
 const hex=u[uniformPart],n=parseInt(hex.slice(1),16),rgb=[n>>16&255,n>>8&255,n&255]
 $('uniformEditLabel').textContent=uniformLabels[uniformPart]+' COLOR'
 $('uniformHex').value=hex.toUpperCase()
 $('uniformSample').style.background=hex
 ;['R','G','B'].forEach((ch,i)=>{$('uniform'+ch).value=String(rgb[i]);$('uniform'+ch+'Val').textContent=String(rgb[i])})
 $('uniformName').textContent=u.name
 drawUniformPreview(u);drawMatchPreview(uniformDefault)
}
function drawUniformPreview(u){
 if(!uniformPreviewRoster.length)return
 const pair=uniformPreviewRoster[uniformPreviewIndex],r=pair[0],height=r.height||78
 const feet=Math.floor(height/12),inches=Math.round(height%12)
 $('uniformPlayerName').textContent=r.name
 $('uniformPlayerInfo').textContent='#'+(r.number??'—')+'  ·  '+positions[uniformPreviewIndex]+'  ·  '+feet+"'"+inches+'"'
 renderUniformPlayer($('uniformPreview'),uniformDefault,uniformPreviewIndex,uniformPreviewRoster,uniformFace)
}
function setUniformColor(hex){
 if(uniformTeam<0||!/^#[0-9a-f]{6}$/i.test(hex))return
 uniformDraft()[uniformPart]=hex.toLowerCase();saveUniforms();updateUniformParts()
}
function uniformPalette(){
 const a=teams[uniformTeam],kit=styles[uniformTeam]
 const all=[kit.base,kit.trim,a[2],a[3],...Array.from({length:4},(_,i)=>uniformPreset(uniformTeam,i).jersey),'#fffdf5','#171b23','#b4b7c0','#999999','#ffcc00','#e03a3e']
 const list=[...new Set(all.map(c=>c.toLowerCase()))].slice(0,12),root=$('uniformSwatches')
 if(!root.replaceChildren)return
 root.replaceChildren()
 root.style.setProperty('--swatch-count',String(list.length))
 for(const col of list){
  const b=document.createElement('button');b.style.background=col;b.title=col.toUpperCase();b.setAttribute('aria-label','Set '+col.toUpperCase());b.onclick=()=>setUniformColor(col);root.append(b)
 }
}
function refreshKitSlots(){
 const select=$('kitSaveSlot'),previous=Number(select.value)||0,sets=uniformSelections[uniformTeam]?.custom||[]
 select.replaceChildren()
 for(let i=0;i<5;i++){const o=document.createElement('option');o.value=String(i);o.textContent='SLOT '+(i+1)+(sets[i]?' • SAVED':' • EMPTY');select.append(o)}
 select.value=String(previous);$('kitLoad').disabled=!sets[previous]
}
$('kitSaveSlot').onchange=()=>refreshKitSlots()
$('kitSave').onclick=()=>{
 const item=uniformFor(uniformTeam,uniformDefault),saved=uniformSelections[uniformTeam]??={}
 saved.custom??=[];saved.custom[Number($('kitSaveSlot').value)]={slot:item.slot,jersey:item.jersey,shorts:item.shorts,shoes:item.shoes}
 saveUniforms();refreshKitSlots();$('kitSaveStatus').textContent='UNIFORM SAVED'
}
$('kitLoad').onclick=()=>{
 const saved=uniformSelections[uniformTeam]??={},item=saved.custom?.[Number($('kitSaveSlot').value)]
 if(!item)return
 saved.slot=item.slot;saved.edits??={};saved.edits[item.slot]={jersey:item.jersey,shorts:item.shorts,shoes:item.shoes}
 saveUniforms();uniformEditor();$('kitSaveStatus').textContent='UNIFORM LOADED'
}
function uniformEditor(){
 if(uniformTeam<0)return
 const u=uniformFor(uniformTeam,uniformDefault)
 $('uniformTitle').textContent=teams[uniformTeam][0]+' UNIFORMS'
 $('uniformTeamLogo').src=imgURL(uniformTeam)
 const accent=styles[uniformTeam].base;$('lobby').style.setProperty('--kit-accent',accent);$('lobby').style.setProperty('--kit-ink',arenaInk(accent))
 const presets=$('uniformPresets')
 if(presets.replaceChildren){
  presets.replaceChildren()
  for(let i=0;i<4;i++){
   const base=uniformPreset(uniformTeam,i),b=document.createElement('button'),swatch=document.createElement('i')
   swatch.style.background=base.jersey;b.append(swatch,base.name)
   b.setAttribute('aria-pressed',String(i===u.slot))
   b.onclick=()=>{const saved=uniformSelections[uniformTeam]??={};saved.slot=i;saveUniforms();uniformEditor()}
   presets.append(b)
  }
 }
 uniformPalette();updateUniformParts();refreshKitSlots()
}
function openUniform(t){
 uniformDefault=t?1:0;uniformTeam=t?away:home
 $('kitSaveStatus').textContent='';uniformPart='jersey';uniformPreviewIndex=0;uniformFace=t?-1:1;uniformPreviewRoster=buildLineup(uniformDefault)
 openMenuSide('uniformPanel');uniformEditor()
}
$('homeUniform').onclick=()=>openUniform(0);$('awayUniform').onclick=()=>openUniform(1)
$('uniformDone').onclick=closeMenuSide
$('turnPlayer').onclick=()=>{uniformFace*=-1;updateUniformParts()}
$('uniformPrev').onclick=()=>{uniformPreviewIndex=(uniformPreviewIndex+4)%5;updateUniformParts()}
$('uniformNext').onclick=()=>{uniformPreviewIndex=(uniformPreviewIndex+1)%5;updateUniformParts()}
for(const field of uniformFields)$('uniformPart'+field[0].toUpperCase()+field.slice(1)).onclick=()=>{uniformPart=field;updateUniformParts()}
$('uniformHex').oninput=e=>{
 let value=e.target.value.trim()
 if(/^[0-9a-f]{6}$/i.test(value))value='#'+value
 if(/^#[0-9a-f]{6}$/i.test(value))setUniformColor(value)
}
for(const ch of ['R','G','B'])$('uniform'+ch).oninput=()=>{
 const color='#'+['R','G','B'].map(k=>Number($('uniform'+k).value).toString(16).padStart(2,'0')).join('')
 setUniformColor(color)
}
$('uniformReset').onclick=()=>{
 if(uniformTeam<0)return
 const u=uniformFor(uniformTeam,uniformDefault),saved=uniformSelections[uniformTeam]??={}
 if(saved.edits)delete saved.edits[u.slot]
 saveUniforms();uniformEditor()
}

$('cameraSetting').onclick=$('cameraLobby').onclick=$('cameraToggle').onclick=cycleCamera
refreshCameraLabels()
