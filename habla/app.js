import {createAccount} from './account.js'
import {sofiaButton,listeningFace} from './sofia.js'
import {transcribing,compareWhisper,speechDownload} from './transcript.js'
import {playSpanish,cancelSpanish,lessonSpeech,voiceSettings,firstSpeaker} from './spanish.js'
import {cafeSteps,cafeNext} from './conversation.js'
import {listeningScenes,dictationWords,focusSet,mockDebrief,topicHistory} from './practice.js'
import {guidedScenes,guidedNext} from './scenes.js'
import {comprehensionFor} from './comprehension.js'
import {setupNavigation} from './navigation.js'
import {phoneDevice,detectLocalSpanish,spanishSetup,useLocalSpanish,prepareSpanish,micBlock,micReason,checkMic,stopTest} from './mic.js'
import {capturing,waitingForMic,canRecord,clearClip,moveRecording,interruptCapture,toggleCapture} from './recording.js'
import {stops,localReply,compareSpeech,suggest} from './journey.js'
import {advanceClock,examPlan,nextReview,transfer} from './studio.js'
import {lessons,accept} from './lessons.js'
import {answerFeedback,prepareFeedback,muted,toggleReward,practiceTiers,practiceXP,xpTier,awardPractice,practiceRecords,revisionLesson} from './rewards.js'
import {numberText,checkNumber,search} from './exercises.js'
import {openProgress,exportProgress,previewProgress,backupLimit} from './progress.js'
import {analyseReply} from './coaching.js'
import {course,evaluate,localFollow,day,streak,dueReviews,norm} from './course.js'
const $=q=>document.querySelector(q)
const main=$('main')
const student=!!document.querySelector('meta[name=habla-solo]')
let speechNotice=compareWhisper?speechDownload:''
let startSpeech
function updateSpeechNotice(text){
 speechNotice=text
 const note=document.getElementById('speechNotice')
 if(note)note.textContent=text
}
if(student&&!compareWhisper&&location.protocol!=='file:'&&'serviceWorker' in navigator&&window.WebAssembly&&window.OfflineAudioContext&&canRecord()){
 navigator.serviceWorker.addEventListener('message',event=>{
   if(event.data==='tinyasr-ready')updateSpeechNotice('Spanish transcription files are saved on this device.')
   if(event.data==='tinyasr-deferred')updateSpeechNotice('Speech files will load when you record. You can always type.')
 })
 const prepareSpeech=async()=>{
   const link=navigator.connection
   if(!navigator.onLine||link?.saveData||['slow-2g','2g'].includes(link?.effectiveType))return
   try{
     updateSpeechNotice('Preparing Spanish transcription in the background (up to 35 MB). You can start now.')
     await navigator.serviceWorker.register('./speech-cache.js')
     const registration=await navigator.serviceWorker.ready
     registration.active?.postMessage('prepare-tinyasr')
   }catch{updateSpeechNotice('Speech files will load when you record. You can always type.')}
 }
 startSpeech=()=>{
   startSpeech=null
   const schedule=()=>setTimeout(prepareSpeech,1500)
   if(document.readyState==='complete')schedule()
   else window.addEventListener('load',schedule,{once:true})
 }
}
const sections=student?['Home','Practice','Progress']:['Home','Practice','Progress','Teacher']
let trip=null,phraseIndex=0,puzzle=null
let exam=null,followQuestion='',followReply=''
let counter,dialogue,focusRound,report
let progressStore=openProgress()
let db=progressStore.data
const account=createAccount(switchStore)
let entering=!!account
function switchStore(store,reason){
 if(exam){
   clearInterval(exam.timer)
   window.removeEventListener('beforeunload',protectMock)
   exam=null
 }
 progressStore=store
 db=store.data
 attempts=[];trip=null;reviewId=null;live=false
 counter=dialogue=focusRound=report=round=drill=puzzle=null
 followQuestion=followReply=selectedTopic=''
 queue=[];points=index=current=0
 sofiaMode=autoPlay=false
 navigation.reset()
 entering=reason==='logout'
 home()
}
function save(){
 const ok=progressStore.save()
 if(ok)account?.save(db)
 if(!ok&&progressStore.changed())queueMicrotask(syncProgress)
 return ok
}
function syncProgress(){
 if(!progressStore.changed())return false
 if(exam){
   clearInterval(exam.timer)
   window.removeEventListener('beforeunload',protectMock)
   exam=null
 }
 progressStore=openProgress()
 db=progressStore.data
 attempts=[];trip=null;reviewId=null;live=false
 navigation.reset()
 home()
 main.insertAdjacentHTML('afterbegin','<p class="notice" role="status">Progress changed in another tab. Showing the latest saved activities.</p>')
 return true
}
const ai=false
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icons={
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z M5 10v1a7 7 0 0 0 14 0v-1 M12 18v4 M9 22h6',
 arrow:'M4 12h16m-6-6 6 6-6 6',play:'M7 4v16l12-8z',
 book:'M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 game:'M7 6h10q4 0 5 12-2 3-6-2H8q-4 5-6 2Q3 6 7 6Z M6 11h4m-2-2v4m7-1h.2m2-2h.2',
 sheet:'M5 2h10l4 4v16H5z M9 9h6m-6 4h6m-6 4h4',
 sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',
 fire:'M12 2Q13 8 7 10l-1-3Q-2 21 12 22 27 19 12 2Z',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
 logo:'M4 9v6m5-10v14m5-16v18m5-13v8'}
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
const btn=(cmd,label,cls='')=>'<button class="'+cls+'" data-do="'+cmd+'">'+label+'</button>'
const session=id=>course.find(s=>s.id===id)
let current=0,index=0,attempts=[],recognition,voice=false,live=false,page='Home',queue=[],points=0,token=0
account?.bind({
 tierCard,
 // Home focuses the due heading instead of the mission title when review comes first.
 idle:()=>page==='Account'||((!main.contains(document.activeElement)||document.activeElement.matches('h1,.duePractice h2[tabindex]'))&&
   !$('#find')?.value&&((page==='Home'&&!!$('.hero'))||
   (page==='Progress'&&!!$('#backupFile')&&!$('#backupFile').files.length))),
 refresh(store){
   progressStore=store
   db=store.data
   if(page==='Account')header()
   else if(page==='Home')home()
   else progressPage()
 }
})
function header(){
 if(entering){
   $('header').innerHTML='<div class="bar welcomeBar"><span class="brand"><b>'+icon('logo')+'</b>habla</span>'+
     (page==='Account'?btn('back',icon('arrow')+'Back','navBack'):'<small>Public preview</small>')+'</div>'
   return
 }
 const back=page==='Home'?'':btn('back',icon('arrow')+'Back','navBack')
 $('header').innerHTML='<div class="bar">'+btn('Home','<b>'+icon('logo')+'</b>habla','brand')+'<nav>'+back+sections.map(p=>btn(p,p,page===p?'active':'')).join('')+'</nav><div class="stats"><button class="soundToggle" data-do="toggleSound" aria-pressed="'+!muted()+'" aria-label="Answer feedback sounds" title="'+(muted()?'Enable':'Mute')+' answer feedback sounds">'+icon('sound')+'</button><span>'+icon('fire')+'<span id="streakCount">'+streak(db.days)+'</span><small> day streak</small></span><span>'+icon('star')+db.xp+' XP</span></div></div>'
 $('nav').setAttribute('aria-label','Main')
 if(account){
   $('nav').insertAdjacentHTML('beforeend',btn('Account',account.active?'Profile':'Sign in',page==='Account'?'active':''))
 }
 if(account?.active&&page!=='Account'){
   $('header').insertAdjacentHTML('beforeend','<small id="accountStatus" role="status"></small>')
   account.paint()
 }
 $('nav .active')?.setAttribute('aria-current','page')
 if(progressStore.warning)$('header').insertAdjacentHTML('beforeend','<div class="notice" role="status">'+progressStore.warning+'</div>')
}
let goalTimer
function updateGoalDate(){
 clearTimeout(goalTimer)
 const goals=$('.practiceGoals')
 const now=new Date()
 const count=$('#streakCount')
 if(count)count.textContent=streak(db.days,now)
 if(goals&&goals.dataset.date!==day(now)){
   const refreshed=document.createElement('div')
   refreshed.innerHTML=practiceGoals(page==='Progress')
   const focused=goals.contains(document.activeElement)
   goals.replaceWith(refreshed.firstElementChild)
   if($('.hero'))updateHomeSuggestion()
   if(focused)$('.dailyGoal button')?.focus({preventScroll:true})
 }
 const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
 goalTimer=setTimeout(updateGoalDate,midnight-now+100)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateGoalDate()})
