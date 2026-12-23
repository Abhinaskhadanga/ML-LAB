// Numeric variants return a prompt, expected value, and arithmetic walkthrough.
const drills = {
  linear: n => [`A line has intercept 2 and slope 3. What does it predict at x = ${n}?`, 2+3*n, `2 + 3 × ${n}`],
  'gradient-descent': n => [`At w = ${n}, the slope is 4. With learning rate 0.25, what is the next weight?`, n-1, `${n} − 0.25 × 4`],
  'xgboost-extreme-gradient-boosting': n => [`One leaf has gradient sum −${2*n}, Hessian sum 3, and λ = 1. What is its weight without L1 regularization?`, n/2, `−(−${2*n}) / (3 + 1)`],
  kmeans: n => [`Two points in one cluster are (${n}, 2) and (${n+4}, 8). What is the new center’s first coordinate?`, n+2, `(${n} + ${n+4}) / 2`],
  metrics: n => [`A classifier finds ${n} of 20 actual positives. What is recall as a decimal?`, n/20, `${n} / 20`],
  numpy: n => [`How many elements are in a NumPy array of shape (2, ${n}, 3)?`, 6*n, `2 × ${n} × 3`],
  nulls: n => [`For [${n}, missing, ${n+2}, ${n+10}], what value does median imputation use?`, n+2, `Sort the three observed values. The middle one is ${n+2}`],
  outliers: n => [`Q₁ is ${n} and Q₃ is ${n+4}. What is the upper IQR fence?`, n+10, `${n+4} + 1.5 × 4`],
  'mean-squared-error': n => [`Two prediction errors are 0 and ${n}. What is the mean squared error?`, n*n/2, `(0² + ${n}²) / 2`],
  'gradient-boosting': n => [`The current prediction is ${n}. A new tree predicts 6 with learning rate 0.5. What is the updated prediction?`, n+3, `${n} + 0.5 × 6`],
  'vectors-and-dot-products': n => [`Features are [${n}, 3] with weights [2, 4]. What is the dot product?`, 2*n+12, `2 × ${n} + 4 × 3`],
  'empirical-probability': n => [`You observe ${n} late deliveries in 20 trials. What is the empirical probability of a late delivery?`, n/20, `${n} / 20`]
};
const revisionDay = 86400000;
function reviewPriority(l, now) {
  const prior=state.attempts.filter(a=>a.id===l.id);
  const last=prior.at(-1);
  if(!last) return state.weak[l.id]?0:state.done[l.id]?2:3;
  if(!last.correct)return 0;
  let streak=0;
  for(let i=prior.length-1;i>=0 && prior[i].correct;i--)streak++;
  const gap=[1,3,7,14][Math.min(streak-1,3)];
  return now-Date.parse(last.date)>=gap*revisionDay?1:4;
}
function beginRound(){
  const now=Date.now();
  const ordered=lessons.map(l=>({l,priority:reviewPriority(l,now),tie:Math.random()}))
    .sort((a,b)=>a.priority-b.priority||a.tie-b.tie).slice(0,5);
  state.round={index:0,cards:ordered.map(({l,priority})=>{
    const n=1+Math.floor(Math.random()*12);
    const [prompt,answer,steps]=drills[l.id]?.(n)??[l.question,Number(l.answer),l.hint];
    return {id:l.id,prompt,answer,steps,reason:['Needs another try','Due for recall','Previously completed','Explore a topic','Extra practice'][priority],response:null};
  })};
  save();
}
function revisionPage(){
  const head=pagehead('Revision room','Practice five topics in one short session. Missed answers come first, followed by topics due for recall.');
  const r=state.round;
  if(!r)return head+'<section class="panel notebook"><h2>Your next five questions</h2><p>Answer from memory, then check the calculation. Correct answers return for scheduled review after 1, 3, 7, and eventually 14 days of successful recall.</p><button class="btn primary" id="start-round">Start revision</button></section>';
  if(r.index>=r.cards.length){
    const hits=r.cards.filter(c=>c.response===c.answer).length;
    return head+'<section class="panel notebook"><h2>Round complete · '+hits+' / '+r.cards.length+'</h2><p>Open a lesson to revisit its example.</p>'+r.cards.map(c=>{const l=lessons.find(x=>x.id===c.id);return '<a class="pathrow" href="'+lessonHref(l)+'"><strong>'+l.title+'</strong><span class="tag">'+(c.response===c.answer?'Correct':'Review')+'</span></a>';}).join('')+'<div class="actions"><button id="start-round" class="btn primary">Start another round</button></div></section>';
  }
  const c=r.cards[r.index], l=lessons.find(x=>x.id===c.id);
  const answered=c.response!==null;
  return head+'<section class="panel notebook"><div class="sectionhead"><span class="meta">Question '+(r.index+1)+' of '+r.cards.length+'</span><span class="tag">'+c.reason+'</span></div><h2>'+l.title+'</h2><div class="problem-grid"><div><p>'+esc(c.prompt)+'</p>'+
    (answered?'<div class="formula body"><strong>'+(c.response===c.answer?'Correct':'Review the calculation')+'</strong><br>Your answer: '+c.response+'<br>'+esc(c.steps)+'<br>Answer: '+c.answer+'</div><div class="actions"><button class="btn primary" id="next-review">'+(r.index===r.cards.length-1?'See results':'Next question')+'</button></div>':'<form id="revision-answer" class="field"><label for="rev-number">Your answer</label><input required id="rev-number" type="number" step="any"><div class="actions"><button class="btn primary">Check answer</button></div></form>')+
    '<div class="actions"><a class="textlink" href="'+lessonHref(l)+'">Revisit notebook</a></div></div>'+videoCard(l)+'</div></section>';
}
document.addEventListener('click',event=>{
  if(event.target.id==='start-round'){beginRound();render(true);}
  if(event.target.id==='next-review' && state.round.cards[state.round.index]?.response!=null){state.round.index++;save();render(true);}
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='revision-answer')return;
  event.preventDefault();
  const c=state.round.cards[state.round.index];
  if(c.response!==null)return;
  const value=document.querySelector('#rev-number').valueAsNumber;
  if(!Number.isFinite(value))return;
  c.response=value;
  const correct=value===c.answer;
  state.attempts.push({id:c.id,correct,question:c.prompt,response:value,answer:c.answer,steps:c.steps,date:new Date().toISOString()});
  if(!correct)state.weak[c.id]=true;
  if(correct)state.round.index++;
  save();render();
});
