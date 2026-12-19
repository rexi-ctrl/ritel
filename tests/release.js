const a=require('node:assert/strict'),fs=require('node:fs'),r=require('../src/ritel')
const read=f=>fs.readFileSync(f,'utf8')
const examples=fs.readdirSync('examples').filter(n=>n.endsWith('.ritel'))
const page=read('Ritel-Playground.html')
const options=page.split('<select id=pick')[1].split('</select>')[0]
a.deepEqual(Array.from(options.matchAll(/<option value=([\w-]+)>/g),m=>m[1]+'.ritel').sort(),examples.sort())
for(const f of ['Start','Club','Playground','Fork']){
  const html=read('Ritel-'+f+'.html')
  a.match(html,/<html lang=en>/)
  a.doesNotMatch(html,/#\w+\.\d+\.\d+/)
  a.doesNotMatch(html,/\/\*(WORKER|LANG|SAMPLES|JOBS|INK)\*\/|<script[^>]* src=/i)
  if(f!=='Fork')a.ok(html.includes(require('../package.json').version))
}
for(const engine of ['tree','vm']){
  function check(source,want){a.equal(r.inspect(source,null,engine).output,want)}
  check(read('examples/round-trip.ritel'),'Round trip 0.75 SOL Return in bps -2500')
  check(read('examples/exit-liquidity.ritel'),'Entry 1.00 SOL PnL 1.00 SOL\nEntry 10.00 SOL PnL -8.00 SOL')
  check('bag t=tape $LOSS [0.000000001 SOL,-0.01%,+100%];shill(quote(t,1),quote(t,2));','0.00 SOL 0.00 SOL')
  check('bag w=portfolio(1 SOL);w=buy(w,0.1 $A,0.000000001 SOL);w=sell(w,0.1 $A,0.000000001 SOL);shill(cash(w),realized(w));','0.999999999 SOL -0.000000001 SOL')
  for(const n of [1,2,3,7,29,1000]){
    check('bag sum=0 SOL;scan q in split(0.123456789 SOL,'+n+'){sum=sum+q;}shill(sum);','0.123456789 SOL')
  }
  for(const [bps,want] of [[0,'0.00'],[1,'0.000000001'],[9999,'0.000000007'],[10000,'0.000000007']]){
    check('shill(fee(0.000000007 SOL,'+bps+'));',want+' SOL')
  }
}
console.log(examples.length,'examples listed, standalone builds and 28 expected-value checks passed')

// Check the tracked assets used by the README and the sharing card.
for(const [name,width,height] of [['banner',2172,724],['terminal',1600,2000],['rito-small',128,128]]){
  const bytes=fs.readFileSync('mascot/'+name+'.png')
  a.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a')
  a.equal(bytes.readUInt32BE(16),width,name)
  a.equal(bytes.readUInt32BE(20),height,name)
}
a.equal(r.run(read('examples/regret.ritel')),'Screenshot: 10.00 SOL\nWallet:     0.00 SOL')
