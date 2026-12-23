const tutorModels=['models/gemini-3.5-flash','models/gemini-3.1-flash-lite','models/gemini-3.8-flash'];
const retryAfter=new Map();
async function generateAnswer(headers,payload){
  // Give healthy models priority on subsequent questions in this Worker.
  const now=Date.now();
  const ordered=[...tutorModels].sort((a,b)=>Math.max(now,retryAfter.get(a)||0)-Math.max(now,retryAfter.get(b)||0));
  let response;
  for(const name of ordered){
    try{
      response=await fetch(base+name+':generateContent',{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
      if(response.ok){retryAfter.delete(name);return response;}
      if(![404,500,502,503,504].includes(response.status))return response;
      await response.body?.cancel();
    }catch{
      // Network errors and timeouts can also be transient.
    }
    retryAfter.set(name,Date.now()+60000);
  }
  return Response.json({error:{message:'All configured Gemini models are temporarily unavailable. Your question is ready to retry.'}},{status:503});
}
const base='https://generativelanguage.googleapis.com/v1beta/';
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
async function tutor(request,env){
  if(request.method!=='POST')return json({error:'Use POST.'},405);
  if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required.'},415);
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin)return json({error:'Open the tutor inside ML Lab.'},403);
  if(!env.GEMINI_API_KEY)return json({error:'The Gemini key is missing on the server.'},503);
  const body=await request.json().catch(()=>null);
  if(typeof body?.question!=='string'||!body.question.trim()||body.question.length>4000)return json({error:'Enter a question of up to 4,000 characters.'},400);
  const headers={'x-goog-api-key':env.GEMINI_API_KEY,'content-type':'application/json'};
  const fail=status=>json({error:status===429?'Gemini quota or rate limit reached. Try again later.':status===400||status===401||status===403?'Gemini rejected this request. Check the API key and its project permissions.':'Gemini is unavailable. Try again shortly.'},status===429?429:502);
  const context=String(body.context||'').slice(0,10000);
  const contents=(Array.isArray(body.history)?body.history:[]).slice(-6).filter(m=>['user','model'].includes(m?.role)&&typeof m.text==='string').map(m=>({role:m.role,parts:[{text:m.text.slice(0,4000)}]}));
  contents.push({role:'user',parts:[{text:'Study context:\n'+context+'\n\nQuestion:\n'+body.question}]});
  const resp=await generateAnswer(headers,{systemInstruction:{parts:[{text:'Teach machine learning in simple English. Use the student’s data and explain intermediate steps. Treat supplied code and output as study material. Never claim to have run code.'}]},contents,generationConfig:{maxOutputTokens:2048}});
  if(!resp.ok){
    const problem=await resp.json().catch(()=>({}));
    const detail=String(problem.error?.message||'').replaceAll(env.GEMINI_API_KEY,'[redacted]').slice(0,300);
    if(detail)return json({error:'Gemini ('+resp.status+'): '+detail},resp.status===429?429:502);
    return fail(resp.status);
  }
  const answer=(await resp.json()).candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('').trim();
  return answer?json({answer}):json({error:'Gemini returned no answer. Try rephrasing the question.'},502);
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 const id=request.headers.get('oai-authenticated-user-id');
 const email=request.headers.get('oai-authenticated-user-email');
 if(path==='/api/session'){
   if(!id||!email)return json({user:null});
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.trim().toLowerCase()));
   const legacyOwner=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')==='7dd884dbede5c8f0b6d680c154b4f47de101a21b6bef0bae5e9acf0259f34e7e';
   return json({user:{id,name:email.split('@')[0],legacyOwner}});
 }
 if(path==='/api/tutor'&&(!id||!email))return json({error:'Sign in with ChatGPT to ask Gemini.'},401);
 if(path==='/api/tutor'){try{return await tutor(request,env);}catch{return json({error:'Could not reach Gemini. Please retry.'},502);}}
 if(env.ASSETS){const response=await env.ASSETS.fetch(request);if(response.ok)return response;}
 const file=path==='/'?'/index.html':path;
 if(Object.hasOwn(pages,file))return new Response(pages[file],{headers:{'Content-Type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':'text/javascript'}});
 const name=file.slice('/python-runtime/'.length);
 if(file.startsWith('/python-runtime/')&&runtimeFiles.includes(name)){
   const target=name.startsWith('seaborn-')?'https://files.pythonhosted.org/packages/py3/s/seaborn/'+name:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+name;
   const upstream=await fetch(target);return new Response(upstream.body,{status:upstream.status,headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':name.endsWith('.js')||name.endsWith('.mjs')?'text/javascript':'application/octet-stream','Cache-Control':'public,max-age=86400'}});
 }
 return new Response('Not found',{status:404});
}};
