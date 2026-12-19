// Shared dispatcher for the CLI and offline editor workers.
function executeRitel(lang,job) {
  const {source,mode,snapshot}=job
  if(mode==='grade')return Club(lang,Challenge,[]).grade(job.lesson,source)
  if(mode==='ast')return {output:JSON.stringify(lang.parse(source),null,2)}
  if(mode==='byte')return {output:lang.opcodes.map((n,i)=>i+' '+n).join(' · ')+'\n\n'+JSON.stringify(lang.compile(source),null,2)}
  return lang.inspect(source,snapshot,mode||'vm')
}
if(typeof module!=='undefined')module.exports=executeRitel
