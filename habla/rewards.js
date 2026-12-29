// Only XP is persisted. Restores and cloud updates derive the tier from that total.
export const practiceTiers=[
 {name:'Starter',min:0},{name:'Bronze',min:40},{name:'Silver',min:120},
 {name:'Gold',min:300},{name:'Platinum',min:600},{name:'Diamond',min:1000}
]
export const practiceXP={mission:40,lesson:10,numbers:10,mock:80}
export function xpTier(xp){
 const i=practiceTiers.findLastIndex(t=>xp>=t.min)
 const current=practiceTiers[i],next=practiceTiers[i+1]
 return {current,next,remaining:next?next.min-xp:0}
}
export function awardPractice(data,activity,date){
 const previous=data.xp
 data.xp+=Math.min(practiceXP[activity],Number.MAX_SAFE_INTEGER-previous)
 if(!data.days.includes(date))data.days.push(date)
 return {earned:data.xp-previous,promoted:xpTier(previous).current!==xpTier(data.xp).current}
}

// Local calendar components keep daylight saving changes out of day counts.
export function practiceRecords(data,now=new Date()){
 const ordinal=(y,m,d)=>Date.UTC(y,m-1,d)/86400000
 const today=ordinal(now.getFullYear(),now.getMonth()+1,now.getDate())
 const monday=n=>n-((new Date(n*86400000).getUTCDay()+6)%7)
 const dates=new Set()
 for(const date of data.days){
   const n=ordinal(...date.split('-').map(Number))
   if(n<=today)dates.add(n)
 }
 const weeks=new Map()
 let bestWeek=0,bestStreak=0
 for(const n of dates){
   const start=monday(n)
   const count=(weeks.get(start)||0)+1
   weeks.set(start,count)
   bestWeek=Math.max(bestWeek,count)
   if(dates.has(n-1))continue
   let length=1
   while(dates.has(n+length))length++
   bestStreak=Math.max(bestStreak,length)
 }
 const start=monday(today)
 const week=Array.from({length:7},(_,i)=>dates.has(start+i))
 const missions=data.visited.length
 const badges=[
   ['First steps','Finish a speaking mission',missions>=1],
   ['Explorer','Finish 5 different missions',missions>=5],
   ['Regular','Practise on 10 different days',dates.size>=10],
   ['On a roll','Practise 3 days in a row',bestStreak>=3],
   ['Seven in a row','Practise 7 days in a row',bestStreak>=7],
   ['Monthly streak','Practise 30 days in a row',bestStreak>=30]
 ]
 return {today,week,weekday:today-start,weekCount:weeks.get(start)||0,bestWeek,bestStreak,badges}
}

export function revisionLesson(history){
 const seen=new Set()
 let pick
 for(const row of history){
   if(row.retry||row.size!==5||seen.has(row.id))continue
   seen.add(row.id)
   if(!pick||row.score<pick.score)pick=row
   if(seen.size===5)break
 }
 return pick
}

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
 // A short waveform fades at the page edge without covering the reply.
 const count=correct?68:32
 for(let i=0;i<count;i++){
   const piece=document.createElement('b')
   piece.style.background=i%3?'var(--accent)':'var(--ink)'
   const dx=(i/(count-1)-.5)*Math.min(210,innerWidth*.6)
   const height=(correct?12:6)*(1+Math.cos(dx*.28))*.5+2
   piece.style.height=height+'px'
   burst.append(piece)
   piece.animate([
     {transform:'translate('+dx+'px,0)',opacity:.55},
     {transform:'translate('+dx+'px,-3px)',opacity:0}
   ],{duration:380+Math.random()*140,easing:'ease-out',fill:'forwards'})
 }
 setTimeout(()=>burst.remove(),550)
}
