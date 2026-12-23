const plotExamples={
  'iris-3d':{title:'Iris flowers in 3D',code:`from sklearn.datasets import load_iris
import matplotlib.pyplot as plt

iris = load_iris()
X, species = iris.data, iris.target
fig = plt.figure()
ax = fig.add_subplot(projection="3d")
for label, name in enumerate(iris.target_names):
    rows = X[species == label]
    ax.scatter(rows[:, 0], rows[:, 2], rows[:, 3], label=name)
ax.set(xlabel=iris.feature_names[0], ylabel=iris.feature_names[2],
       zlabel=iris.feature_names[3])
ax.view_init(elev=25, azim=45)  # Change azim and run to rotate
ax.legend()
plt.show()`},
  'residual-plot':{title:'Inspect regression residuals',code:`import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression
hours = np.arange(1, 9).reshape(-1, 1)
scores = np.array([45, 51, 55, 54, 68, 73, 75, 81])
pred = LinearRegression().fit(hours, scores).predict(hours)
plt.scatter(pred, scores - pred)
plt.axhline(0, color="black")
plt.xlabel("Predicted score")
plt.ylabel("Residual (actual − predicted)")
plt.show()`},
  'loss-surface':{title:'Explore a 3D loss surface',code:`import numpy as np
import matplotlib.pyplot as plt
w, b = np.meshgrid(np.linspace(-1, 5, 45), np.linspace(-3, 3, 45))
# For x = [-1, 1] and y = [-2, 2], MSE simplifies to:
loss = (w - 2)**2 + b**2
ax = plt.figure().add_subplot(projection="3d")
ax.plot_surface(w, b, loss, cmap="viridis")
ax.set(xlabel="Slope w", ylabel="Intercept b", zlabel="Mean squared error")
ax.view_init(28, -50)
plt.show()`}
};
function visualsPage(){
 return pagehead('Visualization studio','Explore a loss surface, then run a chart in its own editable Python session.')+
 '<section class="panel notebook"><h2>Find the lowest loss</h2><p>Two training rows have (x, y) values of (−1, −2) and (1, 2). The surface shows the mean squared error for each slope and intercept. Move the orange point and rotate the surface to find the best fit.</p><canvas id="loss-canvas" width="700" height="340" aria-label="3D loss surface for slope and intercept"></canvas><div class="lab-inputs">'+[['slope','Slope w',-1,5,0,.25],['bias','Intercept b',-3,3,1,.25],['rotation','View angle',0,360,35,1]].map(([id,label,min,max,val,step])=>'<label>'+label+' <output id="'+id+'-val"></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'" step="'+step+'"></label>').join('')+'</div><p id="loss-readout" class="formula"></p></section><div class="cards">'+Object.entries(plotExamples).map(([id,p])=>'<a class="card" href="#python/'+id+'"><h3>'+p.title+'</h3><span class="textlink">Open Python session</span></a>').join('')+'</div>';
}
function drawLoss(){
 const canvas=$('#loss-canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d'),a=Number($('#rotation').value)*Math.PI/180;
 const w=Number($('#slope').value),b=Number($('#bias').value);
 for(const id of ['slope','bias','rotation'])$('#'+id+'-val').value=$('#'+id).value;
 function project(x,y,z){const u=x-2;return [350+55*(u*Math.cos(a)-y*Math.sin(a)),220+19*(u*Math.sin(a)+y*Math.cos(a))-7*z];}
 const loss=(x,y)=>(x-2)**2+y*y;ctx.clearRect(0,0,700,340);
 for(let i=0;i<=16;i++)for(let d=0;d<2;d++){
   ctx.beginPath();ctx.strokeStyle=d?'#369c83':'#8ab9b0';
   for(let j=0;j<=32;j++){const x=-1+6*(d?i/16:j/32),y=-3+6*(d?j/32:i/16);const p=project(x,y,loss(x,y));if(j)ctx.lineTo(...p);else ctx.moveTo(...p);}ctx.stroke();
 }
 const [x,y]=project(w,b,loss(w,b));ctx.beginPath();ctx.arc(x,y,7,0,2*Math.PI);ctx.fillStyle='#bf5415';ctx.fill();
 ctx.font='17px system-ui';ctx.fillStyle='#162e28';ctx.fillText('w = '+w+', b = '+b,x+9,y-9);
 $('#loss-readout').textContent='MSE = ('+w+' − 2)² + ('+b+')² = '+loss(w,b)+'. Predicted y values: '+(b-w)+' and '+(b+w)+'.';
}
document.addEventListener('input',e=>{if(['slope','bias','rotation'].includes(e.target.id))drawLoss();});
const threads=new Map();
function tutorPanel(context){
 if(!learner)return '<section class="panel tutor"><h2>Ask Gemini</h2><p>Sign in to ask questions about this lesson or your Python code.</p><a class="btn primary" target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent('/'+location.hash)+'">Log in / Sign up with ChatGPT</a></section>';
 const thread=threads.get(context)||{messages:[],busy:false,error:''};threads.set(context,thread);
 return '<section class="panel tutor" data-context="'+esc(context)+'"><h2>Ask Gemini</h2><div class="tutor-chat">'+thread.messages.map(m=>'<article><strong>'+(m.role==='user'?'You':'Gemini')+'</strong><p>'+esc(m.text)+'</p></article>').join('')+'</div><form class="ask-form"><label>What would you like to understand?<textarea required maxlength="4000" name="question" placeholder="Explain this output step by step…"></textarea></label>'+(context.startsWith('python/')?'<label class="lab-check"><input type="checkbox" name="include"> Include my current code and text output</label>':'')+'<button class="btn primary" '+(thread.busy?'disabled':'')+'>'+(thread.busy?'Thinking…':'Ask Gemini')+'</button><p role="status">'+esc(thread.error)+'</p></form></section>';
}
document.addEventListener('submit',async event=>{
 if(!event.target.matches('.ask-form'))return;
 event.preventDefault();
 const form=event.target, panel=form.closest('.tutor'), scope=panel.dataset.context,t=threads.get(scope),q=form.elements.question.value.trim();
 if(!q||t.busy)return;
 const l=lessons.find(x=>x.id===scope.split('/')[1]);
 let context=l?[l.title,l.explanation,l.formula,l.example,l.question].join('\n'):scope;
 if(form.elements.include?.checked)context+='\nPython:\n'+$('#python-code').value.slice(0,6000)+'\nOutput:\n'+$('#python-out').textContent.slice(-2500);
 const history=t.messages.slice(-6);t.busy=true;t.error='';form.querySelector('button').disabled=true;form.querySelector('button').textContent='Thinking…';
 try{
 const r=await fetch('/api/tutor',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:q,context,history})});
 const data=await r.json();if(!r.ok||!data.answer)throw Error(data.error||'Gemini did not return an answer.');
 t.messages.push({role:'user',text:q},{role:'model',text:data.answer});
 }catch(err){t.error=err.message;}
 finally{t.busy=false;const active=document.querySelector('.tutor');if(active?.dataset.context===scope){active.outerHTML=tutorPanel(scope);if(t.error)document.querySelector('.ask-form textarea').value=q;}}
});
function pastPage(){return pagehead('Practice history','Review your submitted answers, the correct result, and the calculation.')+'<div class="stack">'+(state.attempts.slice().reverse().map(a=>{
 const l=lessons.find(x=>x.id===a.id);if(!l)return '';
 return '<section class="panel"><span class="meta">'+esc(new Date(a.date).toLocaleString())+' · '+(a.correct?'Correct':'Needs review')+'</span><h3>'+esc(l.title)+'</h3>'+(a.question?'<p>'+esc(a.question)+'</p><p>Your answer: '+esc(a.response)+' · Correct answer: '+esc(a.answer)+'</p><p>'+esc(a.steps)+'</p>':'<p>Earlier attempt. Only the result was recorded.</p>')+'<a class="textlink" href="'+lessonHref(l)+'">Open notebook</a></section>';
 }).join('')||'<p>No submissions yet. <a class="textlink" href="#practice">Start practicing</a></p>')+'</div>';}
