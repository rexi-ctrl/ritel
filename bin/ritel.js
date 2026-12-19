#!/usr/bin/env node
'use strict'
const run=require('../src/runner')
const fs=require('node:fs')
const path=require('node:path')
const lang=require('../src/ritel')
const rpc=require('../src/solana')
const version=require('../package.json').version
const args=process.argv.slice(2)
let code='',locale='en'
function flag(name){
  const index=args.indexOf(name)
  if(index<0)return false
  args.splice(index,1)
  return true
}
const humor=!flag('--plain')
const json=flag('--json')
function print(data,text){
  if(json) console.log(JSON.stringify(data))
  else if(text===undefined) console.log(JSON.stringify(data,null,2))
  else if(text!=='')console.log(text)
}
function usage(){
  return [
    'ritel_ '+version+'   A serious programming language for unserious people.',
    '  ritel repl                        Start a local interactive session',
    '  ritel demo [name]                 Play a bundled example',
    '  ritel examples                    List available examples',
    '  ritel init [file.ritel]           Create a new local starter',
    '  ritel check FILE                  Check syntax, scope and call arity',
    '  ritel [run] FILE                  Execute in RVM1 (- reads stdin)',
    '  ritel --tree FILE                 Execute with the tree interpreter',
    '  ritel --tokens | --ast | --bytecode FILE',
    '  ritel arena 5203 "dd >= 2500" "price >= 3 SOL"',
    '  ritel graveyard RUGLAB 25           Run an offline drawdown simulation',
    '  ritel --fetch-slot | --fetch-mint ADDRESS    Explicit public RPC',
    '  ritel --snapshot DATA.json FILE   Run with a local data snapshot',
    '  Options: --version, --plain, --json, --lang en, --help'
  ].join('\n')
}
function requireArgs(n){
  if(args.length!==n)throw Error('Unexpected arguments. See ritel --help.')
}
function fileText(file){
  if(!file)throw Error('Missing program. See ritel --help.')
  if(file!=='-' && fs.statSync(file).size>200000)throw Error('Source exceeds 200 KB')
  return fs.readFileSync(file==='-'?0:file,'utf8')
}
async function main(){
  let i=args.indexOf('--lang')
  if(i>=0){
    const raw=args.splice(i,2)[1]
    if(raw!=='en') throw Error('Choose --lang en')
    locale=raw
  }
  if(!args.length||flag('--help')||flag('-h'))return print({help:usage()},usage())
  if(flag('--version')||flag('-v'))return print({version},version)
  const dir=path.join(__dirname,'..','examples')
  const examples=fs.readdirSync(dir).filter(x=>x.endsWith('.ritel')).sort()
  const command=args[0]
  if(command==='repl'){
    requireArgs(1)
    if(json)throw Error('REPL supports text output only')
    return require('../src/repl').start({humor})
  }
  if(command==='examples'){requireArgs(1);return print(examples,examples.join('\n'))}
  if(command==='init'){
    if(args.length>2)requireArgs(2)
    const target=args[1]||'gm.ritel'
    if(!target.endsWith('.ritel'))throw Error('Use a .ritel filename')
    fs.writeFileSync(target,fs.readFileSync(path.join(dir,'regret.ritel')),{flag:'wx'})
    return print({created:target},'Created '+target)
  }
  if(command==='arena'||command==='graveyard'){
    const markets=require('../data/markets.json')
    const club=require('../src/club')(lang,require('../src/challenge'),markets)
    if(command==='arena'){
      requireArgs(4)
      const {rows,totals,wins}=club.duel(...args.slice(1))
      return print({seed:args[1],rules:args.slice(2),rows,totals,wins},
        ['R22-'+args[1]+' | A vs B | fictional SOL PnL',...rows.map(r=>r.name+'   '+r.net.join(' vs ')),'Wins '+wins.join(' - ')].join('\n'))
    }
    requireArgs(3)
    const m=/\.csv$/i.test(args[1])?require('../src/local-series').csv(fileText(args[1])):markets.find(x=>x.symbol===args[1].toUpperCase())
    if(!m)throw Error('Choose RUGLAB, BOUNCE, STAIRS or a local .csv file')
    if(!/^\d+$/.test(args[2])||+args[2]<1||+args[2]>100)throw Error('Choose a whole percentage from 1 to 100')
    const {dd,net,hold,i:exit}=club.backtest(m,0,m.rows.length-1,+args[2])
    const percent=x=>(100*x).toFixed(2)+'%'
    return print({asset:m.symbol,source:m.venue,threshold:+args[2],exit,dd,net,hold},
      m.symbol+' / USDT · '+m.venue+', no fees\nMax drawdown '+percent(dd)+'\nExit #'+exit+' · rule '+percent(net)+' · hold '+percent(hold))
  }
  if(command==='--fetch-slot'||command==='--fetch-mint'){
    requireArgs(command==='--fetch-slot'?1:2)
    if(args.length===2&&!args[1])throw Error('Provide a public mint address')
    return print(await rpc.read(args[1]||''))
  }
  let data=null
  i=args.indexOf('--snapshot')
  if(i>=0){
    const file=args.splice(i,2)[1]
    if(!file||fs.statSync(file).size>16384)throw Error('Snapshot must be a JSON file up to 16 KB')
    data=rpc.validate(JSON.parse(fs.readFileSync(file,'utf8')))
  }
  if(args[0]==='demo'){
    if(args.length>2)requireArgs(2)
    const name=(args[1]||'regret').replace(/\.ritel$/,'')+'.ritel'
    if(!examples.includes(name))throw Error('Unknown example. See ritel examples.')
    if(!data&&['chain.ritel','slot.ritel'].includes(name)){
      data=rpc.validate(require('../fixtures/demo.json'))
      if(!json)console.error('Offline snapshot demo')
    }
    code=fileText(path.join(dir,name))
  } else {
    const inspectors=new Map([['check',lang.check],['--check',lang.check],['--bytecode',lang.compile],['--ast',lang.parse],['--tokens',lang.lex]])
    if(args.length===1 && (inspectors.has(args[0])||['run','--vm','--tree'].includes(args[0])))
      throw Error('Missing program. Use '+args[0]+' FILE or '+args[0]+' - for stdin.')
    const mode=args.length===2?args.shift():'run'
    requireArgs(1)
    if(!inspectors.has(mode)&&!['run','--vm','--tree'].includes(mode)) throw Error('Unknown command. See ritel --help.')
    if(args[0].startsWith('-')&&args[0]!=='-')throw Error('Unknown option. See ritel --help.')
    code=fileText(args[0])
    if(inspectors.has(mode)){
      const result=inspectors.get(mode)(code)
      return print(result,mode.endsWith('check')?'OK · '+result.instructions+' instructions · '+result.functions+' functions':undefined)
    }
    if(mode==='--tree'){
      const result=await run({source:code,snapshot:data,mode:'tree'})
      return print(result,result.output)
    }
  }
  const result=await run({source:code,snapshot:data})
  print(result,result.output)
}
main().catch(e=>{
  const message=lang.diagnostic(code,e,{locale,humor:humor&&!json})
  console.error(json?JSON.stringify({error:message}):message)
  process.exitCode=1
})
