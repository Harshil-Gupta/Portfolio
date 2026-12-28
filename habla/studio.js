import {day} from './course.js'
const topics=[
 ['Tiempo libre','¿Cómo pasas tu tiempo libre?','¿Con quién sueles salir y por qué?','¿Qué hiciste el fin de semana pasado?','¿Qué te gustaría probar el próximo verano?','¿Cómo han cambiado tus aficiones?'],
 ['Estudios','¿Cómo es un día típico en tu colegio?','¿Qué asignatura prefieres y por qué?','¿Qué hiciste ayer después de clase?','¿Qué cambiarías de tu colegio?','¿Qué planes tienes para el próximo curso?'],
 ['Tu zona','¿Qué hay en tu barrio?','¿Cómo te desplazas normalmente?','¿Qué visitaste la semana pasada?','¿Qué harás aquí el próximo sábado?','¿Qué mejorarías de tu zona y por qué?'],
 ['Viajes','¿Qué tipo de vacaciones prefieres?','¿Qué hiciste en tu último viaje?','¿Dónde te alojaste?','¿Qué país quieres visitar y por qué?','¿Qué ventajas tiene viajar en tren?'],
 ['Comidas','¿Qué sueles desayunar?','¿Qué comiste ayer?','¿Con quién te gusta cocinar?','¿Qué vas a preparar mañana?','¿Por qué es importante comer en familia?']
]
export function examPlan(s,year,start=0){
 const topic=n=>({title:topics[n][0],seconds:240,questions:topics[n].slice(1)})
 return [
  {title:'Preparation',notes:year>=2028,seconds:600,questions:[]},
  {title:'Warm-up · unassessed',seconds:30,questions:['¡Hola! ¿Cómo estás hoy?']},
  {title:s.es,seconds:120,singleReplay:year>=2028,questions:s.turns.map(t=>t.prompt)},
  topic(start),topic((start+2)%topics.length)
 ]
}
export function advanceClock(plan,stage,deadline,now){
 while(stage<plan.length && now>=deadline){
   stage++
   deadline+=(plan[stage]?.seconds||0)*1000
 }
 return {stage,deadline}
}
export function nextReview(old,success,now=new Date()){
 const step=success?(old?.step??0)+1:0
 if(step>=3)return null
 const date=new Date(now)
 date.setDate(date.getDate()+[1,3,7][step])
 return {step,due:day(date)}
}
export function coachOutput(value){
 if(!value || Object.keys(value).length!==3)return null
 for(const [name,max] of [['reply',140],['note',220],['question',150]]){
   const s=value[name]
   if(typeof s!=='string'||!s.trim()||s.length>max||/[<>@]|https?:|www\.|\d{5}|\n/i.test(s))return null
 }
 if(!/^¿[^?¿]+\?$/.test(value.question))return null
 return value
}
// Each transfer task reuses the communicative objective in a different setting.
const contexts={
 cafe:['At a station kiosk, order a sandwich.','At a bakery, order two coffees.','The server offers tea. Say you want it with milk.','At a pizza counter say you will eat here.','At a museum, pay by card.'],
 weekend:['Invite a cousin to the cinema.','Plan a picnic for Saturday.','Arrange a call at five.','Meet a guide in the square.','Choose a comedy for movie night.'],
 town:['Tell a taxi driver you want the park.','Say you walk to school.','Tell a guide you pass the museum.','Request a map at reception.','At a bike rental shop, say you will return tomorrow.'],
 job:['Suggest a shop as a meeting place.','Tell a tourist you speak Spanish.','Say your holiday is in July.','Decline a picnic invitation.','At a volunteer club, say you like helping people.'],
 hotel:['Confirm a restaurant reservation.','Reserve a campsite for two nights.','Ask about a double room in a hostel.','Ask a host about breakfast.','Ask for a locker key.'],
 market:['Buy six apples for a pie.','Order twelve oranges for a party.','Ask a neighbour the price of grapes.','Ask for two kilos of rice.','Say a ticket costs seven euros.'],
 birthday:['Dedicate a song to your sister.','Plan a trip in September.','Meet a friend on Sunday.','Schedule a lesson at half past four.','At a school fair, ask for blue balloons.'],
 ticket:['Choose Valencia for a class trip.','Suggest Wednesday for lunch.','Book a table at quarter past one.','Request a return bus ticket.','Ask for a table by the window.'],
 clothes:['At lost property, say you are looking for a jacket.','At a costume fitting, choose a black jacket.','Request a medium shirt.','Say a hat is too big.','Ask the price of a bicycle.'],
 sports:['Tell a holiday club you are interested in swimming.','Say you study with a friend.','Say you work on Fridays.','Tell a coach you trained yesterday.','Ask for a towel at a hostel.'],
 recycle:['Tell your art class you brought paper.','At a festival, say the paper goes in the blue bin.','Tell the park ranger you collected plastic bottles.','Suggest meeting at the beach.','Say you will bring gloves on a ski trip.'],
 library:['Buy a novel as a gift.','Order a menu in French.','Ask for three books at a shop.','Arrange a call next Monday.','Say you eat in the garden.'],
 school:['Choose a history podcast.','Explain why you like a film. Say it is interesting.','Tell a quiz partner you studied geography.','Buy a notebook for a trip.','Plan a picnic for next week.'],
 careers:['Tell a friend you want to be a teacher.','Say you volunteer at a school.','Tell a new teammate you are patient.','Tell a friend you worked at a camp.','Ask about the train schedule.'],
 airport:['Tell the hotel receptionist you lost a suitcase.','Tell the bus driver your suitcase is red.','Tell a new classmate you are from Bogotá.','Mention clothes in a charity box.','Ask a driver to take you to the hotel.']
}
export function transfer(turn){
 const [id,i]=turn.uid.split('-')
 return contexts[id][i]
}
