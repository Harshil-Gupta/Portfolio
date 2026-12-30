import {greetingOnly} from './course.js'
import {phoneDevice} from './mic.js'
export const compareWhisper=!!document.querySelector('meta[name="habla-compare"]')&&new URLSearchParams(location.search).get('asr')==='whisper'
export const speechDownload=location.protocol==='file:'?'Spanish transcription is included in this file.':
 compareWhisper?'Whisper · First use downloads about 93 MB.':'TinyASR · First use downloads about 35 MB.'
// A single worker stays warm between short turns. Clips and text are never cached.
let decoder=null,releaseTimer,activeJob
function releaseDecoder(){
 clearTimeout(releaseTimer)
 decoder?.terminate()
 decoder=null
}
export function cancelTranscript(){
 activeJob?.cancel()
}
export const transcribing=()=>!!activeJob
// Use the same minimum signal for the original recording and for edges that
// would be cut off. A single loud word can hide a softer start or ending.
const audible=sample=>Math.abs(sample)>.005
function hasSignal(samples){
 let count=0
 for(const sample of samples)if(audible(sample)&&++count>=160)return true
 return false
}
// Look for a sustained change in a quiet section. Compare 20 ms windows at
// 16 kHz so a steady background or a single click cannot trigger extra gain.
function varyingSignal(samples){
 const frame=320
 let low=Infinity,high=0,active=0
 for(let i=0;i+frame<=samples.length;i+=frame){
   let total=0
   for(let j=i;j<i+frame;j++)total+=Math.abs(samples[j])
   if(total>=.001*frame)active++
   low=Math.min(low,total)
   high=Math.max(high,total)
 }
 return active>=3&&high>4*low
}
function trimSpeech(input,peak){
 let first=0,last=input.length-1
 while(first<last&&Math.abs(input[first])<=.015)first++
 while(last>first&&Math.abs(input[last])<=.015)last--
 if(last-first<1600)return input
 const lead=400,tail=600
 // Boosted clips already use a trim threshold below the original signal floor.
 if(peak>=.1){
   const keepStart=first>lead&&hasSignal(input.subarray(0,first-lead))
   const keepEnd=hasSignal(input.subarray(last+tail))
   // Ignore the natural fade within 100 ms of a louder word.
   const gap=1600
   const softStart=peak<.5&&first>gap&&varyingSignal(input.subarray(0,first-gap))
   const softEnd=peak<.5&&varyingSignal(input.subarray(last+gap))
   if(keepStart)first=input.findIndex(audible)
   if(keepEnd)last=input.findLastIndex(audible)
   if(softStart||softEnd){
     const gain=.5/peak
     // Keep the balance of clips with audible edges. Only lift a faint edge
     // separately if both edges would otherwise be discarded.
     const extra=keepStart||keepEnd?0:Math.min(20,4*gain)-gain
     for(let i=0;i<input.length;i++){
       let level=gain
       if(softStart&&i<first)level+=extra*Math.min(1,(first-i)/lead)
       if(softEnd&&i>last)level+=extra*Math.min(1,(i-last)/tail)
       input[i]*=level
     }
     if(extra&&softStart)first=input.findIndex(audible)
     if(extra&&softEnd)last=input.findLastIndex(audible)
   }
 }
 return input.subarray(Math.max(0,first-lead),last+tail)
}
export function offerTranscript(panel,blob,field,draft){
 const box=document.createElement('div')
 box.className='transcript'
 if(!window.OfflineAudioContext||!window.WebAssembly||!window.Worker){
   box.textContent='Transcription is unavailable here. Replay the clip and type your answer.'
   panel.append(box)
   return
 }
 box.innerHTML='<button type="button" class="choiceMode">Cancel transcription</button>'+
   '<progress aria-label="Loading speech model" max="100" hidden></progress>'+
   '<small role="status">Spanish · On this device. '+speechDownload+' Your audio stays here.</small>'
 panel.append(box)
 panel.scrollIntoView({block:'nearest'})
 const meter=box.querySelector('progress'),button=box.querySelector('button'),status=box.querySelector('small')
 async function start(){
   if(activeJob){cancelTranscript();return}
   let timeout
   const job={cancel:()=>end('Transcription cancelled. You can still replay the recording.')}
   activeJob=job
   const current=()=>activeJob===job&&box.isConnected&&field.isConnected
   function end(message,keep=false){
     if(activeJob!==job)return
     clearTimeout(timeout)
     activeJob=null
     meter.hidden=true
     if(keep){
       decoder.onmessage=decoder.onerror=decoder.onmessageerror=null
       releaseTimer=setTimeout(releaseDecoder,90000)
     }else releaseDecoder()
     status.textContent=message
     button.textContent='Retry transcription'
   }
   const failed=()=>end('Transcription unavailable. Check your connection or type your answer. Your recording is still here.')
   clearTimeout(releaseTimer)
   timeout=setTimeout(failed,180000)
   button.textContent='Cancel transcription'
   status.textContent='Reading your recording…'
   try{
     const context=new OfflineAudioContext(1,1,16000)
     const audio=await context.decodeAudioData(await blob.arrayBuffer())
     if(!current()){job.cancel();return}
     const input=audio.getChannelData(0).subarray(0,16000*11)
     if(input.length<4000||!hasSignal(input)){
       end('No clear speech detected. Try recording again closer to the microphone.')
       return
     }
     // Check silence at the original level. Quiet mics can otherwise lose entire
     // words below the edge threshold. Only boost the decoded copy, never replay.
     let peak=0
     for(const sample of input)peak=Math.max(peak,Math.abs(sample))
     if(peak<.1){
       const gain=Math.min(20,.5/peak)
       for(let i=0;i<input.length;i++)input[i]*=gain
     }
     status.textContent=decoder?'Transcribing Spanish…':'Loading Spanish transcription. The first download may take a minute…'
     decoder??=compareWhisper?new Worker('./whisper-worker.js',{type:'module'}):new Worker('./transcribe-worker.js',{type:'module'})
     decoder.onerror=decoder.onmessageerror=failed
     decoder.onmessage=({data})=>{
       if(!current()){job.cancel();return}
       if(data.state==='loading'){
         clearTimeout(timeout)
         timeout=setTimeout(failed,180000)
         meter.hidden=false
         meter.value=data.percent
         return
       }
       if(data.state==='ready'){meter.hidden=true;status.textContent='Transcribing Spanish…';return}
       if(data.state!=='done'){failed();return}
       if(!data.text?.trim()){end('No words detected. Replay the clip or try another recording.',true);return}
       // Short number clips can send a decoder into a loop like 90.000.000.000...
       // Don't guess a quantity or replace a draft with repeated digit groups.
       if(/([.,]\d{3})\1{5,}/.test(data.text.slice(0,1000))){
         end('The transcript kept repeating digits. Replay the clip, record again or type your answer.',true)
         return
       }
       end('',true)
       const words=data.text.trim().slice(0,1000)
       function fill(){
         if(!field.isConnected||!box.isConnected)return
         const limit=field.maxLength<0?Infinity:field.maxLength
         const previous=field.value
         const inserted=words.slice(0,limit)
         field.value=inserted
         field.dispatchEvent(new Event('input',{bubbles:true}))
         if(field.id==='reply'){
           field.dataset.transcribed='yes'
           field.addEventListener('input',()=>{delete field.dataset.transcribed},{once:true})
         }
         if(previous&&previous!==inserted){
           button.textContent='Undo replacement'
           button.onclick=()=>{
             if(field.value!==inserted)return
             field.value=previous
             field.dispatchEvent(new Event('input',{bubbles:true}))
             status.textContent='Previous answer restored.'
             button.remove()
           }
           field.addEventListener('input',()=>button.remove(),{once:true})
         }else button.remove()
         box.querySelector('p')?.remove()
         status.textContent=words.length>limit?'Answer filled to the character limit. Check the ending.':'Answer filled. Edit it before submitting if needed.'
         if(field.id==='reply'&&greetingOnly(inserted)){
           status.textContent='Answer filled. Only a greeting came through. If you said more, replay the clip, edit the text or record again before checking.'
           field.addEventListener('input',()=>{status.textContent='Review your edited answer before checking.'},{once:true})
         }
         if(phoneDevice){
           const edit=document.createElement('button')
           edit.type='button'
           edit.className='choiceMode editWords'
           edit.textContent='Correct words'
           edit.onclick=()=>{
             if(field.value!==inserted)return
             status.textContent='Type or use your Spanish keyboard microphone. Your keyboard may process speech online.'
             field.focus()
             field.setSelectionRange(0,inserted.length)
           }
           box.append(edit)
           field.addEventListener('input',()=>{
             edit.remove()
             if(box.isConnected)status.textContent='Review your edited answer before checking.'
           },{once:true})
         }
         field.scrollIntoView({block:'nearest'})
       }
       if(field.value===draft&&!(draft&&field.hasAttribute('data-confirm-replacement'))){
         fill()
         return
       }
       // Recall also protects text already present when recording started.
       const transcript=document.createElement('p')
       transcript.lang='es'
       transcript.textContent=words.slice(0,field.maxLength>0?field.maxLength:1000)
       box.prepend(transcript)
       status.textContent='Your edits were kept. Replace them with this recording?'
       button.textContent='Replace my answer'
       button.onclick=fill
     }
     const spoken=trimSpeech(input,peak)
     const samples=new Float32Array(spoken.length+4000)
     samples.set(spoken,1600)
     decoder.postMessage(samples,[samples.buffer])
   }catch{failed()}
 }
 button.onclick=start
 start()
}
window.addEventListener('pagehide',()=>{cancelTranscript();releaseDecoder()})
