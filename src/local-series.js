// Strict parser for simple UTC CSVs and an optional attributed history file.
const LocalSeries=(()=>{
  function valid(ok){if(!ok)throw Error('Invalid local series')}
  function instant(s){
    valid(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.000)?Z$/.test(s))
    const ms=Date.parse(s)
    valid(Number.isSafeInteger(ms)&&new Date(ms).toISOString()===s.replace(/(?:\.000)?Z$/,'.000Z'))
    return ms/1000
  }
  function csv(text){
    valid(typeof text==='string'&&text.length<=150000)
    const lines=text.trim().split(/\r?\n/)
    valid(lines.shift()==='close_utc,close_usdt'&&lines.length>=2&&lines.length<=1200)
    let last=-Infinity
    const rows=lines.map(line=>{
      const fields=line.split(',')
      valid(fields.length===2&&/^\d{1,7}(?:\.\d{1,8})?$/.test(fields[1]))
      const time=instant(fields[0])
      const [whole,frac='']=fields[1].split('.')
      const price=Number(whole)*1e8+Number(frac.padEnd(8,'0'))
      valid(time>last&&price>0&&Number.isSafeInteger(price))
      last=time
      return [time,price]
    })
    return {venue:'Local CSV',symbol:'LOCAL',interval:'UTC',rows}
  }
  function archive(text){
    valid(typeof text==='string'&&text.length<=400000)
    const file=JSON.parse(text)
    valid(file?.format==='ritel-cm-1'&&file.license==='CC BY-NC 4.0'&&file.series?.length===3)
    return ['PNUT','MELANIA','BOME'].map((symbol,i)=>{
      const row=file.series[i]
      valid(row?.symbol===symbol)
      function metric(items){
        valid(Array.isArray(items)&&items.length>=2&&items.length<=2000)
        let last=-Infinity
        return items.map(pair=>{
          valid(Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string'&&/^\d{4}-\d\d-\d\d$/.test(pair[0]))
          const t=instant(pair[0]+'T00:00:00Z')
          valid(t>last&&Number.isFinite(pair[1])&&pair[1]>0&&pair[1]<1e15)
          last=t
          return [t,pair[1]]
        })
      }
      return {symbol,cap:metric(row.cap),usd:metric(row.usd)}
    })
  }
  return {csv,archive}
})()
if(typeof module!=='undefined')module.exports=LocalSeries
