import {course,migrate,day} from './course.js'
import {lessons} from './lessons.js'

// Local saves only. A backup importer must reject extra fields before normalization.
export function normalizeProgress(input){
 function requireValid(value){
   if(!value)throw new Error('Invalid guest progress')
 }
 function object(x){
   requireValid(x && typeof x==='object' && !Array.isArray(x))
   return x
 }
 function integer(n,max,min=0){
   requireValid(Number.isSafeInteger(n)&&n>=min&&n<=max)
   return n
 }
 function flag(b){
   requireValid(typeof b==='boolean')
   return b
 }
 function choice(x,allowed){
   requireValid(allowed.includes(x))
   return x
 }
 function date(value,advance=0){
   requireValid(typeof value==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(value))
   const [y,m,d]=value.split('-').map(Number)
   const dt=new Date(y,m-1,d,12)
   requireValid(y>=1000&&dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d)
   if(advance)dt.setDate(dt.getDate()+advance)
   requireValid(dt.getFullYear()<=9999)
   return day(dt)
 }
 function list(rows,max,map,min=0){
   requireValid(Array.isArray(rows)&&rows.length>=min&&rows.length<=max)
   return rows.map(row=>map(row))
 }
 function unique(rows){
   requireValid(new Set(rows).size===rows.length)
   return rows
 }
 const source=object(input)
 const legacy=!Object.hasOwn(source,'schemaVersion')
 requireValid(legacy||source.schemaVersion===1)
 const ids=course.map(s=>s.id)
 const turns=course.flatMap(s=>s.turns.map(t=>t.uid))
 const mission=id=>choice(legacy&&typeof id==='number'?migrate({assigned:id,history:[]}).assigned:id,ids)
 const lessonIds=lessons.map(l=>l.id)
 const reviewKey=k=>{
   if(legacy&&/^[0-4]-/.test(k))k=mission(Number(k[0]))+k.slice(1)
   return choice(k,turns)
 }
 const attempts=(rows,min)=>list(rows,5,a=>({
   first:flag(a.first),match:flag(a.match),hint:flag(a.hint===undefined&&legacy?false:a.hint)
 }),min)
 const history=list(source.history,50,h=>({
   id:mission(h.id),date:date(h.date),attempts:attempts(h.attempts,5),
   ...(h.assigned===undefined?{}:{assigned:flag(h.assigned)})
 }))
 const visited=unique(list(source.visited??[...new Set(history.map(h=>h.id))],ids.length,mission))
 const tasks=unique(list(source.tasks??(source.assigned==null?[]:[source.assigned]),ids.length,mission))
 const paused=list(source.paused??[],ids.length,p=>({id:mission(p.id),attempts:attempts(p.attempts,1)}))
 unique(paused.map(p=>p.id))
 const review={}
 const entries=object(source.review??{})
 for(const [k,v] of Object.entries(entries)){
   const uid=reviewKey(k)
   if(k!==uid&&Object.hasOwn(entries,uid))continue
   review[uid]=legacy&&typeof v==='string'?{step:0,due:date(v,1)}:{step:integer(v.step,2),due:date(v.due)}
 }
 const recallLog=list(source.recallLog??[],50,r=>({key:reviewKey(r.key),match:flag(r.match),date:date(r.date)}))
 const weak={}
 for(const [id,prompts] of Object.entries(object(source.weak??{}))){
   const lesson=lessons.find(l=>l.id===id)
   if(lesson&&Array.isArray(prompts))weak[id]=lesson.items.filter(t=>prompts.includes(t.prompt)).map(t=>t.prompt)
 }
 const summaries=list(source.lessons??[],30,r=>{
   const retry=flag(r.retry===undefined&&legacy?false:r.retry)
   const size=integer(r.size,5,retry?1:5)
   return {id:choice(r.id,lessonIds),date:date(r.date),mode:choice(r.mode,['choice','type']),retry,size,score:integer(r.score,size)}
 })
 const numbers=list(source.numbers??[],20,r=>{
   const size=integer(r.size,5,1),score=integer(r.score,size)
   const missed=list(r.missed,size-score,n=>integer(n,100),size-score)
   const accents=list(r.accents,score,n=>integer(n,100))
   unique([...missed,...accents])
   return {date:date(r.date),mode:choice(r.mode,['listen','write']),size,score,missed,accents}
 })
 const mocks=list(source.mocks??[],15,r=>{
   const complete=flag(r.complete)
   return {id:mission(r.id),date:date(r.date),year:integer(r.year,2030,2025),count:integer(r.count,15,complete?15:0),complete}
 })
 return {schemaVersion:1,xp:integer(source.xp,Number.MAX_SAFE_INTEGER),days:unique(list(source.days,36525,date)),
   history,visited,paused,tasks,assigned:tasks[0]??null,review,recallLog,weak,lessons:summaries,
   numbers,mocks,route:integer(source.route??0,3)}
}

