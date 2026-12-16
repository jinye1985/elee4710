'use strict';
(() => {
const $=id=>document.getElementById(id);
const all=sel=>Array.from(document.querySelectorAll(sel));
const model=JSON.parse($('config').textContent), {controls,outputs,slug}=model;
const money=n=>'$'+(n/100).toFixed(2);
const inputs=all('.control');
const costs=all('.price');
const read=()=>inputs.map(el=>Number(el.value));
const show=n=>Number(n.toPrecision(5)).toString();
function simulate([a,b]){
 if(slug==='mini-ev'){
   const d=a/100,I=.06+b*.025/(10*.8*.013),v=.025*(6*d-3*I)/(.013*10),P=6*d*I+.12;
   return [v,8/P,P,P/(36*v),100/v,I];
 }
 if(slug==='vacuum-robot'){
   const f=b/100,t=10/a,u=1-Math.exp(-.42*f/a),p=5*f**3,P=.5+8*a+p;
   return [100*u,t,P,1000*P*t/(3600*10*u),10*u,p];
 }
 if(slug==='wind-generator'){
   const w=.5*1.2*Math.PI*.1**2*a**3,s=.22*w,I=Math.sqrt(4*18*.30*s)/(18+b),V=I*b;
   return [V*I,V,I,w,s,100*V*I/w];
 }
 const d=Math.max(0,Math.min(1,(.70+b*(1800+500*a)/3000)/(1+b)));
 const n=D=>3000*D-500*a, P=D=>5*(D*(.12+.15*a+.16*(n(D)/2000)**2)+.03);
 return [n(.7),n(d),Math.abs(1800-n(d)),100*d,P(.7),P(d)];
}
function refresh(){
 const [a,b]=read(), y=simulate([a,b]);
 inputs.forEach((el,i)=>$('v'+i).textContent=el.value+' '+controls[i][1]);
 outputs.forEach((name,i)=>$('y'+i).textContent=show(y[i]));
 const pass=slug==='mini-ev'?y[4]<=160:slug==='vacuum-robot'?y[0]>=85&&y[1]<=60:slug==='wind-generator'?a===6?y[0]>=.25:null:y[2]<=80;
 $('test').textContent=pass===null?'Check the power target at 6 m/s.':(pass?'Meets':'Misses')+' the threshold at this setting. Compare the full set of required trials.';
 $('test').className=pass===false?'bad':'good';
}
inputs.forEach(el=>el.addEventListener('input',refresh));
const log=[];
function rows(){
 $('empty').hidden=!!log.length;
 $('trials').hidden=!log.length;
 const t=$('records');
 t.replaceChildren();
 log.forEach((x,i)=>{
   const row=t.insertRow();
   const values=[i+1,...x,...simulate(x)];
   values.forEach(n=>row.insertCell().textContent=show(n));
   const remove=document.createElement('button');
   remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove trial '+(i+1));
   remove.onclick=()=>{log.splice(i,1);rows();$('record').focus()};
   row.insertCell().appendChild(remove);
 });
 $('count').textContent=log.length+' trial'+(log.length===1?'':'s')+' logged.';
}
$('record').onclick=()=>{
 if(log.some(x=>x.every((v,i)=>v===read()[i]))){$('count').textContent='This setting is already in the log. Change a control to record another trial.';return}
 log.push(read());rows();
};
const goodCost=el=>el.validity.valid&&Number.isFinite(el.valueAsNumber);
function total(){
 let amount=0, valid=true;
 costs.forEach((el,i)=>{
  const ok=goodCost(el), sub=ok?Math.round(el.valueAsNumber*100)*Number(el.dataset.qty):0;
  amount+=sub;valid=valid&&ok;
  $('line'+i).textContent=ok?money(sub):'Check price';
  $('paper'+i).textContent=ok?money(Math.round(el.valueAsNumber*100)):'Incomplete';
 });
 $('sum').textContent=valid?money(amount):'—';
 $('budget').textContent=!valid?'Enter a nonnegative unit cost with up to two decimal places in every row.':amount<10000?'Within the limit. Another '+money(9999-amount)+' would bring the team to $99.99.':'Over the limit. Reduce costs by at least '+money(amount-9999)+'.';
 $('budget').className=valid&&amount<10000?'good':'bad';
 return valid?amount:null;
}
costs.forEach(el=>el.addEventListener('input',total));
const notes=all('textarea');
const names=controls.map(x=>x[0]+(x[1]?' ('+x[1]+')':''));
$('export').onclick=()=>{
 const item=(key,val)=>Object.fromEntries(key.map((k,i)=>[k,val[i]]));
 const qty=el=>Number(el.dataset.qty);
 const amount=total();
 const entry={
  project:model.title,kind:'ELEE 4710 simulation worksheet',version:1,
  currentInputs:item(names,read()),trials:log.map(x=>item([...names,...outputs],[...x,...simulate(x)])),
  budgetUSD:{items:costs.map(el=>({part:el.dataset.name,quantity:qty(el),unitUSD:goodCost(el)?el.valueAsNumber:null})),totalUSD:amount===null?null:amount/100,belowLimit:amount!==null&&amount<10000},
  notes:item(notes.map(el=>el.dataset.key),notes.map(el=>el.value))
 };
 const url=URL.createObjectURL(new Blob([JSON.stringify(entry,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='ELEE4710-'+slug+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
};
function prepare(){
 notes.forEach(el=>$(el.id+'-paper').textContent=el.value||'____________________________');
}
notes.forEach(el=>el.addEventListener('input',prepare));
window.addEventListener('beforeprint',prepare);
$('print').onclick=()=>window.print();
prepare();refresh();rows();total();
})();