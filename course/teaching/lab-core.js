/* Shared by the student worksheet and the instructor's offline regrader. */
(() => {
  'use strict';
  const rad = deg => deg * Math.PI / 180;
  function parallelRL(frequency) {
    const reactance=2*Math.PI*frequency*.020, resistive=50/25, inductive=50/reactance;
    const current=Math.hypot(resistive,inductive);
    return {reactance,resistive,inductive,current,angle:30-Math.atan2(inductive,resistive)*180/Math.PI,z:50/current};
  }
  function lineStudy(turns) {
    const rLine=60*Math.cos(rad(53.1)), xLine=60*Math.sin(rad(53.1));
    const rLoad=500*Math.cos(rad(36.87)), xLoad=500*Math.sin(rad(36.87));
    const reflected=turns**2;
    const current=13200*turns/Math.hypot(rLine+rLoad*reflected,xLine+xLoad*reflected);
    return {current,loss:current**2*rLine,efficiency:100*rLoad*reflected/(rLine+rLoad*reflected)};
  }
  function motor(volts,flux) {
    const emf=volts-6*.1, speed=1000*emf/(99.4*flux);
    return {emf,speed,torque:99.4*flux*6/(1000*2*Math.PI/60)};
  }
  const q=(key,label,unit,value,tol,circular=false)=>({key,label,unit,value,tol,circular});
  const a=parallelRL(60);
  const sessions={
    1:{title:'AC circuit measurements',bench:'Parallel R–L branch',control:'Source frequency',settings:[['60','60 Hz · manual test'],['120','120 Hz'],['400','400 Hz']],tips:'Keep R = 25 Ω, L = 20 mH and the voltage at 50 V RMS ∠30°. Change only frequency. The probe shows steady-state RMS magnitudes and absolute angles measured from the common cosine time origin (the source voltage angle is +30°).',probes:v=>{
      const s=parallelRL(+v);return [['Resistor current',s.resistive,'A RMS'],['Inductor current',s.inductive,'A RMS'],['Source current',s.current,'A RMS'],['Source current angle',s.angle,'°']];
    },condition:'Use the original 60 Hz parallel R–L task. Use absolute phasor angle with v(t) = 50√2 cos(ωt + 30°) V.',items:[
      q('xl','Inductive reactance','Ω',a.reactance,.04),q('ir','Resistor current magnitude','A RMS',a.resistive,.02),q('il','Inductor current magnitude','A RMS',a.inductive,.04),q('it','Total current magnitude','A RMS',a.current,.04),q('phase','Total current angle','°',a.angle,.4,true),q('z','Equivalent impedance magnitude','Ω',a.z,.05)
    ]},
    2:{title:'Transformer measurements',bench:'Transmission line with ideal transformer pairs',control:'Generator-side voltage ratio',settings:[['1','Direct line'],['10','1:10 step-up and 10:1 step-down']],tips:'Manual Task 3 uses a 13.2 kV RMS source, Zline = 60∠53.1° Ω and Zload = 500∠36.87° Ω. The bench reports sending-line current, real line loss and real-power delivery efficiency.',probes:v=>{
      const s=lineStudy(+v);return [['Line current',s.current,'A RMS'],['Resistive line loss',s.loss,'W'],['Delivery efficiency',s.efficiency,'%']];
    },condition:'Tasks 1–3. Use the printed turns counts (150 and 300) in Task 1, the measured primary-side test readings in Task 2 and the given line impedance angle of 53.1° in Task 3.',items:[
      q('v2','Task 1 · Open-circuit secondary voltage','V RMS',100,.5),q('qload','Task 1 · Load reactive power at 40 + j30 Ω','var',120,1),
      q('rc','Task 2 · Excitation loss resistance Rc','Ω',230**2/30,12),q('req','Task 2 · Series equivalent resistance','Ω',42.3/8.7**2,.01),
      q('direct','Task 3 · Real line loss, direct connection','W',lineStudy(1).loss,150),q('step','Task 3 · Real line loss, transformer pair','W',lineStudy(10).loss,4)
    ]},
    3:{title:'DC machine measurements',bench:'Separate armature voltage and field effects',control:'Controlled motor trial',settings:[['base','100 V · reference flux'],['voltage','90 V · reference flux'],['field','100 V · 90% flux']],tips:'For these supplementary Task 2 worksheet trials, hold armature current at 6 A. For the manual report, also compare the voltage and field methods at matched load torque. Use Ra = 0.1 Ω and the 100 V, 1000 rpm reference. The bench represents steady-state operating points at the specified current. The mechanical load would be adjusted to reach that current.',probes:v=>{
      const s=motor(v==='voltage'?90:100,v==='field'?.9:1);return [['Armature back EMF',s.emf,'V'],['Speed',s.speed,'rpm'],['Electromagnetic torque',s.torque,'N·m']];
    },condition:'Use the lab manual’s 100 V DC machine. For Task 2 checkpoints, use the two specified controlled trials at 6 A. Use a mechanical input of 1.2 kW for Task 3(b).',items:[
      q('em','Task 1 · Motor back EMF at no load','V',99.4,.2),q('rotm','Task 1 · Rotational loss at 1000 rpm','W',99.4*6,3),
      q('speedv','Task 2 · Speed at 90 V and reference flux','rpm',motor(90,1).speed,6),q('speedf','Task 2 · Speed at 100 V and 90% flux','rpm',motor(100,.9).speed,6),
      q('eg','Task 3 · Generated EMF at the given 6 A','V',100.6,.2),q('rotg','Task 3 · Rotational loss at the stated input','W',1200-100.6*6,3)
    ]}
  };
  function evaluate(id,answers){
    return sessions[id].items.map(item=>{
      const raw=answers[item.key],empty=typeof raw!=='string'&&typeof raw!=='number'||String(raw).trim()==='';
      const value=empty?NaN:Number(raw);
      let delta=Math.abs(value-item.value);
      if(item.circular&&Number.isFinite(delta))delta=Math.abs(((value-item.value+180)%360+360)%360-180);
      return {key:item.key,state:empty?'blank':!Number.isFinite(value)?'invalid':delta<=item.tol+1e-9?'pass':'retry'};
    });
  }
  window.LabGrade={version:'ELEE4710-lab-1',sessions,evaluate};
})();
