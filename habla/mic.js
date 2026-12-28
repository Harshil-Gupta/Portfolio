export const phoneDevice=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const phoneHelp='Tap the answer box, select your Spanish keyboard and use its microphone for dictation.'
export function micBlock(){
 if(phoneDevice&&!window.isSecureContext)return 'Open the HTTPS link in Safari or Chrome to use your microphone.'
 if(!window.isSecureContext)return 'This page cannot request the microphone. Open Habla directly in Chrome on HTTPS or http://127.0.0.1:4317/.'
 const policy=document.permissionsPolicy||document.featurePolicy
 if(policy?.allowsFeature?.('microphone')===false)return 'Microphone blocked by the page or embedded preview. Open Habla directly in Chrome instead.'
 return ''
}
export function micReason(code){
 if(phoneDevice){
   if(['network','service-not-allowed','language-not-supported'].includes(code))return 'Browser dictation unavailable. '+phoneHelp
   if(['NotAllowedError','not-allowed'].includes(code))return 'Allow microphone access in the browser and phone settings, then reload.'
   if(['NotFoundError','NotReadableError','audio-capture'].includes(code))return 'Cannot open the microphone. Check Bluetooth and close any active call.'
 }
 const reasons={
 'not-allowed':'Microphone blocked. Allow microphone access in the browser’s site settings and Windows Privacy & security > Microphone, then reload.',
 'service-not-allowed':'The browser blocked its speech service. Try Chrome or use typed answers.',
 'network':'Cannot reach the speech service. Set up on-device Spanish in Chrome, or click the answer box and use Windows + H with Spanish input selected.',
 'audio-capture':'The browser could not capture audio. Check the selected input and close other recording apps.',
 'no-speech':'No speech detected. Check mute and the input device, then try again.',
 'language-not-supported':'Spanish dictation is unavailable in this browser. Try Chrome or type instead.',
 'aborted':'Dictation was interrupted. Press Speak to retry.',
 'NotFoundError':'No microphone found. Connect one and select it in Windows Sound > Input.',
 'NotReadableError':'The microphone is unavailable or busy. Close other recording apps and check Windows Sound > Input.',
 'NotSupportedError':'This browser cannot record audio in this format. Try Chrome.',
 'SecurityError':'This page blocks audio capture. Open Habla directly in Chrome.'
 }
 return micBlock()||reasons[code==='NotAllowedError'?'not-allowed':code]||'Audio is unavailable. Try again or type your answer.'
}
let pendingTest=null
export function stopTest(){
 const run=pendingTest
 if(!run)return
 pendingTest=null
 clearInterval(run.timer)
 run.stream?.getTracks().forEach(t=>t.stop())
 run.audio?.close().catch(()=>{})
 run.button.disabled=false
 run.meter.hidden=true
}
export async function checkMic(button,result,meter){
 stopTest()
 const problem=micBlock()
 if(problem||!navigator.mediaDevices?.getUserMedia){
   result.textContent=problem||'This browser cannot capture audio. Open Habla directly in Chrome.'
   return
 }
 const run=pendingTest={button,meter}
 button.disabled=true
 result.textContent='Allow microphone access if asked. Say a few words. No recording is saved.'
 try{
   window.speechSynthesis?.cancel()
   const audio=run.audio=new AudioContext()
   const stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(pendingTest!==run){stream.getTracks().forEach(t=>t.stop());return}
   run.stream=stream
   const device=stream.getAudioTracks()[0]?.label||'Default microphone'
   const source=audio.createMediaStreamSource(stream)
   const analyser=audio.createAnalyser()
   source.connect(analyser)
   run.source=source
   const samples=new Float32Array(analyser.fftSize)
   const until=performance.now()+4000
   let peak=0
   meter.hidden=false
   result.textContent=device+' - Speak for four seconds…'
   run.timer=setInterval(()=>{
     analyser.getFloatTimeDomainData(samples)
     const level=Math.max(...samples.map(Math.abs))
     peak=Math.max(peak,level)
     meter.value=Math.min(1,level*6)
     if(performance.now()<until)return
     result.textContent=device+' - '+(peak>.005?'Audio detected. If Speak fails, check browser dictation support and your connection.':'Access allowed, but no clear signal. Check mute and your input device.')
     stopTest()
   },80)
 }catch(e){if(pendingTest===run){result.textContent=micReason(e.name);stopTest()}}
}
window.addEventListener('pagehide',stopTest)

const localOptions={langs:['es-ES'],processLocally:true}
let localSpanish=false
export async function detectLocalSpanish(){
 if(localSpanish)return true
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 try{
   if(Speech?.available&&'processLocally' in Speech.prototype)
     localSpanish=await Speech.available(localOptions)==='available'
 }catch{/* Typing and local replay remain available. */}
 return localSpanish
}
export function useLocalSpanish(){return localSpanish}
export function prepareSpanish(rec){
 rec.lang='es-ES'
 if(localSpanish){
   if(!('processLocally' in rec))throw new DOMException('Unsupported','NotSupportedError')
   rec.processLocally=true
   if(!rec.processLocally)throw new DOMException('Unsupported','NotSupportedError')
 }
}
export function spanishSetup(anchor){
 const row=document.createElement('div')
 row.className='speechSetup'
 const button=document.createElement('button'),info=document.createElement('small')
 button.type='button'
 button.className='choiceMode'
 info.setAttribute('role','status')
 row.append(button,info)
 anchor.after(row)
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 const fallback=phoneDevice?phoneHelp:'Try desktop Chrome. On Windows you can also select Spanish input, click the answer box and press Windows + H for online voice typing.'
 function ready(){
   localSpanish=true
   button.hidden=true
   info.textContent='On-device Spanish ready. Use Speak or Dictate in an exercise.'
 }
 if(localSpanish){ready();return}
 async function probe(){
   button.hidden=true
   try{
     if(!Speech?.available||!('processLocally' in Speech.prototype))throw Error()
     const state=await Speech.available(localOptions)
     if(!row.isConnected)return
     if(state==='available'){ready();return}
     if(state==='downloading'){
       info.textContent='Spanish is downloading.'
       button.textContent='Check download'
       button.onclick=probe
     }else if(state==='downloadable'&&Speech.install){
       info.textContent='One language download lets Speak work without the online speech service.'
       button.textContent='Install on-device Spanish'
       button.onclick=async()=>{
         button.disabled=true
         info.textContent='Downloading Spanish. Keep this tab open.'
         try{
           if(!await Speech.install(localOptions))throw Error()
           await probe()
         }catch{
           info.textContent='Spanish download failed. Check your connection and try again. '+fallback
         }finally{button.disabled=false}
       }
     }else throw Error()
     button.hidden=false
   }catch{info.textContent=phoneDevice?'Prefer keyboard dictation? '+phoneHelp:'On-device Spanish unavailable. '+fallback}
 }
 probe()
}
