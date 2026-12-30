// TinyASR file API (Apache-2.0), Silero VAD (MIT). Only fixed Spanish assets are fetched.
const asset=name=>fetch('./speech-v3/'+name)
let api,model,language,errorBuffer

function allocate(bytes){
 const ptr=api.tinyasr_alloc(bytes.byteLength)
 if(!ptr)throw Error('Allocation failed')
 new Uint8Array(api.memory.buffer,ptr,bytes.byteLength).set(bytes)
 return ptr
}

async function load(){
 const response=await asset('tinyasr.wasm')
 if(!response.ok)throw Error('Runtime unavailable')
 const {instance}=await WebAssembly.instantiate(await response.arrayBuffer(),{env:{now:()=>performance.now()/1000}})
 api=instance.exports
 // Files retain their gzip bytes even on hosts that infer encoding from the extension.
 async function unpack(name){
   const res=await asset(name)
   if(!res.ok)throw Error('Model unavailable')
   const stream=res.body.pipeThrough(new DecompressionStream('gzip'))
   const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
   return [allocate(bytes),bytes.length]
 }
 postMessage({state:'loading',percent:3})
 const vad=await unpack('vad.bin')
 postMessage({state:'loading',percent:8})
 const pack=await unpack('spanish.bin')
 postMessage({state:'loading',percent:95})
 errorBuffer=api.tinyasr_alloc(512)
 language=allocate(new TextEncoder().encode('es\0'))
 model=api.tinyasr_load(...pack,...vad,errorBuffer,512)
 api.tinyasr_dealloc(...pack)
 api.tinyasr_dealloc(...vad)
 if(!model)throw Error('Cannot load Spanish model')
}

function transcribe(samples){
 // Extra silence helps the speech detector retain isolated words.
 const audio=new Float32Array(samples.length+16000)
 audio.set(samples,8000)
 const ptr=allocate(new Uint8Array(audio.buffer))
 const file=api.tinyasr_file_new(model,language,4,errorBuffer,512)
 try{
   if(!file)throw Error('Decoder unavailable')
   api.tinyasr_file_push(file,ptr,audio.length)
   api.tinyasr_file_finish(file)
   const words=[]
   for(let result;(result=api.tinyasr_file_next(file));){
     const memory=new Uint8Array(api.memory.buffer)
     const end=memory.indexOf(0,result)
     if(end<result)throw Error('Invalid result')
     const json=new TextDecoder().decode(memory.subarray(result,end))
     for(const word of JSON.parse(json))words.push(word.text)
   }
   return words.join(' ').trim().slice(0,1000)
 }finally{
   if(file)api.tinyasr_file_free(file)
   api.tinyasr_dealloc(ptr,audio.byteLength)
 }
}

self.onmessage=async({data})=>{
 try{
   if(!(data instanceof Float32Array)||data.length>180000)throw Error('Invalid recording')
   if(!model)await load()
   postMessage({state:'ready'})
   postMessage({state:'done',text:transcribe(data)})
 }catch{
   postMessage({state:'failed'})
 }
}
