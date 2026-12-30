// Keep only an opaque entry number in browser history. The previous list and
// scroll position live in this document. A page reload always starts at Home.
export function setupNavigation(open,allowExit){
 const entries=new Map()
 let serial=Date.now(),active,restoring=false,native=true,goingBack=false
 function set(action,replace=false){
   const index=replace||!active?active?.index||0:active.index+1
   const entry={action,index,id:++serial,previous:replace?active?.previous:active?.id}
   // Keep the same bounded trail for embedded browsers that forbid pushState.
   if(native)try{
     history[replace?'replaceState':'pushState']({habla:entry.id},'')
   }catch{native=false}
   active=entry
   entries.set(entry.id,entry)
   if(entries.size>100)entries.delete(entries.keys().next().value)
 }
 function reset(){
   entries.clear()
   active=null
   restoring=false
   goingBack=false
   set('Home',true)
 }
 // Restore a completed activity without repeating its submission or saving UI in history.
 function rememberView(view){active.returnView=view}
 function visit(button,action){
   const search=button?.closest('#hits')?document.querySelector('#find').value:''
   Object.assign(active,{
     scroll:window.scrollY,focus:button?.dataset.do,search,
     topic:document.querySelector('#topic')?.value||''
   })
   const replace=active.action===action||action.startsWith('browse:')&&
     (active.action==='Practice'||active.action.startsWith('browse:'))
   set(action,replace)
 }
 function restore(entry){
   if(entry.returnView)entry.returnView()
   else open(entry.action,true,entry.topic)
   if(entry.search){
     const field=document.querySelector('#find')
     if(field){
       field.value=entry.search
       field.focus({preventScroll:true})
     }
   }
   const scope=document.querySelector(entry.search?'#hits':'main')
   const control=[...scope?.querySelectorAll('button[data-do]')||[]]
     .find(b=>b.dataset.do===entry.focus&&!b.hidden&&!b.disabled&&!b.closest('[hidden]'))
   if(control)control.focus({preventScroll:true})
   window.scrollTo(0,entry.scroll||0)
   if(control)control.scrollIntoView({block:'nearest'})
 }
 function back(){
   if(goingBack||restoring)return
   const previous=entries.get(active.previous)
   // Only ask the browser to go back from a known Habla entry with a parent.
   if(previous&&native)try{
     if(history.state?.habla===active.id){
       goingBack=true
       history.back()
       return
     }
   }catch{goingBack=false;native=false}
   if(!allowExit())return
   if(!previous){reset();open('Home');return}
   active=previous
   restore(active)
 }
 try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch{}
 window.addEventListener('popstate',event=>{
   goingBack=false
   const next=entries.get(event.state?.habla)
   if(restoring&&next===active){restoring=false;return}
   restoring=false
   if(!allowExit()){
     // A cancelled Back keeps the active DOM, including notes and the running timer.
     if(next&&active.index!==next.index){
       restoring=true
       history.go(active.index-next.index)
     }else if(active)set(active.action)
     return
   }
   if(!next){reset();open('Home');return}
   active=next
   restore(next)
 })
 reset()
 return {visit,reset,back,rememberView}
}
