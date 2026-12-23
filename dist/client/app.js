const $ = s => document.querySelector(s);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key = learnerKey('ml-lab-study-v1');
const empty = () => ({done:{}, weak:{}, notes:{}, attempts:[], history:[], last:''});
let state = empty();
try { state = {...state, ...JSON.parse(localStorage.getItem(key) || '{}')}; } catch {}
let level = 'guided', practiceTopic = '';
const titles = {past:'Practice history',visuals:'Visualization studio',tutor:'Ask Gemini',python:'Python console',models:'Model lab',revision:'Revision room',dashboard:'Dashboard',lessons:'Lessons',practice:'Practice',notes:'Saved notes',progress:'Progress'};
const icons = ['▧','⌁','◈','▥','⌘','∇','♧','◉','⊞','◎'];
const shades = ['','lilac','blue','amber'];
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { alert('Browser storage is unavailable. Changes will only last until this page closes.'); }
}
const lessonHref = l => '#lesson/' + l.id;
const completed = () => Object.values(state.done).filter(Boolean).length;
const weakCount = () => Object.values(state.weak).filter(Boolean).length;
const noteCount = () => Object.values(state.notes).filter(Boolean).length;
const route = () => (location.hash.slice(1) || 'dashboard').split('/');
const pagehead = (title,desc) => '<div class="pagehead"><h1>'+title+'</h1><p>'+desc+'</p></div>';
const tag = l => state.done[l.id] ? '<span class="tag done">Completed</span>' : '<span class="tag">Open lesson</span>';
const icon = (value,i) => '<span class="icon '+shades[i%4]+'">'+value+'</span>';
const stats = () => '<div class="stats">'+[
  ['✓',completed()+'/'+lessons.length,'Topics completed'],['◇',state.attempts.length,'Practice attempts'],['⚑',weakCount(),'Weak areas'],['▱',noteCount(),'Saved notes']
].map(([glyph,num,label],i)=>'<div class="stat">'+icon(glyph,i)+'<strong>'+num+'</strong><small>'+label+'</small></div>').join('')+'</div>';

