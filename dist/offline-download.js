(()=>{
 const hint=document.getElementById('saveHint')
 document.getElementById('offlineDownload').addEventListener('click',()=>{
   hint.textContent='Check Downloads for Arcade-Hoops-0.94.html. If it does not start, try the backup below.'
 })
 if(new URLSearchParams(location.search).has('backup'))hint.textContent='Direct download unavailable. Use the backup below.'
 const button=document.getElementById('backupDownload'),note=document.getElementById('offlineStatus'),bar=document.getElementById('buildProgress')
 const parts=['a','b','c'].map(k=>'offline-090'+k+'.txt'),name='Arcade-Hoops-0.94.html'
 if(new URL(document.referrer||location.href).pathname.startsWith('/tester/'))document.querySelector('header a').href='/tester/'
 async function get(path,type){
  for(let attempt=0;;attempt++){
   try{
    const r=await fetch(path,{signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(60000):undefined,cache:attempt?'reload':'default'})
    if(!r.ok||/text\/html/.test(r.headers.get('content-type')||''))throw Error(path)
    const v=await r[type]()
    if(!v||v.size===0)throw Error(path)
    return v
   }catch(err){if(attempt===2)throw Error('Could not load '+path);await new Promise(ok=>setTimeout(ok,500*(1+attempt)))}
  }
 }
 const encode=blob=>new Promise((ok,fail)=>{
  const reader=new FileReader()
  reader.onload=()=>ok(reader.result.slice(reader.result.indexOf(',')+1))
  reader.onerror=()=>fail(reader.error);reader.readAsDataURL(blob)
 })
 button.onclick=async()=>{
  hint.textContent='Preparing the backup. Keep this tab open.'
  button.textContent='BUILDING HTML…';button.disabled=true;bar.hidden=false;bar.value=0;note.textContent='Preparing the court…'
  let stop=false
  try{
   const [assets,...chunks]=await Promise.all([get('offline-assets.json','json'),...parts.map(p=>get(p,'text'))])
   const sections=chunks.join('').split('<!--OFFLINE_MEDIA-->')
   if(sections.length!==2||!sections[1].trim().endsWith('</html>')||!Array.isArray(assets)||!assets.length||assets.some(p=>!/^([\w-]+\/)?[\w.-]+\.(svg|mp3|ttf|png)$/.test(p)))throw Error('Incomplete game data')
   const media=[]
   let index=0,done=0
   bar.max=assets.length
   async function worker(){
    while(!stop&&index<assets.length){
     const i=index++,path=assets[i],raw=await get(path,'blob')
     if(stop)return
     media[i]=new Blob(['<script id="pack-'+path+'" type="application/octet-stream">',await encode(raw),'</script>'])
     if(stop)return
     bar.value=++done;note.textContent='Packing game files • '+done+' / '+assets.length
    }
   }
   await Promise.all(Array.from({length:8},worker))
   const file=new Blob([sections[0],...media,sections[1]],{type:'text/html;charset=utf-8'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(file);link.download=name;link.textContent='Save '+name;link.className='button'
   button.hidden=true;bar.hidden=true;hint.textContent='Backup ready. Tap Save below to keep the file.';note.replaceChildren(link)
   link.focus()
  }catch(e){stop=true;hint.textContent='';button.textContent='TRY DOWNLOAD AGAIN';button.disabled=false;note.textContent=e.message+'. Check your connection and try again.'}
 }
})()
