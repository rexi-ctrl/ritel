const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8')
const samples=Object.fromEntries(fs.readdirSync('examples').filter(f=>f.endsWith('.ritel')).map(f=>[f.slice(0,-6),read('examples/'+f)]))
fs.writeFileSync('Ritel-Playground.html',read('index.template.html')
  .replace('/*LANG*/',()=>read('src/solana.js')+'\n'+read('src/compiler.js')+'\n'+read('src/stdlib.js')+'\n'+read('src/ritel.js'))
  .replace('/*FIXTURE*/{}',()=>JSON.stringify(JSON.parse(read('fixtures/demo.json'))))
  .replace('/*SAMPLES*/{}',()=>JSON.stringify(samples).replaceAll('<','\\u003c')))
fs.writeFileSync('Ritel-Start.html',read('start.template.html')
  .replace('/*RITO*/',fs.readFileSync('mascot/rito-small.png').toString('base64'))
  .replace('/*DEVICE*/',()=>read('src/device-check.js'))
  .replace('/*LANG*/',()=>['compiler','stdlib','ritel'].map(n=>read('src/'+n+'.js')).join('\n')))
fs.writeFileSync('Ritel-Fork.html',read('fork.template.html').replace('/*LANG*/',()=>['compiler','stdlib','ritel','challenge'].map(n=>read('src/'+n+'.js')).join('\n')))
fs.writeFileSync('Ritel-Club.html',read('club.template.html')
  .replace('/*LANG*/',()=>['compiler','stdlib','ritel','challenge','local-series','club'].map(n=>read('src/'+n+'.js')).join('\n'))
  .replace('/*MARKETS*/[]',()=>read('data/markets.json').replaceAll('<','\\u003c')))
const worker=['solana','compiler','stdlib','ritel','challenge','club','jobs'].map(n=>read('src/'+n+'.js')).join('\n')+`
self.onmessage=({data})=>{
  try{self.postMessage({result:executeRitel(Ritel,data)})}
  catch(e){self.postMessage({error:Ritel.diagnostic(data.source,e)})}
}`
const jobs=read('src/browser-jobs.js').replace("/*WORKER*/''",()=>JSON.stringify(worker).replaceAll('<','\\u003c'))
const notice='<!--\n'+read('LICENSE').trim()+'\n-->\n'
for(const app of ['Playground','Club','Start','Fork']){
  const file='Ritel-'+app+'.html'
  fs.writeFileSync(file,read(file).replace('/*INK*/',()=>read('src/highlight.js')).replace('/*JOBS*/',()=>jobs).replace('<!doctype html>','<!doctype html>\n'+notice))
}
