import {evaluate,coachReply,norm} from './course.js'
import {detectLanguage} from './language.js'
import {detectIntent} from './intent.js'
import {feedbackRules} from './feedback-rules.js'

const coachingKinds={target:'correct',alternative:'alternative',article:'wrong_gender',plural:'wrong_plural',
 quantity:'wrong_quantity',partial:'partial_answer',help:'help_request',other:'wrong_item',unknown:'uncertain'}

function countDetail(uid,answer){
 const nouns={'cafe-1':'cafe','hotel-1':'noche','market-0':'manzana','market-1':'naranja',
   'market-3':'kilo','market-4':'euro','library-2':'libro'}
 const noun=nouns[uid]
 if(!noun)return
 const found=answer.match(new RegExp('\\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|\\d+) ('+noun+')(s?)\\b'))
 if(!found)return
 const [,number,,plural]=found
 const required={'market-0':'seis','market-1':'doce','market-4':'siete','library-2':'tres'}[uid]||'dos'
 const digits={dos:'2',tres:'3',seis:'6',siete:'7',doce:'12'}
 return {number,plural,required,right:number===required||number===digits[required]}
}

export function analyseReply(turn,text,{attempt=1,previous,source='typed',result}={}){
 const raw=text.slice(0,250).trim(),id=turn.uid,r=feedbackRules[id]
 const evaluated=result??evaluate(turn,raw)
 const legacy=coachReply(turn,raw,evaluated)
 const {language}=detectLanguage(raw)
 const {primaryIntent:intent,intents}=detectIntent(raw)
 const transcript=source==='transcription'
 const s=norm(raw)
 const coffee=id==='cafe-1'
 const {starter,clue,hint}=r
 function respond(kind,message,recognised=[],missing=[turn.en]){
   const confirmed=kind==='correct'||kind==='alternative'
   const improved=!confirmed&&previous?.recognised?.length&&recognised.some(x=>!previous.recognised.includes(x))
   if(improved)message='That adds a useful detail. '+message
   const repeated=!confirmed&&previous?.kind===kind
   return {kind,language,intent:confirmed?r.expectedIntent:intent,
     recognised:confirmed?[turn.en]:recognised,missing:confirmed?[]:missing,message,starter,cue:starter,
     hint:repeated?hint+' '+clue:hint,confirmed,showExample:confirmed||attempt>=3}
 }
 const original=()=>respond(coachingKinds[legacy.kind]||legacy.kind,legacy.message)
 if(!raw)return respond('missing_information','Add your answer first.')
 if(transcript&&(!s||language==='unclear'||/\b(dos ca|dos noc|un boca|quisie|una habita)$/.test(s)||/[…-]$/.test(raw)))
   return respond('unclear_transcript','The transcript looks incomplete. Edit the text or record again. '+clue)
 if(intents.includes('help')||intents.includes('repetition')||legacy.kind==='help')
   return respond('help_request',legacy.kind==='help'?legacy.message:'Take one part at a time. '+clue)
 const target=coffee?'Try ordering two coffees in Spanish.':turn.task
 const english=intents.includes('introduction')?'an introduction':intents.includes('ordering')?'an order':
   intents.includes('greeting')?'a greeting':intents.includes('requesting')?'a request':'a reply'
 if(language==='english'&&!(id==='job-3'&&s==='no')){
   const lead=transcript?'The transcript looks like '+english+' in English. If you spoke Spanish, edit the text or record again.':
     english==='an introduction'?'You introduced yourself in English.':'That looks like '+english+' in English. Try Spanish.'
   return respond('english_response',lead+' '+target+' '+(coffee?'“Dos” means two and “cafés” means coffees. ':'')+clue)
 }
 // A rejected item does not negate the next affirmative request.
 const answer=s.replace(/^.*\bno (?:quiero|quisiera|deseo) .+? (?=(?:quiero|quisiera|me gustaria|me pone) )/,'')
   .replace(/\sno (te|leche|agua)$/,'')
 const detail=r.detail.test(answer)
 if(detail&&(/^no (dos|2) cafes\b/.test(answer)||/\bcafes? o (dos|tres|cuatro|[0-9]+)\b/.test(answer)))
   return respond('uncertain','Check the quantity and give just one request. '+clue)
 if(id!=='job-3'&&(/\b(no|nunca|sin)\b/.test(answer.split(r.detail)[0])&&(detail||evaluated.match)||
   id==='hotel-0'&&/\bno (tengo|hay)\b/.test(answer)||id==='cafe-2'&&/\bsin leche\b/.test(answer)||
   coffee&&/\bno quiero .*cafes?\b/.test(answer)))
   return respond('contradiction','The negative wording changes the meaning. '+target+' '+clue)
 if(detail&&r.articleError?.test(answer))
   return respond('wrong_gender','Check the article before the noun. '+hint)
 if(id==='birthday-4'&&/\bglobos azul\b/.test(answer))
   return respond('wrong_plural','Use the plural colour with “globos”: “globos azules”.')
 if(detail&&coffee&&intent==='price')
   return respond('wrong_intent','You asked the price of two coffees. Try ordering them. '+clue,['two','coffee'],['order'])
 if(detail&&(id==='ticket-0'&&/\b(vengo|salgo) de\b/.test(answer)||id==='airport-2'&&/\b(voy|viajo) a\b/.test(answer)))
   return respond('wrong_intent','Check the direction of travel. '+target+' '+clue)
 if(id==='cafe-0'&&legacy.kind==='article')return original()
 if(detail&&/\b(no|nunca)\b/.test(answer)&&id!=='job-3')
   return respond('uncertain','Which detail do you mean? Try just the requested phrase. '+clue)
 const count=countDetail(id,answer)
 if(count&&!count.right){
   const single=coffee&&/^(un|una|uno|1)$/.test(count.number)
   return respond('wrong_quantity',single?'You asked for one coffee. Change “un café” to “dos cafés”.':
     'You named the item. Check the number. Use “'+count.required+'”.',[coffee?'coffee':'item'],[count.required])
 }
 if(count&&!count.plural)return respond('wrong_plural','After “'+count.required+'”, use the plural. '+turn.tip,[count.required],['plural'])
 if(detail&&!/\b(i want|i would like|i need|can i have)\b/.test(s)&&!(id==='cafe-0'&&/\ba sandwich\b/.test(s))){
   if(id==='cafe-0'&&legacy.kind==='uncertain')return original()
   return respond(evaluated.status==='alternative'||(!evaluated.match&&answer===s)?'alternative':'correct',
     coffee?'That’s a natural way to ask for two coffees.':'I found the phrase for “'+turn.en+'”. '+turn.tip)
 }
 if(language==='mixed'&&intents.includes('introduction'))
   return respond('mixed_language','The introduction mixes English and Spanish. '+target+' '+clue)
 if(language==='mixed')return respond('mixed_language',coffee?
   (/\bquiero\b/.test(s)?'Keep “quiero”. ':'')+'Use “dos cafés” for two coffees and “por favor” for please.':
   'Try replacing the English words. '+hint)
 if(intents.includes('introduction'))return respond('introduction','That’s an introduction. '+target+' '+clue)
 if(legacy.kind==='greeting')return original()
 if(legacy.kind==='other'&&id==='cafe-0'&&(!/\bte\b/.test(s)||/té(?=\s|[.,!?]|$)/iu.test(raw)))return original()
 if(coffee&&(/(?:^|\s)té(?:s)?(?=\s|[.,!?]|$)/iu.test(raw)||/\btes\b/.test(s))){
   const two=/\b(dos|2) tes?\b/.test(s)
   return respond('wrong_item',(two?'You got the quantity right. ':'')+'“Té” means tea. Try “cafés” for coffees.',two?['two']:[],['coffee'])
 }
 const other=answer.match(r.contrast)?.[0]
 if(other)return respond(r.wrong,'You mentioned “'+other+'”. '+target+' '+clue)
 if(!r.partial.test(s)&&['thanks','price','directions','opinion','past','ordering','preference'].includes(intent)&&intent!==r.expectedIntent)
   return respond('wrong_intent','That sounds like '+({thanks:'thanks',price:'a price question',directions:'a question about location',opinion:'an opinion',past:'a past activity',ordering:'an order',preference:'a preference'})[intent]+'. '+target+' '+clue)
 if(coffee&&/^cafes?( por favor)?$/.test(s))return respond('partial_answer','You named coffee. How many would you like?', ['coffee'],['two'])
 if(coffee&&/\b(dos|2)\b/.test(s))return respond('partial_answer','You have two. Add the drink.', ['two'],['coffee'])
 if(r.partial.test(s)||legacy.kind==='partial')
   return respond('partial_answer',legacy.kind==='partial'?legacy.message:'You started a reply. '+target+' '+clue,['start'])
 return respond('uncertain','I couldn’t confirm that detail. '+target+' '+clue)
}
