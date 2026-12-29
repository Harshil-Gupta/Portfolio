// Only public speech files within the guest deployment. Never cache user data.
const scope=self.registration.scope
const cacheName='habla-speech-v2-'+scope
const paths=[
 'transcribe-worker.js',
 ...['transformers.min.js','ort.mjs','ort.wasm','base/config.json',
 'base/tokenizer.json','base/tokenizer_config.json','base/preprocessor_config.json',
 'base/generation_config.json','base/onnx/encoder_model_quantized.onnx',
 'base/onnx/decoder_model_merged_quantized.onnx'].map(path=>'speech-v2/'+path)
]
const urls=new Set(paths.map(path=>new URL(path,scope).href))
const pending=new Map()
async function storeAsset(url){
 const cache=await caches.open(cacheName)
 if(await cache.match(url))return
 const response=await fetch(url,{priority:'low',signal:AbortSignal.timeout(120000)})
 if(response.status!==200||response.redirected||response.headers.get('content-type')?.includes('text/html')){
   throw Error('Speech asset unavailable')
 }
 await cache.put(url,response)
}
function ensureAsset(url){
 if(!pending.has(url))pending.set(url,storeAsset(url).finally(()=>pending.delete(url)))
 return pending.get(url)
}
let preparing
async function prepare(){
 // One file at a time, without starting inference.
 for(const url of urls)await ensureAsset(url)
}
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('message',event=>{
 if(event.data!=='prepare-base-q8')return
 preparing??=prepare().then(()=>'base-q8-ready',()=>'base-q8-deferred').finally(()=>{preparing=null})
 event.waitUntil(preparing.then(result=>event.source?.postMessage(result)))
})
self.addEventListener('fetch',event=>{
 const {request}=event
 if(request.method!=='GET'||!urls.has(request.url)||request.headers.has('range'))return
 event.respondWith((async()=>{
   try{
     await ensureAsset(request.url)
     const response=await (await caches.open(cacheName)).match(request.url)
     if(response)return response
   }catch{/* Storage may be unavailable. */}
   return fetch(request)
 })())
})
