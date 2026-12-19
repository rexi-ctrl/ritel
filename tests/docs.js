const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),r=require('../src/ritel')
let blocks=0,links=0
for(const dir of ['.','docs','mascot','data']){
 for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.md'))){
  const raw=fs.readFileSync(path.join(dir,name),'utf8')
  for(const [,link] of raw.matchAll(/\]\(([^)]+)\)/g)){
   if(/^https?:|^#/.test(link))continue
   a.ok(fs.existsSync(path.resolve(dir,link.split('#')[0])),name+' → '+link)
   links++
  }
  for(const [,source] of raw.matchAll(/```ritel\n([\s\S]*?)```/g)){
    r.check(source)
    a.equal(r.run(source),r.inspect(source,null,'tree').output)
    blocks++
  }
 }
}
const readme=fs.readFileSync('README.md','utf8')
const sample=readme.split('```ritel\n')[1].split('```')[0]
a.equal(sample,fs.readFileSync('examples/regret.ritel','utf8'))
a.equal(r.run(sample),readme.split('```text\n')[1].split('```')[0].trim())
console.log(blocks,'Ritel doc examples and',links,'local links OK')
const fork=readme.split('```ritel\n')[2].split('```')[0]
a.equal(r.run(fork),'Sell 1.26 SOL\nHold 0.00 SOL\nSell 1.26 SOL\nHold 3.78 SOL')
const repl=readme.split('```text\n')[2].split('```')[0]
const output=require('node:child_process').execFileSync(process.execPath,['bin/ritel.js','repl'],{input:repl,encoding:'utf8'})
a.match(output,/10\.00 SOL\s+Your screenshot/)
