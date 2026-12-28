import {course,replyStarters} from './course.js'

// [intent, supported detail, contrasting detail, incomplete detail, correction type]
const weekdays='lunes|martes|miercoles|jueves|viernes|sabado|domingo'
const months='enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre'
const hours='una|dos|tres|cuatro|seis|siete|ocho|nueve|diez|once|doce|[0-9]+|media|cuarto'
const colours='roj[oa]s?|verd(es?)|azul(es)?|negr[oa]s?|blanc[oa]s?|amarill[oa]s?'
const feedbackAgreement={
 'hotel-2':/\b(un|el) habitacion\b/,
 'hotel-4':/\b(un|el) llave\b/,
 'town-3':/\b(una|la) mapa\b/,
 'clothes-0':/\b(un|el) chaqueta\b/,
 'school-3':/\b(una|la) cuaderno\b|\b(un|el) libreta\b/,
 'sports-4':/\b(un|el) toalla\b/,
 'library-0':/\b(un|el) novela\b/,
 'airport-0':/\b(un|el) (maleta|valija)\b/
}
export const feedbackPatterns={
 'cafe-0':['ordering','bocadillo|sandwich|emparedado','cafe|agua|zumo|pizza','comer|pedir','wrong_item'],
 'cafe-1':['ordering','(dos|2|un par de) cafes','tes|aguas?|zumos?|jugos?|bocadillos?','dos|2|cafes?|pedir','wrong_item'],
 'cafe-2':['requesting','leche','azucar|solo','con'],
 'cafe-3':['preference','aqui|local','para llevar','para','wrong_destination'],
 'cafe-4':['plans','tarjeta','efectivo|metalico','pagar|pago'],
 'hotel-0':['confirmation','si|tengo (una |la )?(reserva|reservacion)','pregunta','tengo|reserva'],
 'hotel-1':['duration','(dos|2|un par de) noches','dias|semanas','noches?|dos|2'],
 'hotel-2':['requesting','doble|dos camas','individual|sencilla|simple','habitacion|cuarto'],
 'hotel-3':['requesting','desayuno|desayunar','cena|almuerzo','incluido|hay'],
 'hotel-4':['requesting','llave','toalla|mapa','necesito|dar'],
 'weekend-0':['plans',null,'teatro|parque|playa','vamos|ir'],
 'weekend-1':['plans',null,weekdays,'el|dia','wrong_day'],
 'weekend-2':['plans','(cinco|5)( en punto)?$|a las (cinco|5) de la tarde|17 00',hours,'las','wrong_time'],
 'weekend-3':['plans',null,'parque|museo|cine','en|quedamos','wrong_destination'],
 'weekend-4':['preference',null,'terror|drama|accion','prefiero|pelicula'],
 'town-0':['plans',null,'cine|museo|plaza','ir|visitar','wrong_destination'],
 'town-1':['plans',null,'autobus|metro|tren|coche','voy|en'],
 'town-2':['directions',null,'plaza|parque|cine','por|paso','wrong_destination'],
 'town-3':['requesting',null,'billete|guia|llave','necesito|dar'],
 'town-4':['plans',null,'hoy|ayer','vuelvo|regreso','wrong_day'],
 'job-0':['preference',null,'oficina|restaurante|hotel','en|trabajar'],
 'job-1':['ability',null,'frances|ingles|aleman','hablo|idioma'],
 'job-2':['plans',null,months,'en|empiezo','wrong_time'],
 'job-3':['refusal','^no( puedo)?( gracias| lo siento)?$|lo siento no( puedo)?$|no puedo trabajar','si|puedo','lo siento','contradiction'],
 'job-4':['preference',null,'vender|comprar','gusta|gente'],
 'market-0':['ordering','(seis|6) manzanas','naranjas?|peras?|uvas','seis|6|manzanas?'],
 'market-1':['ordering','(doce|12|docena de) naranjas','manzanas?|peras?|uvas','doce|12|docena|naranjas?'],
 'market-2':['price',null,'peras|manzanas|naranjas','uvas|cuanto|precio'],
 'market-3':['ordering','(dos|2) (kilos|kilogramos|kg)','litros|gramos','dos|2|kilos?'],
 'market-4':['quantity',null,'seis|ocho|nueve|trece|veinte|8|9|6','euros|cambio','wrong_quantity'],
 'birthday-0':['relationship',null,'hermano|madre|padre|amiga','para|mi'],
 'birthday-1':['time',null,months,'en|mes','wrong_time'],
 'birthday-2':['preference',null,weekdays,'el|dia','wrong_day'],
 'birthday-3':['time',null,'(cuatro|4) en punto|tres|cinco|seis|cuarto','cuatro|las|media','wrong_time'],
 'birthday-4':['preference',null,colours,'globos|quiere'],
 'ticket-0':['destination',null,'madrid|barcelona|sevilla|bogota','voy|billete','wrong_destination'],
 'ticket-1':['time',null,weekdays,'el|viajo','wrong_day'],
 'ticket-2':['time',null,'dos|tres|media|cinco','una|cuarto','wrong_time'],
 'ticket-3':['requesting',null,'solo ida|ida solo','ida|vuelta|billete'],
 'ticket-4':['preference',null,'pasillo|puerta','lado|junto'],
 'clothes-0':['requesting',null,'camisa|vestido|pantalon','busco|quiero'],
 'clothes-1':['preference',null,colours,'quiero|color'],
 'clothes-2':['preference',null,'grande|pequena|s|l','talla|tamano'],
 'clothes-3':['opinion',null,'pequena|pequeno|bien','queda|grande'],
 'clothes-4':['price',null,'talla|color','cuanto|vale','wrong_intent'],
 'sports-0':['preference',null,'futbol|tenis|correr','interesa|gusta'],
 'sports-1':['companion',null,'padre|madre|hermana|solo','con|vengo'],
 'sports-2':['plans',null,weekdays,'los|cada','wrong_day'],
 'sports-3':['past','(entrene|entrenamos) ayer|^(si )?(entrene|entrenamos)$|ayer (si )?(entrene|entrenamos)','hoy|manana','ayer|entrene|entrenamos','wrong_day'],
 'sports-4':['requesting',null,'pelota|llave|agua','necesito|dar'],
 'recycle-0':['item',null,'vidrio|plastico|metal','traido|traigo'],
 'recycle-1':['location',null,colours,'contenedor|en'],
 'recycle-2':['past',null,'vidrio|papel|metal','botellas|plastico|recogi'],
 'recycle-3':['plans',null,'parque|plaza|museo','en|vamos','wrong_destination'],
 'recycle-4':['plans',null,'bolsas|botellas','llevar|voy'],
 'library-0':['requesting',null,'revista|periodico','quiero|libro'],
 'library-1':['preference',null,'ingles|espanol|aleman','en|idioma'],
 'library-2':['quantity','(tres|3) libros|^(tres|3)( por favor)?$','cuatro|dos|cinco|2|4|5','libros|quiero','wrong_quantity'],
 'library-3':['plans','proximo lunes|lunes (proximo|que viene)|^(el )?lunes$',weekdays,'proximo|dia','wrong_day'],
 'library-4':['location',null,'sala|casa|parque','en|leo','wrong_destination'],
 'school-0':['preference',null,'matematicas|geografia|musica','prefiero|asignatura'],
 'school-1':['reason',null,'aburrid[oa]|dificil','porque|ya que'],
 'school-2':['past',null,'musica|historia|matematicas','estudie|ayer'],
 'school-3':['requesting',null,'lapiz|libro|boligrafo','necesito|quiero'],
 'school-4':['plans',null,'pasada|este mes|ayer','semana|proxima','wrong_time'],
 'careers-0':['plans',null,'medic[oa]|ingenier[oa]','quiero|ser'],
 'careers-1':['preference',null,'tienda|hospital|oficina','en|trabajar'],
 'careers-2':['quality',null,'impaciente|nervios[oa]','soy|muy','contradiction'],
 'careers-3':['past',null,'hotel|tienda|escuela','trabaje|en'],
 'careers-4':['requesting',null,'pagan|sueldo|salario','cual|horas','wrong_intent'],
 'airport-0':['report',null,'mochila|bolso','perdido|equipaje'],
 'airport-1':['description','roja|color rojo|^rojo$',colours,'es|color'],
 'airport-2':['origin',null,'lima|madrid|valencia|barcelona','vengo|desde','wrong_destination'],
 'airport-3':['item',null,'libros|papel|comida','lleva|contiene'],
 'airport-4':['destination',null,'casa|estacion|oficina','al|enviar','wrong_destination'],
}
const detailPattern=source=>new RegExp('\\b(?:'+source+')\\b')
export const feedbackRules=Object.fromEntries(course.flatMap(m=>m.turns.map((t,i)=>{
 const row=feedbackPatterns[t.uid]
 if(!row)throw Error("Missing feedback for "+t.uid)
 const [expectedIntent,detail,contrast,partial,wrong='wrong_item']=row
 const starter=replyStarters[m.id][i]
 return [t.uid,{expectedIntent,detail:detailPattern(detail??t.pattern),contrast:detailPattern(contrast),
   articleError:feedbackAgreement[t.uid],partial:detailPattern(partial),wrong,starter,example:t.model,
   clue:'Try starting with “'+starter+'”',hint:'“'+t.word+'” means “'+t.en+'”. '+t.tip}]
})))
