import {animateSpanish} from './sofia.js'
// Prefer the local Spanish pack unless the learner selected a device voice.
const voiceKey='habla:spanish-voice'
const packName=id=>id==='sofia'?'Sofía':id==='built-in'?'Davefx':''
let preferredVoice=typeof window==='undefined'?'':'built-in',pendingSpeech=null
if(typeof window!=='undefined')try{preferredVoice=localStorage.getItem(voiceKey)??'built-in'}catch{}
const localeOf=v=>String(v.lang||'').replaceAll('_','-')
const voiceId=v=>JSON.stringify([localeOf(v),v.name,v.voiceURI])
export function spanishVoices(list){
 const score=v=>(/^es-ES($|-)/i.test(localeOf(v))?100:0)+
   (/natural|neural|premium|enhanced|mejorada|alta calidad/i.test(v.name)?10:0)+(v.localService?1:0)
 return list.filter(v=>/^es($|-)/i.test(localeOf(v))).sort((a,b)=>score(b)-score(a))
}
export function lessonSpeech(item){
 return item.prompt.includes('___')?item.prompt.replace(/\s*\([^()]*\)\s*$/,'').replace('___',item.answer):item.answer
}
export function cancelSpanish(){
 const old=pendingSpeech
 pendingSpeech=null
 old?.cancel()
 window.speechSynthesis?.cancel()
}
function availableSpanish(){
 try{return spanishVoices(window.speechSynthesis?.getVoices?.()||[])}catch{return []}
}
function missingSpanish(){
 const intro='No local Spanish voice available. '
 if(/^Win/i.test(globalThis.navigator?.platform||'')){
   return intro+'In Windows Settings → Time & language → Language & region, add Spanish (Spain) with Text-to-speech. Restart the browser if needed, then try again.'
 }
 return intro+'Try opening Habla in your regular browser or install a Spanish text-to-speech voice in device settings.'
}
export function playSpanish(text,rate,output,mode='',choice=preferredVoice,onEnd){
 cancelSpanish()
 const speaker=packName(choice)||'Davefx'
 const synth=window.speechSynthesis
 const failure='Spanish playback failed. Try another Spanish voice on Home or check your sound settings.'
 let wait,watch,started=false,stopAnimation,clip,clipUrl,usingPack=false,triedPack=false
 const current=()=>pendingSpeech===run
 function dispose(){
   stopAnimation?.()
   stopAnimation=null
   clearTimeout(wait);clearTimeout(watch)
   synth?.removeEventListener?.('voiceschanged',attempt)
   if(clip){
     clip.onplaying=clip.onended=clip.onerror=null
     clip.pause()
     clip.removeAttribute('src')
     clip.load()
     clip=null
   }
   if(clipUrl){URL.revokeObjectURL(clipUrl);clipUrl=null}
 }
 function done(message){
   if(!current())return
   dispose()
   pendingSpeech=null
   output.textContent=message
   if(!message)onEnd?.()
 }
 const run=pendingSpeech={cancel(){
   dispose()
   output.textContent=''
 }}
 function packFailed(){
   if(!current()||!usingPack)return
   usingPack=false
   dispose()
   // A local prompt must never opt someone into an online voice.
   if(started){done(failure);return}
   if(synth&&window.SpeechSynthesisUtterance)attempt()
   if(!started)done('Built-in audio unavailable. '+missingSpanish())
 }
 async function bundled(){
   if(!current()||usingPack)return
   if(triedPack){done(failure);return}
   triedPack=usingPack=true
   dispose()
   output.textContent='Loading built-in Spanish…'
   watch=setTimeout(packFailed,12000)
   try{
     const pack=(choice==='sofia'?await import('./voice-sofia.js'):await import('./voice-pack.js')).voicePack
     if(!current()||!usingPack)return
     const key=text.normalize('NFC').trim()
     if(pack.files&&Object.hasOwn(pack.files,key)){
       clip=new Audio(pack.files[key])
     }else if(pack.clips&&Object.hasOwn(pack.clips,key)){
       const bytes=Uint8Array.from(atob(pack.clips[key]),c=>c.charCodeAt(0))
       clipUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
       clip=new Audio(clipUrl)
     }else{return packFailed()}
     clip.playbackRate=rate/.94
     clip.onplaying=()=>{
       if(!current()||!usingPack)return
       clearTimeout(watch)
       stopAnimation?.()
       const duration=Number.isFinite(clip.duration)?clip.duration:Math.max(.5,key.length*.074)
       stopAnimation=animateSpanish({text:key,rate:key.length*.074*clip.playbackRate/duration})
       output.textContent=speaker+' is speaking.'
     }
     clip.onended=()=>{if(usingPack)done(mode==='test'?'Built-in Spanish · '+pack.label+' · '+speaker:'')}
     clip.onerror=packFailed
     await clip.play()
   }catch(e){
     if(!current()||!usingPack)return
     if(e.name==='NotAllowedError')done('Tap Listen to start playback.')
     else packFailed()
   }
 }
 if(packName(choice)||!synth||!window.SpeechSynthesisUtterance){bundled();return}
 function attempt(){
   if(!current()||started)return
   const voices=availableSpanish()
   const voice=triedPack?voices.find(v=>v.localService===true):
     choice?voices.find(v=>voiceId(v)===choice):voices[0]
   if(!voice)return
   started=true
   dispose()
   const u=new SpeechSynthesisUtterance(text.normalize('NFC').trim())
   u.voice=voice
   u.lang=localeOf(voice)
   u.rate=rate
   output.textContent=triedPack?'Using a local device voice…':mode?'Starting Spanish playback…':''
   watch=setTimeout(()=>{if(current()){bundled();synth.cancel()}},6500)
   u.onstart=()=>{
     if(!current()||usingPack)return
     stopAnimation=animateSpanish(u)
     clearTimeout(watch)
     if(current()&&mode)output.textContent='Playing Spanish…'
   }
   u.onend=()=>{if(!usingPack)done(mode==='test'?voice.name+' · '+u.lang:'')}
   u.onerror=e=>{
     if(usingPack)return
     if(['canceled','interrupted'].includes(e.error)){onEnd=null;done('')}
     else bundled()
   }
   try{synth.speak(u)}catch{bundled()}
 }
 attempt()
 if(!started&&current()){
   if(typeof Audio!=='undefined'){bundled();return}
   output.textContent='Looking for a Spanish voice…'
   synth.addEventListener?.('voiceschanged',attempt)
   wait=setTimeout(()=>{attempt();if(!started)done(missingSpanish())},1800)
 }
}
export function firstSpeaker(){
 return preferredVoice==='sofia'?'sofia':'built-in'
}
export const voiceSamples=['¡Hola! ¿Qué quieres comer?','Dos cafés, por favor.','veintidós',
 'treinta y siete','noventa y nueve','Con tarjeta, gracias.','¿Qué hiciste ayer?']
