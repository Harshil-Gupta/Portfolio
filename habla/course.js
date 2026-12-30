import {reviewedForms} from './reviewed.js'
// Original practice prompts. Each row pairs a task with a model and a transferable cue.
const legacy=['cafe','weekend','town','job','hotel']
export function migrate(db){
 const convert=id=>typeof id==='number'?legacy[id]:id
 db.assigned=convert(db.assigned)
 for(const h of db.history)h.id=convert(h.id)
 db.review=Object.fromEntries(Object.entries(db.review||{}).map(([k,v])=>[k.replace(/^([0-4])-/,(_,i)=>legacy[i]+'-'),v]))
 return db
}
// Before submission, avoid giving away a concise reply in the grammar tip.
// Keep the original tips for feedback, worksheets and recall.
const missionClues={
  'cafe-3':'The first option in the question means “for here”.',
  'town-1':'Use the preposition a and the Spanish word for “foot”.',
  'town-3':'Start with Necesito un. The word for “map” is masculine even though it ends in -a.',
  'job-3':'Put the negative word before the verb for “I can”.',
  'hotel-0':'The Spanish word for “yes” needs an accent on the i.',
  'hotel-2':'Put the room type after the noun for “room”.',
  'hotel-3':'Start with ¿Está incluido…? and add the meal with its article.',
  'hotel-4':'Use una before the word for “key”. It starts with ll.',
  'market-1':'Give the number first. You can also ask for a dozen using una and a noun.',
  'market-3':'Give the number first, then repeat the plural unit from the question.',
  'birthday-4':'Put the colour after the balloons. A colour ending in l takes -es in the plural.',
  'ticket-1':'The Spanish word for Wednesday starts with mi and has an accent on the first e.',
  'clothes-1':'The colour must agree with chaqueta. Use the feminine ending -a.',
  'sports-0':'Use la before the name of this sport. The noun ends in -ción.',
  'sports-3':'For a completed action yesterday, change entrenar from -ar to -é for “I”.',
  'sports-4':'Use una for one towel. The noun starts with t and has a double l.',
  'recycle-1':'Start with En el contenedor and put the colour last.',
  'library-0':'Use una before the type of book. The Spanish noun looks like “novel” with an extra vowel.',
  'library-2':'Give the number first. You can reuse the plural noun from the question.',
  'library-4':'Start with En el. The word for “garden” has an accent on its last syllable.',
  'school-3':'Start with Necesito un. The word for “notebook” begins with cua-.',
  'airport-1':'Maleta is feminine. Change the colour ending from -o to -a.',
  'airport-3':'Spanish usually uses a singular noun for clothes. It starts with r.'
}
export const course = [
  ['cafe','At the café','En la cafetería','Everyday activities','Order a snack, choose a drink and pay the bill in a Madrid café.',[
    ['¡Hola! ¿Qué quieres comer?','Order a sandwich.','Quiero un bocadillo, por favor.','bocadillo|sandwich|emparedado','Use “un” before a masculine singular noun.','a sandwich','un bocadillo'],
    ['¿Y para beber?','Ask for two coffees.','Dos cafés, por favor.','(dos|2) cafes','After dos, café becomes cafés.','two coffees','dos cafés'],
    ['¿Cómo quieres el café?','Ask for milk.','Con leche, por favor.','con leche','Con means with.','with milk','con leche'],
    ['¿Para aquí o para llevar?','Say you will eat here.','Para aquí, gracias.','aqui|local','Use aquí to say here.','for here','para aquí'],
    ['¿Cómo vas a pagar?','Say you will pay by card.','Voy a pagar con tarjeta.','tarjeta','Use con to describe how you will pay.','by card','con tarjeta']
  ]],
  ['weekend','Weekend plans','Planes de fin de semana','Personal and social life','Invite a friend to the cinema and arrange to meet.',[
    ['¿Qué hacemos este fin de semana?','Suggest the cinema.','Vamos al cine.','cine','A + el contracts to al.','to the cinema','al cine'],
    ['¿Qué día te viene bien?','Suggest Saturday.','El sábado.','sabado','Use el before the day.','on Saturday','el sábado'],
    ['¿A qué hora quedamos?','Meet at five.','A las cinco.','cinco|5','Use a las before five.','at five','a las cinco'],
    ['¿Dónde nos vemos?','Meet in the square.','En la plaza.','plaza','En introduces a location.','in the square','en la plaza'],
    ['¿Qué tipo de película prefieres?','Choose a comedy.','Prefiero una comedia.','comedia','Preferir changes to prefiero.','a comedy','una comedia']
  ]],
  ['town','Getting around','Por la ciudad','The world around us','Find the park and check directions around town.',[
    ['¿Adónde quieres ir?','Say you want to visit the park.','Quiero ir al parque.','parque','Use ir a for a destination.','the park','el parque'],
    ['¿Cómo vas a ir?','Go on foot.','Voy a pie.','a pie|andando|caminando','A pie means on foot.','on foot','a pie'],
    ['¿Por dónde vas a pasar?','Pass by the museum.','Por el museo.','museo','Por can describe a route.','the museum','el museo'],
    ['¿Qué necesitas para orientarte?','Ask for a map.','Necesito un mapa.','mapa','Mapa takes masculine un.','a map','un mapa'],
    ['¿Cuándo vuelves?','Return tomorrow.','Vuelvo mañana.','manana','Volver changes to vuelvo.','tomorrow','mañana']
  ]],
  ['job','A summer job','Trabajo de verano','The world of work','Interview for a summer job in a shop.',[
    ['¿Dónde quieres trabajar?','Choose a shop.','En una tienda.','tienda','Use en for a workplace.','a shop','una tienda'],
    ['¿Qué idiomas hablas?','Mention Spanish.','Hablo español.','espanol|castellano','Language names are lowercase.','I speak','hablo'],
    ['¿Cuándo puedes empezar?','Start in July.','En julio.','julio','Use en before months.','in July','en julio'],
    ['¿Puedes trabajar los domingos?','Say no.','No puedo.','no','Place no before the verb.','I cannot','no puedo'],
    ['¿Qué te gusta hacer?','Mention helping people.','Me gusta ayudar a la gente.','ayudar','Use an infinitive after me gusta.','to help','ayudar']
  ]],
  ['hotel','Hotel check-in','En el hotel','The international world','Book a room, check breakfast and request a key.',[
    ['Buenas tardes. ¿Tiene una reserva?','Confirm a reservation.','Sí, tengo una reserva.','si|tengo una reserva','Use sí with an accent for yes.','a reservation','una reserva'],
    ['¿Para cuántas noches?','Stay two nights.','Dos noches.','(dos|2) noches','After dos, noche becomes noches.','two nights','dos noches'],
    ['¿Qué tipo de habitación quiere?','Request a double room.','Una habitación doble.','doble','Doble follows habitación.','a double room','una habitación doble'],
    ['¿Qué quiere saber?','Ask about breakfast.','¿Está incluido el desayuno?','desayuno','Incluido agrees with desayuno.','breakfast','el desayuno'],
    ['¿Qué más necesita?','Ask for a key.','Una llave, por favor.','llave','Llave takes feminine una.','a key','una llave']
  ]],
  ['market','Numbers at the market','En el mercado','Everyday activities','Buy fruit, ask about prices and work out your change.',[
    ['¡Buenos días! ¿Cuántas manzanas quieres?','Ask for six apples.','Seis manzanas, por favor.','seis|6','You can give just the quantity when the item is clear.','six apples','seis manzanas'],
    ['¿Cuántas naranjas te pongo?','Ask for twelve oranges.','Doce naranjas, gracias.','doce|12|docena','Una docena also means twelve.','twelve oranges','doce naranjas'],
    ['¿Qué más necesitas?','Ask how much the grapes cost.','¿Cuánto cuestan las uvas?','(cuanto (cuestan|valen)|a cuanto estan|precio de) (las )?uvas','Use cuestan for several grapes.','the grapes','las uvas'],
    ['Son tres euros el kilo. ¿Cuántos kilos quieres?','Ask for two kilos.','Dos kilos, por favor.','dos|2','Kilo becomes kilos after dos.','two kilos','dos kilos'],
    ['Son trece euros en total. Me das veinte. ¿Cuánto te devuelvo?','You paid €20 for a €13 order. Say the change in Spanish.','Siete euros.','siete|7','Twenty minus thirteen leaves seven.','seven euros','siete euros']
  ]],
  ['birthday','Birthday plans','La fiesta de cumpleaños','Personal and social life','Plan a family celebration and agree on the day, month and time.',[
    ['¿De quién es la fiesta?','Say it is for your sister.','Es para mi hermana.','hermana','Use mi before a singular family member.','my sister','mi hermana'],
    ['¿En qué mes es su cumpleaños?','Say September.','En septiembre.','septiembre|setiembre','Use en with a month.','in September','en septiembre'],
    ['¿Qué día de la semana hacemos la fiesta?','Choose Sunday.','El domingo.','domingo','Use el before the day.','on Sunday','el domingo'],
    ['¿A qué hora empieza?','Say half past four.','A las cuatro y media.','(cuatro|4) y (media|treinta)|4 30|16 30','Use a las before the starting time.','at half past four','a las cuatro y media'],
    ['¿Qué color quiere para los globos?','Choose blue balloons.','Quiere globos azules.','azul|azules','Azul becomes azules with globos.','blue balloons','globos azules']
  ]],
  ['ticket','Train timetable','En la estación','The international world','Choose a train to Valencia, check departure time and buy a ticket.',[
    ['Buenos días. ¿Adónde viaja?','Say you are going to Valencia.','Voy a Valencia.','valencia','Use a before your destination.','to Valencia','a Valencia'],
    ['¿Qué día quiere viajar?','Choose Wednesday.','El miércoles.','miercoles','Remember the accent in miércoles.','on Wednesday','el miércoles'],
    ['¿A qué hora quiere salir?','Say quarter past one.','A la una y cuarto.','(una|1) y (cuarto|quince)|1 15|13 15','For one o’clock use a la una.','at quarter past one','a la una y cuarto'],
    ['¿Solo ida o ida y vuelta?','Request a return ticket.','Ida y vuelta, por favor.','ida y (vuelta|regreso)|redondo','Ida is the outward trip and vuelta the return.','round trip','ida y vuelta'],
    ['¿Dónde quiere sentarse?','Ask to sit next to the window.','Al lado de la ventana.','ventana|ventanilla','Use al lado de for next to.','the window','la ventana']
  ]],
  ['clothes','Clothes shopping','En la tienda de ropa','Everyday activities','Pick an outfit, try it on and ask about the price.',[
    ['¿Qué buscas?','Ask for a jacket.','Busco una chaqueta.','chaqueta|chamarra|campera','Use buscar directly before the object.','a jacket','una chaqueta'],
    ['¿De qué color?','Choose black.','Negra, por favor.','negra|negro','Negra agrees with chaqueta.','a black jacket','una chaqueta negra'],
    ['¿Qué talla necesitas?','Choose a medium.','La talla mediana.','mediana|m|mediano','Talla is feminine.','medium size','talla mediana'],
    ['¿Qué tal te queda?','Say it is too big.','Me queda demasiado grande.','demasiado grande|muy grande','Quedar describes the fit.','too big','demasiado grande'],
    ['Aquí tienes otra. ¿Qué quieres saber?','Ask the price.','¿Cuánto cuesta?','cuanto (cuesta|vale|es)|precio','Use cuesta for one item.','how much does it cost','cuánto cuesta']
  ]],
  ['sports','Sports club','En el club deportivo','Personal and social life','Join a sports club and arrange your first practice.',[
    ['¿Qué deporte quieres practicar?','Choose swimming.','Me interesa la natación.','natacion|nadar','Use la with natación.','swimming','la natación'],
    ['¿Con quién vas a venir?','Come with a friend.','Con una amiga.','amig[oa]','Con introduces a companion.','with a female friend','con una amiga'],
    ['¿Cuándo puedes entrenar?','Choose Fridays.','Los viernes.','viernes','Los suggests a repeated activity.','on Fridays','los viernes'],
    ['¿Entrenaste ayer?','Say you trained yesterday.','Sí, entrené ayer.','entrene|entrenamos','Entrené describes a completed action.','I trained','entrené'],
    ['¿Qué necesitas alquilar?','Ask for a towel.','Una toalla, por favor.','toalla','Toalla is feminine.','a towel','una toalla']
  ]],
  ['recycle','Recycling day','En el punto limpio','The world around us','Sort waste and arrange a neighbourhood clean-up.',[
    ['¿Qué has traído?','Mention paper.','He traído papel.','papel','Use he with traído.','paper','papel'],
    ['¿Dónde vas a ponerlo?','Say in the blue bin.','En el contenedor azul.','azul','Azul follows the noun.','the blue bin','el contenedor azul'],
    ['¿Qué recogiste ayer?','Mention plastic bottles.','Recogí botellas de plástico.','botellas de plastico','De introduces the material.','plastic bottles','botellas de plástico'],
    ['¿Dónde limpiamos mañana?','Suggest the beach.','En la playa.','playa','Use en for a location.','at the beach','en la playa'],
    ['¿Qué vas a llevar?','Say gloves.','Voy a llevar guantes.','guantes','Use voy a with an infinitive.','gloves','guantes']
  ]],
  ['library','Library visit','En la biblioteca','The world around us','Find a novel and arrange to return it.',[
    ['¿Qué tipo de libro buscas?','Ask for a novel.','Una novela.','novela','Use una with novela.','a novel','una novela'],
    ['¿En qué idioma?','Choose French.','En francés.','frances','Language names use lowercase.','in French','en francés'],
    ['¿Cuántos libros quieres?','Ask for three.','Tres libros.','tres|3','Use plural libros after tres.','three books','tres libros'],
    ['¿Cuándo puedes devolverlos?','Say next Monday.','El próximo lunes.','lunes','Próximo goes before the day here.','next Monday','el próximo lunes'],
    ['¿Dónde quieres leer?','Choose the garden.','En el jardín.','jardin','Jardín takes el.','the garden','el jardín']
  ]],
  ['school','Choosing subjects','En el colegio','The world of work','Choose a class and work out your timetable.',[
    ['¿Qué asignatura prefieres?','Choose history.','Prefiero historia.','historia','Prefiero has a stem change.','history','historia'],
    ['¿Por qué?','Say it is interesting.','Porque es interesante.','interesante','Porque introduces a reason.','because','porque'],
    ['¿Qué estudiaste el año pasado?','Mention geography.','Estudié geografía.','geografia','Estudié describes a completed past action.','geography','geografía'],
    ['¿Qué necesitas para la clase?','Ask for a notebook.','Necesito un cuaderno.','cuaderno|libreta','Use un with cuaderno.','a notebook','un cuaderno'],
    ['¿Cuándo quieres empezar?','Say next week.','La semana que viene.','semana que viene|proxima semana|semana proxima','Que viene can mean coming.','next week','la semana que viene']
  ]],
  ['careers','Careers fair','Feria de profesiones','The world of work','Explain career goals and ask about a work placement.',[
    ['¿Qué quieres ser?','Say you want to be a teacher.','Quiero ser profesora.','profesor[a]?|maestr[oa]|docente','A profession usually follows ser without an article.','a female teacher','una profesora'],
    ['¿Dónde te gustaría trabajar?','Choose a school.','En una escuela.','escuela|colegio|instituto','Use en before a workplace.','a school','una escuela'],
    ['¿Qué cualidad tienes?','Say you are patient.','Soy paciente.','paciente','Use soy for this characteristic.','patient','paciente'],
    ['¿Qué hiciste el verano pasado?','Say you worked in a camp.','Trabajé en un campamento.','campamento','Trabajé has stress on the last syllable.','a camp','un campamento'],
    ['¿Qué quieres saber sobre las prácticas?','Ask about working hours.','¿Cuál es el horario?','horario|cuantas horas|a que hora','Use cuál for an item of information.','the schedule','el horario']
  ]],
  ['airport','Lost luggage','En el aeropuerto','The international world','Report a missing suitcase and arrange delivery.',[
    ['¿Qué ha perdido?','Report a suitcase.','He perdido una maleta.','maleta|valija','Use he perdido for I have lost.','a suitcase','una maleta'],
    ['¿Cómo es?','Say it is red.','Es roja.','roja','Roja agrees with maleta.','a red suitcase','una maleta roja'],
    ['¿De dónde viene?','Say you flew from Bogotá.','Vengo de Bogotá.','bogota','Use de for your point of origin.','from Bogotá','de Bogotá'],
    ['¿Qué lleva dentro?','Mention clothes.','Lleva ropa.','ropa','Ropa is normally singular.','clothes','ropa'],
    ['¿Adónde la enviamos?','Ask for delivery to the hotel.','Al hotel, por favor.','hotel','A and el combine to form al.','to the hotel','al hotel']
  ]]
].map(([id,title,es,topic,description,rows])=>({id,title,es,topic,description,
  turns: rows.map(([prompt,task,model,pattern,tip,en,word],i)=>{
    const uid=id+'-'+i
    return {uid,prompt,task,model,pattern,tip,clue:missionClues[uid]??tip,en,word}
  })}))

