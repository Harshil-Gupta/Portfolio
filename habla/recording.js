import {listeningFace} from './sofia.js'
import {micBlock,micReason} from './mic.js'
import {cancelTranscript,offerTranscript} from './transcript.js'

// A request can outlive the exercise, including while the permission sheet is open.
let capture=null,playback=null
export const capturing=()=>!!capture
export const waitingForMic=()=>!!capture&&!capture.rec
export const canRecord=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
const stopTracks=stream=>stream?.getTracks().forEach(track=>track.stop())
const interruptedRecording='Recording interrupted. Try again or type your answer.'
function release(run,message){
 if(capture!==run)return
 capture=null
 listeningFace(false)
 clearTimeout(run.timer)
 const {rec,button,status,stream}=run
 if(rec){
   rec.onstop=rec.ondataavailable=rec.onpause=rec.onerror=null
   try{if(rec.state!=='inactive')rec.stop()}catch{/* Already interrupted. */}
 }
 stopTracks(stream)
 button.disabled=false
 button.innerHTML=run.label
 status.textContent=message
}
export function interruptCapture(){
 cancelTranscript()
 playback?.audio.pause()
 if(capture)release(capture,'Recording interrupted. Record again or type your answer.')
}
function discardPlayback(){
 cancelTranscript()
 if(!playback)return
 playback.audio.pause()
 URL.revokeObjectURL(playback.url)
 playback.panel.replaceChildren()
 playback=null
}
// Move the current recording only within the same prompt. Never keep the
// detached editor (or its transcript buttons) alive through the playback panel.
export function moveRecording(audio,panel,status){
 if(!playback||playback.audio!==audio||!panel)return
 audio.pause()
 playback.panel=panel
 audio.onerror=()=>{if(playback?.audio===audio)status.textContent='Cannot play this clip. Try recording again or type your answer.'}
 panel.append(audio)
}
export function clearClip(){
 interruptCapture()
 discardPlayback()
}
function finishCapture(run){
 if(capture!==run||!run.rec)return
 // An interruption can change the state without delivering pause or stop.
 if(run.rec.state!=='recording'){release(run,interruptedRecording);return}
 run.button.disabled=true
 try{
   clearTimeout(run.timer)
   run.timer=setTimeout(()=>release(run,interruptedRecording),5000)
   run.stopRequested=true
   run.rec.stop()
 }catch{release(run,'Could not finish recording. Try again or type your answer.')}
}
export async function toggleCapture(button,panel,status,field,student){
 if(waitingForMic()){
   // A browser prompt may still resolve after the learner has gone back to typing.
   release(capture,'Microphone request cancelled. You can type your answer.')
   return
 }
 if(capture){finishCapture(capture);return}
 if(!canRecord()||micBlock()){
   status.textContent=micBlock()||'Recording is unavailable in this browser. Type your answer instead.'
   return
 }
 cancelTranscript()
 const run=capture={button,status,label:button.innerHTML,draft:field.value}
 playback?.audio.pause()
 button.textContent='Cancel'
 status.textContent='Waiting for microphone access…'
 try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(capture!==run){stopTracks(stream);return}
   run.stream=stream
   const rec=run.rec=new MediaRecorder(stream),parts=[]
   const interrupted=()=>release(run,interruptedRecording)
   stream.getTracks().forEach(track=>track.addEventListener?.('ended',interrupted,{once:true}))
   rec.onerror=rec.onpause=interrupted
   rec.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)}
   rec.onstop=()=>{
     if(capture!==run)return
     if(!parts.length){release(run,'No audio recorded. Try again or type your answer.');return}
     // A lost device can deliver a partial clip before its track ends.
     if(!run.stopRequested){interrupted();return}
     release(run,'')
     const blob=new Blob(parts,{type:parts[0].type||rec.mimeType})
     const audio=document.createElement('audio')
     audio.controls=true
     audio.setAttribute('aria-label','Your recording')
     const url=URL.createObjectURL(blob)
     playback={audio,url,panel}
     panel.replaceChildren()
     moveRecording(audio,panel,status)
     audio.src=url
     if(field)offerTranscript(panel,blob,field,run.draft)
   }
   rec.start()
   listeningFace(true)
   discardPlayback()
   run.timer=setTimeout(()=>finishCapture(run),10000)
   button.disabled=false
   button.textContent=student?'Stop':'Stop recording'
   status.textContent='Recording…'
 }catch(error){release(run,micReason(error.name))}
}
