import config from './firebase-web.js'
import {openProgress,exportProgress,previewProgress} from './progress.js'

function nextProgress(prior,revision,snapshot){
 // The previous transaction may have committed before the connection dropped.
 if(prior?.revision===revision+1&&prior.snapshot===snapshot)return null
 if((prior?.revision??0)!==revision)throw Error('conflict')
 return {revision:revision+1,snapshot}
}

// Only imported in the optional hosted build. Load Google code after opt-in.
async function connect(){
 const base='https://www.gstatic.com/firebasejs/12.6.0/'
 const [app,a,f]=await Promise.all(['app','auth','firestore'].map(name=>import(base+'firebase-'+name+'.js')))
 const client=app.initializeApp(config)
 const auth=a.initializeAuth(client,{persistence:a.inMemoryPersistence,popupRedirectResolver:a.browserPopupRedirectResolver})
 const db=f.getFirestore(client)
 const provider=new a.GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 return async()=>{
   const {user}=await a.signInWithPopup(auth,provider)
   const ref=f.doc(db,'progress',user.uid)
   return {
     uid:user.uid,name:user.displayName||'Google account',email:user.email,
     onExpired:expire=>a.onAuthStateChanged(auth,current=>{
       if(current?.uid!==user.uid)expire()
     }),
     rename:name=>a.updateProfile(user,{displayName:name}),
     read:async()=>(await f.getDocFromServer(ref)).data(),
     watch:(receive,error)=>f.onSnapshot(ref,{includeMetadataChanges:true},doc=>{
       if(!doc.metadata.hasPendingWrites&&!doc.metadata.fromCache)receive(doc.data())
     },error),
     write:(revision,snapshot)=>f.runTransaction(db,async tx=>{
       const next=nextProgress((await tx.get(ref)).data(),revision,snapshot)
       if(next)tx.set(ref,next)
     }),
     logout:()=>auth.currentUser?.uid===user.uid?a.signOut(auth):Promise.resolve(),
     async remove(){
       await a.reauthenticateWithPopup(user,provider)
       await f.runTransaction(db,async tx=>{tx.delete(ref)})
       await a.deleteUser(user)
     }
   }
 }
}

// Use the same bounded backup format as manual transfer. Account saves never
// write through to the shared browser guest key, even if storage is blocked.
function isolatedStore(snapshot){
 let value=null
 const memory={getItem:()=>value,setItem:(_,v)=>{value=v},removeItem:()=>{value=null}}
 const store=openProgress(()=>memory)
 if(snapshot!==undefined){
   previewProgress(snapshot)
   if(!store.restore(snapshot,true))throw Error('invalid')
 }
 return store
}

