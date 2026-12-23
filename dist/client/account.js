let learner=null;
function learnerKey(base){return base+':'+(learner?'account:'+learner.id:'guest');}
async function startWorkspace(){
 const res=await fetch('/api/session',{cache:'no-store'});
 if(res.ok && res.headers.get('content-type')?.includes('application/json'))learner=(await res.json()).user;
 if(learner){
   const link=document.querySelector('#account-link');
   link.textContent='Log out';link.href='/signout-with-chatgpt?return_to=%2F';
   document.querySelector('#account-footer').textContent='Signed in as '+learner.name;
   if(learner.legacyOwner){
     for(const key of ['ml-lab-study-v1','ml-code-drafts','ml-named-sessions']){
       try{const old=localStorage.getItem(key);if(old!==null&&localStorage.getItem(learnerKey(key))===null)localStorage.setItem(learnerKey(key),old);}catch{}
     }
   }
 }else{
   document.querySelector('#account-footer').textContent='Guest workspace';
   document.querySelector('#account-link').addEventListener('click',e=>{e.currentTarget.href='/signin-with-chatgpt?return_to='+encodeURIComponent('/'+location.hash);});
 }
 for(const file of ['lessons','extension','resources','revision','model-lab','studio','console','app']){
   await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=file+'.js';s.onload=resolve;s.onerror=reject;document.head.append(s);});
 }
}
startWorkspace().catch(()=>{document.querySelector('#main').textContent='The workspace could not load. Refresh the page to retry.';});
