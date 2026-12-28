import {course,evaluate} from './course.js'
import {stops} from './journey.js'

// Only use existing fixed audio. The reply stays hidden until the learner asks for it.
export const listeningScenes=[
 ...stops.map(s=>({name:s.name,lines:s.turns.map(([question,reply])=>({question,reply}))})),
 ...course.map(s=>({name:s.title,lines:s.turns.map(t=>({question:t.prompt,reply:t.model}))}))
]
export function dictationWords(text){
 return text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}

// History is newest first. An assisted success is inconclusive. A clean first
// attempt retires earlier misses. A retry never counts as another mission.
export function focusSet(history){
 const items=[]
 for(const mission of course){
   const recent=history.filter(entry=>entry.id===mission.id).slice(0,3)
   if(recent.length<2)continue
   mission.turns.forEach((turn,i)=>{
     let misses=0
     for(const entry of recent){
       const a=entry.attempts[i]
       if(a.first&&!a.hint)break
       if(!a.first)misses++
     }
     if(misses>=2)items.push({turn,misses,mission:mission.title,recency:history.indexOf(recent[0])})
   })
 }
 return items.sort((a,b)=>b.misses-a.misses||a.recency-b.recency).slice(0,5)
}

// Compare only adjacent completed runs of the same mission. Input is newest first.
export function topicHistory(history){
 const topics=new Map(),missions=new Map()
 for(const {id,date,attempts} of history){
   const scenario=course.find(s=>s.id===id)
   if(!scenario||attempts.length!==scenario.turns.length)continue
   const first=attempts.filter(a=>a.first).length
   const seen=missions.get(id)
   if(seen){
     if(seen.runs===1)seen.change=seen.first-first
     seen.runs++
     continue
   }
   const item={id,date,name:scenario.title,first,total:attempts.length,runs:1,change:null,
     recovered:attempts.filter(a=>!a.first&&a.match).length,hints:attempts.filter(a=>a.hint).length}
   if(!topics.has(scenario.topic))topics.set(scenario.topic,{name:scenario.topic,missions:[]})
   topics.get(scenario.topic).missions.push(item)
   missions.set(id,item)
 }
 return [...topics.values()]
}

// Give a prompt-specific self-check. Do not infer ability from a word count.
function topicCue(question){
 if(/por qué|ventajas/.test(question))return 'Give one reason. Connect it to your idea with «porque» or explain a benefit.'
 if(/hiciste|comiste|visitaste|alojaste|ayer|pasad[oa]/.test(question))return 'Describe a completed event. Add when it happened and one detail.'
 if(/cambiarías|gustaría|mejorarías/.test(question))return 'Say what you would do. Try «Me gustaría…» and give a reason.'
 if(/próxim|mañana|planes|quieres visitar/.test(question))return 'Describe a plan. Try «Voy a…» with an infinitive and a time phrase.'
 if(/han cambiado/.test(question))return 'Compare then and now using «antes» and «ahora».'
 if(/con quién/.test(question))return 'Name the person and add something you do together.'
 return 'Answer directly, then add a specific example with «por ejemplo».'
}
export function mockDebrief(plan,scenario,answers){
 const parts=plan.slice(2).map((part,i)=>{
   const rows=part.questions.map((question,n)=>{
     const answer=answers[i+2][n]||''
     const task=i===0?scenario.turns[n]:null
     const result=task&&answer?evaluate(task,answer):null
     const cue=task?task.task+' '+(result?.note||task.tip):topicCue(question)
     return {question,answer,task,result,cue}
   })
   return {title:part.title,rows,count:rows.filter(row=>row.answer).length}
 })
 const all=parts.flatMap(part=>part.rows)
 const next=all.findIndex(row=>!row.answer)
 const compare=all.findIndex(row=>row.result&&!row.result.match)
 const focus=next>=0?next:compare>=0?compare:parts[0].rows.length
 const reason=next>=0?'Start with an unanswered question.':compare>=0?'Compare this role-play reply with the example.':'Extend one topic answer with a detail.'
 return {parts,all,focus,reason}
}
