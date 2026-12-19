// A forgiving scanner keeps incomplete edits visible. Never inject raw source as markup.
const RitelInk=(()=>{
  const token=/\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"?|\$[A-Z][A-Z0-9_]*|\b\d+(?:\.\d+)?%?|\b(?:bag|cook|send|bullish|bearish|scan|in|grind|based|rekt|tape|fork|replay|ath|close|dip|each|open|reclaim|SOL)\b|\b[A-Za-z_]\w*(?=\s*\()|=>/g
  const escape=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))
  function html(source){
    if(source.length>50000)return escape(source)
    let i=0,out=''
    for(const m of source.matchAll(token)){
      const v=m[0]
      const type=v.startsWith('//')?'comment':v.startsWith('"')?'string':v.startsWith('$')?'symbol':
        /^\d/.test(v)||v==='SOL'?'amount':/^\s*\(/.test(source.slice(m.index+v.length))?'call':'keyword'
      out+=escape(source.slice(i,m.index))+'<span class="ink-'+type+'">'+escape(v)+'</span>'
      i=m.index+v.length
    }
    return out+escape(source.slice(i))
  }
  return {html}
})()
if(typeof module!=='undefined')module.exports=RitelInk