function render(html,focusSelector,keepRecording=false){
 report=null
 stopTest()
 if(!keepRecording)clearClip()
 token++
 stopDictation()
 cancelSpanish()
 header()
 main.innerHTML=html
 updateGoalDate()
 const replay=main.querySelector('[data-do="playTrip"],[data-do="mockAudio"],[data-do="repeatPhrase:normal"],[data-do="lessonAudio"],[data-do="playNumber"],[data-do="model"],[data-do="followAudio"]')
 if(replay&&!main.querySelector('.sofiaFace')){
   const wrap=document.createElement('div')
   wrap.className='coachReplay'
   replay.before(wrap)
   wrap.innerHTML=sofiaButton(replay.dataset.do)
   wrap.append(replay)
 }
 const talk=$('[data-do="talk"]')
 if(talk&&phoneDevice){
   const field=main.querySelector('textarea')
   if(field){field.lang='es';field.setAttribute('autocapitalize','sentences')}
 }
 if(talk&&!$('[data-do="recordClip"]')){
   ($('.mission .hint')||talk.parentElement).insertAdjacentHTML('afterend','<div class="speechSetup">'+btn('recordClip','Record a clip','choiceMode')+'<small>Record up to 10 seconds. Stop to fill your answer automatically.</small></div><div id="playback"></div>')
 }
 const setup=$('.micPanel')||$('#playback')
 if($('.hero')){
   voiceSettings($('.hero'),(status,text)=>speak(text,.94,status))
   updateHomeSuggestion()
 }
 if(student&&talk)studentVoice(talk)
 else if(setup&&!student&&!$('.recallPractice'))spanishSetup(setup)
 if(!entering&&!$('.panel') && page!=='Teacher'&&page!=='Account') mountSearch()
 const heading=main.querySelector('h1')
 if(heading){
   heading.tabIndex=-1
   document.title=heading.textContent+' · Habla'
   if(!focusSelector)(main.querySelector('.duePractice h2[tabindex]')||heading).focus({preventScroll:true})
 }
 window.scrollTo(0,0)
 if(focusSelector)main.querySelector(focusSelector).focus()
 account?.resume()
}
const title=(top,label)=>'<small class="label">'+top+'</small><h1>'+label+'</h1>'
const action=(cmd,name,desc,i)=>btn(cmd,icon(i)+'<span><strong>'+name+'</strong><small>'+desc+'</small></span>'+icon('arrow'),'tile')
function studentVoice(talk){
 const field=main.querySelector('textarea')
 field.placeholder='Type your answer in Spanish…'
 const record=$('.speechSetup [data-do="recordClip"]')
 const available=canRecord()&&!micBlock()
 if(!available){
   const control=$('[data-do="recordClip"]')
   control.hidden=true
   if(!record)control.previousElementSibling.textContent='Recording is unavailable here. Type the phrase below to compare the words.'
 }
 const note=record?.nextElementSibling
 if(record){
   if(available)talk.before(record)
   record.innerHTML=icon('mic')+' Record'
   note.textContent=!available?'Recording is unavailable here. You can type your answer.':'Record up to 10 seconds. Stop to see the text. '+speechDownload
 }
 talk.hidden=true
 detectLocalSpanish().then(ready=>{
   if(!ready||!talk.isConnected)return
   talk.hidden=false
   if(record){
     if(available)note.before(record)
     note.textContent=!available?'Speak fills your answer on this device.':'Record fills your answer when you stop (10 seconds max). '+speechDownload+' Speak uses device dictation.'
   }
   field.placeholder='Type in Spanish or tap '+$('#talk').textContent+'…'
 })
}
function micPanel(){
 if(student)return ''
 return '<div class="micPanel">'+btn('micCheck',icon('mic')+' Check microphone','choiceMode')+btn('voiceTest',icon('sound')+' Test Spanish voice','choiceMode')+'<meter aria-label="Input level" min="0" max="1" hidden></meter><small role="status" id="micResult">'+esc(micBlock()||'4 seconds · local input test · no recording saved')+'</small></div>'
}
function checkpoint(id){return db.paused.find(p=>p.id===id)}
function resumeLabel(p){return p.attempts.length===5?'Ready to finish':'Prompt '+(p.attempts.length+1)+' of 5'}
function updateHomeSuggestion(){
 const hero=$('.hero')
 const focused=$('#suggestion')?.contains(document.activeElement)
 $('#suggestion')?.remove()
 const due=dueReviews(db.review)
 const pinned=db.paused.length||(!student&&db.assigned)
 const reviewFirst=due.length>0&&!pinned
 const start=hero.querySelector('[data-do^="start:"]')
 start.className=reviewFirst?'choiceMode':'primary'
 if(due.length){
   const [id,i]=due[0].split('-')
   const attempt=db.history.find(h=>h.id===id)?.attempts[i]
   const reason=attempt&&!attempt.first?'Missed on the first try':attempt?.hint?'Practised with a hint':'Scheduled review'
   const [y,m,d]=db.review[due[0]].due.split('-').map(Number)
   const date=new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})
   hero.insertAdjacentHTML(reviewFirst?'beforebegin':'afterend',
     '<article id="suggestion" class="duePractice"><div><small>Due '+date+' · '+session(id).title+'</small>'+
     '<h2'+(reviewFirst?' tabindex="-1"':'')+'>Words to revisit · '+due.length+'</h2>'+reason+'</div>'+
     btn('review','Start review'+icon('arrow'),reviewFirst?'primary':'choiceMode')+'</article>')
   if(focused)$('#suggestion button').focus({preventScroll:true})
   return
 }
 const full=revisionLesson(db.lessons)
 if(!full||pinned)return
 const lesson=lessons.find(l=>l.id===full.id)
 const mode=suggest([full])==='type'?'Independent writing':'Multiple choice'
 $('.practiceGoals').insertAdjacentHTML('afterend','<article id="suggestion"><div><small>Suggested revision · '+full.score+' of 5 last time</small><h3>'+lesson.name+'</h3>'+mode+'</div>'+btn('lesson:'+full.id,'Practise again','choiceMode')+'</article>')
 if(focused)$('#suggestion button').focus({preventScroll:true})
}
function practiceGoals(records=false){
 const now=new Date()
 const {today,week,weekday,weekCount,bestWeek,bestStreak,badges}=practiceRecords(db,now)
 const done=db.history.some(h=>h.date===day(now))
 const mission=course[(today%course.length+course.length)%course.length]
 const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
 const calendar=week.map((active,i)=>'<li'+(active?' class="practised"':'')+(i===weekday?' aria-current="date"':'')+'>'+
   '<span class="goalStatus">'+names[i]+(i===weekday?', today, ':', ')+'</span><abbr aria-hidden="true">'+names[i].slice(0,3)+'</abbr><span aria-hidden="true">'+(active?'✓':'·')+'</span><span class="goalStatus">'+(active?'Practised':'No activity')+'</span></li>').join('')
 const weekly='<div><small class="label">Weekly goal</small><strong>'+(weekCount>=3?'Goal reached · '+weekCount+' days':weekCount+' of 3 practice days')+'</strong>'+
   '<ol class="practiceWeek" aria-label="Practice this week">'+calendar+'</ol><small>Finish a mission, full round or mock on three different days.</small></div>'
 const daily='<div class="dailyGoal"><small class="label">Daily challenge</small><strong>'+(done?'Challenge complete':mission.title)+'</strong>'+
   (done?'<small>You finished a speaking mission today. Come back tomorrow for a new challenge.</small>':
   '<small>Try this scenario or finish any speaking mission today.</small>'+btn('challenge:'+mission.id,checkpoint(mission.id)?'Resume challenge':'Try challenge','choiceMode'))+'</div>'
 const duration=n=>n+(n===1?' day':' days')
 const best='<div><small class="label">Personal bests</small><strong>Longest streak · '+duration(bestStreak)+'</strong>'+
   '<small>Best week · '+bestWeek+' of 7 days</small><small>Current streak · '+duration(streak(db.days,now))+'</small></div>'
 const awards='<details class="badges"><summary>Achievements · '+badges.filter(b=>b[2]).length+' of '+badges.length+' earned</summary>'+
   '<ul>'+badges.map(([name,description,earned])=>'<li class="'+(earned?'earned':'locked')+'">'+icon('star')+'<div><b>'+name+'</b><small>'+(earned?'Earned · ':'')+description+'</small></div></li>').join('')+'</ul></details>'
 return '<section class="practiceGoals" data-date="'+day(now)+'" aria-label="Practice goals">'+(records?best:daily)+weekly+'</section>'+(records?awards:'')
}
function tierCard(xp,reward){
 const {current,next,remaining}=xpTier(xp)
 const note=reward?.promoted?'Reached '+current.name:current.name+' tier'
 return '<section class="xpCard" data-tier="'+current.name+'" aria-label="Practice tier">'+
   '<div class="xpMedal">'+icon('star')+'</div><div><div class="xpLine"><strong>'+note+'</strong><span>'+
   (reward?.earned?'+'+reward.earned+' XP · '+xp+' total':xp+' XP')+'</span></div>'+
   (next?'<progress aria-label="Progress from '+current.name+' to '+next.name+'" value="'+(xp-current.min)+'" max="'+(next.min-current.min)+'"></progress>'+
   '<small>'+remaining+' XP to '+next.name+'</small>':'<small>Highest practice tier reached</small>')+
   '</div></section>'
}
function xpGuide(){
 return '<details class="xpGuide"><summary>How to earn XP and reach each tier</summary>'+
   '<p>Finish a speaking mission for '+practiceXP.mission+' XP, a full lesson or numbers round for '+practiceXP.lesson+' XP, or all 15 responses in a mock for '+practiceXP.mock+' XP.</p>'+
   '<p>XP tracks completed practice. New full rounds count again. Retrying missed questions, extra drills and games give no extra XP.</p>'+
   '<ul>'+practiceTiers.map(t=>'<li>'+t.name+' · '+t.min+' XP</li>').join('')+'</ul></details>'
}
function saveResult(activity,date){
 const reward=activity?awardPractice(db,activity,date):null
 save()
 return reward?tierCard(db.xp,reward):''
}
function home(){
 page='Home'
 if(entering){
   render('<section class="accountPage welcome"><div>'+
     title('Cambridge IGCSE Spanish 0530','Speak Spanish with Sofía.')+
     '<p>Speak or type your first reply. Get feedback and try again. No account needed.</p>'+
     '<div class="entryChoices">'+btn('guest','Continue as guest'+icon('arrow'),'primary')+
     '<small>Guest progress stays in this browser.</small><small class="label">Adult testers only</small>'+
     btn('Account:signup','Sign up','choiceMode')+btn('Account','Log in','choiceMode')+'</div></div>'+
     '<div class="welcomeScene"><img class="accountArt" src="./madrid.png" alt="">'+
     '<div lang="es"><p>¿Qué te gustaría tomar?</p><p>Un café con leche, por favor.</p></div></div></section>')
   return
 }
 startSpeech?.()
 const last=db.history[0]
 const id=(student?null:db.assigned)??db.paused[0]?.id??course[(course.indexOf(session(last?.id))+1)%course.length].id
 const s=session(id),paused=checkpoint(id)
 const label=!student&&db.assigned?'Teacher assignment':paused?'Continue your mission':'Today’s speaking mission'
 const heading=esc(s.es).replace(/(\S+)$/,'<em>$1</em>')
 render('<section class="hero"><div><small class="label">'+label+'</small><h1 lang="es">'+heading+'</h1><p>'+s.description+'</p>'+
 '<div class="meta">'+icon('clock')+(paused?resumeLabel(paused):'5 min · 5 prompts')+' · '+practiceXP.mission+' XP</div>'+
 btn('start:'+id,(paused?'Resume mission':'Start mission')+icon('arrow'))+
 '<small class="method">'+(paused?'Pick up at your last prompt.':'Speak or type in Spanish.')+'</small></div>'+
 '<figure><img src="./madrid.png" alt="">'+btn('sofia:'+id,'<span>'+icon('play')+' Practise with Sofía</span>','sofiaLauncher')+'</figure></section>'+
 (student&&location.protocol!=='file:'?'<small id="speechNotice" role="status">'+esc(speechNotice)+'</small>':'')+
 tierCard(db.xp)+practiceGoals()+
 focusCard()+
 '<h2>Quick practice</h2><div class="grid shortcuts">'+
 action('Practice','Role plays',course.length+' situations','mic')+
 action('browse:lessons','Lessons',lessons.length+' topics','book')+
 action('game','Word match','5 questions','game')+
 action('sounds','Listen & repeat','Record and replay','sound')+'</div>'+
 routeBanner()+mockCard()+classroomLink()+
 (student?'':'<section class="tools"><h2>Voice settings</h2>'+micPanel()+'</section>'))
}
const groups={roles:'Role plays',lessons:'Lessons',studio:'Speaking',exam:'Mock exam'}
let selectedTopic=''
function library(teacher=false,group='roles'){
 if(teacher){
   render(title('Teacher · This browser','Assign a mission')+classroomLink()+
     '<p>Queue activities for one learner on this device. Nothing is sent to another account.</p>'+taskList()+btn('pack','Create a worksheet','primary')+
     course.map(s=>missionRow(s,true)).join('')+
     '<h2>Recent work</h2>'+reviewReport()+examHistory()+historyList())
   return
 }
 page='Practice'
 const topics=[...new Set(course.map(s=>s.topic))]
 const filter='<label class="topic">Topic<select id="topic"><option value="">All topics</option>'+topics.map(t=>'<option'+(selectedTopic===t?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 const content={
   roles:()=>filter+'<div id="missions"></div>',
   lessons:()=>lessonMenu()+'<div class="railTrip">'+btn('game','Word match','choiceMode')+'</div>',
   studio:()=>routeBanner()+micPanel(),
   exam:mockCard
 }
 render(title('Spanish 0530','Choose your practice')+
   '<div class="categories" role="group" aria-label="Practice type">'+Object.entries(groups).map(([id,name])=>
     '<button data-do="browse:'+id+'" aria-pressed="'+(id===group)+'">'+name+'</button>').join('')+'</div>'+content[group]())
 if(group==='roles'){
   const update=()=>{
     selectedTopic=$('#topic').value
     const list=course.filter(s=>!selectedTopic||s.topic===selectedTopic)
     $('#missions').innerHTML='<small role="status">'+list.length+' role plays · 5 prompts each</small>'+list.map(s=>missionRow(s,false)).join('')
   }
   $('#topic').onchange=update
   update()
 }
}
function missionRow(s,teacher){
 const paused=checkpoint(s.id)
 const text=teacher?(db.tasks.includes(s.id)?'Remove from queue':'Assign'):paused?'Resume':'Start'
 return '<article class="missionRow"><div><small>'+s.topic+(paused?' · '+resumeLabel(paused):db.visited.includes(s.id)?' · Completed':'')+'</small><h3>'+s.title+'</h3>'+s.description+'</div>'+
 '<aside>'+btn('sheet:'+s.id,'Worksheet')+btn((teacher?'assign:':'start:')+s.id,text+icon('arrow'),'primary')+'</aside></article>'
}
function trendsPanel(){
 const groups=topicHistory(db.history)
 if(!groups.length)return ''
 return '<section class="trends"><h2>Practice by topic</h2><p>Compare first-try matches from your last two runs of each mission.</p>'+
   groups.map((group,index)=>'<details'+(index===0?' open':'')+'><summary>'+group.name+' · '+group.missions.length+
   (group.missions.length===1?' mission':' missions')+'</summary>'+group.missions.map(item=>{
     const {id,date,name,first,total,runs,change,hints,recovered}=item
     const trend=change===null?'First run':change===0?'Same as last run':Math.abs(change)+(change>0?' more':' fewer')+' than last run'
     return '<div class="trendRow"><div><small>'+date+' · '+runs+(runs===1?' run':' runs')+'</small><h3>'+name+'</h3>'+
       '<div class="trendResult"><b>'+first+' of '+total+' on first try</b><span>'+trend+'</span></div>'+
       '<small>'+recovered+' matched after retry · '+hints+(hints===1?' hint used':' hints used')+'</small></div>'+
       btn('start:'+id,checkpoint(id)?'Resume':'Practise','choiceMode')+'</div>'
   }).join('')+'</details>').join('')+'</section>'
}
function accountPage(mode){
 page='Account'
 const signup=mode==='signup'
 const heading=account.active?'Your profile':signup?'Create an account':'Log in'
 render('<section class="accountPage'+(account.active?' signedIn':'')+'"><div>'+
   title('Habla · '+(account.active?'My account':signup?'Sign up':'Sign in'),heading)+
   '<div id="accountPanel"></div></div>'+
   (account.active?'':'<img class="accountArt" src="./madrid.png" alt="">')+'</section>')
 account.mount($('#accountPanel'),progressStore,signup)
}
function progressPage(message=''){
 page='Progress'
 const paused=db.paused.map(p=>'<article><div><small>'+resumeLabel(p)+'</small><h3>'+session(p.id).title+'</h3></div><aside>'+btn('discard:'+p.id,'Discard')+btn('start:'+p.id,'Resume','primary')+'</aside></article>').join('')
 render(title(account?.active?'My account':'This browser','Your progress')+tierCard(db.xp)+xpGuide()+
 (account?btn('Account',account.active?'Profile and sync settings':'Sign in to sync progress','choiceMode'):'')+
 (paused?'<h2>In progress</h2>'+paused:'')+reviewCard()+practiceGoals(true)+focusCard()+trendsPanel()+journey()+
 (db.history.length?'<h2>Completed missions</h2>':'')+historyList()+examHistory()+lessonHistory()+numberHistory()+
 '<section class="backupBox" aria-labelledby="backupTitle"><h2 id="backupTitle">Back up your progress</h2>'+
 '<p>Take your practice dates and results to another device. The backup excludes answers and recordings.</p>'+
 '<button type="button" id="downloadBackup" class="choiceMode">Download backup</button>'+
 '<label for="backupFile">Restore from a backup</label><input type="file" id="backupFile" accept=".json,application/json" aria-describedby="backupStatus">'+
 '<p role="status" id="backupStatus" tabindex="-1"></p><button type="button" class="primary" hidden id="restoreBackup">Replace my progress</button></section>'+
 '<small>'+(account?.active?'Progress syncs to this account.':'Progress stays in this browser.')+' Answers and recordings are not saved.</small>'+btn('reset','Clear my progress','reset'))
 const file=$('#backupFile'),status=$('#backupStatus'),restore=$('#restoreBackup')
 let pending=null,selection=0
 status.textContent=message
 if(message)status.focus()
 $('#downloadBackup').onclick=()=>{
   if(syncProgress())return
   try{
     const link=document.createElement('a')
     link.href=URL.createObjectURL(new Blob([exportProgress(db)],{type:'application/json'}))
     link.download='Habla-progress-'+day()+'.json'
     link.click()
     setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   }catch{status.textContent='Could not create a backup. Your progress is unchanged.'}
 }
 file.onchange=async()=>{
   const candidate=file.files[0],request=++selection
   pending=null
   restore.hidden=true
   status.textContent=''
   if(!candidate)return
   if(candidate.size>backupLimit){status.textContent='File too large. Choose a Habla backup up to 256 KB.';return}
   let text
   try{text=await candidate.text()}
   catch{
     if(request!==selection||!file.isConnected)return
     file.value=''
     status.textContent='Could not read this file. Choose a copy saved on this device and try again.'
     return
   }
   if(request!==selection||!file.isConnected)return
   try{
     const summary=previewProgress(text)
     pending=text
     status.textContent=summary.xp+' XP · Completed missions '+summary.completed+' · In progress '+summary.paused+' · Scheduled reviews '+summary.reviews+'. Restoring replaces your current '+db.xp+' XP and activity history.'
     restore.hidden=false
   }catch{
     status.textContent='Invalid or unsupported Habla backup. Choose another file.'
   }
 }
 restore.onclick=()=>{
   if(!pending||syncProgress()||!confirm(account?.active?'Replace your synced account progress with this backup?':'Replace the progress in this browser with the selected backup?'))return
   if(!progressStore.restore(pending,true)){
     status.textContent='Could not restore. Your progress is unchanged. Check browser storage and try again.'
     return
   }
   db=progressStore.data
   account?.save(db)
   navigation.reset()
   navigation.visit(null,'Progress')
   progressPage('Restored '+db.xp+' XP and your saved activities.')
 }
}
let sofiaMode=false,autoPlay=false
function speak(text,rate=.94,test=null){
 if(recognition||capturing())return
 $('#playback audio')?.pause()
 $('.replyRecording audio')?.pause()
 const output=test||$('#voiceStatus')||$('#status')
 if(output)playSpanish(text,rate,output,test?'test':$('#voiceStatus')?'sofia':'')
}
// Playing the recording also interrupts model or prompt audio.
main.addEventListener('play',event=>{
 if(event.target.matches('#playback audio,.replyRecording audio'))stopPrompt()
},true)
function stopPrompt(){
 cancelSpanish()
 if($('#voiceStatus'))$('#voiceStatus').textContent=''
}
let recognitionLabel=''
function stopDictation(){
 if(!recognition)return
 listeningFace(false)
 const active=recognition
 recognition=null
 active.onend=active.onresult=active.onerror=null
 try{active.abort()}catch{/* Already ended. */}
 if($('#talk'))$('#talk').textContent=recognitionLabel
 if($('#status'))$('#status').textContent='Dictation interrupted. Try again or type your answer.'
}
function interruptVoice(){
 stopTest()
 stopDictation()
 stopPrompt()
 interruptCapture()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptVoice()})
window.addEventListener('pagehide',interruptVoice)
function pendingAnswer(){
 if(!capturing()&&!transcribing())return false
 if(capturing())$('#status').textContent=waitingForMic()?'Choose Cancel to continue without the microphone.':'Stop recording first.'
 else $('.transcript')?.scrollIntoView({block:'nearest'})
 return true
}
function listen(){
 if(pendingAnswer())return
 if(capturing()||$('[data-do="recordClip"]')?.disabled)return
 $('#playback audio')?.pause()
 $('.replyRecording audio')?.pause()
 stopTest()
 if(micBlock()){$('#status').textContent=micBlock();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech){$('textarea').focus();$('#status').textContent=phoneDevice?'Use your Spanish keyboard microphone to dictate here.':'Dictation unavailable. Type your answer below.';return}
 if(recognition){try{recognition.stop()}catch{stopDictation()}return}
 if(student&&!useLocalSpanish())return
 if(!useLocalSpanish() && !voice && !confirm('Your browser may send audio to its speech service. Use invented details only. Enable dictation for this session?'))return
 if(!useLocalSpanish())voice=true
 stopPrompt()
 const field=$('textarea'),label=$('#talk'),status=$('#status'),before=field.value
 recognitionLabel=label.textContent
 let active
 try{active=new Speech();prepareSpanish(active)}catch{status.textContent='Local Spanish unavailable. You can still type your answer.';return}
 recognition=active
 active.onresult=e=>{
   if(recognition!==active||!field.isConnected)return
   const text=e.results[0]?.[0]?.transcript?.trim()
   if(!text){status.textContent='No words detected. Try again or type your answer.';return}
   if(field.value!==before){status.textContent='Kept your latest edits. Tap Speak to try again.';return}
   if(before.trim()&&!confirm('Replace your current answer with dictation?')){
     status.textContent='Your answer is unchanged.'
     return
   }
   field.value=text.slice(0,field.maxLength)
   field.dispatchEvent(new Event('input',{bubbles:true}))
   if(field.id==='reply'){
     field.dataset.transcribed='yes'
     field.addEventListener('input',()=>{delete field.dataset.transcribed},{once:true})
   }
 }
 active.onerror=e=>{if(recognition===active)status.textContent=micReason(e.error)}
 active.onend=()=>{
   if(recognition!==active)return
   listeningFace(false)
   recognition=null
   label.textContent=recognitionLabel
   if(status.textContent.startsWith('Listening'))status.textContent='Review the text before checking.'
 }
 try{
   label.textContent='Stop'
   status.textContent=useLocalSpanish()?'Listening on device…':'Listening…'
   listeningFace(true)
   active.start()
 }catch(e){stopDictation();status.textContent=micReason(e.name)}
}
function turn(draft='',previous=null){
 const recording=previous?.fromSpeech&&$('.feedback .replyRecording audio')
 const s=session(current),t=s.turns[index]
 render('<section class="panel mission">'+title('Role play · '+(index+1)+' of 5',s.es)+'<progress aria-label="Prompt" max="5" value="'+(index+1)+'"></progress>'+
 '<div class="coach">'+sofiaButton()+'<div><small>Sofía</small><h2 lang="es">'+t.prompt+'</h2></div>'+btn('hear',icon('sound')+(sofiaMode?' Replay':' Listen'))+'</div>'+
 (sofiaMode?'<div class="sofiaControls">'+btn('slower',icon('sound')+' Slower')+'<button data-do="autoPlay" aria-pressed="'+autoPlay+'">Autoplay '+(autoPlay?'on':'off')+'</button></div><small id="voiceStatus" role="status"></small>':'')+
 '<label id="task" for="reply"><b>Your task</b> · '+t.task+'</label><textarea id="reply" lang="es" aria-label="Spanish answer" aria-describedby="task" maxlength="250" placeholder="Type in Spanish or tap Speak…" rows="2"></textarea>'+
 '<div class="accents">'+[...'áéíóúüñ¿¡'].map(letter=>'<button type="button" data-letter="'+letter+'">'+letter+'</button>').join('')+'</div>'+
 '<div id="status" role="status"></div><div class="row">'+btn('talk',icon('mic')+' <span id="talk">Speak</span>')+btn('check','Check answer '+icon('arrow'),'primary')+'</div>'+
 '<details class="hint"><summary>Need a hint?</summary><p>'+esc(t.clue)+'</p>'+
 '<button class="choiceMode" aria-expanded="false" aria-controls="hintExample">Show example</button>'+
 '<div id="hintExample" hidden><p lang="es">'+esc(t.model)+'</p>'+btn('model',icon('sound')+' Hear example','choiceMode')+'</div>'+
 '<button class="returnToReply">Back to answer</button></details>'+
 (ai?'<label><input type="checkbox" '+(live?'checked':'')+'> AI coach · send submitted text to OpenAI for this role play</label>':'<small>Habla checks phrases. Your voice is not graded.</small>')+'</section>',draft?'#reply':null,!!recording)
 if(recording)moveRecording(recording,$('#playback'),$('#status'))
 const field=$('#reply')
 bindHint(field)
 field.value=draft
 field.coachState=previous
 if(previous?.fromSpeech){
   field.dataset.transcribed='yes'
   field.addEventListener('input',()=>{delete field.dataset.transcribed},{once:true})
 }
 if(draft)field.setSelectionRange(draft.length,draft.length)
 field.onkeydown=e=>{
   if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}
 }
 bindLetters(field)
 if(sofiaMode&&autoPlay)speak(t.prompt)
}
function bindHint(field){
 const hint=$('.hint'),example=$('#hintExample'),toggle=hint.querySelector('[aria-controls]')
 function showExample(show){
   if(!show&&!example.hidden)stopPrompt()
   example.hidden=!show
   toggle.setAttribute('aria-expanded',String(show))
   toggle.textContent=show?'Hide example':'Show example'
   if(show)hint.scrollIntoView({block:'nearest'})
 }
 function resume(){
   showExample(false)
   hint.open=false
   field.focus()
 }
 // Mark activation synchronously, even if a quick open and close coalesce into one toggle.
 hint.querySelector('summary').onclick=()=>{
   hint.dataset.used='yes'
   if(hint.open)showExample(false)
 }
 hint.ontoggle=()=>{if(hint.open)hint.scrollIntoView({block:'nearest'})}
 toggle.onclick=()=>showExample(example.hidden)
 hint.querySelector('.returnToReply').onclick=resume
 hint.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();resume()}
 }
}
function bindLetters(field){
 document.querySelectorAll('[data-letter]').forEach(key=>key.onclick=e=>{
   e.stopPropagation()
   if(field.value.length-field.selectionEnd+field.selectionStart<field.maxLength){
     field.setRangeText(key.dataset.letter,field.selectionStart,field.selectionEnd,'end')
     field.dispatchEvent(new Event('input',{bubbles:true}))
   }
   field.focus()
 })
}
async function check(){
 if(pendingAnswer())return
 const answer=$('#reply').value.slice(0,250).trim()
 if(!answer || recognition){$('#status').textContent=recognition?'Finish dictating first.':'Add your answer first.';return}
 const t=session(current).turns[index], result=evaluate(t,answer)
 const field=$('#reply'),previous=field.coachState
 const fromSpeech=field.dataset.transcribed==='yes'
 const attempt=(previous?.attempt||0)+1
 const advice=analyseReply(t,answer,{result,attempt,previous,source:fromSpeech?'transcription':'typed'})
 const {confirmed,kind,recognised}=advice
 const retrying=attempt>1
 const usedHint=$('.hint').open||$('.hint').dataset.used==='yes'
 live=!!$('input[type=checkbox]:checked')
 let extra=''
 followQuestion=localFollow(current,index,result.match)
 followReply=''
 if(live){
   prepareFeedback()
   render('<section class="panel" role="status">Checking your answer…</section>')
   const request=token
   try{
     const r=await fetch('/coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:current,index,answer}),signal:AbortSignal.timeout(10000)})
     if(!r.ok)throw Error()
     const output=await r.json()
     if(request!==token)return
     followQuestion=String(output.question||'').slice(0,250)
     followReply=String(output.reply||'').slice(0,250)
     extra='<p><b>AI coach</b> · '+esc(String(output.note||'').slice(0,500))+'</p>'
   }catch{extra='<p>AI unavailable. Showing local practice notes.</p>'}
   if(token!==request)return
 }
 const clip=fromSpeech&&!live&&$('#playback audio')
 if(clip)clip.pause()
 answerFeedback(confirmed)
 attempts[index]={hint:attempts[index]?.hint||usedHint,match:result.match,first:attempts[index]?.first??result.match}
 db.paused=[{id:current,attempts:[...attempts]},...db.paused.filter(p=>p.id!==current)]
 save()
 const example='<div><small>One possible answer</small><h3 lang="es">'+esc(t.model)+'</h3>'+btn('model',icon('sound')+' Hear example')+'</div>'
 render('<section class="panel feedback">'+title('Phrase check · '+(index+1)+' of 5',confirmed?'Target phrase found':'Compare your answer')+
 '<p>'+t.task+'</p><div class="compare"><div><small>'+(fromSpeech?'Transcript':'Your answer')+'</small><h3 id="previousReply" lang="es">'+esc(answer)+'</h3></div>'+
 (confirmed?example:'')+'</div>'+
 '<section class="coachNote"><b>Sofía’s feedback</b><p>'+esc(advice.message)+'</p>'+
 (fromSpeech&&!confirmed&&!advice.message.includes('transcript')?'<small>Check the transcript before trying again.</small>':'')+'</section>'+
 extra+'<div class="row">'+btn('retry','Try again')+(fromSpeech?btn('editTranscript','Edit transcript')+(canRecord()&&!micBlock()?btn('recordAgain','Record again'):''):'')+btn('next',index===4?'Finish mission':'Next prompt →','primary')+'</div>'+
 (confirmed?'':'<details class="nextHint"'+(retrying?' open':'')+'><summary>Build your reply</summary><p>'+esc(advice.hint)+'</p></details>'+
 '<details class="exampleAnswer"'+(advice.showExample?' open':'')+'><summary>Show example</summary>'+example+'</details>')+
 '<div id="status" role="status"></div>'+followBlock()+'<small>Phrase checks can miss valid answers.</small></section>',null,!!clip)
 $('#previousReply').coachState={attempt,kind,recognised,fromSpeech}
 if(clip){
   const label=document.createElement('div')
   label.textContent='Hear my recording'
   label.className='replyRecording'
   $('.coachNote').after(label)
   moveRecording(clip,label,$('#status'))
 }
}
function finish(){
 const done={id:current,date:day(),attempts,assigned:db.tasks.includes(current)}
 if(done.assigned){db.tasks=db.tasks.filter(id=>id!==current);db.assigned=db.tasks[0]??null}
 if(!db.visited.includes(current))db.visited.push(current)
 attempts.forEach((a,i)=>{if(!a.first||a.hint)db.review[current+'-'+i]=nextReview(null,false)})
 db.paused=db.paused.filter(p=>p.id!==current)
 db.history.unshift(done);db.history.length=Math.min(50,db.history.length)
 const earned=saveResult('mission',done.date)
 const firstToday=!db.history.slice(1).some(h=>h.date===done.date)
 if(done.id==='cafe')navigation.rememberView(()=>missionResult(done,tierCard(db.xp),false))
 missionResult(done,earned,firstToday)
}
function missionResult(done,earned,firstToday){
 page='Practice'
 const cafe=done.id==='cafe'
 const invite=cafe?'<section class="cafeInvite"><small class="label">Optional · Scripted café chat</small>'+
   '<p>Change your drink and hear Sofía ask a different question.</p>'+
   btn('counter','Try a different order'+icon('arrow'),'primary')+'</section>':''
 render(title('Mission complete','¡Muy bien!')+earned+(firstToday?'<p class="dailyDone">Daily challenge complete</p>':'')+
   invite+summary(done)+'<div class="row">'+btn('Home','Home')+
   (cafe?btn('game','Word match'):btn('game','Practise these words →','primary'))+'</div>')
}
function summary(h){
 const s=session(h.id)
 const focus=h.attempts.flatMap((a,i)=>a.first&&!a.hint?[]:[s.turns[i].word])
 return '<article><div><small>'+h.date+(h.assigned?' · Assigned':' · Independent')+'</small><h3>'+s.title+'</h3>Target phrases found · '+h.attempts.filter(a=>a.first).length+' initially → '+h.attempts.filter(a=>a.match).length+' finally, out of 5 · '+h.attempts.filter(a=>a.hint).length+' hints opened<br>'+(focus.length?'Revisit · '+focus.join(', '):'Try a new situation next.')+'</div>'+btn('sheet:'+s.id,'Worksheet →')+'</article>'
}
const historyList=()=>db.history.map(summary).join('')||'<p>Complete a mission to see first attempts and retries here.</p>'
function sheet(id){
 const s=session(id)
 const h=db.history.find(a=>a.id===id)
 const rows=s.turns.map((t,i)=>({...t,review:h&&(!h.attempts[i].first||h.attempts[i].hint)})).sort((a,b)=>Number(b.review)-Number(a.review))
 render('<section class="panel">'+title('Spanish 0530 · Worksheet',s.es)+'<p>Write a short Spanish reply for each situation. Underline the key phrase.</p>'+
 rows.map(t=>'<div class="question"><b>'+t.prompt+'</b><br>'+t.task+(t.review?' · Review':'')+'</div>').join('')+
 '<details><summary>Sample answers</summary>'+rows.map(t=>'<p>'+t.model+'</p>').join('')+'</details>'+btn('print','Print / Save PDF','primary')+'</section>')
}
const shuffled=list=>list.map(value=>({value,n:Math.random()})).sort((a,b)=>a.n-b.n).map(a=>a.value)
const words=course.flatMap(s=>s.turns)
function game(){
 const h=db.history[0]
 points=0
 queue=h?shuffled(session(h.id).turns).sort((a,b)=>Number(h.attempts[session(h.id).turns.indexOf(a)].first)-Number(h.attempts[session(h.id).turns.indexOf(b)].first)):shuffled(words).slice(0,5)
 quiz()
}
function quiz(){
 if(!queue.length){render(title('Word match','You matched '+points+' of 5')+btn('game','Play again','primary')+btn('Home','Home'));return}
 const t=queue[0]
 const choices=shuffled([t,...shuffled(words.filter(w=>w.word!==t.word&&w.en!==t.en)).slice(0,2)])
 render('<section class="panel">'+title('Word match · '+(6-queue.length)+' of 5',t.en)+choices.map(w=>btn('pick:'+words.indexOf(w),w.word,'choice')).join('')+'<div id="result" role="status"></div></section>')
}
const destinations=new Set(['counter','dialogue','focusRound','map', 'scene', 'sounds', 'mock', 'lesson', 'numbers', 'Home', 'Practice', 'browse', 'Progress', 'sheet', 'review', 'game', 'start', 'sofia'])
destinations.add('guided')
destinations.add('challenge')
if(account)destinations.add('Account')
if(!student){destinations.add('Teacher');destinations.add('pack')}
function allowExit(){
 if(account?.working)return false
 if(!exam)return true
 if(!confirm('End this mock and save an incomplete report?'))return false
 finishMock(true)
 return true
}
function protectMock(event){
 event.preventDefault()
 event.returnValue=true
}
function openActivity(action,restored=false,topic=''){
 const [cmd,id]=action.split(':')
 if(restored)selectedTopic=topic
 if(sections.includes(cmd)){page=cmd;trip=null}
 switch(cmd){
 case 'Account':accountPage(id);break
 case 'Teacher':library(true);break
 case 'pack':page='Teacher';packSetup();break
 case 'counter':
   page='Practice';counter={step:'order',turn:1};drawCounter(!restored);break
 case 'guided':{
   const scene=guidedScenes.find(s=>s.id===id)
   if(!scene){library(false,'studio');break}
   page='Practice';counter={scene,step:scene.start,turn:1};drawCounter(!restored);break
 }
 case 'dialogue':
   page='Practice';dialogue={scene:Math.max(0,stops.findIndex(stop=>stop.id===id)),line:0,first:firstSpeaker(),mode:id==='meaning'?'meaning':'write'};drawDialogue();break
 case 'focusRound':
   page='Practice';focusRound={items:focusSet(db.history),i:0,matched:0};drawFocus();break
 case 'map':mapView();break
 case 'scene':startTrip(Number(id),!restored);break
 case 'sounds':page='Practice';phraseIndex=0;soundLab();break
 case 'mock':mockSetup();break
 case 'lesson':page='Practice';lessonSetup(id);break
 case 'numbers':page='Practice';numberSetup();break
 case 'Home':home();break
 case 'Practice':if(!restored)selectedTopic='';library();break
 case 'browse':library(false,id);break
 case 'Progress':progressPage();break
 case 'sheet':page='Practice';sheet(id);break
 case 'review':page='Progress';review();break
 case 'game':page='Practice';game();break
 case 'challenge':case 'sofia':case 'start':
   sofiaMode=!restored&&cmd==='sofia';autoPlay=sofiaMode
   page='Practice';current=id;live=false
   attempts=[...(checkpoint(id)?.attempts||[])]
   index=Math.min(4,attempts.length)
   if(attempts.length===5){
     render('<section class="panel">'+title(session(id).title,'All five prompts checked')+
       '<p>Finish to add this mission to your progress and earn '+practiceXP.mission+' XP.</p><div class="row">'+
       btn('redoLast','Retry prompt 5')+btn('next','Finish mission','primary')+'</div></section>')
   }else turn()
   break
 }
}
const navigation=setupNavigation(openActivity,allowExit)
window.addEventListener('storage',e=>{
 if((e.key===progressStore.key||e.key===null)&&(e.newValue===null||$('.hero')))syncProgress()
})
window.addEventListener('pageshow',e=>{if(e.persisted)syncProgress()})
document.addEventListener('click',e=>{
 if($('.finder')&&!e.target.closest('.finder'))$('#hits').hidden=true
 const b=e.target.closest('button')
 if(!b?.dataset.do)return
 if(syncProgress())return
 const [cmd,arg]=(b.dataset.speech||b.dataset.do).split(':'), id=arg
 if(cmd==='back'){navigation.back();return}
 if(cmd==='guest'&&account&&!account.active){
   entering=false
   navigation.reset()
   home()
   return
 }
 if(destinations.has(cmd)){
   if(!allowExit())return
   navigation.visit(b,b.dataset.do)
   openActivity(b.dataset.do)
   return
 }
 switch(cmd){
 case 'sendOrder':sendOrder();break
 case 'hearOrder':speak(currentOrder().line,arg==='slow'?.76:.94);break
 case 'listenMode':showListenMode(arg);break
 case 'meaning':checkMeaning(Number(arg));break
 case 'exchange':playExchange(arg);break
 case 'swapVoices':
   cancelSpanish()
   dialogue.first=otherSpeaker(dialogue.first)
   $('#roles').textContent=roleNames()
   $('#status').textContent='Speakers swapped.'
   break
 case 'checkDictation':checkDictation();break
 case 'nextExchange':
   if(++dialogue.line===listeningScenes[dialogue.scene].lines.length){
     dialogue.scene=(dialogue.scene+1)%listeningScenes.length;dialogue.line=0
   }
   drawDialogue();break
 case 'focusCheck':checkFocus();break
 case 'focusNext':focusRound.i++;drawFocus();break
 case 'focusAudio':speak(focusRound.items[focusRound.i].turn.model);break
 case 'reportPrompt':reportPractice(Number(arg));break
 case 'reportAudio':speak(report[Number(arg)].question);break
 case 'reportCompare':compareRevision(Number(arg));break
 case 'sendTrip':sendTrip();break
 case 'keepTrip':sendTrip(true);break
 case 'playTrip':speak(trip.question);break
 case 'order':startPuzzle();break
 case 'piece':pickPiece(Number(id));break
 case 'undo':puzzle.picks.pop();showPuzzle();break
 case 'repeatPhrase':speak(voicePhrases()[phraseIndex],id==='slow'?.76:.94);break
 case 'voiceTest':
   if(capturing()||recognition){$('#micResult').textContent='Finish recording or dictation first.';break}
   stopTest()
   speak('Hola. ¿Cómo estás?',.87,$('#micResult'))
   break
 case 'micCheck':
   stopPrompt()
   if(capturing()||recognition){$('#micResult').textContent='Stop recording or dictation first.';break}
   $('#playback audio')?.pause()
   $('.replyRecording audio')?.pause()
   checkMic(b,$('#micResult'),$('.micPanel meter'));break
 case 'recordClip':
   if(recognition){$('#status').textContent='Finish dictation before recording.';break}
   stopPrompt()
   stopTest()
   toggleCapture(b,$('#playback'),$('#status'),main.querySelector('textarea'),student)
   break
 case 'compare':compareWords();break
 case 'nextPhrase':phraseIndex=(phraseIndex+1)%voicePhrases().length;soundLab();break
 case 'beginMock':beginMock();break
 case 'submitMock':submitMock();break
 case 'endMock':if(confirm('Stop now and save an incomplete report?'))finishMock(true);break
 case 'skipMock':submitMock(true);break
 case 'mockAudio':{
   if(tickMock()||recognition||capturing())break
   const part=exam.plan[exam.stage]
   if(part.singleReplay){
     if(exam.replayed===exam.index)break
     exam.replayed=exam.index
     for(const control of main.querySelectorAll('[data-do="mockAudio"],[data-speech="mockAudio"]'))control.disabled=true
   }
   speak(part.questions[exam.index])
   break
 }
 case 'followAudio':speak(followQuestion);break
 case 'followAnswer':answerFollow();break
 case 'toggleSound':toggleReward();header();$('.soundToggle').focus();break
 case 'learn':startLesson(arg);break
 case 'answer':checkLesson(round.options[Number(arg)]);break
 case 'lessonNext':round.index++;if(round.index===round.questions.length)endLesson();else showLesson();break
 case 'lessonRetry':startLesson(round.mode,round.missed);break
 case 'lessonAudio':speak(lessonSpeech(round.questions[round.index]));break
 case 'drill':startRound(arg);break
 case 'playNumber':speak(numberText(drill.list[drill.i]));break
 case 'switchMode':startRound('write',drill.list,drill.retry);break
 case 'nextNumber':if(++drill.i<drill.list.length)numberQuestion();else roundEnd();break
 case 'repeatNumbers':startRound(drill.mode,[...drill.missed,...drill.accents],true);break
 case 'discard':
   if(confirm('Discard the checked prompts for this unfinished mission?')){
     db.paused=db.paused.filter(p=>p.id!==id)
     save();progressPage()
   }
   break
 case 'assign':
   db.tasks=db.tasks.includes(id)?db.tasks.filter(x=>x!==id):[...db.tasks,id]
   db.assigned=db.tasks[0]??null
   save();library(true);break
 case 'makePack':makePack();break
 case 'redoLast':turn();break
 case 'slower':speak(session(current).turns[index].prompt,.76);break
 case 'autoPlay':
   autoPlay=!autoPlay
   b.setAttribute('aria-pressed',String(autoPlay))
   b.textContent='Autoplay '+(autoPlay?'on':'off')
   if(autoPlay)speak(session(current).turns[index].prompt)
   else stopPrompt()
   break
 case 'talk':listen();break
 case 'hear':case 'model':speak(session(current).turns[index][cmd==='hear'?'prompt':'model']);break
 case 'check':check();break
 case 'next':if(++index===5)finish();else turn();break
 case 'retry':case 'editTranscript':case 'recordAgain':{
   const previous=$('#previousReply')
   turn(previous.textContent,previous.coachState)
   if(cmd==='recordAgain')$('[data-do="recordClip"]').click()
   break
 }
 case 'print':window.print();break
 case 'recall':recall();break
 case 'pick':{
   const t=queue.shift(),correct=t===words[id]
   if(correct)points++
   answerFeedback(correct)
   document.querySelectorAll('.choice').forEach(c=>c.disabled=true)
   $('#result').innerHTML='<p>'+(correct?'¡Correcto!':'Review · '+t.word)+'</p>'+btn('quiz','Continue →','primary')
   break
 }
 case 'quiz':quiz();break
 case 'reset':if(confirm(account?.active?'Clear all synced progress and unfinished missions on this account?':'Clear all saved progress and unfinished missions in this browser?')){progressStore.reset(true);db=progressStore.data;save();navigation.reset();home()}break
 }
})
home()
function currentOrder(){
 return (counter.scene?.steps||cafeSteps)[counter.step]
}
function drawCounter(play){
 const {scene,turn}=counter
 const {line,goal,options}=currentOrder()
 const examples=[...new Set(options.flatMap(([,first,second])=>[first,second]).filter(Boolean))]
 render('<section class="panel">'+title((scene?.name||'Guided café chat')+' · '+(options.length?'Turn '+turn:'Finished'),goal)+
   (scene&&turn===1?'<p>'+scene.description+'</p>':'')+
   '<div class="dialogLine coachReplay">'+sofiaButton('hearOrder')+'<h2 lang="es">'+line+'</h2></div>'+
   '<div class="railTrip">'+btn('hearOrder',icon('sound')+' Listen','choiceMode')+btn('hearOrder:slow','Slow replay','choiceMode')+'</div>'+
   (options.length?'<label>Your reply<textarea lang="es" maxlength="250" placeholder="Responde en español…"></textarea></label>'+
   '<details id="orderHelp"><summary>Example replies</summary><p lang="es">'+examples.join(' · ')+'</p></details>'+
   '<div class="row">'+btn('talk',icon('mic')+' <span id="talk">Speak</span>')+btn('sendOrder','Send reply →','primary')+'</div>':
   scene?'<p>Try another reply to take a different route through the conversation.</p>'+btn('guided:'+scene.id,'Practise again','primary'):
   '<p>You ordered a drink and chose how to pay. Try a different drink to hear another question.</p>'+btn('counter','Order again','primary'))+
   '<p id="status" role="status"></p><small>Scripted conversation on this device. Replies are not saved.</small>'+
   '<div class="railTrip">'+btn('browse:studio',options.length?'Leave chat':'Speaking studio','choiceMode')+'</div></section>')
 if(play)speak(line)
}
function sendOrder(){
 if(pendingAnswer()||recognition)return
 const field=$('textarea')
 const next=counter.scene?guidedNext(counter.scene.id,counter.step,field.value):cafeNext(counter.step,field.value)
 if(!next){
   cancelSpanish()
   $('#status').textContent=field.value.trim()?'I did not recognise that choice. Try a short reply or open the examples.':'Add a reply first.'
   field.focus()
   return
 }
 counter.step=next
 counter.turn++
 drawCounter(true)
}

const otherSpeaker=key=>key==='sofia'?'built-in':'sofia'
function roleNames(){
 return dialogue.first==='sofia'?'Sofía asks · Davefx replies':'Davefx asks · Sofía replies'
}
function drawDialogue(){
 const {scene,line}=dialogue
 const {name,lines}=listeningScenes[scene]
 const {question,reply}=lines[line]
 const quiz=comprehensionFor(scene,line)
 render('<section class="panel dialoguePanel">'+title('Listen in context · '+(line+1)+' of '+lines.length,name)+
   '<label>Situation<select id="situation">'+listeningScenes.map((s,i)=>'<option value="'+i+'"'+(scene===i?' selected':'')+'>'+s.name+'</option>').join('')+'</select></label>'+
   '<div class="dialogLine"><b id="roles">'+roleNames()+'</b>'+btn('swapVoices','Swap voices','choiceMode')+'</div>'+
   '<div class="railTrip">'+btn('exchange:both',icon('sound')+' Play dialogue','primary')+btn('exchange:slow','Slow dialogue','choiceMode')+
   btn('exchange:question','Question only','choiceMode')+btn('exchange:reply','Reply only','choiceMode')+'</div>'+
   '<small id="status" role="status"></small>'+
   '<div class="listenModes" role="group" aria-label="Listening exercise">'+btn('listenMode:write','Dictation')+btn('listenMode:meaning','Comprehension')+'</div>'+
   '<div id="writeMode"><label>Type the reply you hear<textarea id="heard" maxlength="250" lang="es" spellcheck="false"></textarea></label>'+
   btn('checkDictation','Compare words','primary')+'<div id="comparison" role="status"></div></div>'+
   '<div id="meaningMode" role="group" aria-labelledby="meaningQuestion"><h2 id="meaningQuestion">'+esc(quiz.question)+'</h2>'+
   quiz.choices.map((choice,i)=>btn('meaning:'+i,esc(choice),'meaningOption')).join('')+
   '<p id="meaningFeedback" role="status"></p></div>'+
   '<details id="script"><summary>Read the dialogue</summary><p lang="es">'+question+'</p><p lang="es">'+reply+'</p></details>'+
   btn('nextExchange',line+1===lines.length?'Next situation →':'Next dialogue →','choiceMode')+'</section>')
 showListenMode(dialogue.mode)
 $('#situation').onchange=e=>{dialogue.scene=Number(e.target.value);dialogue.line=0;drawDialogue()}
 $('#heard').oninput=()=>{$('#comparison').textContent=''}
}
function showListenMode(mode){
 dialogue.mode=mode
 $('#writeMode').hidden=mode!=='write'
 $('#meaningMode').hidden=mode!=='meaning'
 for(const button of main.querySelectorAll('.listenModes button')){
   button.setAttribute('aria-pressed',String(button.dataset.do==='listenMode:'+mode))
 }
}
function checkMeaning(index){
 const {scene,line}=dialogue
 const quiz=comprehensionFor(scene,line)
 const buttons=main.querySelectorAll('.meaningOption')
 if(!buttons[index]||buttons[index].getAttribute('aria-disabled')==='true')return
 const success=index===quiz.correct
 buttons[index].classList.add(success?'found':'missed')
 buttons.forEach((b,i)=>{if(success||i===index)b.setAttribute('aria-disabled','true')})
 $('#meaningFeedback').textContent=success?'Correct · '+quiz.choices[index]+'. '+quiz.clue:'Listen again. '+quiz.clue+' Try another answer.'
 answerFeedback(success)
}
function playExchange(mode){
 const {scene,line,first}=dialogue
 const {question,reply}=listeningScenes[scene].lines[line]
 const output=$('#status'),rate=mode==='slow'?.76:.94
 const respond=()=>playSpanish(reply,rate,output,'',otherSpeaker(first))
 if(mode==='reply')respond()
 else playSpanish(question,rate,output,'',first,mode==='question'?null:respond)
}
function checkDictation(){
 const field=$('#heard'),answer=dictationWords(field.value)
 const expected=listeningScenes[dialogue.scene].lines[dialogue.line].reply
 const output=$('#comparison')
 if(!answer){output.textContent='Type the reply or open the dialogue first.';field.focus();return}
 const exact=answer===dictationWords(expected)
 const words=compareSpeech(expected,answer)
 const missing=words.filter(w=>!w.found).map(w=>w.word)
 const cue=exact?'The words and accents match.':missing.length?'Listen again for '+missing.join(' · ')+'.':'Check accents and extra words against the reply.'
 output.innerHTML='<p>'+esc(cue)+'</p><strong lang="es">'+expected+'</strong>'
 answerFeedback(exact)
}

function focusCard(){
 const items=focusSet(db.history)
 if(!items.length)return ''
 return '<article class="focusCard"><div><small>Based on recent first attempts</small><h3>Focused practice · '+items.length+'</h3>'+
   items[0].mission+' · '+items[0].misses+' first attempts without a phrase match</div>'+btn('focusRound','Practise tricky phrases','choiceMode')+'</article>'
}
function drawFocus(){
 const {items,i,matched}=focusRound
 if(!items.length){home();return}
 if(i===items.length){
   render('<section class="panel">'+title('Focused practice','Round complete')+'<p>Target phrases found · '+matched+' of '+items.length+
     '. Your scheduled reviews are unchanged.</p><p>Try these goals again in a full mission.</p><div class="railTrip">'+
     [...new Set(items.map(item=>item.turn.uid.split('-')[0]))].map(id=>btn('start:'+id,session(id).title,'choiceMode')).join('')+'</div>'+btn('Home','Home')+'</section>')
   return
 }
 const {turn,mission,misses}=items[i]
 render('<section class="panel">'+title('Focused practice · '+(i+1)+' of '+items.length,transfer(turn))+
   '<p>'+mission+' · Habla couldn’t confirm this phrase on '+misses+' recent first attempts. Try it in a new situation.</p>'+
   '<label>Your reply<textarea lang="es" maxlength="250"></textarea></label><div id="status" role="status"></div>'+
   '<div class="row">'+btn('talk',icon('mic')+' <span id="talk">Speak</span>')+btn('focusCheck','Check phrase','primary')+'</div>'+
   '<small>Extra practice only. Your XP and review dates stay the same.</small></section>')
}
function checkFocus(){
 if(pendingAnswer()||recognition)return
 const answer=$('textarea').value.trim()
 if(!answer){$('#status').textContent='Enter a reply first.';return}
 const {items,i}=focusRound,t=items[i].turn
 const result=evaluate(t,answer)
 if(result.match)focusRound.matched++
 answerFeedback(result.match)
 render('<section class="panel">'+title('Focused practice',result.match?'Target phrase found':'Compare your wording')+
   '<p>'+transfer(t)+'</p><p lang="es">'+esc(answer)+'</p><small>Original mission example</small><h2 lang="es">'+t.model+'</h2><p>'+result.note+'</p>'+
   '<div id="status" role="status"></div><div class="railTrip">'+btn('focusAudio','Hear example','choiceMode')+btn('focusNext',i+1===items.length?'Finish round':'Next phrase →','primary')+'</div></section>')
}

function routeBanner(){
 return '<h2>Speaking studio</h2><div class="grid studioPair">'+
 action('counter','Café chat','Choose a drink with Sofía','mic')+
 action('dialogue','Listen in context','Write what you hear or check meaning','sound')+'</div>'+
 '<section class="sceneList"><h3>Guided conversations</h3><div>'+guidedScenes.map(s=>btn('guided:'+s.id,esc(s.name)+icon('arrow'),'sceneLink')).join('')+'</div></section>'+
 '<div class="routeBanner"><div><small class="label">Madrid · Three stops</small><h2>A day in Madrid</h2><p>Catch the train, shop for a picnic and order at a café.</p><div class="railTrip">'+btn('map','Explore the route →','primary')+btn('sounds','Listen & repeat','choiceMode')+'</div></div><img loading="lazy" alt="Illustrated route through Madrid" src="./route.png"></div>'
}
function mapView(){
 page='Practice'
 const done=db.route||0
 render(title('Speaking studio · '+done+' / 3 completed','A day in Madrid')+
 '<div class="city"><img src="./route.png" alt="Train station, a fruit market and a corner café">'+stops.map((s,i)=>'<button class="pin p'+i+'" data-do="scene:'+i+'" aria-label="'+s.name+(i>done?' locked':'')+'" '+(i>done?'disabled':'')+'>'+(i<done?'✓':i+1)+'</button>').join('')+'</div><div class="grid">'+
 stops.map((s,i)=>'<div class="lessonGroup"><small>Stop '+(i+1)+(i<done?' · Completed':'')+'</small><h3>'+s.name+'</h3><p>'+s.goal+'</p>'+
 (i<=done?btn('scene:'+i,i<done?'Replay':'Start conversation','primary'):'<small>Complete stop '+i+' to unlock</small>')+
 (i<done?btn('dialogue:'+s.id,'Listen and write','choiceMode'):'')+'</div>').join('')+'</div>'+
 '<article><div><b>Want to rehearse first?</b><small>Listen at two speeds and practise each phrase.</small></div>'+btn('sounds','Pronunciation →')+'</article>'+
 (ai?'<label><input type="checkbox" id="tripAI"> Enable AI for this scene. Sends your fictional conversation to OpenAI. Each turn can incur charges.</label>':'<small>Use imaginary names and details in your replies.</small>'))
}
function startTrip(i,play=true){
 if(i>(db.route||0))return
 trip={i,ai:!!$('#tripAI')?.checked,lines:[],question:stops[i].turns[0][0]}
 chatView(play)
}
function chatView(play=false){
 const s=stops[trip.i],n=trip.lines.length
 const transcript=trip.lines.map(l=>'<div class="bubble">'+esc(l.question)+'</div><div class="bubble mine">'+esc(l.answer)+'</div><div class="bubble">'+esc(l.reply)+'</div>'+(l.note?'<small>'+esc(l.note)+'</small>':'')).join('')
 render('<section class="panel">'+title(s.name+' · '+(trip.ai?'AI conversation':'Guided conversation'),s.person)+'<p>'+s.goal+'</p>'+
 '<div class="chat" lang="es">'+transcript+(n<3?'<div class="bubble">'+esc(trip.question)+'</div>':'')+'</div>'+
 (trip.fallback?'<small>AI unavailable. Continuing with guided prompts.</small>':'')+
 (n<3?'<div class="row">'+btn('playTrip',icon('sound')+' Listen')+'<small>Turn '+(n+1)+' of 3</small></div>'+
 '<textarea maxlength="250" aria-label="Conversation answer" placeholder="Responde en español…"></textarea><div id="tripClue" role="status"></div><div id="status" role="status"></div><div class="row">'+btn('talk',icon('mic')+' <span id="talk">Speak</span>')+btn('sendTrip','Send →','primary')+'</div>'+
 (!trip.ai?'<details><summary>Show an example</summary>'+s.turns[n][2]+'<p>'+s.turns[n][1]+'</p></details>':''):
 '<div id="status"></div><div class="row">'+btn('map','Route')+btn('order','Sentence challenge →','primary')+'</div>')+'</section>')
 $('.chat').scrollTop=$('.chat').scrollHeight
 if(play)speak([trip.lines.at(-1)?.reply,trip.question].filter(Boolean).join(' '))
}
async function sendTrip(keep=false){
 if(pendingAnswer())return
 const answer=$('textarea').value.slice(0,250).trim()
 if(recognition||!answer){$('#status').textContent='Finish your reply first.';return}
 const {i,lines,question}=trip,n=lines.length,s=stops[i]
 let reply=localReply(i,n,answer),next=s.turns[n+1]?.[0]||'',note=''
 if(!trip.ai&&reply===question&&!keep){
   if(!$('[data-do=keepTrip]'))$('#tripClue').insertAdjacentHTML('afterend',btn('keepTrip','Keep my reply and continue','choiceMode'))
   $('textarea').oninput=()=>{
     $('#tripClue').textContent=''
     $('[data-do=keepTrip]')?.remove()
   }
   $('#tripClue').textContent=question+' '+s.turns[n][2]+' Edit your reply or open the example.'
   $('textarea').focus()
   speak(question)
   return
 }
 if(trip.ai){
   const request=token
   $('button[data-do="sendTrip"]').disabled=true
   $('textarea').readOnly=true
   $('button[data-do=talk]').disabled=true
   $('#status').textContent='Waiting for '+s.person+'…'
   try{
     const history=lines.map(({question,answer})=>({question,answer}))
     const res=await fetch('/coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({scene:s.id,id:s.id,index:n,answer,history,follow:question}),signal:AbortSignal.timeout(10000)})
     if(!res.ok)throw Error()
     const output=await res.json()
     reply=output.reply;note=output.note
     if(n<2)next=output.question
   }catch{
     if(token!==request)return
     trip.ai=false;trip.fallback=true
   }
   if(request!==token)return
 }
 if(reply===s.turns[n][0])reply='Entiendo.'
 lines.push({question,answer,reply,note})
 trip.question=next
 chatView(true)
}
function startPuzzle(){
 const words=stops[trip.i].sentence.split(' ')
 let pieces=shuffled(words)
 if(pieces.join(' ')===words.join(' '))pieces.push(pieces.shift())
 puzzle={pieces,picks:[]}
 trip.lines=[]
 showPuzzle()
}
function pickPiece(i){
 if(!puzzle.picks.includes(i))puzzle.picks.push(i)
 showPuzzle()
}
function showPuzzle(){
 const {pieces,picks}=puzzle,s=stops[trip.i]
 const value=picks.map(i=>pieces[i]).join(' ')
 const solved=value===s.sentence
 if(solved){
   db.route=Math.max(db.route||0,trip.i+1)
   save()
 }
 if(picks.length===pieces.length)answerFeedback(solved)
 render('<section class="panel">'+title('Stop '+(trip.i+1)+' · Sentence challenge',solved?'¡Muy bien!':'Put the words in order')+
 '<p>'+['I want a ticket to Madrid.','I want two kilos of apples.','I would like a coffee with milk.'][trip.i]+'</p><h3 class="rolecard" lang="es">'+(value||'…')+'</h3>'+
 (solved?'<p>'+(trip.i===2?'You completed all three stops!':'Next stop unlocked · '+stops[trip.i+1].name)+'</p>'+btn('map','Return to the map →','primary'):
 '<div class="railTrip">'+pieces.map((w,i)=>picks.includes(i)?'':btn('piece:'+i,w,'choiceMode')).join('')+'</div>'+
 (picks.length===pieces.length?'<p>Check the word order and try again.</p>':'')+btn('undo','Undo last word')+'<details><summary>Show model</summary>'+s.sentence+'</details>')+'</section>')
}
function voicePhrases(){return stops.flatMap(s=>s.turns.map(t=>t[1]))}
function soundLab(){
 render('<section class="panel">'+title('Pronunciation practice · '+(phraseIndex+1)+' of 9',voicePhrases()[phraseIndex])+
 '<div class="railTrip">'+btn('repeatPhrase:normal',icon('sound')+' Listen','choiceMode')+btn('repeatPhrase:slow','Slow replay','choiceMode')+'</div>'+
 micPanel()+'<h3>Listen to yourself</h3><small>Record up to 10 seconds. '+(student?'Stop to fill the text below. '+speechDownload+' ':'Stop to fill the text below. ')+'The clip is discarded when you leave this exercise.</small>'+
 btn('recordClip','Record a clip','primary')+'<div id="playback"></div><div id="status" role="status"></div>'+
 '<h3>Compare words</h3><small>'+(student?'Use your transcript or type what you said.':'Optional browser dictation may send audio to its speech service.')+' This checks word order only.</small>'+
 '<textarea maxlength="250" aria-label="Recognized words" placeholder="Dictate or type what you said…"></textarea>'+
 '<div class="railTrip">'+btn('talk','<span id="talk">Dictate</span>')+btn('compare','Compare words','choiceMode')+'</div><div id="comparison"></div><div class="row">'+btn('map','Route')+btn('nextPhrase','Next phrase →','primary')+'</div></section>')
}
function compareWords(){
 if(pendingAnswer())return
 const text=$('textarea').value.trim()
 if(!text||recognition){$('#status').textContent='Add words or finish dictating first.';return}
 const words=compareSpeech(voicePhrases()[phraseIndex],text)
 answerFeedback(words.length>0&&words.every(w=>w.found))
 $('#comparison').innerHTML='<p>'+words.map(w=>'<span class="wordFlag '+(w.found?'found':'')+'">'+(w.found?'✓ ':'↻ ')+esc(w.word)+'</span>').join(' ')+'</p><small>✓ Found in sequence · ↻ Listen again. Extra words are ignored.</small>'
}
function taskList(){
 if(student)return ''
 return db.tasks.length?'<div class="rolecard"><b>Assignment queue</b><ol>'+db.tasks.map(id=>'<li>'+session(id).title+'</li>').join('')+'</ol></div>':''
}
function journey(){
 const n=db.visited.length
 const levels=['Explorer','Traveller','Storyteller','Guide']
 return '<article><div><small>Speaking journey · '+levels[Math.min(3,Math.floor(n/5))]+'</small><h3>'+n+' of '+course.length+' places explored</h3><progress value="'+n+'" max="'+course.length+'"></progress><small>'+(n===15?'All missions explored.':(5-n%5)+' new missions to the next title')+'</small></div>'+btn('Practice','Explore →')+'</article>'+taskList()
}
function packSetup(){
 render('<section class="panel">'+title('Teacher · Print or save PDF','Create a worksheet')+
 '<p>Pick up to three missions. Each adds five original questions.</p>'+
 '<label>Activity<select id="format"><option value="reply">Respond in Spanish</option><option value="word">Translate key phrases</option><option value="mix">Mixed practice</option></select></label>'+
 course.map(s=>'<label class="packRow"><input type="checkbox" name="mission" value="'+s.id+'" '+(db.tasks.slice(0,3).includes(s.id)?'checked':'')+'> '+s.title+'</label>').join('')+
 '<p role="status" id="status"></p>'+btn('makePack','Preview worksheet →','primary')+'</section>')
}
function makePack(){
 const list=[...document.querySelectorAll('[name=mission]:checked')].map(input=>session(input.value))
 if(!list.length||list.length>3){$('#status').textContent='Choose one to three missions.';return}
 const format=$('#format').value
 const answers=[]
 const sections=list.map(s=>'<h2>'+s.title+'</h2>'+s.turns.map((t,i)=>{
   const word=format==='word'||(format==='mix'&&i%2===1)
   answers.push(word?t.word:t.model)
   return '<div class="question"><b>'+answers.length+'. '+(word?'Translate into Spanish':t.prompt)+'</b><br>'+(word?t.en:t.task)+'</div>'
 }).join('')).join('')
 render('<section class="panel">'+title('Spanish 0530 · Practice','My worksheet')+'<p>Name ____________________ &nbsp; Date __________</p>'+sections+
 '<details><summary>Show and print sample answers</summary><h2>Sample answers</h2>'+answers.map((a,i)=>'<p>'+(i+1)+'. '+a+'</p>').join('')+'</details>'+
 '<div class="row">'+btn('pack','New worksheet')+btn('print','Print / Save PDF','primary')+'</div></section>')
}
function classroomLink(){
 if(student)return ''
 return location.protocol==='file:'?'<article><div><small>Multi-user classrooms</small><h3>Open the server edition</h3>Run Start-Habla.cmd from the source folder to sign in, set deadlines and track individual results.</div></article>':'<article class="rolecard"><div><small>Local server · Separate accounts</small><h3>Classrooms</h3>Assign individual practice, see deadlines and track recent results.</div><a href="/class.html">Open classrooms →</a></article>'
}
function mockCard(){
 return '<article class="mockcard"><div><small>Paper 3 · Independent practice</small><h3>Speaking mock exam</h3>10 min preparation · About 10 min speaking</div>'+btn('mock','Try a mock →','primary')+'</article>'
}
function mockSetup(){
 page='Practice'
 render('<section class="panel">'+title('Spanish 0530 · '+practiceXP.mock+' XP for 15 responses','Speaking mock exam')+
 '<p>Prepare your role card, warm up, complete five transactions and discuss two topics. Speak or type in Spanish using fictional details. Feedback appears at the end.</p>'+
 '<label>Exam year<select id="year">'+[2027,2028,2029,2030,2026,2025].map(y=>'<option>'+y+'</option>').join('')+'</select></label>'+
 '<label>Role play<select id="scenario">'+shuffled(course).map(s=>'<option value="'+s.id+'">'+s.title+'</option>').join('')+'</select></label>'+
 '<p id="rule"></p><small>You can advance early. Unanswered prompts are marked incomplete. Refreshing discards this session. No official grades.</small><br>'+btn('beginMock','Start preparation →','primary')+'</section>')
 const rule=()=>$('#rule').textContent=Number($('#year').value)>=2028?'Use notes during preparation only. They disappear when speaking starts. Each role-play question has one replay.':'This profile does not allow preparation notes.'
 $('#year').onchange=rule
 rule()
}
function beginMock(){
 const year=Number($('#year').value),s=session($('#scenario').value)
 const plan=examPlan(s,year,Math.floor(Math.random()*5))
 exam={year,s,plan,stage:0,index:0,deadline:performance.now()+plan[0].seconds*1000,answers:plan.map(()=>[])}
 window.addEventListener('beforeunload',protectMock)
 exam.timer=setInterval(tickMock,250)
 drawMock()
}
function tickMock(){
 if(!exam)return true
 const now=performance.now()
 const {stage,deadline}=advanceClock(exam.plan,exam.stage,exam.deadline,now)
 if(stage!==exam.stage){
   exam.stage=stage;exam.deadline=deadline;exam.index=0
   if(stage===exam.plan.length)finishMock(false)
   else drawMock()
   return true
 }
 const left=Math.ceil((deadline-now)/1000)
 $('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 $('#timeLeft').value=left
 if(stage>=2&&left<=30){
   $('#clock').classList.add('ending')
   if(exam.warned!==stage){
     exam.warned=stage
     $('#timeNote').textContent='30 seconds or less remain in this section.'
   }
 }
 return false
}
function drawMock(){
 const {s,plan,stage,index}=exam
 const part=plan[stage]
 const card='<div class="rolecard"><b>'+s.title+'</b><ol>'+s.turns.map(t=>'<li>'+t.task+'</li>').join('')+'</ol></div>'
 const question=part.questions[index]
 const editor='<textarea maxlength="900" aria-label="Spanish answer" placeholder="Respond in Spanish…"></textarea><div role="status" id="status"></div>'
 const controls=btn('talk',icon('mic')+' <span id="talk">Speak</span>')
 render('<section class="panel"><div class="row"><small>Mock · '+exam.year+' · Section '+(stage+1)+' / 5</small><strong role="timer" id="clock"></strong></div>'+
 '<progress id="timeLeft" aria-label="Section seconds remaining" max="'+part.seconds+'"></progress><small role="status" id="timeNote"></small><h1>'+part.title+'</h1>'+
 (stage===0?card+(part.notes?'<p>Notes disappear when preparation ends.</p><textarea id="notes" maxlength="500" aria-label="Preparation notes" placeholder="Preparation notes"></textarea>':'<p>No notes for this exam year.</p>'):
 (stage===2?'<details><summary>Role card</summary>'+card+'</details>':'')+
 '<small>Prompt '+(index+1)+' of '+part.questions.length+'</small><h2 lang="es">'+question+'</h2>'+btn('mockAudio',icon('sound')+(part.singleReplay?' Replay once':' Listen'))+editor)+
 '<div class="row">'+(stage?controls:'')+btn('submitMock',!stage?'Finish preparation':stage===4&&index===4?'Finish mock':'Submit →','primary')+'</div>'+(stage>=2?btn('skipMock','Skip question','choiceMode'):'')+btn('endMock','End early')+'</section>')
 tickMock()
 if(question)speak(question)
}
function submitMock(skip=false){
 if(pendingAnswer())return
 if(tickMock())return
 const {stage,plan,index}=exam
 if(stage){
   const answer=$('textarea').value.trim()
   if(recognition||(!skip&&!answer)){$('#status').textContent='Finish dictation and add your response first.';return}
   if(skip){
     if(stage<2)return
     if(answer&&(!confirm('Discard this draft and skip the question?')||tickMock()))return
   }else exam.answers[stage][index]=answer
   exam.index++
 }
 if(!stage||exam.index>=plan[stage].questions.length){
   exam.index=0
   exam.stage++
   if(exam.stage===plan.length){finishMock(false);return}
   exam.deadline=performance.now()+plan[exam.stage].seconds*1000
 }
 drawMock()
}
function finishMock(stopped){
 const {timer,answers,plan,s,year}=exam
 clearInterval(timer)
 window.removeEventListener('beforeunload',protectMock)
 exam=null
 const count=answers.slice(2).flat().filter(Boolean).length
 const record={id:s.id,date:day(),year,count,complete:!stopped&&count===15}
 db.mocks=[record,...db.mocks||[]].slice(0,15)
 const earned=saveResult(record.complete?'mock':null,record.date)
 const {parts,all,focus,reason}=mockDebrief(plan,s,answers)
 const feedback=parts.map((part,i)=>'<h2>'+part.title+' · '+part.count+' of '+part.rows.length+'</h2>'+part.rows.map((row,n)=>{
   const k=i*5+n
   return '<div class="evidence"><b lang="es">'+row.question+'</b><p'+(row.answer?' lang="es"':'')+'>'+esc(row.answer||'Unanswered')+'</p>'+
     '<small>'+row.cue+(row.task?' Example · <span lang="es">'+row.task.model+'</span>':'')+'</small>'+
     btn('reportPrompt:'+k,'Practise this question','choiceMode')+'</div>'
 }).join('')).join('')
 render('<section class="panel">'+title(record.complete?'Mock completed':'Incomplete mock',count+' of 15 responses')+
   earned+'<p>Warm-up excluded. Responses disappear when you leave this report. Only completion details are saved.</p>'+
   '<section class="reportNext"><small class="label">Next step · Untimed</small><h2>'+reason+'</h2><p lang="es">'+all[focus].question+'</p>'+
   btn('reportPrompt:'+focus,'Try this question','primary')+'</section><div id="revision"></div>'+
   btn('start:'+s.id,'Practise this role play','choiceMode')+feedback+btn('mock','Try another mock')+'</section>')
 report=all
}
function reportPractice(k){
 const row=report[k]
 cancelSpanish()
 $('#revision').innerHTML='<section class="evidence"><small>Untimed practice · No change to your report</small><h2 lang="es">'+row.question+'</h2>'+
   btn('reportAudio:'+k,'Listen','choiceMode')+'<div id="status" role="status"></div><p>'+row.cue+'</p>'+
   '<label>Try a new reply<textarea lang="es" maxlength="900"></textarea></label>'+btn('reportCompare:'+k,'Compare replies','primary')+
   '<div id="revisionResult" role="status"></div></section>'
 const field=$('#revision textarea')
 field.oninput=()=>{$('#revisionResult').textContent=''}
 field.focus()
}
function compareRevision(k){
 const row=report[k],answer=$('#revision textarea').value.trim()
 const output=$('#revisionResult')
 if(!answer){output.textContent='Add a new reply first.';return}
 const note=row.task?evaluate(row.task,answer).note+' Example · '+row.task.model:'Self-check · '+row.cue
 output.innerHTML='<p>Original · '+esc(row.answer||'Unanswered')+'</p><p>New reply · '+esc(answer)+'</p><p>'+note+'</p>'
}
function examHistory(){
 return db.mocks?.length?'<h2>Speaking mocks</h2>'+db.mocks.map(m=>'<article><div><small>'+m.date+' · '+m.year+' profile</small>'+session(m.id).title+' · '+m.count+'/15 responses · '+(m.complete?'Completed':'Incomplete')+'</div></article>').join(''):''
}
function followBlock(){
 return '<details id="follow"><summary>Extra speaking practice'+(followReply?' · AI coach':'')+'</summary><p lang="es">'+esc(followReply)+' '+esc(followQuestion)+'</p>'+
 btn('followAudio',icon('sound')+' Listen')+'<textarea aria-label="Extra answer" maxlength="250"></textarea><div class="row">'+btn('talk',icon('mic')+' <span id="talk">Speak</span>')+btn('followAnswer',live?'Send to AI coach':'Review my reply','choiceMode')+'</div></details>'
}
async function answerFollow(){
 if(pendingAnswer())return
 const answer=$('#follow textarea').value.trim()
 if(!answer||recognition){$('#status').textContent='Finish dictation and enter an extra reply.';return}
 const version=token
 const pane=$('#follow')
 clearClip()
 pane.innerHTML='<summary>Extra speaking turn</summary><p>'+esc(followQuestion)+'</p><p>'+esc(answer)+'</p>'
 let note='Self-check · Did you answer the question and add a detail or reason?'
 if(live){
   pane.insertAdjacentHTML('beforeend','<small>Checking…</small>')
   try{
     const r=await fetch('/coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:current,index,answer,follow:followQuestion}),signal:AbortSignal.timeout(10000)})
     if(!r.ok)throw Error()
     const data=await r.json()
     note=data.reply+' '+data.note
   }catch{note='AI unavailable. '+note}
   if(version!==token)return
   pane.querySelector('small').remove()
 }
 pane.insertAdjacentHTML('beforeend','<p>'+esc(note)+'</p>')
}
function reviewReport(){
 const pending=Object.entries(db.review)
 const completed=db.recallLog||[]
 if(!pending.length&&!completed.length)return ''
 return '<details class="rolecard"><summary>Revision · '+pending.length+' scheduled · '+completed.filter(a=>a.match).length+' of '+completed.length+' delayed matches</summary>'+
 pending.map(([uid,r])=>'<p>'+session(uid.split('-')[0]).title+' · '+(r.due||'Next day')+'</p>').join('')+
 completed.slice(0,8).map(a=>'<small>'+a.date+' · '+session(a.key.split('-')[0]).title+' · '+(a.match?'Phrase found':'Revisit')+'</small>').join('')+'</details>'
}
function lessonMenu(){
 return '<h2>Explore lessons</h2><div class="grid">'+[...new Set(lessons.map(l=>l.group))].map((group,i)=>
   '<div class="lessonGroup"><h3>'+group+'</h3>'+
   lessons.filter(l=>l.group===group).map(l=>btn('lesson:'+l.id,l.name+icon('arrow'))).join('')+'</div>').join('')+'</div>'
}
let round
function lessonSetup(id){
 const lesson=lessons.find(l=>l.id===id)
 round={lesson}
 const recommendation=suggest((db.lessons||[]).filter(r=>r.id===id))
 render('<section class="panel">'+title(lesson.group+' · 5 questions · '+practiceXP.lesson+' XP',lesson.name)+
 '<p>'+lesson.tip+'</p><div class="rolecard"><strong>Recommended · '+(recommendation==='type'?'Independent writing':'Multiple choice')+'</strong><small>Score 4 out of 5 in a full round to move to writing. Recent misses come back first.</small></div><div class="row">'+btn('learn:choice','Choose an answer','primary')+btn('learn:type','Type your answer','choiceMode')+'</div>'+
 '<details><summary>Study guide · '+lesson.items.length+' examples</summary>'+lesson.items.map(t=>'<p>'+t.prompt+' → <b lang="es">'+t.answer+'</b></p>').join('')+'</details>'+
 '<small>Typed answers check accents and spelling. You can retry missed items at the end.</small></section>')
}
function startLesson(mode,questions){
 const lesson=round.lesson
 const priorities=db.weak?.[lesson.id]||[]
 const ordered=shuffled(lesson.items).sort((a,b)=>Number(priorities.includes(b.prompt))-Number(priorities.includes(a.prompt)))
 round={lesson,mode,retry:!!questions,questions:questions||ordered.slice(0,5),missed:[],index:0}
 showLesson()
}
function showLesson(){
 const {lesson,index,questions,mode}=round
 const t=questions[index]
 const others=shuffled(lesson.items.filter(item=>!accept(t,item.answer))).slice(0,2)
 round.options=shuffled([t,...others]).map(item=>item.answer)
 round.checked=false
 const form='<form id="typed"><input id="lessonInput" aria-label="Spanish answer" placeholder="Escribe en español…" autocomplete="off" spellcheck="false" required maxlength="90">'+
 '<div class="keys">'+[...'áéíóúüñ'].map(letter=>'<button type="button" data-letter="'+letter+'">'+letter+'</button>').join('')+'</div>'+
 '<button type="submit" class="primary" data-do="typedCheck">Check answer →</button></form>'
 render('<section class="panel">'+title(lesson.name+' · '+(index+1)+' of '+questions.length,t.prompt)+
 '<progress aria-label="Lesson question" max="'+questions.length+'" value="'+(index+1)+'"></progress><p>'+lesson.tip+'</p>'+
 (mode==='choice'?round.options.map((word,i)=>btn('answer:'+i,word,'choice')).join(''):form)+'</section>')
 if(mode==='type'){
   const field=$('#lessonInput')
   $('#typed').onsubmit=e=>{e.preventDefault();checkLesson(field.value)}
   bindLetters(field)
   field.focus()
 }else $('.choice').focus()
}
function checkLesson(value){
 if(round.checked||!value.trim())return
 round.checked=true
 const t=round.questions[round.index]
 const correct=accept(t,value)
 answerFeedback(correct)
 if(!correct)round.missed.push(t)
 render('<section class="panel"><div id="outcome">'+title(correct?'¡Correcto!':'Compare your answer',t.prompt)+
 '<p>You entered <b>'+esc(value)+'</b></p><small>Model answer</small><h2 lang="es">'+t.answer+'</h2></div>'+
 (t.variants.length?'<p>Also accepted · '+t.variants.join(' · ')+'</p>':'')+
 '<p>'+round.lesson.tip+'</p><div id="status" role="status"></div><div class="row">'+btn('lessonAudio',icon('sound')+(t.prompt.includes('___')?' Listen in context':' Listen'))+
 nextWithFeedback('lessonNext',round.index+1===round.questions.length?'See results':'Next →')+'</div></section>','[data-do="lessonNext"]')
}
function nextWithFeedback(action,label){
 return '<button class="primary" data-do="'+action+'" aria-describedby="outcome">'+label+'</button>'
}
function endLesson(){
 const {questions,missed,lesson,mode}=round
 const score=questions.length-missed.length
 db.weak??={}
 db.weak[lesson.id]=[...(db.weak[lesson.id]||[]).filter(p=>!questions.some(t=>t.prompt===p)),...missed.map(t=>t.prompt)]
 db.lessons=[{retry:round.retry,date:day(),id:lesson.id,score,size:questions.length,mode},...(db.lessons||[])].slice(0,30)
 const earned=saveResult(!round.retry&&questions.length===5?'lesson':null,db.lessons[0].date)
 render('<section class="panel">'+title(lesson.name,score+' of '+questions.length+' correct')+earned+
 missed.map(t=>'<p>'+t.prompt+' → <b>'+t.answer+'</b></p>').join('')+
 '<div class="row">'+btn('Home','Home')+btn('learn:'+suggest(db.lessons.filter(r=>r.id===lesson.id)),suggest(db.lessons.filter(r=>r.id===lesson.id))==='type'?'Next · Writing':'Next · Choice')+
 (missed.length?btn('lessonRetry','Retry missed →','primary'):'')+'</div></section>')
}
function lessonHistory(){
 return db.lessons?.length?'<h2>Lessons</h2>'+db.lessons.map(r=>'<article><div><small>'+r.date+' · '+(r.mode==='type'?'Typed':'Choice')+'</small><strong>'+lessons.find(l=>l.id===r.id)?.name+' · '+r.score+'/'+r.size+'</strong></div>'+btn('lesson:'+r.id,'Practise')).join(''):''
}
function mountSearch(){
 main.insertAdjacentHTML('afterbegin','<div class="finder" role="search"><div class="lookup"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input id="find" type="search" maxlength="70" autocomplete="off" aria-label="Search exercises" aria-controls="hits" placeholder="Search exercises…">'+btn('numbers','Numbers 0–100','shortcut')+'</div><div id="hits" hidden></div></div>')
 const field=$('#find'), hits=$('#hits')
 function show(){
   const items=search(field.value)
   hits.hidden=false
   hits.innerHTML='<small role="status">'+(items.length?(field.value.trim()?items.length+' results':'Explore exercises'):'No matches. Try numbers, café or hotel.')+'</small>'+
    items.map(r=>btn(r.cmd,'<span>'+r.name+'</span><small>'+r.kind+'</small>')).join('')
 }
 field.oninput=field.onfocus=show
 $('.finder').onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))hits.hidden=true}
 $('.finder').onkeydown=e=>{
   const buttons=[...hits.querySelectorAll('button')]
   if(e.key==='Escape'){field.focus();hits.hidden=true;e.preventDefault()}
   if(e.target===field&&e.key==='Enter'){if(hits.hidden)show();else buttons[0]?.click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault()
     if(hits.hidden){show();return}
     const i=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
     ;(buttons[i]||field).focus()
   }
 }
}
let drill
function numberSetup(){
 const last=db.numbers?.[0]
 render('<section class="panel">'+title('Los números · 5 questions · '+practiceXP.numbers+' XP','Numbers 0–100')+
 '<p>Spell a number in Spanish or listen and enter the digits. You can retry tricky numbers at the end.</p>'+
 '<label>Choose your range <select id="range"><option value="0,20">0–20</option><option value="21,50">21–50</option><option value="51,100">51–100</option><option value="0,100">0–100</option></select></label>'+
 '<div class="row">'+btn('drill:write','Spelling →','primary')+btn('drill:listen',icon('sound')+' Listening','choiceMode')+'</div>'+
 (last?'<p>Last round · '+last.score+' / '+last.size+' correct</p>':'')+
 '<details><summary>Number guide</summary><div class="guide">'+Array.from({length:101},(_,n)=>'<span>'+n+' · '+numberText(n)+'</span>').join('')+'</div></details></section>')
}
function startRound(mode,list,retry=false){
 if(!list){
   const [a,b]=$('#range').value.split(',').map(Number)
   list=shuffled(Array.from({length:b-a+1},(_,i)=>i+a)).slice(0,5)
 }
 drill={mode,list,retry,i:0,missed:[],accents:[]}
 numberQuestion()
}
function numberQuestion(){
 const {mode,i,list}=drill
 const listenMode=mode==='listen'
 render('<section class="panel">'+title('Numbers · '+(i+1)+' of '+list.length,listenMode?'What number do you hear?':'Write '+list[i]+' in Spanish')+
 (listenMode?btn('playNumber',icon('sound')+' Listen','choiceMode')+btn('switchMode','Switch to spelling'):'')+
 '<form id="answerForm"><input id="numberInput" aria-label="Number answer" autocomplete="off" maxlength="50" required inputmode="'+(listenMode?'numeric':'text')+'" placeholder="'+(listenMode?'Enter digits':'Escribe en español')+'">'+
 '<div id="status" role="status"></div><button type="submit" class="primary" data-do="submitNumber">Check answer →</button></form></section>')
 $('#answerForm').onsubmit=e=>{e.preventDefault();scoreNumber()}
 $('#numberInput').focus()
 if(listenMode)speak(numberText(list[i]))
}
function scoreNumber(){
 const {mode,i,list,missed,accents}=drill,n=list[i],answer=$('#numberInput').value.trim()
 if(!answer)return
 const status=checkNumber(n,answer,mode)
 answerFeedback(status!=='retry')
 if(status==='retry')missed.push(n)
 if(status==='accent')accents.push(n)
 render('<section class="panel"><div id="outcome">'+title(status==='retry'?'Review this number':status==='accent'?'Correct · Check the accent':'¡Correcto!',n+' · '+numberText(n))+
 '<p>You entered <b>'+esc(answer)+'</b></p></div><div id="status" role="status"></div><div class="row">'+btn('playNumber',icon('sound')+' Listen')+nextWithFeedback('nextNumber',i+1===list.length?'See results':'Next →')+'</div></section>','[data-do="nextNumber"]')
}
function roundEnd(){
 const {mode,list,missed,accents}=drill
 const record={date:day(),mode,size:list.length,score:list.length-missed.length,missed,accents}
 db.numbers=[record,...db.numbers||[]].slice(0,20)
 const earned=saveResult(!drill.retry&&list.length===5?'numbers':null,record.date)
 render('<section class="panel">'+title('Numbers · '+(mode==='write'?'Spelling':'Listening'),record.score+' of '+record.size+' correct')+earned+
 (missed.length?'<p>Revisit · '+missed.map(numberText).join(', ')+'</p>':'')+
 (accents.length?'<p>Watch the accents · '+accents.map(numberText).join(', ')+'</p>':'')+
 '<div class="row">'+btn('numbers','New round')+btn('Home','Home')+((missed.length+accents.length)?btn('repeatNumbers','Retry these →','primary'):'')+'</div></section>')
}
function numberHistory(){
 return db.numbers?.length?'<h2>Numbers</h2>'+db.numbers.map(r=>'<article><div>'+r.date+' · '+(r.mode==='write'?'Spelling':'Listening')+' · '+r.score+'/'+r.size+'<small>'+[...r.missed,...r.accents].map(numberText).join(', ')+'</small></div>'+btn('numbers','Practise')).join(''):''
}

function reviewCard(){
 const count=dueReviews(db.review).length
 if(count)return '<article><h3>Words to revisit · '+count+'</h3>'+btn('review','Start review','primary')+'</article>'
 return reviewReport()
}
let reviewId
function review(){
 reviewId=dueReviews(db.review)[0]
 if(!reviewId){home();return}
 const [id,i]=reviewId.split('-')
 const t=session(id).turns[i]
 const available=canRecord()&&!micBlock()
 const note=available?'Record up to 10 seconds. Replay or edit the words before checking. '+speechDownload:
   'Recording is unavailable here. Type your answer to continue.'
 render('<section class="panel recallPractice">'+title('Recall · Try a different situation',transfer(t))+
   '<label for="recallAnswer">Recall answer</label>'+
   '<textarea id="recallAnswer" lang="es" maxlength="120" rows="2" placeholder="Type in Spanish'+(available?' or tap Record':'')+'…" aria-describedby="recallHelp" data-confirm-replacement></textarea>'+
   '<div id="status" role="status"></div><div class="row">'+
   (available?btn('recordClip',icon('mic')+' Record','choiceMode'):'')+
   btn('recall','Check phrase'+icon('arrow'),'primary')+'</div>'+
   '<div id="playback"></div><small id="recallHelp">'+note+'</small></section>')
}
function recall(){
 if(!reviewId||pendingAnswer())return
 const [id,i]=reviewId.split('-')
 const t=session(id).turns[i]
 const answer=$('#recallAnswer').value.trim()
 if(!answer){$('#status').textContent='Enter a Spanish phrase first.';return}
 const match=evaluate(t,answer).match
 const pending=nextReview(db.review[reviewId],match)
 answerFeedback(match)
 if(pending)db.review[reviewId]=pending
 else delete db.review[reviewId]
 db.recallLog=[{key:reviewId,match,date:day()},...(db.recallLog||[])].slice(0,50)
 reviewId=null
 save()
 render('<section class="panel">'+title(match?'Phrase recalled':'Compare and revisit tomorrow',t.word)+'<p>'+t.tip+'</p>'+btn('review','Continue','primary')+'</section>')
}