export const norm = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
// Match only the complete reviewed wording. Keep accents, ñ and internal punctuation.
export function replyKey(text){
  return text.normalize('NFC').trim().toLowerCase().replace(/^[¡¿]+|[.!?]+$/g,'').trim().replace(/\s+/g,' ')
}
export function reviewedReply(turn,text,forms=reviewedForms){
  const key=replyKey(text)
  const status=forms[turn.uid]?.find(([form])=>form===key)?.[1]
  return status?{match:true,status,note:status==='alternative'?'That is another way to express this idea.':'Target phrase spotted. '+turn.tip}:null
}
export function evaluate(turn,text){
  const reviewed=reviewedReply(turn,text)
  if(reviewed)return reviewed
  const answer = norm(text)
  const match = new RegExp('\\b('+turn.pattern+')\\b').test(answer)
  const plural = /\b(dos|2) (cafe|noche)\b/.test(answer) && turn.pattern.includes('(dos|2)')
    || (turn.uid==='market-3' && /\b(dos|2) kilo\b/.test(answer))
  const alternative={'cafe-0':/\b(sandwich|emparedado)\b/,'town-1':/\b(andando|caminando)\b/,'job-1':/\bcastellano\b/}[turn.uid]?.test(answer)
  const opposite=(turn.uid!=='job-3' && /^(no|nunca)\b/.test(answer) && match)
    || (turn.uid==='cafe-2' && /\bsin leche\b/.test(answer))
    || (turn.uid==='hotel-0' && /^no\b/.test(answer))
  if(opposite)return {match:false,status:'contradiction',note:'Check the meaning. Your reply may say the opposite of the task.'}
  if(plural)return {match:false,status:'plural',note:turn.tip}
  if(alternative)return {match:true,status:'alternative',note:'That is another way to express this idea.'}
  return {match,status:match?'target':'unknown',note:match?'Target phrase spotted. '+turn.tip:'I could not confirm this wording. Compare the meaning with the example. '+turn.tip}
}
// Ungraded coaching. Keep prompt-specific clues separate from the reviewed evaluator.
export const replyStarters={
 cafe:['Quiero…','Quisiera dos…','Con…','Para…','Voy a pagar…'],
 weekend:['Vamos…','El…','A las…','En la…','Prefiero…'],
 town:['Quiero ir…','Voy…','Por el…','Necesito…','Vuelvo…'],
 job:['En una…','Hablo…','En…','Lo siento…','Me gusta…'],
 hotel:['Sí, tengo…','Dos…','Una habitación…','¿Está incluido…?','Una…'],
 market:['Seis…','Doce…','¿Cuánto cuestan…?','Dos…','Me devuelven…'],
 birthday:['Es para…','En…','El…','A las cuatro…','Quiere globos…'],
 ticket:['Voy a…','El…','A la una…','Ida…','Al lado de…'],
 clothes:['Busco…','La quiero…','La talla…','Me queda…','¿Cuánto…?'],
 sports:['Me interesa…','Con…','Los…','Sí,…','Una…'],
 recycle:['He traído…','En el…','Recogí…','En la…','Voy a llevar…'],
 library:['Quiero una…','En…','Tres…','El próximo…','En el…'],
 school:['Prefiero…','Porque es…','Estudié…','Necesito…','La semana…'],
 careers:['Quiero ser…','En una…','Soy…','Trabajé…','¿Cuál es…?'],
 airport:['He perdido…','Es…','Vengo de…','Lleva…','Al…']
}
export function greetingOnly(text){
 return /^(hola( buenos dias| buenas tardes| buenas noches)?|buenos dias|buenas( tardes| noches)?|que tal)$/.test(norm(text))
}
export function coachReply(turn,text,result=evaluate(turn,text)){
 const [mission,index]=turn.uid.split('-')
 const cue=replyStarters[mission][index]
 const hint='“'+turn.word+'” means “'+turn.en+'”. '+turn.tip
 const reply=(kind,message)=>({kind,message,cue,hint})
 const answer=norm(text)
 const start='Try starting with “'+cue+'”'
 if(greetingOnly(text))return reply('greeting',turn.uid==='cafe-0'?
   '“¡Hola!” is a friendly greeting. Now tell the waiter what you want to eat. '+start:
   'You greeted the other person. Now respond to the task. '+start)
 if(/^(no se( que decir| la respuesta)?|no entiendo|ayuda|puedes repetir|como se dice)( por favor)?$/.test(answer))
   return reply('help',turn.uid==='cafe-0'?'“Quiero” means “I want”. Can you add the food you want?':'Try one short phrase at a time. '+start)
 if(turn.uid==='cafe-0'){
   if(/\b(no|nunca) (quiero|quisiera|deseo|me gustaria) (un |una |el )?(bocadillo|sandwich|emparedado)\b/.test(answer))
     return reply('contradiction','That sounds like you are declining the sandwich. To ask for it, try “Quiero…” without “no”.')
   if(/\bno\b/.test(answer)&&/\b(bocadillo|sandwich|emparedado)\b/.test(answer))
     return reply('uncertain','I heard a sandwich and “no”. Check which item you are declining. Try just the request.')
   if(/\b(una|la) (bocadillo|sandwich|emparedado)\b/.test(answer))
     return reply('article','You named the sandwich. This noun is masculine. Use “un” for “a” or “el” for “the”.')
   if(/^(hola )?(quiero|quisiera|me gustaria|deseo)( comer| pedir| tomar)?( algo| un| una)?( por favor)?$/.test(answer))
     return reply('partial','You started a request. Which food would you like? Add the word for a sandwich.')
   if(!result.match&&!/\b(no|nunca|sin)\b/.test(answer)){
     const food=[['cafe','coffee'],['agua','water'],['te','tea'],['pizza','pizza'],['tortilla','a tortilla'],['zumo','juice'],['jugo','juice']]
       .find(([word])=>answer.split(' ').at(-1)===word||answer.endsWith(word+' por favor'))
     if(food)return reply('other','You mentioned '+food[1]+'. This time ask for a sandwich. '+start)
   }
 }
 if(result.status==='contradiction'||result.status==='plural')return reply(result.status,result.note)
 if(result.match){
   if(turn.uid!=='job-3'&&/\b(no|nunca)\b/.test(answer))
     return reply('uncertain','I found the phrase, but the negative wording may change the meaning. Check it against the task.')
   if(result.status==='alternative')return reply('alternative','You used another expression for the same idea. '+turn.tip)
   return reply('target','I found the phrase for “'+turn.en+'”. '+turn.tip)
 }
 const target=norm(turn.word).split(' ')
 const words=answer.split(' ')
 const quantities={dos:'2',tres:'3',seis:'6',siete:'7',doce:'12'}
 if(Object.hasOwn(quantities,target[0])){
   const number=answer.match(/\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\d+)\b/)?.[0]
   const rightNumber=number===target[0]||number===quantities[target[0]]
   if(number&&words.includes(target.at(-1))&&!rightNumber)
     return reply('quantity','You mentioned the item. Check the quantity in the task and try again.')
   if(rightNumber)return reply('partial','You have the number. Check what you are counting.')
 }
 if(['weekend-1','birthday-2','ticket-1','sports-2','library-3'].includes(turn.uid)&&/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(answer))
   return reply('other','You named a day. Check which day the task asks for. '+start)
 if(target.some(word=>word.length>3&&words.includes(word)))
   return reply('partial','Part of the key phrase is there. Check the missing detail. '+turn.tip)
 if(/^(quiero|quisiera|me gustaria|necesito|voy a|tengo|es|prefiero|busco|en|con|para)$/.test(answer))
   return reply('partial','You started a reply. Add the specific detail in the task. '+start)
 return reply('unknown','I couldn’t confirm the meaning. Try a shorter reply. '+start)
}
export function localFollow(id,i,match){
 if(!match)return '¿Puedes decirlo de otra manera?'
 return [
  '¿Por qué?', '¿Qué otra opción prefieres?', '¿Qué hiciste ayer?', '¿Qué vas a hacer después?',
  ({cafe:'¿Qué te ha gustado más del café?',airport:'¿Qué harás si no llega la maleta?',ticket:'¿Qué vas a hacer en Valencia?',market:'¿Qué vas a preparar con la fruta?'})[id]||'¿Cómo ha sido la experiencia?'
 ][i]
}
export function day(date=new Date()){
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-')
}
export function dueReviews(review,now=new Date()){
  const ordinal=d=>{const [y,m,n]=d.split('-').map(Number);return Date.UTC(y,m-1,n)}
  const today=ordinal(day(now))
  return Object.keys(review).filter(id=>typeof review[id]==='string'?ordinal(review[id])<today:ordinal(review[id].due)<=today)
}
export function streak(days,now=new Date()){
  const cursor=new Date(now)
  if(!days.includes(day(cursor))) cursor.setDate(cursor.getDate()-1)
  let count=0
  while(days.includes(day(cursor))){ count++; cursor.setDate(cursor.getDate()-1) }
  return count
}
