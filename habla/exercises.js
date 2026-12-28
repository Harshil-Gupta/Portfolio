import {lessons} from './lessons.js'
import {course,norm} from './course.js'
import {guidedScenes} from './scenes.js'
const units='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' ')
const tens='treinta cuarenta cincuenta sesenta setenta ochenta noventa cien'.split(' ')
export function numberText(n){
 if(!Number.isInteger(n)||n<0||n>100)throw RangeError('Expected 0–100')
 if(n<30)return units[n]
 return tens[Math.floor(n/10)-3]+(n%10?' y '+units[n%10]:'')
}
export function checkNumber(n,answer,mode){
 const value=answer.toLowerCase().trim().replace(/\s+/g,' ')
 if(mode==='listen')return /^\d+$/.test(value)&&Number(value)===n?'ok':'retry'
 if(value===numberText(n))return 'ok'
 return /^[a-záéíóú ]+$/.test(value)&&norm(value)===norm(numberText(n))?'accent':'retry'
}
const tags={cafe:'food restaurant ordering comida drinks bebidas coffee',weekend:'friends cinema days time horas amigos sábado',town:'directions transport travel ciudad transporte mapa',job:'professions work interview trabajo profesiones verano',hotel:'travel holidays habitación reserva alojamiento vacaciones'}
tags.market='numbers numeros precios prices shopping money currency fruit quantities counting euros mercado compras'
tags.birthday='days months time colours family birthday party cumpleaños días meses hora colores familia'
tags.ticket='railway train station travel times telling time clock days hours transport tren horarios hora'
Object.assign(tags,{clothes:'shopping fashion ropa',sports:'deporte swimming',recycle:'environment recycling',library:'books reading',school:'estudios subjects',careers:'jobs work',airport:'travel luggage'})
const catalog=[
 {cmd:'map',name:'Madrid adventure',kind:'Conversation studio',tags:'viaje speaking dialogue mapa adventure'},
 {cmd:'sounds',name:'Pronunciation practice',kind:'Listen and repeat',tags:'pronunciación speech voice shadowing audio'},
 {cmd:'counter',name:'Order a drink',kind:'Guided café chat',tags:'sofia café coffee juice water bebidas conversation'},
 {cmd:'dialogue',name:'Listen in context',kind:'Two voices',tags:'dictation listening dialogue diálogo audio davefx sofía'},
 {cmd:'mock',name:'Speaking mock exam',kind:'Timed practice',tags:'exam paper 3 oral test examiner simulacro 0530'},
 {cmd:'numbers',name:'Numbers · 0–100',kind:'Spelling and listening',tags:'números number count counting contar cifras cardinales digits '+Array.from({length:101},(_,i)=>i+' '+numberText(i)).join(' ')},
 {cmd:'game',name:'Word match',kind:'Vocabulary game',tags:'vocabulario juego flashcards'},
 ...lessons.map(l=>({cmd:'lesson:'+l.id,name:l.name,kind:l.group,tags:l.tags+' '+l.items.map(i=>i.prompt+' '+i.answer).join(' ')})),
 ...course.flatMap(s=>['start','sheet'].map(type=>({
   cmd:type+':'+s.id,name:s.title,kind:type==='sheet'?'Worksheet':'Speaking role play',
   tags:s.id+' '+s.es+' '+s.topic+' '+tags[s.id]+' '+s.description+' '+s.turns.map(t=>t.word+' '+t.en+' '+t.task).join(' ')
 }))),
 ...guidedScenes.map(s=>({cmd:'guided:'+s.id,name:s.name,kind:'Guided conversation',tags:s.id+' chat sofia '+s.description})),
 {cmd:'dialogue:meaning',name:'Listening comprehension',kind:'Two voices',tags:'understand meaning quiz audio'}
]
export function search(query){
 const terms=norm(query).split(' ').filter(t=>t&&!['practice','practise','exercise','exercises','practicar','ejercicios','de'].includes(t))
 if(query.trim()&&!norm(query))return []
 return catalog.map(item=>{
   const titleWords=norm(item.name).split(' ')
   const words=norm(item.name+' '+item.kind+' '+item.tags).split(' ')
   const score=terms.reduce((sum,t)=>sum+(titleWords.includes(t)?4:words.includes(t)?2:words.some(w=>w.startsWith(t))?1:-1000),0)
   return {...item,score}
 }).filter(row=>row.score>=0).sort((a,b)=>b.score-a.score)
}