export const backupLimit=256*1024
function portableProgress(input){
 const {schemaVersion,xp,days,visited,route,history,paused,review,recallLog,lessons,numbers,mocks}=normalizeProgress(input)
 return {schemaVersion,xp,days,visited,route,history:history.map(({id,date,attempts})=>({id,date,attempts})),
   paused,review,recallLog,lessons,numbers,mocks}
}
function checkBackupSize(text){
 if(typeof text!=='string'||text.length>backupLimit||new TextEncoder().encode(text).length>backupLimit)
   throw new Error('Backup too large')
}
export function exportProgress(data){
 const text=JSON.stringify(portableProgress(data))
 checkBackupSize(text)
 return text
}
function readBackup(text){
 checkBackupSize(text)
 const input=JSON.parse(text)
 if(input?.schemaVersion!==1)throw new Error('Unsupported backup version')
 const clean=portableProgress(input)
 // Only recurse through the bounded schema. Extra properties must never be silently accepted.
 function same(a,b){
   if(a===b)return true
   if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
   const keys=Object.keys(a)
   return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]))
 }
 if(!same(clean,input))throw new Error('Invalid backup fields')
 return clean
}
export function previewProgress(text){
 const data=readBackup(text)
 return {xp:data.xp,completed:data.visited.length,paused:data.paused.length,reviews:Object.keys(data.review).length}
}

export function openProgress(storage=()=>window.localStorage){
 const key='habla:demo:1'
 const empty=()=>normalizeProgress({xp:0,days:[],history:[]})
 const unavailable='Storage is blocked. Progress lasts only in this tab.'
 let data=empty(),warning='',raw
 try{raw=storage().getItem(key)}catch{warning=unavailable}
 if(!warning&&raw!==null){
   try{data=normalizeProgress(JSON.parse(raw))}catch{
     warning='Saved progress could not be opened. You can practise in this tab. Clear data in Progress to start saving again.'
   }
 }
 function changed(){
   if(warning)return false
   try{return storage().getItem(key)!==raw}
   catch{warning=unavailable;return false}
 }
 return {
   key,changed,
   get data(){return data},
   get warning(){return warning},
   restore(text,confirmed){
     if(confirmed!==true||changed()||warning)return false
     const replacement=normalizeProgress({...readBackup(text),tasks:data.tasks})
     const next=JSON.stringify(replacement)
     try{storage().setItem(key,next)}catch{return false}
     data=replacement
     raw=next
     return true
   },
   save(){
     if(changed()||warning)return false
     try{
       const next=JSON.stringify(normalizeProgress(data))
       storage().setItem(key,next)
       raw=next
       return true
     }catch{
       warning='Unable to save. New progress lasts only in this tab.'
       return false
     }
   },
   reset(confirmed){
     if(confirmed!==true)return false
     data=empty()
     try{storage().removeItem(key);raw=null;warning='';return true}
     catch{warning=unavailable;return false}
   }
 }
}
