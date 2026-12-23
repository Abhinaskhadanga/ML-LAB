// Video IDs were checked against the publisher's listings. Related material is labeled explicitly.
const channel = 'https://www.youtube.com/@decodeAiML';
const resources = [
  ['CEsH-iSlwXQ','Gradient descent in machine learning','Follow the loss from a prediction to the next parameter update.',['gradient-descent','linear','logistic','mean-squared-error','binary-cross-entropy']],
  ['hRca9rBTIJY','Introduction to optimization and gradient descent','Follow the sign of the gradient and the size of each step.',['mini-batch-sgd-and-momentum','gradient-descent','partial-derivatives']],
  ['SzIPm9NdiFE','Introduction to decision trees','Look for how a split changes the mixture of classes.',['trees','entropy-and-information-gain']],
  ['4j43GParlVY','Decision trees with Scikit-learn','Connect the input columns to a tree fitted in Python.',['trees','sklearn']],
  ['SP4Do-SIGsA','Principal component analysis using SVD and EVD','Compare the variance kept by each component.',['principal-component-analysis']],
  ['0MMBOZQNrFk','Introduction to probability','Identify the possible outcomes before counting an event.',['probability-and-bayes-rule','empirical-probability']],
  ['J3eaZnSXu0A','Statistics and probability in ML','Identify which statistics describe the input data.',['sample-variance','preprocess','outliers']],
  ['yFV0R3kAwb4','Introduction to evaluation metrics','Think about which type of model error matters for the task.',['metrics','model-monitoring-and-drift','roc-precision-recall-and-calibration']],
  ['6l35SnobuW0','Confusion matrix','Identify actual positives, then count the correctly detected cases.',['confusion-matrix-and-f1-score','metrics','class-imbalance-and-resampling']],
  ['ooZfOjwIZP4','Classical machine learning roadmap','Locate the model family in the broader learning path.',['learning-paradigms']]
];
function videoCard(l){
  let matches=resources.filter(r=>r[3].includes(l.id));
  let label='Topic video';
  if(!matches.length){
    label='Background video';
    const byGroup=[6,9,9,7,3,1,2,7,1,9];
    matches=[resources[byGroup[l.group]??9]];
  }
  return '<aside class="reference"><h4>Video reference</h4>'+matches.map(([id,title,cue])=>'<small>'+label+' · Decode AiML</small><a class="watch" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'">▷ '+title+'</a><p>'+cue+'</p>').join('')+'<a class="textlink" target="_blank" rel="noopener" href="'+channel+'/search?query='+encodeURIComponent(l.title)+'">Find more on this topic</a></aside>';
}
const extraLessons = [
['mean-squared-error',3,'Mean squared error','Measure average squared prediction error. Squaring gives large errors more influence.','MSE = Σ(actual − predicted)² / n','Actual values are [4, 8] and predictions are [3, 5]. The errors are 1 and 3, so MSE is (1 + 9)/2 = 5.','actual → observed target; predicted → model estimate','actual, predicted = [4, 8], [3, 5]\nprint(sum((a-p)**2 for a,p in zip(actual,predicted))/2)','5.0','If the predictions change to [4, 6], what is the MSE?','The errors are 0 and 2. Square each and average them.','2','Why is RMSE easier to interpret?','Taking the square root restores the original units of the target.'],
['binary-cross-entropy',3,'Binary cross-entropy','Score a probability prediction using the probability assigned to the observed class.','loss = −ln(p) for y = 1, or −ln(1 − p) for y = 0','With y = 1 and p = 0.8, loss is −ln(0.8), about 0.223.','y → actual label; p → predicted probability of class 1','from math import log\nprint(round(-log(0.8), 3))','0.223','For y = 0 and p = 0.2, give the loss to three decimal places.','The model assigns 0.8 probability to the observed class.','0.223','Why are confident mistakes penalized strongly?','As the probability assigned to the actual outcome approaches zero, its negative logarithm grows without bound.'],
['partial-derivatives',5,'Partial derivatives','Change one weight while treating the other weights as constants.','L(a,b) = a² + 3b² · ∂L/∂a = 2a · ∂L/∂b = 6b','At a = 2 and b = 1 the gradient vector is [4, 6].','a, b → model parameters; gradient entries follow parameter order','a, b = 2, 1\nprint([2*a, 6*b])','[4, 6]','If b becomes 2, what is the partial derivative with respect to b?','Multiply b by 6.','12','How is a gradient used during training?','Each component tells the optimizer how the loss changes locally along its parameter direction.'],
['entropy-and-information-gain',1,'Entropy and information gain','Entropy measures uncertainty in class labels. A useful split reduces the weighted uncertainty of its children.','gain = parent entropy − weighted child entropy','An evenly balanced binary parent has entropy 1 bit. If both children are pure, the gain is 1 bit.','class proportions → entropy in bits','from math import log2\nprint(-sum(p*log2(p) for p in [0.5, 0.5]))','1.0','If the weighted child entropy is 0.25 bits and the parent entropy is 1 bit, what is the gain?','Subtract child uncertainty from parent uncertainty.','0.75','Why weight child entropies?','A child containing many examples must count more toward the uncertainty remaining after the split.'],
['empirical-probability',5,'Empirical probability','Estimate an event probability from repeated observations.','estimate = event count / trial count','In ten deliveries, three arrive late. The observed late fraction is 0.3.','late count → numerator; total deliveries → denominator','late, total = 3, 10\nprint(late/total)','0.3','After ten more deliveries with one late arrival, what is the combined late fraction?','Combine counts first: four late arrivals across twenty deliveries.','0.2','Why can a small sample give a misleading rate?','Random variation can substantially change the fraction when only a few observations are available.'],
['sample-variance',5,'Sample variance','Measure spread by averaging squared deviations using the sample variance correction.','s² = Σ(x − sample mean)² / (n − 1)','For [2, 4, 6], the mean is 4. Squared deviations sum to 8, and dividing by 2 gives 4.','x → measurement; n → number of rows','from statistics import variance\nprint(variance([2, 4, 6]))','4','What is the sample variance of [1, 3, 5]?','Subtract the mean 3, square each difference, then divide their sum by 2.','4','What happens when every observation increases by the same amount?','The mean shifts equally, so deviations and variance stay the same.']
];
for(const [id,group,title,explanation,formula,example,mapping,code,output,question,hint,answer,interview,review] of extraLessons){
  lessons.push({id,group,title,summary:explanation,explanation,formula,example,mapping,code,output,question,hint,answer,interview,review});
}
// Interactive experiments use the same equations as the notebook examples.
const experiments=[
  {ids:['gradient-descent','partial-derivatives','mini-batch-sgd-and-momentum'],label:'Learning rate',max:1.5,step:.05,start:.1,calc:r=>{const w=1+4*r;return 'Start w = 1, slope = −4. Updated w = 1 − '+r+' × (−4) = '+nice(w)+'. Loss changes from 4 to '+nice((w-3)**2)+'.';}},
  {ids:['xgboost-extreme-gradient-boosting','gradient-boosting','lightgbm-and-catboost'],label:'Learning rate',max:1,step:.05,start:.2,calc:r=>'Starting prediction = 4. Leaf correction = 1.5. Updated prediction = 4 + '+r+' × 1.5 = '+nice(4+r*1.5)+'.'},
  {ids:['metrics','confusion-matrix-and-f1-score','class-imbalance-and-resampling'],label:'False negatives',max:20,step:1,start:4,calc:n=>'With 8 true positives, recall = 8 / (8 + '+n+') = '+nice(8/(8+n))+'.'},
  {ids:['binary-cross-entropy','logistic','roc-precision-recall-and-calibration'],label:'Predicted probability for the true class',min:.01,max:.99,step:.01,start:.8,calc:p=>'Loss = −ln('+p+') = '+nice(-Math.log(p))+'.'},
  {ids:['kmeans','k-nearest-neighbors'],label:'Second coordinate of point',max:10,step:1,start:4,calc:y=>'From (3, '+y+') to (2, 1), distance = √(1 + ('+y+' − 1)²) = '+nice(Math.hypot(1,y-1))+'.'},
  {ids:['linear','mean-squared-error','polynomial-regression'],label:'Prediction for the second row',max:12,step:1,start:5,calc:p=>'Actual targets are [4, 8]; predictions are [3, '+p+']. MSE = (1 + (8 − '+p+')²) / 2 = '+nice((1+(8-p)**2)/2)+'.'}
];
const nice=n=>Number(n.toFixed(3));
function experimentPanel(l){
  const i=experiments.findIndex(e=>e.ids.includes(l.id));if(i<0)return '';
  const e=experiments[i];
  return '<section class="experiment"><h4>Try different values</h4><label for="experiment-value">'+e.label+' <output id="experiment-number">'+e.start+'</output></label><input type="range" id="experiment-value" data-experiment="'+i+'" min="'+(e.min??0)+'" max="'+e.max+'" step="'+e.step+'" value="'+e.start+'"><p id="experiment-result">'+e.calc(e.start)+'</p></section>';
}
document.addEventListener('input',event=>{
  const slider=event.target;if(slider.id!=='experiment-value')return;
  document.querySelector('#experiment-number').textContent=slider.value;
  document.querySelector('#experiment-result').textContent=experiments[slider.dataset.experiment].calc(Number(slider.value));
});
