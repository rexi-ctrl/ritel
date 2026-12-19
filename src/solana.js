// Only this host adapter performs I/O. Ritel programs never receive fetch.
const SolanaRead=(()=>{
  const endpoint='https://api.mainnet-beta.solana.com'
  function check(ok,reason){if(!ok) throw Error(reason)}
  function validateMint(s) {
    const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
    check(typeof s==='string'&&s.length>=32&&s.length<=44,'Mint must be a Solana public address')
    let n=0n
    for(const ch of s){
      const index=alphabet.indexOf(ch)
      check(index>=0,'Invalid mint character')
      n=n*58n+BigInt(index)
    }
    let bytes=s.match(/^1*/)[0].length
    while(n){bytes++;n>>=8n}
    check(bytes===32,'Mint address must be 32 bytes')
    return s
  }
  function validate(s) {
    check(s?.format==='ritel-snapshot-1'&&Number.isSafeInteger(s.slot)&&s.slot>=0,'Invalid snapshot or slot')
    const result={format:s.format,slot:s.slot}
    if(s.mint!==undefined){
      result.mint=validateMint(s.mint)
      check(typeof s.amount==='string'&&/^(0|[1-9][0-9]{0,19})$/.test(s.amount)&&BigInt(s.amount)<=18446744073709551615n,'Invalid supply')
      check(Number.isInteger(s.decimals)&&s.decimals>=0&&s.decimals<=255,'Invalid decimals')
      result.amount=s.amount
      result.decimals=s.decimals
    } else check(s.amount===undefined&&s.decimals===undefined,'Missing mint')
    return Object.freeze(result)
  }
  async function read(mint='',request=globalThis.fetch) {
    const method=mint?'getTokenSupply':'getSlot'
    const params=mint?[validateMint(mint)]:[]
    params.push({commitment:'finalized'})
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000)
    try {
      const response=await request(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),
        signal:ctrl.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'
      })
      check(response.ok,'Solana RPC HTTP '+response.status)
      const text=await response.text()
      check(text.length<=65536,'RPC response too long')
      const r=JSON.parse(text)
      check(r?.id===1&&r.jsonrpc==='2.0','Unexpected RPC response')
      if(r.error) throw Error('RPC '+r.error.code+' · '+String(r.error.message).slice(0,150))
      const data={format:'ritel-snapshot-1'}
      if(!mint) return validate({...data,slot:r.result})
      const {context,value}=r.result||{}
      return validate({...data,slot:context?.slot,mint,amount:value?.amount,decimals:value?.decimals})
    } catch(e) {
      if(ctrl.signal.aborted) throw Error('Solana RPC timeout (9 seconds)')
      throw e
    } finally {clearTimeout(timer)}
  }
  return {read,validate,validateMint}
})()
if(typeof module!=='undefined') module.exports=SolanaRead
