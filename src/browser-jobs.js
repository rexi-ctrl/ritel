// Keep program text in structured messages, separate from the worker script.
const editorJob=(()=>{
  const script=/*WORKER*/''
  let active
  function stop(reason){
    if(active)active.finish({error:reason})
  }
  function run(job,show){
    stop()
    const button=document.getElementById('stop')
    button.disabled=false
    button.onclick=()=>stop('Run cancelled')
    let worker,timer,url
    const current=active={finish}
    function finish(message){
      if(current!==active)return
      active=null
      clearTimeout(timer)
      worker?.terminate()
      if(url)URL.revokeObjectURL(url)
      button.disabled=true
      if(message.error!==undefined||message.result!==undefined)show(message)
    }
    try{
      url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
      worker=new Worker(url)
      worker.onmessage=event=>finish(event.data)
      worker.onerror=()=>finish({error:'Worker failed. Open this file in a browser that allows local workers.'})
      timer=setTimeout(()=>finish({error:'Time limit reached. Try a shorter program.'}),3000)
      worker.postMessage(job)
    }catch(e){finish({error:'Cannot start editor worker. '+e.message})}
  }
  return {run,stop,script}
})()
