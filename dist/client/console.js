function storedEntries(key){try{return JSON.parse(localStorage.getItem(learnerKey(key))||'[]');}catch{return [];}}
const consoleDrafts=new Map(storedEntries('ml-code-drafts'));
const namedSessions=new Map(storedEntries('ml-named-sessions'));
const sessions=new Map();
function persistCode(){try{localStorage.setItem(learnerKey('ml-code-drafts'),JSON.stringify([...consoleDrafts]));localStorage.setItem(learnerKey('ml-named-sessions'),JSON.stringify([...namedSessions]));}catch{}}
function sessionControls(source){
 const options=[['scratch','Scratchpad'],...namedSessions,...Object.entries(plotExamples).map(([id,p])=>[id,p.title]),...lessons.map(l=>[l.id,l.title])];
 return '<div class="session-tools"><label for="session-picker">Practice session</label><select id="session-picker">'+options.map(([id,name])=>'<option value="'+esc(id)+'" '+(id===source?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></div><form class="session-tools" id="new-session"><input required maxlength="60" aria-label="New session name" placeholder="Name a new practice session" style="max-width:280px"><button class="btn">Create session</button></form>';
}
document.addEventListener('change',e=>{if(e.target.id==='session-picker')location.hash='python/'+e.target.value;});
document.addEventListener('submit',e=>{if(e.target.id!=='new-session')return;e.preventDefault();const name=e.target.querySelector('input').value.trim();if(!name)return;const id='session-'+crypto.randomUUID();namedSessions.set(id,name);persistCode();location.hash='python/'+id;});
let consoleSession = {worker:null,busy:false,source:null,status:'Ready',lines:[],plots:[]};
const consoleStarter = 'import numpy as np\n\nscores = np.array([62, 75, 81, 90])\nprint("Scores:", scores)\nprint("Mean:", scores.mean())';
function pythonPage(id){
  const l=lessons.find(x=>x.id===id);
  const example=plotExamples[id];
  const source=l?.id||(example||namedSessions.has(id)?id:'scratch');
  if(!sessions.has(source))sessions.set(source,{worker:null,busy:false,source,status:'Ready',lines:[],plots:[]});
  consoleSession=sessions.get(source);
  const draft=consoleDrafts.get(source)??{code:l?.code??example?.code??consoleStarter,stdin:''};
  return pagehead('Python console','Edit and run Python in your browser. Imports load on demand, and variables stay available between runs. Each session has its own variables and saved editor draft.')+sessionControls(source)+
  '<div class="stack notebook"><section class="panel"><div class="sectionhead"><h2>'+esc(l?.title||example?.title||namedSessions.get(source)||'Scratchpad')+'</h2>'+(l?'<a href="'+lessonHref(l)+'">Back to lesson</a>':'')+'</div><label for="python-code">Python code</label><textarea spellcheck="false" autocapitalize="off" id="python-code" data-source="'+source+'">'+esc(draft.code)+'</textarea><details><summary>Input for input()</summary><label for="python-stdin">One response per line</label><textarea id="python-stdin">'+esc(draft.stdin)+'</textarea></details><div class="actions"><button class="btn primary" id="python-run">Run Python</button><button class="btn" id="python-stop">Stop and reset session</button></div></section><section class="panel"><div class="sectionhead"><h2>Output</h2><span class="meta" role="status" id="python-status"></span></div><pre id="python-out" class="python-out"></pre><div id="python-plots"></div></section></div>';
}
function paintConsole(){
  if(!document.querySelector('#python-code'))return;
  const s=consoleSession;
  $('#python-run').disabled=s.busy;
  $('#python-stop').disabled=!s.worker;
  $('#python-status').textContent=(s.source && s.source!==$('#python-code').dataset.source?'Previous editor · ':'')+s.status;
  $('#python-out').textContent=s.lines.join('\n');
  const plots=$('#python-plots');
  if(plots.childElementCount>s.plots.length)plots.replaceChildren();
  for(let i=plots.childElementCount;i<s.plots.length;i++){
    const img=document.createElement('img');img.src='data:image/png;base64,'+s.plots[i];img.alt='Python plot '+(i+1);plots.append(img);
  }
}
function consoleFailed(msg,s=consoleSession){
  s.worker?.terminate();Object.assign(s,{worker:null,busy:false,status:'Session ended'});
  s.lines.push(msg);if(s===consoleSession)paintConsole();
}
function executeConsole(){
  const s=consoleSession;if(s.busy)return;
  const editor=$('#python-code');s.busy=true;s.source=editor.dataset.source;s.lines=[];s.plots=[];s.status='Starting…';paintConsole();
  try{
    if(!s.worker){
      s.worker=new Worker('python-worker.mjs',{type:'module'});
      s.worker.onerror=e=>consoleFailed(e.message||'Python could not start. Reload the site and try again.',s);
      s.worker.onmessage=({data:{type,value}})=>{
        if(type==='text')s.lines.push(value);
        if(type==='plot')s.plots.push(value);
        if(type==='status'||type==='done')s.status=value;
        if(type==='done')s.busy=false;
        if(s===consoleSession)paintConsole();
      };
    }
    s.worker.postMessage({code:editor.value,stdin:$('#python-stdin').value});
  }catch(error){consoleFailed(String(error));}
}
document.addEventListener('click',e=>{
  if(e.target.id==='python-run')executeConsole();
  if(e.target.id==='python-stop')consoleFailed('Session reset. The next run starts with fresh variables.');
});
document.addEventListener('input',e=>{
  if(e.target.id==='python-code'||e.target.id==='python-stdin'){
    const ed=$('#python-code');consoleDrafts.set(ed.dataset.source,{code:ed.value,stdin:$('#python-stdin').value});persistCode();
  }
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='python-code' && e.key==='Enter' && (e.ctrlKey||e.metaKey)){e.preventDefault();executeConsole();}
});
