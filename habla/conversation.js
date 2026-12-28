export const conversationPaths=[
 {id:'cafe-thirsty',name:'Tengo sed',goals:['order','water','ice','finish'],turns:[
  {goal:'order',speaker:'sofia',text:'¡Hola! ¿Qué quieres beber?'},
  {goal:'order',speaker:'learner',examples:['Agua','Me gustaría agua','Quisiera agua','Quiero agua','Un agua, por favor'],response:'¿Agua del grifo o en botella?'},
  {goal:'water',speaker:'learner',examples:['Del grifo','Agua del grifo','Agua en botella','Agua de botella, por favor','En botella'],response:'¿Con hielo o sin hielo?'},
  {goal:'ice',speaker:'learner',examples:['Con hielo, gracias','Sin hielo, gracias'],response:'¡Aquí tienes! ¿Algo más?'},
  {goal:'finish',speaker:'learner',examples:['No, gracias','Nada más'],response:'¡Buen provecho!'}
 ]},
 {id:'cafe-no-alcohol',name:'Sin bebida alcohólica',goals:['choice','alternative','confirm','location'],turns:[
  {goal:'choice',speaker:'sofia',text:'¿Qué quieres beber?'},
  {goal:'choice',speaker:'learner',examples:['No tomo alcohol','Sin alcohol'],response:'¿Qué prefieres entonces?'},
  {goal:'alternative',speaker:'learner',examples:['Un jugo','Un jugo de naranja','Un zumo de naranja','Un zumo de naranja, sin azúcar','Un zumo'],response:'Solo queda zumo de concentrado. ¿Te parece bien?'},
  {goal:'confirm',speaker:'learner',examples:['Sí','Vale','Sí, está bien','Está bien'],response:'¿Lo tomas aquí o para llevar?'},
  {goal:'location',speaker:'learner',examples:['Para tomar aquí','Para llevar, gracias','Aquí'],response:'Listo. Son dos euros.'}
 ]}
]
export const unclearReply='Un zumito...'
export const findPath=id=>conversationPaths.find(p=>p.id===id)

// --- conversation mode ---
// A conversation session tracks the current path, turn index, goals and
// recent history. History is bounded independently of total turn count
// so an interrupted scene can resume without duplicating turns.

export function startConversation(pathId){
 const path=findPath(pathId)
 if(!path)return null
 return {
   pathId,
   pathName:path.name,
   turnIndex:0,
   history:[],
   complete:false,
   stopped:false,
   turn:path.turns[0]
 }
}

// Only resolve the exact submission issued by this session.
export function beginSend(state,answer){
 if(!state||conversationComplete(state)||state.pending||typeof answer!=='string')return null
 const text=answer.trim()
 if(!text||text.length>250)return null
 state.pending=Object.freeze({text})
 return state.pending
}

export function interruptSend(state){
 if(!state?.pending)return
 delete state.pending
 state.retry=true
}

function phrase(text){
 return text.normalize('NFC').toLowerCase().replace(/[áéíóú]/g,c=>'aeiou'['áéíóú'.indexOf(c)])
  .replace(/[¡!¿?,.]+/g,' ').trim().replace(/\s+/g,' ').replace(/ (por favor|gracias)$/,'')
}

export function finishSend(state,ticket){
 if(!ticket||state?.pending!==ticket||conversationComplete(state))return state
 delete state.pending
 const path=findPath(state.pathId)
 const next=path.turns[state.turnIndex+1]
 const answer=ticket.text
 const key=phrase(answer)
 if(!next.examples.some(example=>phrase(example)===key)){
  state.retry=true
  return state
 }
 state.history.push({question:conversationReply(state),answer})
 if(state.history.length>2)state.history.shift()
 state.retry=false
 state.turnIndex++
 state.turn=next
 state.complete=state.turnIndex===path.turns.length-1
 return state
}

