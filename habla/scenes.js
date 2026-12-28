// Scripted practice uses only recorded prompts. A choice can skip a question
// when the learner has already volunteered the detail it would ask for.
export const guidedScenes=(()=>{
 const step=(line,goal,...options)=>({line,goal,options})
 const nights=next=>step('¿Para cuántas noches?','Say how many nights you need.',
   [next,'Una noche','Dos noches','Tres noches','Una','Dos','Tres','1 noche','2 noches','3 noches','Para dos noches','Para tres noches'])
 const room=next=>step('¿Qué tipo de habitación quiere?','Request a single or double room.',
   [next,'Una habitación individual','Una habitación doble','Una individual','Una doble','Individual','Doble','Una habitación sencilla','Quiero una habitación doble','Un cuarto doble'])
 const hotel={id:'hotel',name:'Hotel reception',description:'Check in with a booking or request a room on arrival.',start:'start',steps:{
   start:step('Buenas tardes. ¿Tiene una reserva?','Say whether you have a booking.',
     ['stay','Sí, tengo una reserva','Sí','Tengo una reserva','Tengo reserva','Sí, tengo reserva','Sí, he reservado','Tengo una reservación','Sí tengo una reserva','Sí tengo reserva'],
     ['vacancy','No, no tengo reserva','No','No tengo reserva','No tengo una reserva','No he reservado','No, no he reservado','No, no tengo una reserva','No no tengo reserva']),
   stay:nights('booking'),
   booking:room('extra'),
   vacancy:room('duration'),
   duration:nights('extra'),
   extra:step('¿Qué más necesita?','Ask for a key or a map, or say you need nothing else.',
     ['key','Una llave','Necesito una llave','La llave','Una tarjeta'],
     ['map','Un mapa','Necesito un mapa','Un plano'],
     ['done','Nada más','No necesito nada más','Nada','No']),
   key:step('Entiendo.','You asked for a room key.'),
   map:step('Entiendo.','You asked for a map.'),
   done:step('Entiendo.','You finished your check-in request.')
 }}

 const airport={id:'airport',name:'Lost luggage',description:'Report a missing bag and arrange where to collect it.',start:'start',steps:{
   start:step('¿Qué ha perdido?','Report a suitcase or backpack. You can include its colour.',
     ['colour','Una maleta','Una mochila','He perdido una maleta','Mi maleta','Mi mochila','He perdido mi maleta','He perdido una mochila','Una valija','Una maleta de mano','Perdí una maleta'],
     ['flight','Una maleta roja','Una mochila negra','Una maleta negra','Una maleta azul','Una valija roja','He perdido una maleta roja','Mi maleta negra']),
   colour:step('¿Cómo es?','Describe the bag using a colour or its size.',
     ['flight','Es roja','Es negra','Roja','Negra','Es azul','Azul','Es grande','Es pequeña','Grande','Pequeña','Es grande y roja','Es de color rojo']),
   flight:step('¿De dónde viene?','Say you have come from Bogotá, Lima or Madrid.',
     ['inside','Vengo de Bogotá','De Lima','De Bogotá','Bogotá','Vengo de Lima','Lima','De Madrid','Vengo de Madrid','Madrid']),
   inside:step('¿Qué lleva dentro?','Mention clothes or books inside the bag.',
     ['delivery','Lleva ropa','Libros','Ropa','Mi ropa','Hay ropa','Lleva libros','Ropa y libros','Hay libros','Tengo ropa','Lleva mi ropa']),
   delivery:step('¿Adónde la enviamos?','Request delivery or say you will collect it here.',
     ['hotel','Al hotel','A mi hotel','Envíenla al hotel'],
     ['home','A casa','A mi casa','A mi domicilio'],
     ['collect','La recojo aquí','Prefiero recogerla aquí','No, la recojo aquí']),
   hotel:step('Entiendo.','You asked for delivery to the hotel.'),
   home:step('Entiendo.','You asked for delivery to your home.'),
   collect:step('Entiendo.','You chose to collect your bag at the airport.')
 }}

 const meal=line=>step(line,'Order a sandwich or decline food.',
   ['sandwich','Un bocadillo','Sí, un bocadillo','Un sándwich','Sí, un sándwich','Quiero un bocadillo','Un emparedado','Me gustaría un bocadillo'],
   ['drink','No, gracias','Solo la bebida','Nada más','No quiero nada','No quiero comer','No tengo hambre'])
 const serve=line=>step(line,'Choose a table or take the order away.',
   ['table','Para aquí','Aquí','Para tomar aquí','Me quedo aquí','En una mesa'],
   ['bag','Para llevar','Me lo llevo','Lo quiero para llevar'])
 const restaurant={id:'restaurant',name:'Lunch stop',description:'Order a drink, decide on food and choose where to eat.',start:'start',steps:{
   start:step('¡Hola! ¿Qué quieres tomar?','Ask for water, juice or coffee.',
     ['water','Agua','Un agua','Quiero agua','Una botella de agua','Agua mineral','Me gustaría agua'],
     ['juice','Un zumo','Un jugo','Zumo','Jugo','Un zumo de naranja','Un jugo de naranja','Quiero un zumo','Quiero un jugo'],
     ['coffee','Un café','Un café con leche','Café','Café con leche','Un café solo','Quiero un café','Quisiera un café']),
   water:meal('Tenemos agua fría. ¿Te apetece algo de comer?'),
   juice:meal('El zumo es natural. ¿Te apetece algo de comer?'),
   coffee:meal('Ahora preparo el café. ¿Te apetece algo de comer?'),
   sandwich:serve('Voy a preparar el bocadillo. ¿Lo quieres para aquí o para llevar?'),
   drink:serve('Entonces, solo la bebida. ¿Lo quieres para aquí o para llevar?'),
   table:step('Hay una mesa junto a la ventana.','You found a table by the window.'),
   bag:step('Aquí tienes la bolsa.','Your takeaway order is ready.')
 }}

 const shopping={id:'shopping',name:'Clothes shop',description:'Try on a jacket or T-shirt and decide whether to buy it.',start:'start',steps:{
   start:step('¿Qué buscas?','Ask for a jacket or a T-shirt. You can name a colour.',
     ['colour','Una chaqueta','Una camiseta','Busco una chaqueta','Busco una camiseta','Una chamarra','Una remera','Quiero una chaqueta'],
     ['size','Una chaqueta negra','Una camiseta roja','Una chaqueta roja','Una chaqueta azul','Una camiseta negra','Una camiseta azul','Busco una chaqueta negra']),
   colour:step('¿De qué color?','Choose black, red or blue.',
     ['size','Negra','Azul','Roja','En negro','En rojo','En azul','Negro','Rojo','De color negro']),
   size:step('¿Qué talla necesitas?','Choose small, medium or large.',
     ['fit','La talla mediana','Grande','Pequeña','Mediana','Una mediana','La pequeña','La grande','La mediana','La M','La S','La L','M','S','L','Necesito la talla mediana']),
   fit:step('¿Qué tal te queda?','Say it fits well, ask for another size or decline it.',
     ['pay','Me queda bien','Perfecta','Bien','Me queda muy bien','Me la llevo','Me queda perfecta'],
     ['another','Me queda demasiado grande','Es muy pequeña','Demasiado grande','Demasiado pequeña','Me queda pequeña','Me queda grande','Otra talla','Una más grande','Una más pequeña'],
     ['leave','No me gusta','No la quiero','No, gracias']),
   another:step('Aquí tienes otra. ¿Qué quieres saber?','Ask the price of the replacement or decline it.',
     ['price','¿Cuánto cuesta?','¿Cuánto vale?','El precio','¿Cuál es el precio?','¿Cuánto es?'],
     ['leave','Nada más','No, gracias','No me interesa']),
   price:step('Siete euros.','You found out the price of the replacement.'),
   pay:step('¿Cómo quieres pagar?','Choose card or cash.',
     ['card','Con tarjeta','Tarjeta','Pago con tarjeta','Voy a pagar con tarjeta'],
     ['cash','En efectivo','En metálico','Pago en efectivo','Efectivo','Con dinero']),
   card:step('Puedes usar el lector.','You chose to pay by card.'),
   cash:step('Aquí tienes el cambio.','You paid in cash and received your change.'),
   leave:step('Gracias por tu visita.','You left without buying the item.')
 }}

 const departure=line=>step(line,'Choose a morning or afternoon train.',
   ['morning','Por la mañana','La mañana','Prefiero viajar por la mañana','Prefiero por la mañana','No, por la mañana','Por la tarde no, por la mañana'],
   ['afternoon','Por la tarde','La tarde','Prefiero viajar por la tarde','Prefiero por la tarde','No, por la tarde','Por la mañana no, por la tarde'])
 const seat=line=>step(line,'Ask for a window or aisle seat.',
   ['window','Junto a la ventana','Al lado de la ventana','Ventana','En la ventana','En la ventanilla','Junto a la ventanilla','Ventanilla','Pasillo no, ventana'],
   ['aisle','En el pasillo','Pasillo','De pasillo','Un asiento de pasillo','Junto al pasillo','Al lado del pasillo','Ventana no, pasillo'])
 const train={id:'train',name:'Train journey',description:'Choose a destination, a departure time and your seat.',start:'start',steps:{
   start:step('Buenos días. ¿Adónde quieres viajar?','Choose Madrid or Valencia.',
     ['direct','A Madrid','Madrid','Quiero ir a Madrid','Quiero viajar a Madrid','Voy a Madrid','Un billete a Madrid','Un boleto a Madrid'],
     ['standard','A Valencia','Valencia','Voy a Valencia','Quiero viajar a Valencia','Quiero ir a Valencia','Un billete a Valencia','Un boleto a Valencia']),
   direct:departure('Hay un tren directo a Madrid. ¿Prefieres viajar por la mañana o por la tarde?'),
   standard:departure('Entiendo. ¿Prefieres viajar por la mañana o por la tarde?'),
   morning:seat('Hay un tren a las nueve. ¿Dónde quieres sentarte?'),
   afternoon:seat('Hay uno a las cuatro. ¿Dónde quieres sentarte?'),
   window:step('Aquí tienes un asiento junto a la ventana.','You chose a window seat.'),
   aisle:step('Hay un asiento de pasillo.','You chose an aisle seat.')
 }}
 return [hotel,airport,restaurant,shopping,train]
})()

// Keep internal punctuation in corrections. “No, por la tarde” and
// “No por la tarde” can mean different things.
function guidedKey(text){
 return text.normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ')
   .replace(/^[¿¡]+|[.?!]+$/g,'').trim().replace(/\s*,\s*/g,', ')
   .replace(/,? (?:por favor|gracias)$/,'')
}

export function guidedNext(id,step,answer){
 if(typeof answer!=='string'||answer.length>250||typeof step!=='string')return null
 const scene=guidedScenes.find(s=>s.id===id)
 if(!scene||!Object.hasOwn(scene.steps,step))return null
 const key=guidedKey(answer)
 if(!key)return null
 for(const [next,...replies] of scene.steps[step].options){
   if(replies.some(reply=>guidedKey(reply)===key))return next
 }
 return null
}
