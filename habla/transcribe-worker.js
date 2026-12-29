// Runs only on the student site, on request. No audio leaves this worker.
import {env,AutomaticSpeechRecognitionPipeline,WhisperForConditionalGeneration,WhisperProcessor,WhisperTokenizer,WhisperFeatureExtractor} from './speech-v2/transformers.min.js'

const base=new URL('./speech-v2/',self.location.href).href
env.allowRemoteModels=false
env.allowLocalModels=true
env.localModelPath=base
env.useBrowserCache=false // Use the origin's versioned HTTP cache.
env.useWasmCache=false
const wasm=env.backends.onnx.wasm
wasm.numThreads=1
wasm.wasmPaths={wasm:base+'ort.wasm',mjs:base+'ort.mjs'}

async function loadModel(){
 const json=async name=>(await fetch(base+'base/'+name+'.json')).json()
 const files=new Map()
 let last=-1
 function progress({status,file,loaded,total}){
   if(status!=='progress'||!file?.endsWith('.onnx')||!total)return
   files.set(file,{loaded,total})
   if(files.size!==2)return
   const parts=[...files.values()]
   const percent=Math.floor(parts.reduce((sum,f)=>sum+f.loaded,0)*100/parts.reduce((sum,f)=>sum+f.total,0))
   if(percent>last){
     self.postMessage({state:'loading',percent})
     last=percent
   }
 }
 const [model,vocabulary,settings,features]=await Promise.all([
   WhisperForConditionalGeneration.from_pretrained('base',{
     local_files_only:true,device:'wasm',dtype:'q8',progress_callback:progress,
     // Extended graph optimization rejects this merged quantized decoder.
     session_options:{graphOptimizationLevel:'basic'}
   }),
   json('tokenizer'),json('tokenizer_config'),json('preprocessor_config')
 ])
 const tokenizer=new WhisperTokenizer(vocabulary,settings)
 const processor=new WhisperProcessor({},{tokenizer,feature_extractor:new WhisperFeatureExtractor(features)})
 return new AutomaticSpeechRecognitionPipeline({task:'automatic-speech-recognition',model,processor,tokenizer})
}

let model
self.onmessage=async({data:samples})=>{
 try{
   model??=await loadModel()
   self.postMessage({state:'ready'})
   const {text}=await model(samples,{
     language:'spanish',task:'transcribe',max_new_tokens:64,do_sample:false
   })
   self.postMessage({state:'done',text:text.trim()})
 }catch(error){
   self.postMessage({state:'failed'})
 }
}
