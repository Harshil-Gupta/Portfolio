// Each row follows one recorded exchange in listeningScenes. The three
// alternatives are in display order and the key is a zero-based index.
const listeningChecks=[
 [ // Train station
  ['Where is the passenger going?','Valencia','Madrid','Barcelona',1,'Listen for the place after “a” in the reply.'],
  ['When does the passenger want to travel?','At night','In the afternoon','In the morning',2,'“Por la mañana” means in the morning. “Mañana” on its own can mean tomorrow.'],
  ['Which seat does the passenger want?','A window seat','An aisle seat','A seat near the door',0,'“Junto a” means next to. Listen for “la ventana”, the window.']
 ],
 [ // The market
  ['Which fruit is requested for the picnic?','Apples','Oranges','Grapes',0,'“Manzanas” are apples. Listen for the fruit after “quiero”.'],
  ['How much fruit does the customer need?','Half a kilo','One kilo','Two kilos',2,'“Dos” gives the number of kilos, not the price.'],
  ['What will the customer use to pay?','Cash','A card','A voucher',1,'“Con tarjeta” means by card. Cash would be “en efectivo”.']
 ],
 [ // Plaza café
  ['What drink does the customer order?','Black coffee','Tea with milk','Coffee with milk',2,'Listen for both the drink, “café”, and the addition, “con leche”.'],
  ['What does the customer want with the drink?','A pastry','A sandwich','Nothing else',1,'“Sí” accepts the offer. The customer then asks for “un bocadillo”.'],
  ['Where will the customer have the order?','Away from the café','At the counter','At a table inside',0,'“Para llevar” means to take away. “Para aquí” means to have it here.']
 ],
 [ // At the café
  ['Which food does the customer ask for?','An omelette','A sandwich','A salad',1,'A “bocadillo” is a sandwich, often made with a bread roll.'],
  ['Which drinks should the server prepare?','One coffee','Two teas','Two coffees',2,'“Dos” gives the quantity. The plural “cafés” tells you which drinks.'],
  ['What should go in the coffee?','Milk','Sugar','Ice',0,'“Con” means with. The customer adds “leche”, milk.'],
  ['What does the customer plan to do?','Take the order away','Order another drink','Eat at the café',2,'“Aquí” means here. Listen for which option the customer repeats.'],
  ['How does the customer plan to pay?','By card','With cash','With a gift voucher',0,'“Voy a pagar” gives the plan. “Con tarjeta” gives the method.']
 ],
 [ // Weekend plans
  ['What activity is suggested?','A concert','A football match','A cinema trip',2,'“Vamos al cine” is a suggestion to go to the cinema.'],
  ['Which day suits the speaker?','Friday','Saturday','Sunday',1,'Listen for “sábado”. Sunday would be “domingo”.'],
  ['What time will they meet?','At five','At six','At four',0,'The number after “a las” is the hour. “Cinco” is five.'],
  ['Where will the friends meet?','At the cinema entrance','In the square','At the station',1,'“En la plaza” is the meeting point, even if they are going somewhere else afterwards.'],
  ['What kind of film does the speaker prefer?','A thriller','A comedy','A documentary',1,'“Prefiero” introduces a preference. Listen for “comedia”.']
 ],
 [ // Getting around
  ['What is the destination?','The park','The museum','The library',0,'“Quiero ir al parque” means the speaker wants to go to the park.'],
  ['How will the speaker get there?','By bike','By taxi','On foot',2,'“A pie” means walking. Listen for this short phrase after “voy”.'],
  ['Which landmark is on the way?','The theatre','The museum','The school',1,'“Por el museo” means by the museum. The question asks about the route.'],
  ['What would help the speaker find the way?','A map','A timetable','A ticket',0,'“Necesito” introduces something needed. “Un mapa” is a map.'],
  ['When will the speaker return?','This afternoon','Next week','Tomorrow',2,'“Vuelvo mañana” means I return tomorrow. Listen for “mañana” without “por la”.']
 ],
 [ // A summer job
  ['Where would the applicant like to work?','In a hotel','In a shop','In an office',1,'In this work context, “una tienda” is a shop.'],
  ['Which language does the applicant mention?','Spanish','Italian','French',0,'“Hablo” means I speak. Listen for the language that follows it.'],
  ['When can the applicant start?','In June','In August','In July',2,'“Julio” is July. Compare the middle sound with “junio”, June.'],
  ['Can the applicant work on Sundays?','Only in summer','No','Yes',1,'“No puedo” means I cannot. The question supplies the day, “los domingos”.'],
  ['What does the applicant like doing?','Helping people','Working outdoors','Learning languages',0,'“Ayudar” means to help. “La gente” refers to people.']
 ],
 [ // Hotel check-in
  ['What does the guest confirm?','The room has been paid for','Breakfast is included','There is a booking',2,'“Tengo una reserva” means I have a reservation.'],
  ['How long is the planned stay?','Two nights','Three nights','One night',0,'Listen for the number before “noches”. It counts nights.'],
  ['Which room does the guest request?','A single room','A double room','A family room',1,'The adjective “doble” describes the room, “habitación”.'],
  ['What does the guest ask about breakfast?','When it starts','Where it is served','Whether it is included',2,'“¿Está incluido…?” asks if something is included. The guest has not yet heard the answer.'],
  ['What else does the guest need?','A towel','A key','A map',1,'“Una llave” is a key. Listen for the double l sound.']
 ],
 [ // Numbers at the market
  ['How many apples does the shopper ask for?','Six','Sixteen','Seven',0,'“Seis” is six. Sixteen would be “dieciséis”.'],
  ['How many oranges should the seller put in the bag?','Two','Twelve','Twenty',1,'“Doce” is twelve. Listen for the second syllable that distinguishes it from “dos”.'],
  ['What does the shopper want to know about the grapes?','Where they come from','How much they weigh','How much they cost',2,'“¿Cuánto cuestan…?” asks the price of the grapes, “las uvas”.'],
  ['At the stated price, what will the requested quantity cost?','Six euros','Three euros','Two euros',0,'The seller says three euros per kilo. The shopper asks for two kilos.'],
  ['How much change should the shopper receive?','Thirteen euros','Twenty euros','Seven euros',2,'The total is thirteen euros. The shopper pays twenty and says “siete” for the change.']
 ],
 [ // Birthday plans
  ['Who is the party for?','The speaker’s cousin','The speaker’s sister','The speaker’s mother',1,'“Mi hermana” means my sister. “Para” tells you who the party is for.'],
  ['Which month is the birthday in?','December','October','September',2,'Listen for “septiembre”, the ninth month.'],
  ['Which day is chosen for the party?','Sunday','Saturday','Monday',0,'“El domingo” is Sunday. Saturday would be “el sábado”.'],
  ['When does the party begin?','At 4:15','At 4:30','At 5:30',1,'“Las cuatro” gives the hour and “y media” adds half an hour.'],
  ['Which balloons should they buy?','Blue ones','Red ones','Green ones',0,'“Azules” is the plural of “azul”, blue. It describes “globos”, balloons.']
 ],
 [ // Train timetable
  ['Which city is the passenger travelling to?','Madrid','Barcelona','Valencia',2,'The city after “voy a” is the destination.'],
  ['Which day does the passenger choose?','Wednesday','Tuesday','Thursday',0,'“Miércoles” means Wednesday. Listen for the stress on the first syllable.'],
  ['What departure time does the passenger request?','12:45','1:15','1:45',1,'“A la una” gives the hour. “Y cuarto” adds fifteen minutes.'],
  ['Which ticket is requested?','Single','Return','Day pass',1,'“Ida” is the outward journey and “vuelta” is the journey back.'],
  ['What seat does the passenger prefer?','By the door','By the aisle','By the window',2,'“Al lado de” means next to. “La ventana” is the window.']
 ],
 [ // Clothes shopping
  ['What is the shopper looking for?','A jacket','A skirt','A shirt',0,'The verb “busco” means I am looking for. “Una chaqueta” is a jacket.'],
  ['Which colour does the shopper request?','White','Blue','Black',2,'“Negra” means black. The ending agrees with the item of clothing.'],
  ['What size is needed?','Small','Medium','Large',1,'“Talla” means clothing size. “Mediana” means medium.'],
  ['What is wrong with the fit?','It is much too big','It is much too small','It fits perfectly',0,'“Demasiado” means too. Listen for “grande” to identify the problem.'],
  ['What does the shopper ask about the replacement?','Its colour','Its price','Its size',1,'“¿Cuánto cuesta?” asks how much the item costs.']
 ],
 [ // Sports club
  ['Which sport interests the speaker?','Tennis','Running','Swimming',2,'“La natación” means swimming. The related verb is “nadar”.'],
  ['Who will come along?','A sister','A friend','A coach',1,'“Con una amiga” means with a female friend.'],
  ['When can the speaker train?','On Fridays','On Saturdays','On Sundays',0,'“Los viernes” means on Fridays. The plural suggests a regular plan.'],
  ['When did the speaker train?','Yesterday','Last week','This morning',0,'“Entrené” refers to completed training. “Ayer” tells you when.'],
  ['What does the speaker need to rent?','A locker','A swimming cap','A towel',2,'“Alquilar” means to rent. The reply names “una toalla”, a towel.']
 ],
 [ // Recycling day
  ['What has the speaker brought?','Plastic','Paper','Glass',1,'“He traído” means I have brought. “Papel” is paper.'],
  ['Which bin will the speaker use?','The blue bin','The yellow bin','The green bin',0,'“Contenedor” is the bin. “Azul” describes its colour.'],
  ['What did the speaker collect yesterday?','Glass bottles','Metal cans','Plastic bottles',2,'“Botellas” means bottles. “De plástico” identifies the material.'],
  ['Where will they clean tomorrow?','In the park','On the beach','By the river',1,'“En la playa” means on the beach. Listen for the location in the reply.'],
  ['What will the speaker bring?','Gloves','Bags','A bucket',0,'“Voy a llevar” describes a plan to bring something. “Guantes” are gloves.']
 ],
 [ // Library visit
  ['What kind of book is requested?','A dictionary','A biography','A novel',2,'“Una novela” is a novel. Listen for the type of book in the short reply.'],
  ['Which language should the book be in?','French','Spanish','English',0,'“En francés” means in French. The question asks about “idioma”, language.'],
  ['How many books does the reader want?','Two','Three','Four',1,'Listen for “tres” just before “libros”.'],
  ['When can the reader return the books?','Next Friday','Tomorrow','Next Monday',2,'“El próximo” means next and “lunes” is Monday.'],
  ['Where would the reader like to read?','In the garden','At home','In the classroom',0,'“En el jardín” means in the garden. Listen for the final stressed syllable.']
 ],
 [ // Choosing subjects
  ['Which subject does the speaker prefer?','Geography','History','Art',1,'In a school timetable, “historia” means history.'],
  ['What reason does the speaker give?','It is easy','It is useful','It is interesting',2,'“Porque” introduces the reason, “es interesante”.'],
  ['What did the speaker study last year?','Geography','History','Science',0,'“Estudié” is in the past. Listen for the subject “geografía”.'],
  ['What is needed for class?','A pen','A notebook','A textbook',1,'“Un cuaderno” is a notebook for writing in.'],
  ['When does the speaker want to begin?','Today','Next month','Next week',2,'“La semana que viene” means the coming week.']
 ],
 [ // Careers fair
  ['Which job does the speaker want?','Teacher','Nurse','Engineer',0,'“Quiero ser” introduces a profession. “Profesora” means teacher.'],
  ['Where would the speaker like to work?','In a shop','In a school','In a hospital',1,'“En una escuela” means in a school.'],
  ['Which quality does the speaker mention?','Creativity','Organisation','Patience',2,'“Soy paciente” describes a personal quality. Listen for the adjective after “soy”.'],
  ['Where did the speaker work last summer?','In a hotel','At a camp','At a shop',1,'“Trabajé” describes past work and “campamento” means camp.'],
  ['What does the speaker ask about the placement?','The working hours','The location','The pay',0,'“Horario” means schedule. Here the speaker wants to know the working hours.']
 ],
 [ // Lost luggage
  ['Which item has the passenger lost?','A passport','A backpack','A suitcase',2,'“He perdido” means I have lost. “Una maleta” is a suitcase.'],
  ['What colour is the lost item?','Red','Black','Blue',0,'“Roja” means red. The ending agrees with the missing item.'],
  ['Where has the passenger travelled from?','Madrid','Bogotá','Lima',1,'“Vengo de” gives the place of origin. Listen for the city after “de”.'],
  ['What is inside the bag?','Books','Shoes','Clothes',2,'“Lleva ropa” means the bag contains clothes. “Ropa” is a collective noun.'],
  ['Where should the bag be sent?','The airport','The hotel','The station',1,'“Al” combines “a” and “el” to introduce the destination, the hotel.']
 ]
]

export function comprehensionFor(sceneIndex,lineIndex){
 if(!Number.isInteger(sceneIndex)||!Number.isInteger(lineIndex))return null
 const row=listeningChecks[sceneIndex]?.[lineIndex]
 if(!row)return null
 const [question,a,b,c,correct,clue]=row
 return {question,choices:[a,b,c],correct,clue}
}
