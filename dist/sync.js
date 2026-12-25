/* Shared account preferences and one-time sign-in handoff. */
(()=>{
 const keys=new Set(['rbbl.favoriteTeam','rbbl.ballPattern','rbbl.matchups','rbbl.difficulty','rbbl.crowdTheme','rbbl.uniforms','rbbl.switch','rbbl.meter','rbbl.lineups','rbbl.muted','rbbl.replayFrequency','rbbl.camera','arcadehoops.test']);
 const endpoint='https://baheuzpiesrncxxfejhg.supabase.co/functions/v1/arcade-handoff';
 const other=location.origin==='https://ah27.pages.dev'?'https://arcadehoops27.pages.dev':'https://ah27.pages.dev';
 const nativeSet=Storage.prototype.setItem;
 let uid=null,ready=false,timer,dirty=new Set(),generation=0,saving=false;
 const status=s=>{if(typeof accountMessage==='function')accountMessage(s)};
 const storageKey=k=>k==='arcadehoops.test'?k+'.'+uid:k;
 const read=k=>{try{return localStorage.getItem(storageKey(k))}catch{return null}};
 const write=(k,v)=>{try{nativeSet.call(localStorage,storageKey(k),v)}catch{}};
 async function flush(){
  if(!uid||!ready||saving||!dirty.size)return;
  const id=uid, batch=[...dirty];dirty.clear();saving=true;
  try{
   const rows=batch.map(k=>({user_id:id,setting:k,value:read(k),updated_at:new Date().toISOString()})).filter(r=>r.value!==null);
   if(rows.length){const {error}=await accountClient.from('arcade_preferences').upsert(rows,{onConflict:'user_id,setting'});if(error)throw error}
  }catch{if(uid===id)batch.forEach(k=>dirty.add(k))}
  finally{saving=false;if(dirty.size){clearTimeout(timer);timer=setTimeout(flush,3000)}}
 }
 Storage.prototype.setItem=function(k,v){
  nativeSet.call(this,k,v);
  const setting=String(k)===('arcadehoops.test.'+uid)?'arcadehoops.test':String(k);
  if(this===localStorage&&keys.has(setting)&&uid&&ready){dirty.add(setting);clearTimeout(timer);timer=setTimeout(flush,700)}
 };
 async function syncSession(force=false){
  const gen=++generation;
  const {data}=await accountClient.auth.getSession();
  if(gen!==generation)return;
  const id=data.session?.user?.id||null;
  if(id===uid&&ready&&!force)return;
  if(force&&id===uid)await flush();
  uid=id;ready=false;dirty.clear();clearTimeout(timer);
  if(!id)return;
  const {data:rows,error}=await accountClient.from('arcade_preferences').select('setting,value').eq('user_id',id);
  if(gen!==generation||error)return;
  let changed=false;
  const existing=new Set();
  for(const r of rows||[]){
   if(!keys.has(r.setting)||typeof r.value!=='string')continue;
   existing.add(r.setting);
   if(read(r.setting)!==r.value){write(r.setting,r.value);changed=true}
  }
  ready=true;
  for(const k of keys)if(!existing.has(k)&&read(k)!==null)dirty.add(k);
  if(dirty.size){clearTimeout(timer);timer=setTimeout(flush,700)}
  if(changed){await flush();location.reload()}
 }
 accountClient.auth.onAuthStateChange(()=>setTimeout(()=>syncSession().catch(()=>{}),0));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&typeof state!=='undefined'&&state==='menu')syncSession(true).catch(()=>{})});
 setInterval(()=>{if(uid&&!ready)syncSession().catch(()=>{});else flush()},15000);
 async function request(body,token){
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Sign-in unavailable.');return data;
 }
 const button=document.createElement('button');button.type='button';button.textContent='CONTINUE ON OTHER SITE';
 $('accountSignedIn').insertBefore(button,$('accountSignOut'));
 button.onclick=async()=>{
  button.disabled=true;
  try{
   const {data}=await accountClient.auth.getSession();if(!data.session)throw Error('Sign in again.');
   await flush();
   const {code}=await request({action:'create',target:other},data.session.access_token);
   location.assign(other+'/#arcade-handoff='+code);
  }catch(e){status(e.message||'Could not connect.')}finally{button.disabled=false}
 };
 const match=location.hash.match(/^#arcade-handoff=([a-f0-9]{64})$/);
 if(match){
  history.replaceState(null,'',location.pathname+location.search);
  request({action:'redeem',code:match[1]}).then(async s=>{
   const {error}=await accountClient.auth.setSession({access_token:s.access_token,refresh_token:s.refresh_token});
   if(error)throw error;
   showPage('accountPage');status('Signed in. Your preferences are syncing.');await refreshAccount();
  }).catch(e=>{showPage('accountPage');status(e.message||'Could not sign in.')});
 }
})();
