// Assemble once in Pages CI. Only the offline template and its allowlisted media
// go into the attachment. Never embed the signed-in site or environment values.
const fs = require('node:fs')
const path = require('node:path')
const dist = path.resolve(__dirname,'../dist')
const read = filename => fs.readFileSync(path.join(dist,filename))
const manifest = JSON.parse(read('offline-assets.json'))
const template = ['a','b','c'].map(n=>read('offline-090'+n+'.txt').toString('utf8')).join('')
const segments = template.split('<!--OFFLINE_MEDIA-->')
if (segments.length!==2 || !segments[1].trimEnd().endsWith('</html>') ||
    !Array.isArray(manifest) || !manifest.length || new Set(manifest).size!==manifest.length)
  throw Error('Invalid offline game manifest or template')
const out = path.join(dist,'game-files')
fs.mkdirSync(out,{recursive:true})
const limit = 20*1024*1024
let current = Buffer.allocUnsafe(limit), size=0
const sizes=[]
function flush(){
  fs.writeFileSync(path.join(out,sizes.length+'.bin'),current.subarray(0,size))
  sizes.push(size)
  size=0
}
function append(text){
  const bytes = Buffer.from(text)
  let i=0
  while(i<bytes.length){
    const amount=bytes.copy(current,size,i,i+Math.min(limit-size,bytes.length-i))
    i+=amount
    size+=amount
    if(size===limit)flush()
  }
}
append(segments[0])
for(const filename of manifest){
  if(!/^(?:[a-zA-Z0-9_-]+\/)?[a-zA-Z0-9_.-]+\.(?:mp3|ttf|png|svg)$/.test(filename))throw Error('Unexpected asset path')
  const raw=read(filename)
  if(!raw.length)throw Error('Empty asset: '+filename)
  append('<script id="pack-'+filename+'" type="application/octet-stream">')
  append(raw.toString('base64'))
  append('</script>')
}
append(segments[1])
if(size)flush()
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify({sizes}))
console.log('Offline game ready:',sizes.reduce((a,b)=>a+b,0),'bytes in',sizes.length,'parts')
