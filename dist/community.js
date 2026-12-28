/* Arcade Hoops Alpha 0.6: feedback, staff tools, and local testing. */
(()=>{
'use strict'
const endpoint='https://baheuzpiesrncxxfejhg.supabase.co/functions/v1/arcade-community'
const publicKey='sb_publishable_0axOszXJ-UphJmYSZrCbGw_Fklw-A1C'
const el=id=>document.getElementById(id), root=el('communityPage'), content=el('communityContent'), nav=el('communityNav')
const staffRoles=['owner','admin','tester']
let role='guest',displayName='Guest',userId=null,current='feedback',openedThread=null,staffView=false,renderVersion=0,localTest={},guestMemory='',resumeState=false,busy=false
let authEpoch=0
const staff=()=>staffRoles.includes(role),moderator=()=>role==='owner'||role==='admin'
const isOpen=()=>!root.hidden
const create=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
const button=(label,fn,cls)=>{const b=create('button',cls,label);b.type='button';b.onclick=fn;return b}
const append=(parent,...children)=>{parent.append(...children);return parent}
const card=(heading)=>append(create('section','community-card'),create('h3','',heading))
const note=(s)=>create('p','community-note',s)
const field=(parent,label,tag='input',props={})=>{const l=create('label','',label),n=create(tag);Object.assign(n,props);l.append(n);parent.append(l);return n}
const row=(...children)=>append(create('div','community-row'),...children)
const status=s=>{el('communityStatus').textContent=s||''}
const date=s=>{try{return new Date(s).toLocaleString([], {dateStyle:'short',timeStyle:'short'})}catch{return ''}}
const roleLabel=r=>({owner:'OWNER',admin:'ADMIN',tester:'TESTER',player:'PLAYER',guest:'GUEST'})[r]||'PLAYER'
function guestKey(){
 if(guestMemory)return guestMemory
 try{guestMemory=localStorage.getItem('arcadehoops.feedback.key')||''}catch{}
 if(!/^[a-f0-9]{64}$/.test(guestMemory)){
  guestMemory=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
  try{localStorage.setItem('arcadehoops.feedback.key',guestMemory)}catch{}
 }
 return guestMemory
}
async function api(action,data={}){
 const {data:session}=await accountClient.auth.getSession()
 const headers={'Content-Type':'application/json','apikey':publicKey}
 if(session.session?.access_token) headers.Authorization='Bearer '+session.session.access_token
 const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify({action,guestKey:guestKey(),...data})})
 const payload=await res.json()
 if(!res.ok)throw new Error(payload.error||'Could not connect to the community service.')
 return payload
}
async function task(fn){
 if(busy)return
 busy=true;status('Working…')
 try{await fn()}catch(e){status(e.message||'Please try again.')}finally{busy=false}
}
function selectedTest(){
 return staff()&&localTest&&typeof localTest==='object'?localTest:{}
}
function buildSwitch31(test){
 const active=staff()&&!!userId
 let link=el('buildSwitch31')
 if(!active){link?.remove();return}
 if(link)return
 link=button(test?'RETURN TO PUBLIC GAME':'OPEN TESTER BUILD',()=>{
  if(!staff()||!userId)return
  try{if(test)sessionStorage.setItem('arcadehoops.publicPreview','1');else sessionStorage.removeItem('arcadehoops.publicPreview')}catch{}
  location.assign(test?'/':'/tester/')
 })
 link.id='buildSwitch31'
 link.style.cssText='display:flex;align-items:center;justify-content:space-between;min-height:46px;width:100%;background:#ffbf52;color:#171825;text-shadow:none;touch-action:manipulation;white-space:normal'
 link.append(create('span','',test?'‹':'▶'))
 el('accountRank')?.after(link)
}
function refreshLauncher(){
 buildSwitch31(false)
 const launcher=el('communityLauncher'),settings=el('communityGameSettings')
 const gameState=typeof state==='string'?state:'menu'
 launcher.hidden=isOpen() || !staff()
 launcher.textContent=staff()?'STAFF PANEL · '+roleLabel(role):'FEEDBACK · ALPHA 0.6'
 settings.hidden=isOpen()||gameState!=='pause'
 if(el('settingsStaff'))el('settingsStaff').hidden=!staff()
 document.body.classList.toggle('limited-access',!staff())
 const badge=el('accountRank')
 if(badge){badge.hidden=role==='guest';badge.textContent=roleLabel(role)}
}
async function refreshRole(){
 const epoch=++authEpoch
 try{
  const {data}=await accountClient.auth.getSession(), id=data.session?.user?.id||null
  const info=await api('me')
  if(epoch!==authEpoch)return
  if(id!==userId||role!==info.role){
   localTest={};userId=id
   if(staffRoles.includes(info.role)&&id){try{localTest=JSON.parse(localStorage.getItem('arcadehoops.test.'+id)||'{}')||{}}catch{}}
  }
  role=info.role;displayName=info.name
 }catch{if(epoch!==authEpoch)return;role='guest';userId=null;localTest={};displayName='Guest'}
 refreshLauncher()
 if(isOpen()){el('communityIdentity').textContent='Alpha 0.6 · '+displayName+' · '+roleLabel(role)}
}
function saveTest(){if(!staff()||!userId)return;try{localStorage.setItem('arcadehoops.test.'+userId,JSON.stringify(localTest))}catch{}}
function open(tab){
 if(!isOpen()){
  resumeState=state==='play'
  if(resumeState)mode('pause')
  root.hidden=false;document.body.classList.add('community-open')
 }
 navigate(tab)
}
function close(){
 root.hidden=true;document.body.classList.remove('community-open');renderVersion++;openedThread=null
 if(resumeState&&state==='pause')mode('play')
 resumeState=false;refreshLauncher()
}
function tabs(){
 const items=staff()?[['settings','Settings'],['feedback','Feedback'],['changelog','Changelog']]:[['feedback','Feedback'],['changelog','Changelog'],['requestRank','Request rank']]
 if(staff())items.push(['inbox','Staff inbox'],['chat','Staff chat'],['testing','Test lab'])
 if(role==='owner')items.push(['roles','Ranks'],['rankRequests','Rank requests'])
 nav.replaceChildren(...items.map(([key,label])=>{
  const b=button(label,()=>navigate(key));if(key===current)b.setAttribute('aria-current','page');return b
 }))
 el('communityIdentity').textContent='Alpha 0.6 · '+displayName+' · '+roleLabel(role)
}
function navigate(tab){
 current=tab;openedThread=null;renderVersion++;status('')
 if(['inbox','chat','testing'].includes(tab)&&!staff())current='feedback'
 if(['roles','rankRequests'].includes(tab)&&role!=='owner')current='feedback'
 el('communityTitle').textContent=({settings:'Game settings',feedback:'Feedback',changelog:'Changelog',inbox:'Staff inbox',chat:'Staff chat',testing:'Test lab',roles:'Manage ranks',rankRequests:'Rank requests',requestRank:'Request rank'})[current]
 tabs()
 content.replaceChildren()
 if(current==='settings')renderSettings()
 else if(current==='feedback')renderFeedback()
 else if(current==='changelog')renderChangelog()
 else if(current==='inbox')renderList(true)
 else if(current==='chat')renderChat()
 else if(current==='testing')renderTesting()
 else if(current==='roles')renderRoles()
 else if(current==='rankRequests')renderRankRequests()
 else if(current==='requestRank')renderRankRequest()
}
function renderSettings(){
 const c=card('Arcade Hoops · Alpha 0.6')
 c.append(note('Help us improve this early build. Bug reports, questions and suggestions are welcome.'),row(button('Feedback',()=>navigate('feedback'),'primary'),button('Changelog',()=>navigate('changelog'))))
 if(staff())c.append(row(button('Staff inbox',()=>navigate('inbox')),button('Staff chat',()=>navigate('chat')),button('Test lab',()=>navigate('testing'))))
 if(role==='owner')c.append(button('Manage ranks',()=>navigate('roles')))
 if(typeof autoSwitch!=='undefined')c.append(row(button('Auto switch: '+(autoSwitch?'ON':'OFF'),()=>{changeSwitch();content.replaceChildren();renderSettings()})))
 if(window.gameReplay)c.append(button('Replays: '+window.gameReplay.label(),()=>{window.gameReplay.cycle();content.replaceChildren();renderSettings()}))
 content.append(c)
}
function renderFeedback(){
 const c=card('Send feedback')
 c.append(note('Found a bug? Tell us what happened, which teams you used, and how to reproduce it. Your feedback helps shape Alpha 0.6.'))
 if(role==='guest')c.append(note('No account needed. Save your private recovery code to reopen these conversations on another device or domain.'))
 const subject=field(c,'Subject','input',{maxLength:100,placeholder:'e.g. Ball disappears after a rebound'})
 const body=field(c,'Feedback','textarea',{maxLength:4000,placeholder:'Describe the issue or idea…'})
 c.append(button('Submit feedback',()=>task(async()=>{
  if(subject.value.trim().length<3||body.value.trim().length<5)throw new Error('Enter a subject and a description.')
  await api('submit',{subject:subject.value,body:body.value})
  subject.value='';body.value='';status('Feedback submitted. Thank you!');await loadThreads(list,false)
 }),'primary'))
 const list=card('Your conversations')
 const tools=row(button('Refresh',()=>task(()=>loadThreads(list,false))))
 list.append(tools)
 const recovery=card('Guest recovery code')
 const key=field(recovery,'Private code','input',{value:guestKey(),readOnly:true})
 key.type='password'
 const copy=button('Copy code',()=>task(async()=>{await navigator.clipboard.writeText(guestKey());status('Private recovery code copied. Keep it safe.')}))
 const show=button('Show code',()=>{key.type=key.type==='password'?'text':'password';show.textContent=key.type==='password'?'Show code':'Hide code'})
 const input=field(recovery,'Restore with a saved code','input',{placeholder:'64-character recovery code',maxLength:64,type:'password'})
 recovery.append(note('Anyone with this code can read and reply to your guest feedback. Keep it private.'),row(copy,show,button('Restore conversations',()=>task(async()=>{
  const k=input.value.trim().toLowerCase();if(!/^[a-f0-9]{64}$/.test(k))throw new Error('Invalid recovery code.')
  guestMemory=k;try{localStorage.setItem('arcadehoops.feedback.key',k)}catch{};navigate('feedback');status('Guest inbox restored.')
 }))))
 const grid=append(create('div','community-grid'),append(create('div'),c,recovery),list);content.append(grid)
 loadThreads(list,false).catch(e=>status(e.message))
}
async function loadThreads(container,asStaff){
 const version=renderVersion
 const data=await api('list',{staff:asStaff})
 if(version!==renderVersion||!container.isConnected)return
 const old=container.querySelector('.community-thread-list');if(old)old.remove()
 const list=create('div','community-thread-list')
 if(!data.threads.length)list.append(create('div','community-empty',asStaff?'No feedback yet.':'No conversations yet.'))
 for(const t of data.threads){
  const b=button('',()=>showThread(t.id,asStaff),'community-thread')
  b.append(create('strong','',t.subject),create('small','',t.author_name+' · '+t.status.toUpperCase()+' · '+date(t.updated_at)))
  list.append(b)
 }
 container.append(list)
}
function renderList(asStaff){
 const c=card('All feedback')
 c.append(note('Owners and admins can reply or resolve a report. Testers can read reports to help reproduce issues.'),row(button('Refresh',()=>task(()=>loadThreads(c,asStaff)))))
 content.append(c);loadThreads(c,asStaff).catch(e=>status(e.message))
}
function messageCard(name,rank,text,timestamp){
 const m=create('div','community-message');m.dataset.role=rank
 m.append(create('strong','',name+' '),create('span','community-role',roleLabel(rank)),create('small','community-note',' · '+date(timestamp)),create('p','',text))
 return m
}
async function showThread(id,asStaff){
 openedThread=id;staffView=asStaff;renderVersion++;const version=renderVersion
 content.replaceChildren();status('Loading…')
 try{
  const {thread,messages}=await api('thread',{id})
  if(version!==renderVersion)return
  const c=card(thread.subject)
  c.append(note(thread.author_name+' · '+thread.status.toUpperCase()+' · '+date(thread.created_at)),
    row(button('Back to inbox',()=>navigate(asStaff?'inbox':'feedback')),button('Refresh',()=>showThread(id,asStaff))))
  if(asStaff&&moderator())c.append(row(button(thread.status==='open'?'Resolve report':'Reopen report',()=>task(async()=>{await api('status',{id,status:thread.status==='open'?'resolved':'open'});await showThread(id,asStaff)}))))
  c.append(messageCard(thread.author_name,thread.author_name==='Guest'?'guest':'player',thread.body,thread.created_at))
  for(const m of messages)c.append(messageCard(m.author_name,m.author_role,m.body,m.created_at))
  if(thread.mine||moderator()){
   const box=field(c,'Reply','textarea',{maxLength:4000,placeholder:'Write a reply…'})
   c.append(button('Send reply',()=>task(async()=>{if(!box.value.trim())throw new Error('Enter a reply.');await api('reply',{id,body:box.value});await showThread(id,asStaff)}),'primary'))
  }else c.append(note('Read-only access for testers.'))
  content.append(c);status('')
 }catch(e){if(version===renderVersion){status(e.message);content.append(button('Back to inbox',()=>navigate(asStaff?'inbox':'feedback')))}}
}
function renderChat(){
 const c=card('Staff chat')
 c.append(note('Private chat for testers, admins and the owner. Use this to coordinate tests and report findings.'))
 const log=create('div','community-chat-log');c.append(log)
 const input=field(c,'Message','textarea',{maxLength:2000,placeholder:'Share a test result…'})
 const version=renderVersion
 const refresh=async()=>{
  const {messages}=await api('chat')
  if(version!==renderVersion||!log.isConnected)return
  log.replaceChildren()
  if(!messages.length)log.append(note('No messages yet.'))
  for(const m of messages){
   const item=messageCard(m.author_name,m.author_role,m.body,m.created_at)
   if(moderator())item.append(row(button('Remove',()=>task(async()=>{await api('chat_remove',{id:m.id});await refresh()}))))
   log.append(item)
  }
  log.scrollTop=log.scrollHeight
 }
 c.append(row(button('Send message',()=>task(async()=>{if(!input.value.trim())throw new Error('Enter a message.');await api('chat_send',{body:input.value});input.value='';await refresh();status('Message sent.')}),'primary'),button('Refresh',()=>task(refresh))))
 content.append(c);refresh().catch(e=>status(e.message));const interval=setInterval(()=>{if(version!==renderVersion||!isOpen()){clearInterval(interval);return}refresh().catch(()=>{})},12000)
}
function renderRankRequest(){
 const c=card('Request a rank'); c.append(note('Staff access is limited. Submit a request only if you would like to help with the game.'))
 const rank=field(c,'Requested rank','select'); for(const value of ['tester','admin']) rank.append(Object.assign(create('option','',value.toUpperCase()),{value}))
 const reason=field(c,'Why would you like this rank?','textarea',{minLength:20,maxLength:2000}),experience=field(c,'Relevant experience','textarea',{minLength:5,maxLength:1000}),availability=field(c,'Availability','input',{minLength:3,maxLength:300})
 c.append(button('Submit request',()=>task(async()=>{await api('rank_request',{requested_role:rank.value,reason:reason.value,experience:experience.value,availability:availability.value});reason.value='';experience.value='';availability.value='';status('Request sent to the owner.')}),'primary'));content.append(c)
}
function renderRankRequests(){
 const c=card('Rank requests'), list=create('div');c.append(list,button('Refresh',()=>task(load)));content.append(c)
 async function load(){const data=await api('rank_requests');list.replaceChildren();if(!data.requests.length)list.append(note('No requests yet.'));for(const r of data.requests){const item=create('section','community-card');item.append(create('h4','',r.username+' · '+r.requested_role.toUpperCase()+' · '+r.status.toUpperCase()),note('Why: '+r.reason),note('Experience: '+r.experience),note('Availability: '+r.availability),note(date(r.created_at)));if(r.status==='pending')item.append(row(button('Approve',()=>task(async()=>{await api('rank_decide',{id:r.id,status:'approved'});await load();status('Rank approved.')}),'primary'),button('Decline',()=>task(async()=>{await api('rank_decide',{id:r.id,status:'declined'});await load();status('Request declined.')}))));list.append(item)}}load().catch(e=>status(e.message))
}
function renderRoles(){
 const c=card('Assign a rank')
 c.append(note('Only the owner can change ranks. Enter the account’s exact username. Player removes staff access.'))
 const username=field(c,'Username','input',{maxLength:20,placeholder:'Exact existing username'}), select=field(c,'Rank','select')
 for(const [val,label] of [['admin','Admin'],['tester','Tester'],['player','Player']])select.append(Object.assign(create('option','',label),{value:val}))
 const list=create('div','community-role-list')
 const version=renderVersion
 const refresh=async()=>{
  const {roles}=await api('roles');if(version!==renderVersion)return
  list.replaceChildren(...roles.map(r=>append(create('div'),create('strong','',r.username+' '),create('span','community-role',roleLabel(r.role)))))
 }
 c.append(button('Assign rank',()=>task(async()=>{if(!username.value.trim())throw new Error('Enter a username.');await api('set_role',{username:username.value.trim(),role:select.value});await refresh();status('Rank updated.')}),'primary'),create('h4','','Current staff'),list)
 content.append(c);refresh().catch(e=>status(e.message))
}
function renderTesting(){
 if(!staff())return navigate('feedback')
 const match=card('Custom match')
 match.append(note('Applies to your next exhibition game. Changes are local to this account on this device.'))
 const fields=create('div','community-forms')
 const period=field(fields,'Seconds per regulation period','input',{type:'number',min:15,max:600,value:String(localTest.period||180)})
 const scoreHome=field(fields,'Starting home score','input',{type:'number',min:0,max:99,value:String(localTest.homeScore||0)})
 const scoreAway=field(fields,'Starting away score','input',{type:'number',min:0,max:99,value:String(localTest.awayScore||0)})
 const skipLabel=create('label'),skip=create('input');skip.type='checkbox';skip.checked=!!localTest.skip;skipLabel.append(skip,document.createTextNode('Skip intro and halftime'));fields.append(skipLabel)
 match.append(fields,row(button('Save match settings',()=>{
  localTest.period=Math.max(15,Math.min(600,Math.round(Number(period.value)||180)));localTest.homeScore=Math.max(0,Math.min(99,Math.round(Number(scoreHome.value)||0)));localTest.awayScore=Math.max(0,Math.min(99,Math.round(Number(scoreAway.value)||0)));localTest.skip=skip.checked;saveTest();status('Test match settings saved. Start a new exhibition to use them.')
 },'primary'),button('Reset match',()=>{delete localTest.period;delete localTest.homeScore;delete localTest.awayScore;delete localTest.skip;saveTest();navigate('testing');status('Match settings reset.')})))
 const roster=card('Custom rosters')
 roster.append(note('Edit the names, numbers, positions and heights of players on any team. The changes will appear in exhibition games and the lineup preview.'))
 const teamSelect=field(roster,'Team','select'),playerSelect=field(roster,'Player','select')
 for(let i=0;i<teams.length;i++){let tm=teams[i];if(realRosters[i]?.length)teamSelect.append(Object.assign(create('option','',tm[0]+' '+tm[1]),{value:String(i)}))}
 teamSelect.value=String(home)
 const editor=create('div','community-forms'),name=field(editor,'Player name','input',{maxLength:32}),number=field(editor,'Jersey number','input',{maxLength:2}),pos=field(editor,'Position','select'),height=field(editor,'Height (inches)','input',{type:'number',min:60,max:96})
 for(const p of ['G','F','C','G-F','F-C'])pos.append(Object.assign(create('option','',p),{value:p}))
 const read=()=>{const t=Number(teamSelect.value),i=Number(playerSelect.value),base=realRosters[t]?.[i];if(!base)return;const a=record(t,base,i);name.value=a[0];number.value=a[1];pos.value=['G','F','C','G-F','F-C'].includes(a[2])?a[2]:(String(a[2]).includes('C')?'C':String(a[2]).includes('G')?'G':'F');height.value=a[3]}
 const populate=()=>{const t=Number(teamSelect.value);playerSelect.replaceChildren(...(realRosters[t]||[]).map((a,i)=>Object.assign(create('option','',record(t,a,i)[0]+' · #'+record(t,a,i)[1]),{value:String(i)})));read()}
 teamSelect.onchange=populate;playerSelect.onchange=read
 roster.append(editor,row(button('Save player',()=>{const t=Number(teamSelect.value),i=Number(playerSelect.value);if(!realRosters[t]?.[i]||name.value.trim().length<2||!/^(?:[0-9]|[0-9]{2})$/.test(number.value))return status('Enter a player name and jersey number from 0–99.');localTest.rosters??={};localTest.rosters[t]??={};localTest.rosters[t][i]={name:name.value.trim().slice(0,32),number:number.value,position:pos.value,height:Math.max(60,Math.min(96,Math.round(Number(height.value)||78)))};saveTest();populate();playerSelect.value=String(i);read();status('Custom player saved for the next game.')},'primary'),button('Reset selected team',()=>{delete localTest.rosters?.[teamSelect.value];saveTest();populate();status('Team roster restored.')}),button('Reset all rosters',()=>{delete localTest.rosters;saveTest();populate();status('All original rosters restored.')})))
 content.append(append(create('div','community-grid'),match,roster));populate()
}
function record(team,base,index){
 const p=selectedTest().rosters?.[team]?.[index]
 if(!p||!Array.isArray(base))return base
 const a=base.slice()
 a[0]=p.name||a[0];a[1]=p.number??a[1];a[2]=p.position||a[2];a[3]=Number(p.height)||a[3];return a
}
// Earlier version groupings are reconstructed from the development history.
const changeHistory=[
 ['0.1','First tip-off',[
  'Original retro 5-on-5 basketball, keyboard movement, passing and shooting.',
  'NBA team selection, court markings, team colors, scoreboards and illustrated pixel players.',
  'CPU opponents, basic possession changes, dribbling and arcade shot timing.',
  'Improved player sprites, sideline seating, court spacing and authentic tip-offs.']],
 ['0.2','On-court rules and controls',[
  'Out-of-bounds, inbound plays, fouls, free throws, charges and bonus rules.',
  'Controller support, player switching, guarding, screens, blocks, steals and dribble chains.',
  'Stepbacks, crossovers, spin moves, layups and standing/driving dunks.',
  'Team rebounding, box-outs, loose balls, shot/period clocks and timeouts.',
  'Team-specific AI defenses, difficulty levels and improved shooting and rim physics.']],
 ['0.3','College basketball and presentation',[
  'College D1 teams, NCAA/NBA rules, home arena themes and school band audio.',
  'Retro cover and menu; exhibition setup with team selection.',
  'Halftime band performances, crowd reactions, student sections and fan waves.',
  'Player archetypes, roster names, team jerseys, hairstyle and gear variety.',
  'Shot timing by player, distance and contest, shot feedback and perfect-shot effects.',
  'Camera transitions, ankle breakers, poster dunks and gameplay animations.']],
 ['0.4','Arcade Hoops and customization',[
  'Arcade Hoops branding, Cloudflare Pages hosting and exportable builds.',
  'Four team uniform options, editable jersey/shorts/shoes and five saved presets.',
  'Real player previews, lineup editing, team colors in menus and favorite-team defaults.',
  'Court/arena selection previews, broadcast and behind-basket camera choices.',
  'Adjustable shot meter orientation, speed and colors; basketball pattern selector.',
  'Improved AI spacing, team defense, rebounding, pump fakes and traveling rules.']],
 ['0.5','Community and broadcast',[
  'Username/password accounts, optional email recovery, shared account preferences.',
  'Feedback conversations, owner/admin moderation, tester ranks, private staff chat and rank requests.',
  'Tester custom rosters and match scenarios; limited public access.',
  'Instant replay system with adjustable frequency and real ball-flight effects.',
  'Crowd audio, varied reactions, better net animation and smoother camera controls.',
  'Arena and uniform UI improvements, saved user preferences and gameplay balance.']],
 ['0.6','Arena and gameplay update',[
  'Public release of the latest gameplay improvements; existing staff access rules remain.', 'New device-specific installation guides and a downloadable watermarked HTML launcher.',
  'Complete arena roofs, interior camera placement, lower bowls, club levels and upper decks.',
  'Broadcast-first Director Cam, close shot angles, moving Drone Cam and highlight replays.',
  'Maryland student wall and pep band placement, coordinated student shirts, fuller band rotations and halftime playlists.',
  '50 distinct basketball designs, court-facing shot clocks, buzzer and halftime transitions.',
  'Smaller perfect and yellow timing bands; deep threes and difficult fades stay challenging.',
  'Stepback and drift threes reduce contest when creating separation; skilled shooters can make contested regulation-range shots.',
  'Two-sided box-outs and offensive rebounds, ball protection, reduced dribble spamming and more varied player hair.']]
]
let changesPage=changeHistory.length-1
function renderChangelog(){
 const [version,title,items]=changeHistory[changesPage]
 const c=card('ALPHA '+version+' — '+title);c.classList.add('community-changelog')
 const prev=button('◀  OLDER',()=>turn(-1)),next=button('NEWER  ▶',()=>turn(1))
 prev.disabled=changesPage===0;next.disabled=changesPage===changeHistory.length-1
 const page=create('span','changelog-position',String(changesPage+1)+' / '+changeHistory.length)
 const navigation=row(prev,page,next);navigation.classList.add('changelog-navigation')
 function turn(delta){changesPage=Math.max(0,Math.min(changeHistory.length-1,changesPage+delta));content.replaceChildren();renderChangelog();content.closest('.community-scroll')?.scrollTo?.(0,0)}
 c.append(navigation)
 if(changesPage<4)c.append(note('Earlier alpha history · reconstructed from development milestones.'))
 const list=create('ul');for(const item of items)list.append(create('li','',item));c.append(list)
 content.append(c)
}
window.arcadeCommunity={isOpen,record,canAccessFull:staff,periodLength:()=>Math.max(15,Math.min(600,Number(selectedTest().period)||180)),startScores:()=>[Math.max(0,Math.min(99,Number(selectedTest().homeScore)||0)),Math.max(0,Math.min(99,Number(selectedTest().awayScore)||0))],skipCeremonies:()=>!!selectedTest().skip}
el('communityLauncher').onclick=()=>open(staff()?'inbox':'feedback')
el('communityGameSettings').onclick=()=>open('settings')
el('settingsFeedback').onclick=()=>open('feedback')
el('settingsChangelog').onclick=()=>open('changelog')
el('settingsStaff').onclick=()=>open('inbox')
el('requestRank').onclick=()=>open('requestRank')
el('communityBack').onclick=close
document.addEventListener('keydown',event=>{if(!isOpen())return;if(event.key==='Escape'){event.preventDefault();close()}event.stopPropagation()},true)
document.addEventListener('keyup',event=>{if(isOpen())event.stopPropagation()},true)
accountClient.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')el('buildSwitch31')?.remove();if(!['SIGNED_IN','SIGNED_OUT','INITIAL_SESSION','USER_UPDATED'].includes(event))return;const previousRole=role,previousUser=userId;setTimeout(()=>{refreshRole().then(()=>{if(isOpen()&&(previousRole!==role||previousUser!==userId))navigate(current)})},0)})
refreshRole()
setInterval(refreshLauncher,400)
setInterval(()=>refreshRole(),45000)
})()
