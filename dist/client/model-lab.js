// Fix the split so a changed score reflects the learner's intervention.
const labOptions = {pattern:'linear',noise:0,k:3,leverage:false};
const labPatterns = {linear:'Straight line',curve:'Curved trend',steps:'Step changes'};
const labNames = ['Training mean','Linear regression','K-nearest neighbors'];
const labColors = ['#6e637c','#11644d','#995115'];
const labRound = n => Number(n.toFixed(2)).toString();
const labMean = items => items.reduce((a,b)=>a+b,0)/items.length;
function fitLab(o){
  const points=Array.from({length:20},(_,i)=>{
    const x=i+1;
    const signal=o.pattern==='linear'?4+2*x:o.pattern==='curve'?4+(x-10)**2/3:5+10*Math.floor((x-1)/6);
    const y=signal+o.noise*Math.sin(4*x)+(o.leverage&&x===20?30:0);
    return {x,y,test:x%4===3};
  });
  const train=points.filter(row=>!row.test), test=points.filter(row=>row.test);
  const mx=labMean(train.map(row=>row.x)), my=labMean(train.map(row=>row.y));
  const slope=train.reduce((sum,p)=>sum+(p.x-mx)*(p.y-my),0)/train.reduce((sum,p)=>sum+(p.x-mx)**2,0);
  const intercept=my-slope*mx;
  const predict=x=>[
    my,intercept+slope*x,
    labMean([...train].sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)||a.x-b.x).slice(0,o.k).map(row=>row.y))
  ];
  const scores=labNames.map((_,i)=>{
    const errors=test.map(row=>predict(row.x)[i]-row.y);
    return {mae:labMean(errors.map(Math.abs)),rmse:Math.sqrt(labMean(errors.map(n=>n*n)))};
  });
  return {points,train,test,slope,intercept,predict,scores};
}
function labChart(m){
  const xs=Array.from({length:191},(_,i)=>1+i/10);
  const ys=m.points.map(p=>p.y).concat(xs.flatMap(m.predict));
  const lo=10*Math.floor(Math.min(0,...ys)/10),hi=10*Math.ceil(Math.max(...ys)/10);
  const X=x=>45+(x-1)*545/19,Y=y=>222-(y-lo)*195/(hi-lo);
  const paths=labColors.map((c,i)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2.3" stroke-dasharray="'+['6 4','none','2 3'][i]+'" points="'+xs.map(x=>X(x)+','+Y(m.predict(x)[i])).join(' ')+'"/>').join('');
  const dots=m.points.map(p=>p.test?'<rect x="'+(X(p.x)-4)+'" y="'+(Y(p.y)-4)+'" width="8" height="8" fill="white" stroke="#152d38" stroke-width="2"/>':'<circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="3.3" fill="#152d38"/>').join('');
  const grid=Array.from({length:5},(_,i)=>{const y=lo+(hi-lo)*i/4;return '<path d="M45 '+Y(y)+'H590" stroke="#d8e3df"/><text x="37" y="'+(Y(y)+4)+'" text-anchor="end">'+labRound(y)+'</text>';}).join('');
  return '<svg class="model-chart" viewBox="0 0 620 260" role="img" aria-label="Observed training and test points with three fitted prediction curves"><text x="10" y="16">Target y</text>'+grid+paths+dots+'<text x="40" y="245">1</text><text x="550" y="245">20</text><text x="262" y="245">Feature x</text></svg>';
}
function labResults(){
  const m=fitLab(labOptions);
  const best=Math.min(...m.scores.map(s=>s.mae));
  const winners=labNames.filter((_,i)=>Math.abs(m.scores[i].mae-best)<1e-8);
  const rows=m.test.map(p=>'<tr><td>'+p.x+'</td><td>'+labRound(p.y)+'</td>'+m.predict(p.x).map(y=>'<td>'+labRound(y)+'</td>').join('')+'</tr>').join('');
  const p=m.test[0], y=m.predict(p.x)[1];
  return '<section class="panel"><h2>Predictions and observations</h2>'+labChart(m)+'<div class="plot-key">● Training row &nbsp; □ Test row</div><div class="plot-key">'+labNames.map((n,i)=>'<span style="color:'+labColors[i]+'">'+['– –','━━','····'][i]+' '+n+'</span>').join('')+'</div></section>'+
    '<section class="panel"><h2>Test scores</h2><p>'+winners.join(' and ')+' achieved the lowest mean absolute error ('+labRound(best)+') on these five test rows.</p><div class="lab-scroll"><table><thead><tr><th>Model</th><th>MAE</th><th>RMSE</th></tr></thead><tbody>'+m.scores.map((s,i)=>'<tr><th>'+labNames[i]+'</th><td>'+labRound(s.mae)+'</td><td>'+labRound(s.rmse)+'</td></tr>').join('')+'</tbody></table></div><details><summary>Trace one error</summary><p>At x = '+p.x+', linear regression predicts '+labRound(y)+' and the observed target is '+labRound(p.y)+'. The absolute difference is '+labRound(Math.abs(y-p.y))+'. MAE averages these differences across all five test rows. RMSE squares each error before averaging, then takes the square root.</p></details><details><summary>Inspect all five test predictions</summary><div class="lab-scroll"><table><thead><tr><th>x</th><th>Actual y</th>'+labNames.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div></details></section>'+
    '<section class="panel"><h2>How the models fitted these rows</h2><p><b>Training mean</b> predicts '+labRound(m.predict(1)[0])+' for every input. <b>Linear regression</b> fits ŷ = '+labRound(m.intercept)+' + ('+labRound(m.slope)+')x. <b>KNN</b> averages the targets of the '+labOptions.k+' closest training inputs, choosing the smaller x first when distances tie.</p><div class="actions"><a class="textlink" href="#lesson/linear">Linear regression notebook</a><a class="textlink" href="#lesson/k-nearest-neighbors">KNN notebook</a></div></section>';
}
function modelLab(){
  return pagehead('Model comparison lab','Fit three regression models to the same 15 training rows and compare their predictions on five held-out rows.')+
    '<div class="stack"><section class="panel"><h2>Build an experiment</h2><div class="lab-inputs"><label>Data pattern<select id="lab-pattern">'+Object.entries(labPatterns).map(([key,title])=>'<option value="'+key+'" '+(key===labOptions.pattern?'selected':'')+'>'+title+'</option>').join('')+'</select></label><label>Noise amplitude <output id="lab-noise-number">'+labOptions.noise+'</output><input type="range" id="lab-noise" min="0" max="10" value="'+labOptions.noise+'"></label><label>Neighbors (k) <output id="lab-k-number">'+labOptions.k+'</output><input type="range" id="lab-k" min="1" max="9" value="'+labOptions.k+'"></label></div><label class="lab-check"><input id="lab-outlier" type="checkbox" '+(labOptions.leverage?'checked':'')+'> Raise the last training target by 30</label><p>Try the straight line with zero noise. Predict which model will win, then switch to the curved trend and check again.</p></section><div id="lab-results" class="stack">'+labResults()+'</div></div>';
}
document.addEventListener('input',event=>{
  const el=event.target;
  if(!['lab-pattern','lab-noise','lab-k','lab-outlier'].includes(el.id))return;
  labOptions.pattern=document.querySelector('#lab-pattern').value;
  labOptions.noise=Number(document.querySelector('#lab-noise').value);
  labOptions.k=Number(document.querySelector('#lab-k').value);
  labOptions.leverage=document.querySelector('#lab-outlier').checked;
  document.querySelector('#lab-noise-number').textContent=labOptions.noise;
  document.querySelector('#lab-k-number').textContent=labOptions.k;
  document.querySelector('#lab-results').innerHTML=labResults();
});
