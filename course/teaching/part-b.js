(() => {
  'use strict';
  const g=id=>document.getElementById('b-'+id), n=Number(document.body.dataset.lab),
    key='ELEE4710-PartB-v1', form=g('form'), fields=Array.from(form.querySelectorAll('[name]')),
    fileKey=key+'-'+n, tags=['B1','B2','B3','B4','B5','verification','files'];
  function download(name,text,type) {
    const a=document.createElement('a'), u=URL.createObjectURL(new Blob([text],{type}));
    a.href=u; a.download='ELEE4710-lab-'+n+'-part-B-'+name; document.body.append(a);
    a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),10000);
  }
  function snapshot(){
    return {schema:key,lab:n,part:'B',responses:Object.fromEntries(fields.map(f=>[f.name,f.value]))};
  }
  function restore(x){
    if(x?.schema!==key||x.lab!==n||x.part!=='B'||!x.responses||
        !['assisted','independent'].includes(x.responses.route)||
        !fields.every(f=>typeof x.responses[f.name]==='string'&&(f.name==='route'||x.responses[f.name].length<=f.maxLength)))return false;
    for(const f of fields)f.value=x.responses[f.name];return true;
  }
  function save(){
    let message='Draft saved in this browser.';
    try{localStorage.setItem(fileKey,JSON.stringify(snapshot()));}
    catch{message='Session only. Save a draft before closing.';}
    g('draft').textContent=fields.filter(f=>tags.includes(f.name)&&f.value.trim()).length+' / 7 fields completed. '+message;
    g('status').textContent='';
  }
  try{restore(JSON.parse(localStorage.getItem(fileKey)));}catch{}
  save();form.addEventListener('input',save);form.addEventListener('submit',e=>e.preventDefault());
  function exportB(draft){
    const missing=fields.find(f=>!f.value.trim());
    if(!draft&&missing){g('status').textContent='Complete all seven fields or save a draft.';missing.focus();return;}
    const r=snapshot();r.created=new Date().toISOString();r.draft=draft;
    download((draft?'draft':'submission')+'.json',JSON.stringify(r,null,2),'application/json');
    g('status').textContent='Check your downloads for the Part B '+(draft?'draft.':'worksheet. Remember to attach your evidence separately.');
  }
  g('export').onclick=()=>exportB(false);g('backup').onclick=()=>exportB(true);
  g('load').onclick=()=>g('import').click();
  g('import').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>800000)throw Error();
      const d=JSON.parse(await f.text());
      if(fields.some(a=>tags.includes(a.name)&&a.value.trim())&&!confirm('Replace your current Part B responses with this file?'))return;
      if(!restore(d))throw Error();
      save();g('status').textContent='Part B restored. Check the responses before continuing.';
    }catch{g('status').textContent='Choose a valid Part B JSON file from Lab '+n+'.';}
    finally{e.target.value='';}
  };
  form.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
    const el=document.getElementById(b.dataset.copy);
    try{await navigator.clipboard.writeText(el.textContent);b.nextElementSibling.textContent=' Prompt copied.';}
    catch{
      const r=document.createRange(),s=getSelection();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r);
      b.nextElementSibling.textContent=' Prompt selected. Use Copy on your device.';
    }
  });
  function sample(j) {
    if(n===1){
      let data=[], w=120*Math.PI, I0=[0,.7,-.4][j], A=50*Math.SQRT2;
      for(let k=0;k<960;k++){
        const t=k/14400, p=w*t+Math.PI/6, v=A*Math.cos(p), i=A*Math.sin(p)/(w*.02)+I0;
        data.push([t,v,v/25,i,v/25+i]);
      }
      return [['Time (s)','v (V)','iR (A)','iL (A)','iSource (A)'],data];
    }
    if(n===2){
      const m=[1,2,4,6,8,10][j], u=53.1*Math.PI/180, v=36.87*Math.PI/180;
      const I=13200*m/Math.hypot(60*Math.cos(u)+500*m*m*Math.cos(v),60*Math.sin(u)+500*m*m*Math.sin(v));
      return [['Ratio m','Line (A RMS)','Load (V RMS)','Input (W)','Load (W)'], [[m,I,500*m*I,I*I*(60*Math.cos(u)+500*m*m*Math.cos(v)),I*I*500*m*m*Math.cos(v)]]];
    }
    const data=[],dt=.0005;let i=0,w=0,state=j?0:3;
    for(let k=0;k<=70000;k++){
      let E=.25*w;
      while(state<3&&E>=[60,90,105][state]) state++;
      const R=[2.4,1.2,.6,.3][state];
      data.push([k*dt,i,w,E,R]);
      const next=i+dt*(120-R*i-E)/.1;w+=dt*.25*i/.5;i=next;
    }
    return [['Time (s)','Ia (A)','Speed (rad/s)','EMF (V)','Total R (Ω)'],data];
  }
  let out;
  function draw(){
    out=sample(Number(g('example').value));
    let [cols,rows]=out;
    const table=g('data');table.replaceChildren();
    const tr=table.createTHead().insertRow();
    for(const title of cols){const c=document.createElement('th');c.textContent=title;c.scope='col';tr.append(c);}
    let picks=rows.length===1?[0]:(n===1?[0,40,80,120,160]:[0,1000,18000,42000,70000]);
    const body=table.createTBody();
    for(const index of picks){
      const row=body.insertRow();
      for(const val of rows[index])row.insertCell().textContent=Number(val.toPrecision(6)).toString();
    }
    g('summary').textContent=rows.length===1?'One simulated operating point.':'Showing '+picks.length+' of '+rows.length.toLocaleString('en-US')+' simulated samples.';
  }
  g('example').onchange=draw;
  g('reset').onclick=()=>{g('example').selectedIndex=0;draw();};
  g('data-save').onclick=()=>download('sample-'+g('example').value+'.txt',[out[0],...out[1]].map(r=>r.join('\t')).join('\r\n'),'text/plain;charset=utf-8');
  draw();
  window.addEventListener('beforeprint',()=>{
    document.querySelectorAll('#part-b textarea').forEach(f=>{
      if(f.nextElementSibling?.classList.contains('b-print'))f.nextElementSibling.remove();
      const div=document.createElement('div');div.className='b-print';div.textContent=f.value;f.after(div);
    });
  });
})();