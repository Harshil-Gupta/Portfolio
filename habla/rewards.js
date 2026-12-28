// Short synthesized UI sound. No recording, network or music assets.
let audio
const pref='habla:feedback-muted'
let quiet=false
try{quiet=localStorage.getItem(pref)==='yes'}catch{/* Keep this tab usable without storage. */}
export const muted=()=>quiet
export function toggleReward(){
 quiet=!quiet
 try{localStorage.setItem(pref,quiet?'yes':'no')}catch{/* Tab only. */}
}
// Unlock mobile audio during the gesture, before any async assessment.
export function prepareFeedback(){
 if(muted())return
 try{
   const Context=window.AudioContext||window.webkitAudioContext
   if(!Context)return
   if(!audio||audio.state==='closed')audio=new Context()
   if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
 }catch{/* Text and visual cues still work. */}
}
export function answerFeedback(correct){
 prepareFeedback()
 if(!muted()&&audio){
   try{
     const t=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
     osc.type='sine'
     osc.frequency.setValueAtTime(correct?550:420,t)
     osc.frequency.exponentialRampToValueAtTime(correct?1100:250,t+.16)
     gain.gain.setValueAtTime(.0001,t)
     gain.gain.exponentialRampToValueAtTime(correct ? .11 : .085,t+.016)
     gain.gain.exponentialRampToValueAtTime(.0001,t+.32)
     osc.connect(gain).connect(audio.destination)
     osc.start(t);osc.stop(t+.34)
   }catch{/* Keep checking usable on devices without audio. */}
 }
 document.querySelector('.confetti')?.remove()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate)return
 const burst=document.createElement('div')
 burst.className='confetti'
 burst.dataset.outcome=correct?'correct':'retry'
 burst.setAttribute('aria-hidden','true')
 document.body.append(burst)
 const palette=correct?['#00a780','#ffc133','#8654ef','#ff5235','#288af0']:['#f78148','#f4b238','#c45a49','#ffcd67']
 const count=correct?68:32
 for(let i=0;i<count;i++){
   const piece=document.createElement('b')
   piece.style.background=palette[i%palette.length]
   const dx=(i/(count-1)-.5)*Math.min(correct?950:580,innerWidth*.96)
   const dy=-(correct?95:48)-Math.random()*(correct?185:98)
   burst.append(piece)
   piece.animate([
     {transform:'translate('+dx*.14+'px,0) scale(.55)',opacity:1},
     {transform:'translate('+dx*.72+'px,'+dy+'px) rotate(240deg)',opacity:1,offset:.36},
     {transform:'translate('+dx+'px,'+(correct?230:122)+'px) rotate(660deg)',opacity:0}
   ],{duration:(correct?1170:860)+Math.random()*230,easing:'ease-out',fill:'forwards'})
 }
 setTimeout(()=>burst.remove(),correct?1450:1120)
}