export function createAccount(switchStore,load=connect){
 let login,loading,session,panel,guest,working=false,message='',view
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('habla-signout'):null
 const element=id=>document.getElementById(id)
 function status(){
   if(!session)return message
   if(session.invalid)return 'Could not save this progress. Keep the tab open.'
   if(session.conflict)return 'Another device saved changes. Download your backup before loading the cloud copy.'
   if(session.sending)return 'Saving progress…'
   if(session.pending)return 'Unsaved changes. Keep this tab open and retry, or export a backup in Progress.'
   if(session.remote)return 'New progress available. Open Profile to load it.'
   if(!navigator.onLine)return 'Offline · Keep this tab open until you reconnect.'
   if(session.disconnected)return 'Sync paused. Check your connection and select Sync now.'
   return 'Up to date'
 }
 function paint(){
   const banner=element('accountStatus')
   if(banner)banner.textContent=session?status():''
   if(!panel?.isConnected)return
   panel.querySelector('.accountMessage').textContent=message
   if(!session){
     const go=element('googleLogin')
     const agreed=element('adultPreview').checked
     go.disabled=!agreed||working||!!loading
     go.textContent=loading?'Connecting…':login||!agreed?'Continue with Google':'Retry connection'
     return
   }
   element('syncState').textContent=status()
   element('syncNow').disabled=working||!!session.sending
   element('syncNow').textContent=session.conflict?'Load cloud copy':session.pending?'Retry sync':'Sync now'
   element('displayName').textContent=session.user.name
   element('monogram').textContent=Array.from(session.user.name.trim())[0]?.toUpperCase()||'H'
   element('accountXP').textContent=session.store.data.xp
   element('accountMissions').textContent=session.store.data.visited.length
   element('accountPaused').textContent=session.store.data.paused.length
 }
 function prepare(){
   if(login||loading)return
   message=''
   loading=load().then(fn=>{login=fn}).catch(()=>{
     message='Google sign-in is unavailable. Check your connection or continue as a guest.'
   }).finally(()=>{loading=null;paint()})
   paint()
 }
 function mount(node,store,signup){
   panel=node
   message=''
   if(!session){
     guest=store
     panel.innerHTML='<p class="accountIntro">'+(signup?'Keep your Spanish practice with you. Save completed missions and continue on another device.':'Pick up where you left off. Sign in with the Google account you used for Habla.')+'</p>'+
       '<p><strong>Public preview for adults</strong></p>'+
       '<small>Google shares your name and email. Firebase saves progress until you delete your account in Profile, even after the preview ends. Delete it before the link expires. Students can continue as guests.</small>'+
       '<label><input type="checkbox" id="adultPreview"> I’m an adult tester. I’ll use fictional answers only.</label>'+
       '<button class="primary" id="googleLogin" disabled>Continue with Google</button>'+
       '<button class="textAction" data-do="Account'+(signup?'':':signup')+'">'+(signup?'Already joined? Sign in':'New to Habla? Create an account')+'</button>'+
       '<p class="accountMessage" role="status"></p>'+
       '<details><summary>What gets saved?</summary><p>Google provides your name and email. Habla stores XP, practice dates, results and checkpoints in Firebase until you delete your account. Audio and typed answers stay out of your profile.</p></details>'+
       '<small>One profile per Google account. First sign-in creates your profile. Use an approved account. Refreshing signs you out.</small>'+
       '<button class="choiceMode" data-do="guest">Continue as guest</button>'
     element('googleLogin').onclick=()=>login?busy(start):prepare()
     element('adultPreview').onchange=e=>{if(e.target.checked)prepare();paint()}
   }else{
     panel.innerHTML='<div class="identity"><b id="monogram" aria-hidden="true"></b><div><h2 id="displayName"></h2><span id="accountEmail"></span></div></div>'+
       '<details><summary>Edit display name</summary><form id="renameProfile"><label for="nickname">Name shown in Habla</label><input id="nickname" autocomplete="nickname" maxlength="40" required><button class="choiceMode">Save name</button></form></details>'+
       '<dl class="profileTotals"><div><dt>Total XP</dt><dd id="accountXP"></dd></div><div><dt>Completed</dt><dd id="accountMissions"></dd></div><div><dt>In progress</dt><dd id="accountPaused"></dd></div></dl>'+
       '<div class="row"><button class="primary" data-do="Progress">View progress</button><button class="choiceMode" data-do="Practice">Practise</button></div>'+
       '<h2>Progress sync</h2><p id="syncState" role="status"></p><div class="row"><button id="syncNow" class="choiceMode"></button><button data-do="Progress" class="textAction">Backups and restore</button></div>'+
       '<p class="accountMessage" role="status"></p><h2>Account access</h2>'+
       '<p>Check that changes are saved in every tab before signing out. Sign out ends sessions for this account in other tabs of this browser. Refresh ends just this session. Guest progress and downloaded files stay on this device.</p>'+
       '<small>Sign out closes this account in other tabs too. Check that each tab has finished saving first.</small>'+
       '<button id="logout" class="choiceMode">Sign out</button>'+
       '<details><summary>Delete my account</summary><p>Remove your Habla login and all synced progress. This cannot be undone. Your Google account stays intact.</p><button id="removeAccount" class="reset">Delete Habla account</button></details>'
     element('accountEmail').textContent=session.user.email||''
     element('nickname').value=session.user.name.slice(0,40)
     element('renameProfile').onsubmit=e=>{
       e.preventDefault()
       const name=element('nickname').value.trim()
       if(!name||name.length>40||/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(name)){message='Enter a name of 1–40 characters.';paint();return}
       const s=session
       busy(async()=>{
         await s.user.rename(name)
         if(session!==s)return
         s.user.name=name
         message='Display name saved.'
       })
     }
     element('syncNow').onclick=syncNow
     element('logout').onclick=()=>end(false)
     element('removeAccount').onclick=()=>end(true)
   }
   paint()
 }
 async function busy(task){
   if(working)return
   working=true;message=''
   const dialog=document.createElement('dialog')
   dialog.textContent='Connecting to your account…'
   dialog.oncancel=e=>e.preventDefault()
   document.body.append(dialog)
   dialog.showModal()
   try{await task()}
   catch(error){
     message=error.code==='auth/popup-closed-by-user'?'Google sign-in cancelled.':
       error.code==='auth/popup-blocked'?'Allow popups for Habla and try again.':
       'Could not complete the account request. Check your connection and Google permissions, then try again.'
   }
   finally{dialog.close();dialog.remove();working=false;paint();applyRemote()}
 }
 function validate(saved){
   if(!Number.isSafeInteger(saved?.revision)||saved.revision<1)throw Error('Invalid revision')
   previewProgress(saved.snapshot)
   return saved
 }
 async function start(){
   const user=await login()
   try{
     const saved=await user.read()
     if(saved)validate(saved)
     let store=isolatedStore(saved?.snapshot)
     if(!saved&&!guest.changed()){
       const local=exportProgress(guest.data)
       if(local!==exportProgress(store.data)&&confirm('Copy guest progress ('+guest.data.xp+' XP) to '+user.name+'? Only copy your own work. Cancel starts an empty account. Guest progress stays on this device.')){
         store=isolatedStore(local)
       }
     }
     const s=session={user,store,revision:saved?.revision??0,last:saved?.snapshot}
     s.stopAuth=user.onExpired(()=>{if(session===s&&!s.deleting)leave(s)})
     panel=null
     switchStore(store)
     if(saved)watch(s)
     else save(store.data)
   }catch(error){session?.stop?.();session?.stopAuth?.();session=null;await user.logout();throw error}
 }
 function watch(s){
   s.stop?.()
   s.disconnected=false
   s.stop=s.user.watch(saved=>{
     if(session!==s)return
     if(!saved){
       if(s.revision&&!s.deleting)leave(s)
       return
     }
     try{
       validate(saved)
       if(saved.revision>s.revision){
         s.remote=saved
         applyRemote()
       }
     }catch{s.disconnected=true}
     paint()
   },error=>{
     if(session!==s)return
     s.disconnected=true
     if(error.code==='permission-denied'&&!s.pending)leave(s)
     paint()
   })
 }
 // Only replace a clean copy on an idle screen. Never replace a live exercise.
 function applyRemote(){
   const s=session
   if(!s?.remote||working||s.sending||s.pending||s.conflict||s.invalid)return
   if(s.remote.revision<=s.revision){s.remote=null;return}
   if(!view?.idle())return
   const saved=s.remote
   s.store=isolatedStore(saved.snapshot)
   s.revision=saved.revision;s.last=saved.snapshot;s.remote=null
   view.refresh(s.store)
   paint()
 }
 function syncNow(){
   const s=session
   if(s.pending&&!s.conflict){flush();return}
   if(s.conflict&&!confirm('Replace this tab’s unsaved changes with the cloud copy? Download a backup first to keep them.'))return
   busy(async()=>{
     const saved=await s.user.read()
     if(session!==s)return
     if(!saved&&s.revision){leave(s);return}
     if(saved){
       validate(saved)
       if(saved.revision<s.revision)throw Error('Old revision')
       if(saved.revision>s.revision)s.remote=saved
       if(s.conflict&&saved.revision>s.revision){s.pending=null;s.conflict=false;s.invalid=false}
     }
     if(s.disconnected)watch(s)
     message='Checked for updates.'
   })
 }
 function save(data){
   const s=session
   if(!s||s.store.data!==data||s.deleting)return
   message=''
   try{s.pending=exportProgress(data)}
   catch{s.invalid=true;paint();return}
   s.invalid=false
   flush()
 }
 async function flush(){
   const s=session
   if(!s||s.sending||s.conflict||!s.pending||s.deleting)return
   s.sending=true
   paint()
   try{
     while(session===s&&s.pending){
       const current=s.pending
       if(current!==s.last){
         await s.user.write(s.revision,current)
         if(session!==s)return
         s.revision++
         s.last=current
         // A listener opened before creation can deliver "missing" after
         // the transaction commits. Subscribe only once the record exists.
         if(s.revision===1||s.disconnected)watch(s)
         if(s.remote?.revision<=s.revision)s.remote=null
       }
       if(s.pending===current)s.pending=null
     }
   }catch(error){s.conflict=error.message==='conflict'}
   finally{
     s.sending=false
     if(session===s){applyRemote();paint()}
   }
 }
 function leave(s){
   if(session!==s)return
   session=null
   s.stop?.()
   s.stopAuth?.()
   Promise.resolve(s.user.logout()).catch(()=>{})
   message=''
   switchStore(openProgress(),'logout')
 }
 function end(remove){
   const s=session
   if(s.sending&&remove){message='Wait for the current save to finish.';paint();return}
   if(remove?!confirm('Permanently delete your synced progress and Habla login? Confirm with Google to continue. Guest data is separate.'):
     (s.pending||s.invalid)&&!confirm('Sign out and discard unsaved changes? A save already sent may still complete.'))return
   busy(async()=>{
     s.deleting=true
     try{
       if(remove)await s.user.remove()
       channel?.postMessage({uid:s.user.uid})
       leave(s)
     }finally{s.deleting=false}
   })
 }
 if(channel)channel.onmessage=e=>{
   if(session&&session.user.uid===e.data?.uid)leave(session)
 }
 window.addEventListener('online',()=>{flush();paint()})
 window.addEventListener('offline',paint)
 window.addEventListener('beforeunload',e=>{
   if(session?.pending||session?.invalid){e.preventDefault();e.returnValue=true}
 })
 window.addEventListener('pageshow',e=>{if(e.persisted&&session)location.reload()})
 return {get active(){return !!session},get working(){return working},save,paint,mount,
   bind(views){view=views},resume(){if(session?.remote)queueMicrotask(applyRemote)}}
}
