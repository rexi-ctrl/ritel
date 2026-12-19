// Install a local tarball into a temporary prefix and test from outside the checkout.
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
const version=require('../package.json').version
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ritel-package-'))
const invoke=(args,cwd)=>execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd,encoding:'utf8'})
try{
  const file=JSON.parse(invoke(['pack','--json','--offline','--ignore-scripts','--pack-destination',temp],root))[0].filename
  const {spawnSync}=require('node:child_process')
  invoke(['install','--offline','--prefix',temp,'--no-fund','--no-audit','--ignore-scripts',path.join(temp,file)],temp)
  const cli=path.join(temp,'node_modules','ritel-lang','bin','ritel.js')
  const run=(...args)=>execFileSync(process.execPath,[cli,...args],{cwd:temp,encoding:'utf8'}).trim()
  assert.equal(run('--version'),version)
  assert.match(run('demo'),/Screenshot: 10.00 SOL/)
  assert.match(run('demo','proof-of-regret'),/6666 bps/)
  assert.match(run('arena','5203','dd >= 2500','price >= 3 SOL'),/Wins 2 - 1/)
  assert.match(run('graveyard','RUGLAB','25'),/Exit #8/)
  assert.match(run('demo','chain'),/1234567890.123456789/)
  const conviction=spawnSync(process.execPath,[cli,'demo','conviction'],{cwd:temp,encoding:'utf8'})
  assert.equal(conviction.status,1)
  assert.match(conviction.stderr,/Rito > Your conviction exceeds your balance/)
  const piped=execFileSync(process.execPath,[cli,'repl'],{cwd:temp,input:'= 21 * 2\n.exit\n',encoding:'utf8'})
  assert.equal(piped.trim(),'42')
  console.log('Local package smoke test passed for',version)
}finally{fs.rmSync(temp,{recursive:true,force:true})}
