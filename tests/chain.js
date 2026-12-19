const a=require('node:assert/strict'),rpc=require('../src/solana'),lang=require('../src/ritel'),demo=require('../fixtures/demo.json')
const sample=require('node:fs').readFileSync('examples/chain.ritel','utf8')
async function test(){
  const calls=[]
  function mock(result){
    return async(url,opt)=>{
      calls.push(JSON.parse(opt.body))
      a.equal(url,'https://api.mainnet-beta.solana.com')
      a.equal(opt.method,'POST')
      a.equal(opt.redirect,'error')
      a.equal(opt.credentials,'omit')
      return {ok:true,text:async()=>JSON.stringify({jsonrpc:'2.0',id:1,result})}
    }
  }
  const s=await rpc.read('',mock(530))
  a.equal(lang.inspect('shill(slot());',s).output,'530')
  a.throws(()=>lang.inspect(sample,s),/mint/)
  const data=await rpc.read(demo.mint,mock({context:{slot:demo.slot},value:{...demo,uiAmount:0}}))
  a.deepEqual(data,demo)
  a.deepEqual(calls.map(v=>v.method),['getSlot','getTokenSupply'])
  a.deepEqual(calls[1].params,[demo.mint,{commitment:'finalized'}])
  a.equal(lang.inspect(sample,data).output,lang.inspect(sample,data,'tree').output)
  a.match(lang.inspect(sample,data).output,/1234567890\.123456789/)
  a.throws(()=>lang.run(sample),/Snapshot/)
  for(const patch of [{amount:-1},{amount:'18446744073709551616'},{decimals:256},{mint:'invalid'},{slot:1.5},{slot:Number.MAX_SAFE_INTEGER+1}]) a.throws(()=>rpc.validate({...data,...patch}))
  await a.rejects(rpc.read('invalid',mock(0)),/Mint/)
  a.equal(calls.length,2)
  await a.rejects(rpc.read('',async()=>({ok:false,status:429})),/429/)
  await a.rejects(rpc.read('',async()=>({ok:true,text:async()=>'{"id":1,"jsonrpc":"2.0","error":{"code":-1,"message":"missing"}}'})),/missing/)
  a.equal(lang.inspect('shill(supplyText());',{...demo,amount:'1',decimals:0}).output,'1')
  a.equal(lang.inspect('shill(supplyText());',{...demo,amount:'1',decimals:3}).output,'0.001')
  console.log('Solana adapter, mock RPC and snapshot checks passed')
}
test().catch(e=>{console.error(e);process.exitCode=1})