export function conversationTurn(state,answer){
 return finishSend(state,beginSend(state,answer))
}

export function conversationComplete(state){
 return !!state&&(state.complete||state.stopped)
}

export function earlyStop(state){
 if(!state||state.complete||state.stopped)return state
 interruptSend(state)
 state.stopped=true
 return state
}

export function canRetry(state){
 return !!state&&!state.complete&&!state.stopped&&!state.pending&&(!!state.retry||state.history.length>0)
}

export function conversationReply(state){
 if(!state||!state.turn)return ''
 return state.turn.response||state.turn.text||''
}

export function resetConversation(state){
 if(!state)return null
 return startConversation(state.pathId)
}

// Guided café practice reuses recorded lines. The learner chooses the route.
// Each option contains a destination followed by equivalent complete replies.
const waterScript=findPath('cafe-thirsty').turns
const juiceScript=findPath('cafe-no-alcohol').turns
const waterOrder=['water',...waterScript[1].examples,'Agua mineral','Quiero un agua']
const coffeeOrder=['coffee','Un café','Café','Quiero un café','Me gustaría un café','Quisiera un café','Quiero café']
const preparedCoffee=['where','Un café con leche','Un café solo','Quiero un café con leche','Quisiera un café solo','Café con leche','Café solo']
const bottledWater=['ice','Agua en botella','Agua del grifo','Una botella de agua','Quiero agua del grifo']
export const cafeSteps={
 order:{line:waterScript[0].text,goal:'Order water, juice or coffee.',options:[
   waterOrder,coffeeOrder,preparedCoffee,bottledWater,['juice',...juiceScript[2].examples,'Zumo','Jugo','Quiero un zumo','Quisiera un jugo','Quiero un zumo de naranja'],
   ['other',...juiceScript[1].examples,'Otra cosa','No quiero zumo']]},
 water:{line:waterScript[1].response,goal:'Choose tap or bottled water.',options:[
   ['ice',...waterScript[2].examples,'De botella','En una botella']]},
 ice:{line:waterScript[2].response,goal:'Decide whether to have ice.',options:[
   ['more',...waterScript[3].examples,'Sin hielo','No quiero hielo']]},
 more:{line:waterScript[3].response,goal:'Finish your order or add a sandwich.',options:[
   ['pay','No, gracias','Nada más','Eso es todo'],['where','Un bocadillo','Sí, un bocadillo','Un sándwich']]},
 juice:{line:juiceScript[2].response,goal:'Accept the juice from concentrate or ask for another drink.',options:[
   ['where',...juiceScript[3].examples],['other','No, gracias','Prefiero otra cosa','No quiero zumo'],waterOrder,coffeeOrder,preparedCoffee,bottledWater]},
 other:{line:juiceScript[1].response,goal:'Choose water or coffee instead.',options:[waterOrder,coffeeOrder,preparedCoffee,bottledWater]},
 coffee:{line:'¿Cómo quieres el café?',goal:'Ask for milk or a black coffee.',options:[
   ['where','Con leche','Solo','Sin leche','Un café con leche','Un café solo','Lo quiero con leche']]},
 where:{line:juiceScript[3].response,goal:'Choose to stay or take it away.',options:[
   ['pay',...juiceScript[4].examples,'Para aquí','Me lo llevo']]},
 pay:{line:'¿Cómo vas a pagar?',goal:'Choose to pay by card or in cash.',options:[
   ['done','Con tarjeta','En efectivo','Voy a pagar con tarjeta','En metálico','Pago en efectivo']]},
 done:{line:waterScript[4].response,goal:'Order complete',options:[]}
}
export function cafeNext(step,answer){
 if(typeof answer!=='string'||answer.length>250||!Object.hasOwn(cafeSteps,step))return null
 const key=phrase(answer)
 for(const [next,...replies] of cafeSteps[step].options){
   if(replies.some(reply=>phrase(reply)===key))return next
 }
 return null
}

