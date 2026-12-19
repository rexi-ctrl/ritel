const lang=require('../src/ritel'),a=require('node:assert/strict')
const cases=[['shill(1)','E101'],['x=2;','E102'],['shill(3/0);','E204'],['1 $A+1 $B;','E203'],['grind based {}','E301'],['buy(portfolio(0 SOL),1 $A,1 SOL);','E201']]
for(const [s,id] of cases) a.throws(()=>lang.run(s),e=>lang.diagnostic(s,e).startsWith(id+' · ')&&lang.diagnostic(s,e).includes('1 | '))
console.log(cases.length,'diagnostic checks passed')
try {lang.run('bag x=1/0;');a.fail()}catch(e){
 const text=lang.diagnostic('bag x=1/0;',e,{locale:'en'})
 a.match(text,/E204.*Division by zero/)
 a.match(text,/Rito > /)
 a.doesNotMatch(lang.diagnostic('bag x=1/0;',e,{humor:false}),/Rito/)
}
for(const id of ['steps','Recursion','Division','Type','argument']){
 const src='shill('+id+');'
 a.throws(()=>lang.run(src),e=>lang.diagnostic(src,e).startsWith('E102'))
}
const example=require('node:fs').readFileSync('examples/conviction.ritel','utf8')
for(const engine of ['vm','tree']){
 a.throws(()=>lang.inspect(example,null,engine),err=>{
  const message=lang.diagnostic(example,err)
  a.match(message,/^E201 · Insufficient SOL/)
  a.ok(message.includes('  4 | '+example.split('\n')[3]+'\n      '+'^'.repeat(example.split('\n')[3].length)))
  a.match(message,/Need 1000.00 SOL, have 1.00 SOL/)
  a.match(message,/Rito > Your conviction exceeds your balance\./)
  a.doesNotMatch(lang.diagnostic(example,err,{humor:false}),/Rito >/)
  return true
 })
}
a.match(lang.run('shill(portfolio(1 SOL));'),/positions/)
