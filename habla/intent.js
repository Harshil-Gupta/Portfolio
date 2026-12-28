import {norm} from './course.js'

const intentSignals={
 greeting:/\b(hola|buenos dias|buenas tardes|buenas noches|hello|hi)\b/,
 introduction:/\b(me llamo|mi nombre es|my name is|i am called)\b/,
 thanks:/\b(gracias|thanks|thank you)\b/,
 confirmation:/^(si|yes|tengo una reserva|i have a reservation)\b/,
 plans:/\b(voy a|vamos a|i will|i am going to)\b/,
 past:/\b(ayer|fui|estudie|entrene|trabaje|yesterday|i went)\b/,
 preference:/\b(prefiero|me gusta|i prefer|i like)\b/,
 opinion:/\b(creo que|pienso que|i think)\b/,
 reason:/\b(porque|ya que|because)\b/,
 requesting:/\b(me puede dar|me da|puedo tener|can i have|could i have|necesito|i need|quisiera|quiero)\b/,
 ordering:/\b(cafes?|bocadillo|tes|coffees?|sandwich|emparedado|i would like)\b/,
 price:/\b(cuanto|precio|how much)\b/,
 directions:/\b(donde|como llego|where is|how do i get)\b/,
 refusal:/\b(no quiero|no quisiera|no puedo|no tengo|nunca|i don t want|i cannot)\b|^no$/,
 repetition:/\b(repetir|repeat|otra vez)\b/,
 help:/\b(no entiendo|no se|ayuda|como se dice|i don t (know|understand)|help me)\b/
}
export function detectIntent(text){
 const s=norm(text.slice(0,250))
 const intents=Object.keys(intentSignals).filter(k=>intentSignals[k].test(s))
 if(intents.includes('ordering')){
   const i=intents.indexOf('requesting')
   if(i>=0)intents.splice(i,1)
   if(intents.includes('refusal')&&!/\bno quiero .+ (quiero|quisiera|me gustaria|me pone) /.test(s))
     intents.splice(intents.indexOf('ordering'),1)
   else if(intents.includes('refusal'))intents.push(...intents.splice(intents.indexOf('ordering'),1))
 }
 if(!intents.length)intents.push('unknown')
 return {intents,primaryIntent:intents.at(-1)}
}
