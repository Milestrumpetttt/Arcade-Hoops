(()=>{
'use strict'
const button=document.getElementById('offlineDownload'),status=document.getElementById('offlineStatus')
async function get(path){const r=await fetch(new URL(path,location.href));if(!r.ok)throw Error('Could not load '+path+' ('+r.status+'). Try again.');return r}
function dataURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not package an asset.'));reader.readAsDataURL(blob)})}
function esc(script){return script.replace(/<\/script/gi,'<\\/script')}
button.addEventListener('click',async()=>{
 if(button.disabled)return
 button.disabled=true;status.textContent='Preparing your offline game…'
 try{
  const manifest=await(await get('offline-assets.json')).json()
  const files=['index.html','community.css','college.js','venues.js','rosters.js','game.js','camera.js','arena.js','replay.js']
  const textFiles={}
  await Promise.all(files.map(async name=>{textFiles[name]=await(await get(name)).text()}))
  const assets={},total=manifest.length;let next=0,done=0
  async function worker(){for(;;){const i=next++;if(i>=total)return;const path=manifest[i];assets[path]=await dataURL(await(await get(path)).blob());done++;if(done%5===0||done===total)status.textContent='Packing game assets: '+done+' / '+total+'…'}}
  await Promise.all(Array.from({length:8},worker))
  let html=textFiles['index.html']
  html=html.replace(/<link rel="icon"[^>]*>|<link rel="manifest"[^>]*>|<link rel="apple-touch-icon"[^>]*>/g,'')
  html=html.replace('<link rel="stylesheet" href="community.css">','<style>'+textFiles['community.css']+'</style>')
  html=html.replaceAll('url(cover.png)','var(--offline-cover)').replaceAll("url('arcade-pixel.ttf')",'var(--offline-font)')
  html=html.replaceAll('src="arcade-hoops-logo.png"','src="'+assets['arcade-hoops-logo.png']+'"')
  const style='<style>#accountOpen,#settingsFeedback,#settingsChangelog,#settingsStaff,#communityLauncher,#communityGameSettings,#download{display:none!important} #offlineBrand{position:fixed;right:8px;bottom:8px;z-index:9999;pointer-events:none;font:bold 11px monospace;color:#fff5cf;background:#101820b8;padding:3px 6px;text-shadow:1px 1px #000}</style>'
  const config='window.OFFLINE_ASSETS='+JSON.stringify(assets)+';window.offlineAsset=p=>window.OFFLINE_ASSETS[p]||"";window.arcadeCommunity={isOpen:()=>false,record:(t,r)=>r,canAccessFull:()=>true,periodLength:()=>180,startScores:()=>[0,0],skipCeremonies:()=>false};'+
  '(function(){function blobUrl(data){const parts=data.split(","),raw=atob(parts[1]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return URL.createObjectURL(new Blob([bytes],{type:parts[0].slice(5).split(";")[0]}))}const cover=blobUrl(window.OFFLINE_ASSETS["cover.png"]),font=blobUrl(window.OFFLINE_ASSETS["arcade-pixel.ttf"]);document.documentElement.style.setProperty("--offline-cover","url(\""+cover+"\")");const f=new FontFace("ArcadeHardwood","url(\""+font+"\")");document.fonts.add(f);f.load().catch(()=>{})})();'
  const marker='<script src="supabase-client.js"></script>'
  if(!html.includes(marker))throw Error('Game files changed; could not build an offline copy.')
  html=html.replace(marker,style+'<script>'+esc(config)+'</script><div id="offlineBrand">ARCADE HOOPS · BY MILESTHEMAN</div>')
  for(const name of ['college','venues','rosters','game','camera','arena','replay']){
   let script=textFiles[name+'.js']
   if(name==='game'){script=script.replace("img.src='logos/'+n+'.svg'","img.src=offlineAsset('logos/'+n+'.svg')").replace('new Audio(arenaCueFiles[kind])','new Audio(offlineAsset(arenaCueFiles[kind]))')}
   if(name==='arena'){script=script.replace("band.src='band/'+bandTrackId+'.mp3'","band.src=offlineAsset('band/'+bandTrackId+'.mp3')").replace("crowd.src='crowd.mp3'","crowd.src=offlineAsset('crowd.mp3')").replace("return i<30?'logos/'+ids[i]+'.svg':'schools/'+teams[i][5]+'.png'","return offlineAsset(i<30?'logos/'+ids[i]+'.svg':'schools/'+teams[i][5]+'.png')")}
   const tag='<script src="'+name+'.js"></script>'
   if(!html.includes(tag))throw Error('Missing '+name+'.js in the game page.')
   html=html.replace(tag,'<script>'+esc(script)+'</script>')
  }
  for(const name of ['account','community','sync'])html=html.replace('<script src="'+name+'.js"></script>','')
  if(/<script\s+src=/.test(html))throw Error('An external script was not bundled.')
  const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='Arcade-Hoops-Offline.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
  status.textContent='Download started. Open the saved HTML file to play offline.'
 }catch(e){status.textContent=e.message||'Unable to prepare download. Please try again.'}
 finally{button.disabled=false}
})
})()
