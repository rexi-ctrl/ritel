'use strict'
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
if(!isMainThread && workerData?.ritelJob){
  try{parentPort.postMessage({result:require('./jobs')(require('./ritel'),workerData.ritelJob)})}
  catch(e){parentPort.postMessage({error:e.message})}
}

module.exports=function run(job,{timeout=3000,signal}={}){
  return new Promise((resolve,reject)=>{
    const cancel=()=>finish('Run cancelled')
    if(signal?.aborted)return reject(Error('Run cancelled'))
    const thread=new Worker(__filename,{workerData:{ritelJob:job},resourceLimits:{maxOldGenerationSizeMb:96}})
    const timer=setTimeout(()=>finish('Time limit reached'),timeout)
    let done=false
    function finish(error,result){
      if(done)return
      done=true
      clearTimeout(timer)
      signal?.removeEventListener('abort',cancel)
      thread.terminate()
      if(error)reject(Error(error))
      else resolve(result)
    }
    signal?.addEventListener('abort',cancel,{once:true})
    thread.once('message',m=>finish(m.error,m.result))
    thread.once('error',e=>finish(e.message))
    thread.once('exit',()=>finish('Worker exited early'))
  })
}
