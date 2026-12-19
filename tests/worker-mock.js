// Execute the actual embedded worker in a separate, synchronous VM for DOM assertions.
const vm=require('node:vm')
module.exports={
  URL:{createObjectURL:blob=>blob.code,revokeObjectURL(){}},
  Blob:class{constructor([code]){this.code=code}},
  Worker:class{
    constructor(code){
      this.self={postMessage:data=>this.onmessage({data})}
      vm.runInNewContext(code,{self:this.self})
    }
    postMessage(data){this.self.onmessage({data})}
    terminate(){}
  },
  setTimeout,clearTimeout
}
