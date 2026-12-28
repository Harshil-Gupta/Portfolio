// Original portrait. SpeechSynthesis provides word positions on some devices,
// but no phoneme clock. Estimate articulation between word boundaries.
export function sofiaButton(action="hear"){
 return `<button type="button" data-do="sofiaReplay" data-speech="${action}" class="sofiaFace" aria-label="Hear Sofía speak" title="Listen to Sofía">
 <svg viewBox="0 0 144 144" aria-hidden="true">
 <defs>
 <linearGradient id="sfSky" x2=".7" y2="1"><stop stop-color="#ffdc89"/><stop offset="1" stop-color="#ff926a"/></linearGradient>
 <linearGradient id="sfHair" x2=".2" y2="1"><stop stop-color="#68342d"/><stop offset="1" stop-color="#321e2b"/></linearGradient>
 <radialGradient id="sfSkin" cx=".5" cy=".35" r=".68"><stop stop-color="#ffd7ae"/><stop offset=".8" stop-color="#f9b487"/><stop offset="1" stop-color="#da795d"/></radialGradient>
 <clipPath id="sfRound"><circle cx="72" cy="72" r="71"/></clipPath>
 </defs>
 <g clip-path="url(#sfRound)">
 <circle cx="72" cy="72" r="71" fill="url(#sfSky)"/>
 <g class="sfHead">
 <path fill="url(#sfHair)" d="M22 82Q10 15 65 10Q120 3 123 65L131 136H11Z"/>
 <path fill="#167967" d="M17 149Q22 117 64 116H82Q126 119 129 149Z"/>
 <path fill="#f7aa7e" d="M60 98H84V120Q74 137 60 120Z"/>
 <path fill="#d77b65" d="M60 105L84 103V113Q73 122 60 116Z"/>
 <path fill="#f9f0d8" d="M56 116Q72 137 88 116L90 120Q72 143 54 120Z"/>
 <g fill="#ef976f"><circle cx="31" cy="77" r="10"/><circle cx="113" cy="77" r="10"/></g>
 <g fill="none" stroke="#ffdc77" stroke-width="3"><ellipse cx="28" cy="89" rx="5" ry="8"/><ellipse cx="116" cy="89" rx="5" ry="8"/></g>
 <path fill="url(#sfSkin)" d="M31 66Q30 25 71 25Q114 24 113 67L111 81Q107 106 79 113Q71 116 63 113Q35 105 32 81Z"/>
 <path fill="url(#sfHair)" d="M29 79Q12 26 67 14Q121 5 116 76Q103 67 87 34Q75 52 30 61Z"/>
 <path d="M33 45Q53 22 77 25M97 28L108 46" stroke="#9c5943" stroke-width="4" fill="none"/>
 <path d="M37 49L49 43M40 53L52 47" stroke="#ffcb51" stroke-width="3"/>
 <g fill="#ee7b68" opacity=".54"><ellipse cx="46" cy="85" rx="10" ry="5"/><ellipse cx="98" cy="85" rx="10" ry="5"/></g>
 <path d="M43 63Q50 58 59 61M85 61Q94 57 101 63" stroke="#593035" stroke-width="3.5" fill="none"/>
 <g class="sfEyes">
 ${[52,92].map(x=>`<g transform="translate(${x} 74)"><ellipse rx="9.5" ry="8.5" fill="#fff7eb"/><ellipse rx="7.2" ry="8.3" fill="#512729"/><circle r="5" fill="#221a29"/><circle cx="-2.5" cy="-3.5" r="2.5" fill="white"/><path d="M-9 -2Q-3 -12 8 -5" stroke="#482327" stroke-width="2.4" fill="none"/></g>`).join('')}
 </g>
 <path d="M71 78Q65 87 75 85" stroke="#da7a61" stroke-width="2.5" fill="none"/>
 <g transform="translate(72 96)">
 <path class="sfSmile" d="M-11 -2Q0 8 11 -2" fill="none" stroke="#912f40" stroke-width="3.6"/>
 <g class="sfMouth"><ellipse rx="11" ry="8" fill="#702338"/><path d="M-7 5Q0 0 7 5Q0 11 -7 5" fill="#ff8591"/><path d="M-8 -5Q0 -10 8 -5L6 -3H-6Z" fill="#fff8ea"/></g>
 </g></g></g></svg></button>`
}
export function listeningFace(on){
 const face=document.querySelector('.sofiaFace')
 if(face)face.classList.toggle('listening',on)
}
export function animateSpanish(u){
 if(typeof document==='undefined')return ()=>{}
 const face=document.querySelector('.sofiaFace')
 if(!face)return ()=>{}
 const mouth=face.querySelector('.sfMouth')
 face.classList.add('speaking')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame,offset=0,origin=performance.now()
 const line=u.text.toLowerCase()
 u.onboundary=e=>{
   if(e.name==='sentence'||!Number.isInteger(e.charIndex))return
   offset=e.charIndex
   origin=performance.now()
 }
 function draw(now){
   if(!face.isConnected)return
   const index=offset+Math.floor((now-origin)*u.rate/74)
   const letter=line[index]||''
   const [x,y]=!letter||/[ .,;:!?¿¡mpb]/.test(letter)?[1,.1]:
     /[aá]/.test(letter)?[1,1]:/[oóuú]/.test(letter)?[.56,.89]:
     /[eiéí]/.test(letter)?[1.1,.52]:[.82,.29]
   mouth.style.transform='scale('+x+','+y+')'
   frame=requestAnimationFrame(draw)
 }
 if(!reduced)frame=requestAnimationFrame(draw)
 return ()=>{
   u.onboundary=null
   cancelAnimationFrame(frame)
   face.classList.remove('speaking')
   mouth.style.transform=''
 }
}