function curriculumLinks() {
  $('#curriculum').innerHTML = '<div class="navlabel">CURRICULUM</div>'+groups.map((g,i)=>'<a href="#lessons/'+i+'"><i>'+icons[i]+'</i> '+g+'</a>').join('');
}
function dashboard() {
  const next = lessons.find(l=>l.id===state.last && !state.done[l.id]) || lessons.find(l=>!state.done[l.id]) || lessons[0];
  return '<section class="hero"><svg viewBox="0 0 500 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="grid" width="29" height="29" patternUnits="userSpaceOnUse"><path d="M29 0H0V29" fill="none" stroke="#76b39b" stroke-opacity=".22"/></pattern></defs><path fill="url(#grid)" d="M0 0H500V250H0z"/><g fill="none" stroke="#76c3a4" stroke-width="2"><path opacity=".4" d="M50 205C150 218 141 91 242 113S365 75 462 27"/><path opacity=".65" d="M69 230C168 215 190 166 272 169S391 110 479 119"/><path opacity=".34" d="M117 101C186 61 215 159 317 87S420 50 479 59"/></g><g fill="#99f2ce"><circle cx="126" cy="179" r="4"/><circle cx="242" cy="113" r="6"/><circle cx="272" cy="169" r="5"/><circle cx="317" cy="87" r="4"/><circle cx="401" cy="67" r="4"/><circle cx="462" cy="27" r="5"/><circle cx="415" cy="128" r="4"/></g></svg><div><div class="eyebrow">Machine learning study lab</div><h1>Welcome to ML Lab.</h1><p>Work through a concept, read the Python output, and test your understanding one topic at a time.</p><div class="actions"><a class="btn primary" href="'+lessonHref(next)+'">'+(state.last?'Continue learning':'Start learning')+'</a><a class="btn secondary" href="#revision">Five-question revision</a><a class="btn secondary" href="#models">Compare models</a></div></div></section>'+stats()+
  '<div class="dashgrid"><section class="panel"><div class="sectionhead"><h2>Learning path</h2><a href="#lessons">All lessons</a></div>'+groups.map((g,i)=>{
    const list = lessons.filter(l=>l.group===i);
    return '<a class="pathrow" href="#lessons/'+i+'">'+icon(icons[i],i)+'<div><strong>'+g+'</strong><small class="meta">'+list.length+(list.length===1?' lesson':' lessons')+'</small></div><span class="tag">'+list.filter(l=>state.done[l.id]).length+'/'+list.length+'</span></a>';
  }).join('')+'</section><div><section class="panel"><div class="eyebrow">Up next</div><h2>'+next.title+'</h2><p>'+next.summary+'</p><div class="actions"><a class="btn" href="'+lessonHref(next)+'">Open notebook</a></div></section><section class="panel" style="margin-top:14px"><h2>Review queue</h2>'+weakList()+'</section></div></div>';
}
function weakList() {
  const list = lessons.filter(l=>state.weak[l.id]);
  return list.length ? list.map(l=>'<a class="pathrow textlink" href="'+lessonHref(l)+'">'+l.title+'</a>').join('') : '<p>Missed practice answers appear here. You can also flag a lesson for review.</p>';
}
function lessonList(filter) {
  return pagehead('Lesson library','Study each topic with a worked example, Python code, and a quick exercise.')+
    '<div class="toolbar"><select id="group" aria-label="Filter lessons by category"><option value="all">All categories</option>'+groups.map((g,i)=>'<option value="'+i+'"'+(filter===String(i)?' selected':'')+'>'+g+'</option>').join('')+'</select></div>'+
    '<div class="cards">'+lessons.filter(l=>filter==='all'||String(l.group)===filter).map(l=>'<a class="card" href="'+lessonHref(l)+'">'+icon(icons[l.group],l.group)+'<span class="meta">'+groups[l.group]+'</span><h3>'+l.title+'</h3><p>'+l.summary+'</p>'+tag(l)+'</a>').join('')+'</div>';
}
function exercise(l) {
  return '<div class="problem-grid"><div>'+questionForm(l)+'<details><summary>Reveal worked answer</summary><p>'+l.hint+' Answer: <strong>'+l.answer+'</strong></p></details></div>'+videoCard(l)+'</div>'+experimentPanel(l);
}
function questionForm(l) {
  return '<div class="field"><strong>'+l.question+'</strong></div><details><summary>Show steps</summary><ol><li>'+l.hint+'</li><li>Enter the result as a number and check your answer.</li></ol></details><form id="check" data-id="'+l.id+'"><div class="field"><label for="answer">Your answer</label><div class="inline"><input id="answer" inputmode="decimal" required autocomplete="off"><button class="btn primary">Check answer</button></div></div></form><div id="feedback" class="feedback" role="status"></div>';
}
function notebook(l) {
  return '<article class="notebook"><div class="eyebrow">'+groups[l.group]+'</div>'+pagehead(l.title,l.summary)+
  '<div class="actions"><button class="btn primary" id="complete">'+(state.done[l.id]?'Undo completion':'Mark complete')+'</button><button class="btn" id="weak">'+(state.weak[l.id]?'Remove review flag':'Flag for review')+'</button></div>'+
  '<div class="stack"><section class="panel"><h3>Concept</h3><p>'+l.explanation+'</p></section><section class="panel"><h3>Formula</h3><div class="formula body">'+l.formula+'</div><p>'+l.example+'</p><p class="mapping"><strong>Feature-name mapping</strong><br>'+l.mapping+'</p></section>'+
  '<section class="panel"><h3>Python code cell</h3><div class="cell body"><div class="cellhead"><span>Python</span><a class="run-cell" href="#python/'+l.id+'">Open in Python console</a><button id="copy">Copy code</button></div><pre><code>'+esc(l.code)+'</code></pre></div><h3 style="margin-top:14px">Expected output</h3><div class="output body"><pre>'+esc(l.output)+'</pre></div></section>'+
  '<section class="panel"><h3>Guided exercise</h3>'+exercise(l)+'</section><section class="panel"><h3>Interview revision</h3><p>'+l.interview+'</p><details><summary>Review the key point</summary><p>'+l.review+'</p></details></section>'+
  '<section class="panel"><form id="note"><label for="note-text">Your study notes</label><textarea id="note-text" placeholder="Write what you want to remember…">'+esc(state.notes[l.id]||'')+'</textarea><div class="actions"><button class="btn primary">Save note</button></div><p id="note-feedback" role="status"></p></form></section></div></article>';
}
function practice() {
  const l = lessons.find(x=>x.id===practiceTopic) || lessons.find(x=>state.weak[x.id]) || lessons[0];
  return pagehead('Practice room','Build confidence with guided calculations, then explain your reasoning in interview mode.')+
    '<div class="toolbar"><select id="practice-topic" aria-label="Practice topic">'+lessons.map(x=>'<option value="'+x.id+'"'+(x===l?' selected':'')+'>'+x.title+'</option>').join('')+'</select><select id="level" aria-label="Practice level"><option value="guided">Guided practice</option><option value="interview"'+(level==='interview'?' selected':'')+'>Interview revision</option></select></div>'+
    '<div class="stack notebook"><section class="panel"><h2>'+l.title+'</h2>'+(level==='guided'?exercise(l):'<p>'+l.interview+'</p><div class="field"><label for="reflection">Draft an answer</label><textarea id="reflection" placeholder="Explain it in your own words…"></textarea></div><details><summary>Compare with the key point</summary><p>'+l.review+'</p></details><div class="actions"><button class="btn" id="review-practice" data-id="'+l.id+'">'+(state.weak[l.id]?'Remove review flag':'Flag for review')+'</button></div>'+videoCard(l))+'<div class="actions"><a class="textlink" href="'+lessonHref(l)+'">Open lesson</a><button class="btn" id="next-practice" data-id="'+l.id+'">Next topic</button></div></section></div>';
}
function progressPage() {
  const correct = state.attempts.filter(a=>a.correct).length;
  const entries = state.history.slice(-14);
  return pagehead('Study progress','Review completion, practice accuracy, and topics that need another pass.')+stats()+
    '<div class="dashgrid"><section class="panel"><h2>Completion over time</h2><p>'+completed()+' of '+lessons.length+' topics complete</p><progress aria-label="Total topic completion" value="'+completed()+'" max="'+lessons.length+'"></progress>'+
    (entries.length?'<div class="history">'+entries.map(h=>'<div><time>'+esc(h.date)+'</time><progress aria-label="Completion on '+esc(h.date)+'" max="'+lessons.length+'" value="'+h.count+'"></progress><strong>'+h.count+'</strong></div>').join('')+'</div>':'<p>Mark a lesson complete to start your history.</p>')+
    '</section><section class="panel"><h2>Practice accuracy</h2><p>'+correct+' correct out of '+state.attempts.length+' attempts'+(state.attempts.length?' · '+Math.round(correct/state.attempts.length*100)+'%':'')+'</p><h2 style="margin-top:18px">Weak areas</h2>'+weakList()+'</section></div><p class="meta">Progress and notes are saved in this browser.</p>';
}
function notesPage() {
  const list = lessons.filter(l=>state.notes[l.id]);
  return pagehead('Saved notes','Open a notebook to edit its notes. Save an empty note to remove it.')+
    '<div class="stack notebook">'+(list.length?list.map(l=>'<section class="panel"><a class="textlink" href="'+lessonHref(l)+'">'+l.title+'</a><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(state.notes[l.id])+'</p></section>').join(''):'<p>No notes yet. You can save a note at the bottom of any lesson.</p><div><a class="btn primary" href="#lessons">Browse lessons</a></div>')+'</div>';
}
function render(scroll = false) {
  const [page,param] = route();
  const l = page==='lesson' && lessons.find(x=>x.id===param);
  if(l && state.last!==l.id){state.last=l.id;save();}
  $('#crumb').textContent = l ? l.title : titles[page] || titles.dashboard;
  document.querySelectorAll('nav a').forEach(a=>{
    const active = a.getAttribute('href')===location.hash || a.dataset.page===(page==='lesson'?'lessons':page);
    a.classList.toggle('selected',active);
    if(active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  $('#main').innerHTML = l?notebook(l)+tutorPanel('lesson/'+l.id):page==='visuals'?visualsPage():page==='past'?pastPage():page==='tutor'?tutorPanel('general'):page==='python'?pythonPage(param)+tutorPanel('python/'+(param||'scratch')):page==='models'?modelLab():page==='revision'?revisionPage():page==='lessons'?lessonList(param??'all'):page==='practice'?practice():page==='notes'?notesPage():page==='progress'?progressPage():dashboard();
  if(page==='visuals')drawLoss();
  if(page==='python')paintConsole();
  if(scroll) window.scrollTo(0,0);
}
function menu(open){ document.body.classList.toggle('menu',open); $('#toggle').setAttribute('aria-expanded',open); }
window.addEventListener('hashchange',()=>{menu(false);render(true);});
$('#toggle').onclick=()=>menu(!document.body.classList.contains('menu'));
const finder=$('#finder'), query=$('#query');
function search() {
  const q=query.value.trim().toLowerCase();
  const matches=lessons.filter(l=>(l.title+' '+l.summary+' '+groups[l.group]).toLowerCase().includes(q));
  $('#results').innerHTML=matches.length?matches.map(l=>'<a href="'+lessonHref(l)+'">'+l.title+'</a>').join(''):'<p class="empty">No matching lessons.</p>';
}
function openSearch(){finder.showModal();query.value='';search();query.focus();}
$('#search').onclick=openSearch;
query.oninput=search;
$('#results').onclick=e=>{if(e.target.closest('a'))finder.close();};
document.addEventListener('keydown',e=>{
  if(e.key==='/' && !finder.open && !e.target.matches('input,textarea,select,[contenteditable]')){e.preventDefault();openSearch();}
  if(e.key==='Escape')menu(false);
});
$('#main').addEventListener('click',async e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const l=lessons.find(x=>x.id===route()[1]);
  if(button.id==='complete'){
    state.done[l.id]=!state.done[l.id];
    const date=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const point={date,count:completed()};
    if(state.history.at(-1)?.date===date)state.history[state.history.length-1]=point;else state.history.push(point);
    save();button.textContent=state.done[l.id]?'Undo completion':'Mark complete';
  }
  if(button.id==='weak'||button.id==='review-practice'){
    const id=l?.id||button.dataset.id;
    state.weak[id]=!state.weak[id];save();
    button.textContent=state.weak[id]?'Remove review flag':'Flag for review';
  }
  if(button.id==='copy'){
    try{await navigator.clipboard.writeText(l.code);button.textContent='Copied';}
    catch{button.textContent='Select the code to copy';}
  }
  if(button.id==='next-practice'){
    practiceTopic=lessons[(lessons.findIndex(x=>x.id===button.dataset.id)+1)%lessons.length].id;render();
  }
});
$('#main').addEventListener('change',e=>{
  if(e.target.id==='group'){const group=e.target.value;location.hash=group==='all'?'lessons':'lessons/'+group;}
  if(e.target.id==='level'){level=e.target.value;practiceTopic=$('#practice-topic').value;render();}
  if(e.target.id==='practice-topic'){practiceTopic=e.target.value;render();}
});
$('#main').addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='note'){
    const id=route()[1];state.notes[id]=$('#note-text').value.trim();save();
    $('#note-feedback').textContent=state.notes[id]?'Note saved.':'Note cleared.';
  }
  if(e.target.id==='check'){
    const l=lessons.find(x=>x.id===e.target.dataset.id);
    const input=$('#answer').value.trim().replace('−','-');
    const value=Number(input);
    const feedback=$('#feedback');
    if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)||!Number.isFinite(value)){
      feedback.className='feedback bad';feedback.textContent='Enter a number, such as 0.5 or 12.';return;
    }
    const correct=Math.abs(value-Number(l.answer))<1e-9;
    state.attempts.push({id:l.id,correct,question:l.question,response:input,answer:l.answer,steps:l.hint,date:new Date().toISOString()});
    if(!correct){
      state.weak[l.id]=true;
      const flag = $('#weak');
      if(flag)flag.textContent='Remove review flag';
    }
    save();
    if(correct){
      const next=lessons[(lessons.indexOf(l)+1)%lessons.length];
      practiceTopic=next.id;
      if(route()[0]!=='practice')location.hash='practice';
      render(true);
      requestAnimationFrame(()=>{const notice=document.createElement('p');notice.className='formula';notice.innerHTML='Correct. Your answer is saved in <a class="textlink" href="#past">practice history</a>. Next question below.';document.querySelector('#main').prepend(notice);});
      return;
    }
    feedback.className=correct?'feedback':'feedback bad';
    feedback.textContent=correct?'Correct. '+l.hint:'Try again. '+l.hint+' This topic is now flagged for review.';
  }
});
curriculumLinks();render();
