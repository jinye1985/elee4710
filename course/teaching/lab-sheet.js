(() => {
  'use strict';
  const id=Number(document.body.dataset.lab), {sessions,version,evaluate}=window.LabGrade, lab=sessions[id];
  const get=s=>document.getElementById(s), form=get('lab-sheet'), fields={}, noteIds=['method','observations','evidence'];
  const key=version+'-draft-'+id;
  get('bench-tip').textContent=lab.tips;
  get('trial-label').textContent=lab.control;
  get('checkpoint-condition').textContent=lab.condition;
  function node(tag,txt,cls){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n}
  const choice=get('trial-setting');
  lab.settings.forEach(([value,name])=>{const option=node('option',name);option.value=value;choice.append(option)});
  function run(){
    const output=get('meters');output.replaceChildren();
    for(const [name,value,unit] of lab.probes(choice.value)){
      const block=node('div',undefined,'meter');block.append(node('small',name),node('b',Number(value.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3})+' '+unit));output.append(block);
    }
  }
  choice.addEventListener('change',run);run();
  for(const item of lab.items){
    const label=node('label',undefined,'field'),input=node('input'),hint=node('small','±'+item.tol+' '+item.unit,'feedback');
    const fid='response-'+item.key;input.type='number';input.step='any';input.id=fid;input.setAttribute('aria-describedby',fid+'-hint');hint.id=fid+'-hint';
    label.append(node('b',item.label),node('span',item.unit),input,hint);get('responses').append(label);fields[item.key]={input,hint};
  }
  function record(){
    const answers=Object.fromEntries(Object.entries(fields).map(([k,{input}])=>[k,input.value]));
    const notes=Object.fromEntries(noteIds.map(k=>[k,get(k).value.trim()]));
    return {schema:version,lab:id,student:get('student').value.trim(),answers,notes};
  }
  function draft(){try{localStorage.setItem(key,JSON.stringify(record()))}catch{}}
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved?.schema===version&&saved.lab===id){
      for(const [k,f] of Object.entries(fields)) f.input.value=saved.answers?.[k]??'';
      for(const k of noteIds)get(k).value=saved.notes?.[k]??'';
      get('student').value=saved.student??'';
    }
  }catch{}
  function clearMark(){for(const k of lab.items){fields[k.key].hint.textContent='±'+k.tol+' '+k.unit;fields[k.key].hint.className='feedback'}get('result').textContent='';draft()}
  form.addEventListener('input',clearMark);
  function check(){
    const rows=evaluate(id,record().answers);let points=0;
    lab.items.forEach((item,n)=>{
      const state=rows[n].state, hint=fields[item.key].hint;
      hint.textContent=({pass:'Within tolerance',retry:'Recheck the setup, sign or units',blank:'Awaiting a reading',invalid:'Enter a finite number'})[state]+' · ±'+item.tol+' '+item.unit;
      hint.className='feedback '+(state==='pass'?'good':'bad');if(state==='pass')points+=10;
    });
    get('result').textContent='Numeric check: '+points+' / 60. The instructor reviews the other 40 points.';return points;
  }
  form.addEventListener('submit',e=>{e.preventDefault();check()});
  get('export').addEventListener('click',()=>{
    const rec=record(),allNumbers=Object.values(rec.answers).every(x=>x.trim()!==''&&Number.isFinite(Number(x)));
    if(!allNumbers||Object.values(rec.notes).some(v=>!v)){
      get('result').textContent='Complete all six readings and the three evidence fields before exporting.';
      const missing=Object.values(fields).find(f=>f.input.value==='');(missing?.input??get(noteIds.find(k=>!get(k).value.trim())??'student')).focus();return;
    }
    check();rec.created=new Date().toISOString();
    const url=URL.createObjectURL(new Blob([JSON.stringify(rec,null,2)],{type:'application/json'}));
    const a=node('a');a.href=url;a.download='ELEE4710-lab-'+id+'-submission.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    get('result').textContent+=' Report downloaded. Submit it with the model and supporting figures through the course submission channel.';
  });
})();
