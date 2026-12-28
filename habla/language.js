import {norm} from './course.js'

// Only return fixed vocabulary, never arbitrary words or a learner's name.
const speechSignals={
 english:/\b(hello|hi|i (speak|like|trained|studied|worked|lost|flew|went|want|would|can|have)|what are|with a|in the|by the|at the|to the|the change|the blue|my name is|i am|i m|i have|i want|i would like|i d like|i need|i prefer|i don t|i cannot|can i|could i|can you|how much|where is|please|thanks|thank you|two coffees|coffees?|one|two|three|milk|with|double room|breakfast|nights?|room|key|help me|repeat|yes|the|tomorrow|yesterday|because|on saturday|by card|i will|it is|we are|we can|let s)\b/g,
 spanish:/\b(hola|lo siento|ida|buenos dias|buenas tardes|buenas noches|me llamo|mi nombre es|soy|si|dos|tres|seis|doce|quiero|quisiera|necesito|me gustaria|me pone|me da|cafes|bocadillo|un|una|por favor|gracias|puede|prefiero|porque|tengo|voy|vamos|no entiendo|no se|cuanto|donde|para|con|sin|las|los|leche|noches|reserva|habitacion|llave|desayuno|manana|ayer|es|en|al|el|la|busco|me gusta|a las|de|mi|puedo|espanol|ayuda|hay|son|he|trabaje|estudie|lleva|vengo|recogi|hablo|quiere|me queda|me interesa|me devuelven)\b/g
}
export function detectLanguage(text){
 const s=norm(text.slice(0,250)).replace(/\b(my name is|me llamo|mi nombre es) [a-z]+\b/g,'$1')
 const en=s.match(speechSignals.english)||[],es=s.match(speechSignals.spanish)||[]
 const strong=en.some(x=>!['one','two','three','the','with','key','room'].includes(x))||en.length>1
 const language=en.length&&es.length?'mixed':strong?'english':es.length?'spanish':
   !s||/^[^aeiou0-9]{5,}$|^asdf|^qwerty/.test(s)?'unclear':'unknown'
 const evidence=[...new Set([...en,...es])].slice(0,6)
 return {language,confidence:strong||es.length>1?'high':es.length?'medium':'low',evidence}
}
