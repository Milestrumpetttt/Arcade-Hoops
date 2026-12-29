// One same-origin download. Keep memory bounded by streaming static parts in order.
export async function onRequest({request,env}){
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
  const asset=path=>env.ASSETS.fetch(new URL('/game-files/'+path,request.url).href)
  try{
    const index=await asset('index.json')
    if(!index.ok)throw Error('Missing build')
    const {sizes}=await index.json()
    if(!Array.isArray(sizes)||!sizes.length||sizes.length>24||sizes.some(n=>!Number.isSafeInteger(n)||n<=0||n>20*1024*1024))throw Error('Invalid build')
    const headers={
      'Content-Type':'application/octet-stream',
      'Content-Disposition':'attachment; filename="Arcade-Hoops-0.91.html"',
      'Cache-Control':'private, no-store, no-transform',
      'X-Content-Type-Options':'nosniff'
    }
    if(request.method==='HEAD')return new Response(null,{headers})
    async function open(i){
      const r=await asset(i+'.bin')
      if(!r.ok||!r.body||/text\/html/i.test(r.headers.get('Content-Type')||''))throw Error('Missing game part')
      return r.body.getReader()
    }
    let i=0,reader=await open(0),sent=0,cancelled=false
    const stream=new ReadableStream({
      async pull(controller){
        while(!cancelled){
          const {value,done}=await reader.read()
          if(cancelled)return
          if(!done){sent+=value.byteLength;controller.enqueue(value);return}
          if(sent!==sizes[i])throw Error('Truncated game part')
          if(++i===sizes.length){controller.close();return}
          sent=0;reader=await open(i)
          if(cancelled)await reader.cancel()
        }
      },
      async cancel(){cancelled=true;await reader.cancel()}
    })
    return new Response(stream,{headers})
  }catch{
    return Response.redirect(new URL('/download?backup=1',request.url).href,302)
  }
}