let refreshVoiceOptions
export function voiceSettings(parent,preview){
 const box=document.createElement('details')
 box.className='voiceOptions'
 box.innerHTML='<summary>Spanish voice</summary><label>Playback voice<select id="voiceChoice"></select></label><label>Sample phrase<select lang="es" id="voiceSample"></select></label><button type="button" class="choiceMode">Preview voice</button><small role="status"></small>'
 box.insertAdjacentHTML('beforeend','<p class="voiceCredit">Sofía uses <a href="https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_ES/sharvard/medium/MODEL_CARD" target="_blank" rel="noreferrer">Piper Sharvard</a>, trained on <a href="https://doi.org/10.7488/ds/75" target="_blank" rel="noreferrer">Sharvard_IJA</a> by V. Aubanel, M. L. García Lecumberri and M. Cooke (<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>).</p>')
 const select=box.querySelector('#voiceChoice'),sample=box.querySelector('#voiceSample'),status=box.querySelector('small')
 function showChoice(){
   box.querySelector('summary').textContent='Spanish voice · '+(packName(preferredVoice)||'Device')
 }
 showChoice()
 for(const text of voiceSamples)sample.add(new Option(text,text))
 sample.onchange=()=>{cancelSpanish();status.textContent='Ready to preview.'}
 function refresh(){
   const voices=availableSpanish()
   select.replaceChildren(new Option('Davefx (male) · Spain','built-in'),new Option('Sofía (female) · Spain','sofia'),new Option('Device · prefer Spain',''))
   for(const v of voices)select.add(new Option(v.name+' · '+localeOf(v)+(v.localService?'':' · online'),voiceId(v)))
   select.value=preferredVoice
   if(select.selectedIndex<0){
     const missing=new Option('Device voice unavailable · using Davefx',preferredVoice,false,true)
     missing.disabled=true
     select.add(missing)
   }
   status.textContent='Built-in Spanish uses Davefx or Sofía for saved exercises. Choose a device voice for other accents.'
 }
 refreshVoiceOptions=()=>{if(box.isConnected){showChoice();if(box.open)refresh()}}
 box.ontoggle=()=>{if(box.open)refresh()}
 select.onfocus=()=>{if(select.length!==availableSpanish().length+3||select.selectedOptions[0]?.disabled)refresh()}
 select.onchange=()=>{
   cancelSpanish()
   preferredVoice=select.value
   showChoice()
   status.textContent='Voice selected.'
   try{localStorage.setItem(voiceKey,preferredVoice)}catch{status.textContent='Voice selected for this tab.'}
 }
 box.querySelector('button').onclick=()=>preview(status,sample.value)
 parent.after(box)
}
if(typeof window!=='undefined'){
 availableSpanish()
 window.speechSynthesis?.addEventListener?.('voiceschanged',()=>refreshVoiceOptions?.())
 window.addEventListener('focus',()=>refreshVoiceOptions?.())
 window.addEventListener('storage',event=>{
   if(event.key===voiceKey||event.key===null){
     preferredVoice=event.newValue??'built-in'
     refreshVoiceOptions?.()
   }
 })
 window.addEventListener('pagehide',cancelSpanish)
}
