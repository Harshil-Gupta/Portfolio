export const stops=[
 {id:'ticket',name:'Train station',person:'Diego',goal:'Buy a ticket to Madrid and choose a seat.',sentence:'Quiero un billete a Madrid',turns:[
 ['Buenos días. ¿Adónde quieres viajar?','A Madrid, por favor.','Say where you want to travel.'],
 ['¿Prefieres viajar por la mañana o por la tarde?','Por la mañana.','Choose morning or afternoon.'],
 ['¿Dónde quieres sentarte?','Junto a la ventana.','Choose a seat.']]},
 {id:'market',name:'The market',person:'Lucía',goal:'Pick up fruit for a picnic in the park.',sentence:'Quiero dos kilos de manzanas',turns:[
 ['¿Qué fruta quieres para el picnic?','Quiero manzanas.','Choose apples, grapes or oranges.'],
 ['¿Cuántos kilos necesitas?','Dos kilos, por favor.','Say how much you need.'],
 ['¿Cómo quieres pagar?','Con tarjeta, gracias.','Choose a payment method.']]},
 {id:'cafe',name:'Plaza café',person:'Sofía',goal:'Order a snack and a drink before the picnic.',sentence:'Me gustaría un café con leche',turns:[
 ['¡Hola! ¿Qué quieres tomar?','Un café con leche.','Order a drink.'],
 ['¿Te apetece algo de comer?','Sí, un bocadillo.','Accept or decline a snack.'],
 ['¿Lo quieres para aquí o para llevar?','Para llevar, por favor.','Choose to stay or take it away.']]}
]
export const branches=[
 [[[/\bmadrid\b/,'Hay un tren directo a Madrid.']],[[/\bma[ñn]ana\b/,'Hay un tren a las nueve.'],[/\btarde\b/,'Hay uno a las cuatro.']],[[/\b(ventana|ventanilla)\b/,'Aquí tienes un asiento junto a la ventana.'],[/\bpasillo\b/,'Hay un asiento de pasillo.']]],
 [[[/\buvas\b/,'Las uvas están muy dulces.'],[/\bmanzanas\b/,'Hoy tenemos manzanas verdes.'],[/\bnaranjas\b/,'Las naranjas son de Valencia.']],[[/\b(dos|2)\b/,'Dos kilos, muy bien.'],[/\b(un kilo|uno|1)\b/,'Un kilo, de acuerdo.']],[[/\btarjeta\b/,'Puedes usar el lector.'],[/\befectivo\b/,'Aquí tienes el cambio.']]],
 [[[/\bcaf[eé]s?(?= |$)/,'Ahora preparo el café.'],[/\bagua\b/,'Tenemos agua fría.'],[/\b(zumo|jugo)\b/,'El zumo es natural.']],[[/\bbocadillo\b/,'Voy a preparar el bocadillo.'],[/^no\b/,'Entonces, solo la bebida.']],[[/\bllevar\b/,'Aquí tienes la bolsa.'],[/\baqu[ií](?= |$)/,'Hay una mesa junto a la ventana.']]]
]
// Return the original recorded question on ambiguity. The caller keeps the draft.
export function localReply(stop,i,answer){
 const question=stops[stop].turns[i][0]
 const parts=answer.slice(0,250).normalize('NFC').toLowerCase()
   .split(/\b(?:perd[oó]n|mejor|en realidad|quise decir|sino|pero)\b|[,;]\s*(?=(?:quiero|prefiero|quisiera)\b)/)
 const text=parts.at(-1).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 if(/\b(no (lo )?s[eé]|no entiendo|no estoy segur[oa])(?= |$)/.test(text))return question
 if(stop===2&&i===1){
   if(/^(no|nada|solo la bebida)\b|\bno (quiero|me apetece)\b/.test(text))return 'Entonces, solo la bebida.'
   if(/^(sí|si)( por favor| gracias)?$/.test(text))return 'Voy a preparar el bocadillo.'
 }
 if(/^no( gracias)?$/.test(text))return 'Entiendo.'
 if(/\b(no|nunca)\b|^sin\b/.test(text))return question
 const matches=branches[stop][i].filter(([re])=>re.test(text))
 return matches.length===1?matches[0][1]:question
}
export function validContext(list){
 return Array.isArray(list)&&list.length<=2&&list.every(row=>row&&Object.keys(row).length===2&&['answer','question'].every(k=>typeof row[k]==='string'&&row[k].length<=250))
}
export function suggest(history){
 const last=history.find(h=>h.size===5&&!h.retry)
 return last?.score>=4?'type':'choice'
}
export function parsePairs(raw){
 if(typeof raw!=='string'||raw.length>1800)throw Error('Use at most 1,800 characters.')
 const seen=new Set()
 const lines=raw.split(/\r?\n/).filter(x=>x.trim())
 if(!lines.length||lines.length>15)throw Error('Enter 1 to 15 vocabulary pairs.')
 return lines.map((line,i)=>{
   const pair=line.split('=').map(s=>s.trim())
   if(pair.length!==2||pair.some(s=>!s||s.length>70||/[<>@]/.test(s)))throw Error('Check line '+(i+1)+'. Use English = Spanish, up to 70 characters per side.')
   const [prompt,answer]=pair
   if(seen.has(prompt.toLowerCase()))throw Error('Repeated prompt on line '+(i+1)+'.')
   seen.add(prompt.toLowerCase())
   return {prompt,answer,variants:[]}
 })
}
// Longest common subsequence keeps extra words from shifting every comparison.
export function compareSpeech(phrase,heard){
 const tokens=s=>s.match(/[\p{L}\p{N}]+/gu)?.slice(0,60)||[]
 const clean=w=>w.toLowerCase().replace(/[áéíóúü]/g,c=>({'á':'a','é':'e','í':'i','ó':'o','ú':'u','ü':'u'})[c])
 const a=tokens(phrase),b=tokens(heard)
 const table=Array.from({length:a.length+1},()=>new Uint8Array(b.length+1))
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
   table[i][j]=clean(a[i-1])===clean(b[j-1])?1+table[i-1][j-1]:Math.max(table[i-1][j],table[i][j-1])
 const result=a.map(word=>({word,found:false}))
 let i=a.length,j=b.length
 while(i&&j){
   if(clean(a[i-1])===clean(b[j-1])){result[--i].found=true;j--}
   else if(table[i-1][j]>=table[i][j-1])i--
   else j--
 }
 return result
}
