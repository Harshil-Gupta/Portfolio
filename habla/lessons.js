// Prompts are original practice material. A slash separates equivalent answers.
function pack(id,name,group,tags,tip,rows){
 const items=rows.split('|').map(row=>{
   const [prompt,forms]=row.split('=')
   const [answer,...variants]=forms.split('/')
   return {prompt,answer,variants}
 })
 return {id,name,group,tags,tip,items}
}
const calendar='Calendar & time',vocab='Vocabulary',grammar='Grammar'
export const lessons=[
 pack('days','Days of the week',calendar,'días semana weekdays lunes','Days are lowercase in Spanish. Use el lunes for on Monday.',
 'Monday=lunes|Tuesday=martes|Wednesday=miércoles|Thursday=jueves|Friday=viernes|Saturday=sábado|Sunday=domingo'),
 pack('months','Months',calendar,'meses año year','Write month names in lowercase. Use en before the month.',
 'January=enero|February=febrero|March=marzo|April=abril|May=mayo|June=junio|July=julio|August=agosto|September=septiembre/setiembre|October=octubre|November=noviembre|December=diciembre'),
 pack('dates','Dates',calendar,'fechas birthdays cumpleaños calendar','Write the date in words, starting with el. Put de between day and month.',
 '2 January=el dos de enero|14 February=el catorce de febrero|16 March=el dieciséis de marzo|10 May=el diez de mayo|22 June=el veintidós de junio|25 August=el veinticinco de agosto|12 October=el doce de octubre|31 December=el treinta y uno de diciembre'),
 pack('time','Telling time',calendar,'hora horas reloj clock minutes','Write a full sentence in words. Start with Es la for one, Son las for other hours.',
 '1:00=es la una/es la una en punto|1:15=es la una y cuarto/es la una y quince|2:30=son las dos y media/son las dos y treinta|3:45=son las cuatro menos cuarto/son las tres y cuarenta y cinco/son las cuatro menos quince|6:10=son las seis y diez|8:20=son las ocho y veinte|9:30=son las nueve y media/son las nueve y treinta|11:00=son las once/son las once en punto'),
 pack('colours','Colours',vocab,'colores colors color','Give the masculine singular colour. For example, un coche rojo.',
 'red=rojo|blue=azul|green=verde|yellow=amarillo|black=negro|white=blanco|purple=morado/violeta/púrpura|orange=naranja/anaranjado|pink=rosa/rosado|brown=marrón/café/castaño'),
 pack('animals','Animals',vocab,'animales mascotas pets','Use the definite article with the animal name.',
 'the dog (male)=el perro|the cat (male)=el gato|the horse=el caballo|the cow=la vaca|the turtle=la tortuga|the rabbit (male)=el conejo|the fish (alive)=el pez|the bird=el pájaro/el ave'),
 pack('family','Family',vocab,'familia relatives parents','Write the noun without an article. Watch the ending for each relative.',
 'mother=madre/mamá|father=padre/papá|brother=hermano|sister=hermana|grandmother=abuela|grandfather=abuelo|uncle=tío|aunt=tía|female cousin=prima|male cousin=primo'),
 pack('body','Body parts',vocab,'cuerpo partes salud health','Include el or la. La mano is feminine even though it ends in o.',
 'the hand=la mano|the head=la cabeza|the eye=el ojo|the nose=la nariz|the foot=el pie|the arm=el brazo|the leg=la pierna|the mouth=la boca|the back=la espalda|the knee=la rodilla'),
 pack('regular','Regular verbs',grammar,'present tense conjugation verbos regulares presente ar er ir','Fill in just the verb in the present tense. Match the ending to the subject.',
 'Yo ___ español. (hablar)=hablo|Tú ___ fruta. (comer)=comes|Ella ___ en Lima. (vivir)=vive|Nosotros ___ salsa. (bailar)=bailamos|Ellos ___ agua. (beber)=beben|Usted ___ cartas. (escribir)=escribe|Vosotros ___ inglés. (estudiar)=estudiáis'),
 pack('irregular','Irregular verbs',grammar,'present tense conjugation verbos irregulares presente','Fill in the present tense. Some verbs change their stem or their yo form.',
 'Yo ___ hambre. (tener)=tengo|Él ___ al cine. (ir)=va|Yo ___ deporte. (hacer)=hago|Tú ___ venir. (poder)=puedes|Ellas ___ jugar. (querer)=quieren|Yo ___ la respuesta. (saber)=sé|Tú ___ la verdad. (decir)=dices'),
 pack('serestar','Ser vs estar',grammar,'ser estar to be','Use a present form of ser for identity or origin and estar for location or state.',
 'Madrid ___ la capital de España.=es|Nosotras ___ en casa.=estamos|Yo ___ de Perú.=soy|¿Dónde ___ tú?=estás|Ellos ___ mis hermanos.=son|El libro ___ en la mesa.=está|Tú ___ mi prima.=eres|Yo ___ de vacaciones.=estoy'),
 pack('agreement','Gender agreement',grammar,'adjectives adjetivos género plural concordancia','Make the adjective agree in gender and number with the noun.',
 'Las casas ___ (blanco)=blancas|El coche ___ (rojo)=rojo|La mesa ___ (pequeño)=pequeña|Los libros ___ (nuevo)=nuevos|Las flores ___ (azul)=azules|La mochila ___ (negro)=negra|Los perros ___ (grande)=grandes'),
 pack('past','Past tense',grammar,'preterite pretérito indefinido conjugation pasado verbs','Use the preterite for a completed past event. Include written accents.',
 'Ayer yo ___ una carta. (escribir)=escribí|Anoche ella ___ con Ana. (hablar)=habló|Ayer tú ___ pizza. (comer)=comiste|El lunes ellos ___ al cine. (ir)=fueron|Ayer él ___ la tarea. (hacer)=hizo|Ayer yo ___ un libro. (comprar)=compré|Anoche nosotros ___ tarde. (cenar)=cenamos'),
 pack('future','Future tense',grammar,'futuro simple conjugation verbs','Use the simple future. For regular verbs, attach the ending to the full infinitive.',
 'Mañana yo ___ a casa. (volver)=volveré|El viernes tú ___ al cine. (ir)=irás|Ella ___ en Madrid. (vivir)=vivirá|Nosotros ___ temprano. (salir)=saldremos|Ellos ___ tiempo. (tener)=tendrán|Yo ___ la cena. (hacer)=haré|Vosotras ___ mañana. (viajar)=viajaréis')
]
export function accept(item,value){
 const clean=s=>s.normalize('NFC').trim().toLowerCase().replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ')
 return [item.answer,...item.variants||[]].some(form=>clean(form)===clean(value))
}
