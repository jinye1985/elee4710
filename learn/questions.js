/* ELEE 4710 | Independent student practice, Chapters 1–8.
   IDs 01–20 are practice; later items are reserved for the built-in mock exams.
   The student app controls sampling, option order and scoring. These are
   study questions. Do not use client-side answers for graded assessment. */
(function (global) {
  'use strict';

  const pad = n => String(n).padStart(2, '0');
  const format = n => Number(n.toPrecision(4)).toString();
  const { PI: pi, sqrt } = Math;
  const mu0 = 4e-7 * pi;

  global.makeQuestions = function makeQuestions(chapterNumber, seedNumber = 1) {
    const chapter = Number(chapterNumber);
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > 8)
      throw new RangeError('Choose a chapter from 1 to 8.');
    // Mulberry32 uses local state, so regenerating a set cannot affect another chapter.
    let seed = ((Number(seedNumber) >>> 0) ^ Math.imul(chapter, 0x9e3779b9)) >>> 0;
    function random() {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let x = seed;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    }
    const pick = (...items) => items[Math.floor(random() * items.length)];
    const questions = [];
    function add(topic, prompt, choices, explanation) {
      const id = 'C' + pad(chapter) + '-' + pad(questions.length + 1);
      if (choices.length !== 4 || new Set(choices).size !== 4 || choices.some(s => !s))
        throw new Error('Invalid options for ' + id);
      const answer = Math.floor(4 * random());
      [choices[answer], choices[0]] = [choices[0], choices[answer]];
      prompt = prompt.replace(/\b([Aa]) (?=(?:8(?:\d)?|11|18)(?:\D|$))/g, '$1n ');
      questions.push({id, topic, prompt, choices, answer, explanation});
    }
    const f = (topic, prompt, options, why) => add(topic, prompt, options.split('|'), why);
    function n(topic, prompt, unit, values, why) {
      if (values.some(v => !Number.isFinite(v))) throw new Error('Non-finite result');
      const choices = values.map(v => format(v) + (unit ? ' ' + unit : ''));
      add(topic, prompt, choices, why + ' This gives ' + choices[0] + '.');
    }
    const F = format;
    switch (chapter) {

      case 1: { // Introduction to Power Engineering
        f('Converter families','A photovoltaic array feeds an AC utility through a DC bus. Which stage synthesizes the alternating grid-side voltage?',
          'Inverter|Rectifier|DC buck converter|Fixed-ratio DC supply',
          'The array supplies DC. An inverter switches the DC bus to produce the AC waveform required at the grid interface.');
        f('Rectification','An ideal full-wave diode bridge feeds a resistor from a sinusoidal source. Which expression gives the instantaneous load voltage with the positive bridge terminal as reference?',
          'Absolute value of the source voltage|Source voltage with its original sign|Half the source voltage|A constant equal to the source peak',
          'The conducting diode pair changes each half-cycle, maintaining the same polarity across the load.');
        {
          const v=pick(24,36,48,60),d=pick(20,30,40);
          n('Buck converter',`An ideal buck converter operates in continuous conduction at steady state. With ${v} V input and ${d}% duty ratio, what is its average output voltage?`,'V',
            [v*d/100,v*(100-d)/100,v*100/d,v],`In steady state the inductor has zero average voltage, giving Vout = D Vin = ${d/100} × ${v}.`);
        }
        {
          const v=pick(12,24,48,72),r=pick(6,8,12);
          n('H-bridge',`An ideal H-bridge alternates between +${v} V and −${v} V across ${r} Ω for equal half-cycles. What average power reaches the resistor?`,'W',
            [v*v/r,0,v*v/(2*r),2*v*v/r],`The square wave has RMS voltage ${v} V. Reversing the polarity leaves instantaneous heating v²/R unchanged.`);
        }
        f('Motor drives','In a closed-loop pump drive, what information allows the controller to correct a speed error after the load changes?',
          'Measured speed compared with the reference|The speed reference with no measurement|A fixed duty ratio independent of load|The nameplate speed alone',
          'Feedback supplies the actual speed. Subtracting it from the reference tells the drive which way to adjust the command.');
        {
          const p=pick(3,5,8,12),h=pick(2.5,4,6);
          n('Power and energy',`A constant ${p} kW load runs for ${h} hours. How much electrical energy does it use?`,'kWh',
            [p*h,p/h,p,p*h*60],`Electrical energy is the time integral of power. At constant power, multiply ${p} kW by ${h} h.`);
        }
        {
          const e=pick(400,500,800),k=pick(32,36,38);
          n('Energy budget',`A generation chain delivers ${k}% of its fuel energy to consumers. For ${e} kWh of fuel input, how much reaches consumers?`,'kWh',
            [e*k/100,e*(1-k/100),e*100/k,e],`Multiply the input by the delivered fraction ${k/100}. The remaining fraction covers plant use and losses.`);
        }
        {
          const p=pick(4,6,8),v=pick(200,400,500),r=pick(.25,.4,.5),i=1000*p/v;
          n('Line losses',`A DC load receives ${p} kW at ${v} V through a line with ${r} Ω total round-trip resistance. What is the line heating loss?`,'W',
            [i*i*r,i*r,2*i*i*r,i*i/r],`The load current is ${i} A. Apply I²R to the stated round-trip resistance once.`);
        }
        {
          const k=pick(2,3,4);
          n('Transmission',`Receiving voltage is multiplied by ${k} at fixed delivered DC power and line resistance. What percentage of the original line loss remains?`,'%',
            [100/(k*k),100/k,100*k,100*(1-1/(k*k))],`Current falls to 1/${k} of its original value. Squaring that ratio gives the remaining fraction of I²R loss.`);
        }
        f('Power systems','Which sequence describes the main energy path in a conventional centralized electric grid?',
          'Generation → transmission → distribution → users|Distribution → transmission → generation → users|Transmission → generation → distribution → users|Generation → users → transmission → distribution',
          'Large plants feed the bulk transmission system. Distribution networks deliver power locally after voltage transformation.');
        {
          const l=pick(22,28,36),s=pick(8,12),b=pick(3,5);
          n('Distributed resources',`A site draws ${l} kW while solar supplies ${s} kW and the battery discharges at ${b} kW. Ignoring losses, what is the utility import?`,'kW',
            [l-s-b,l-s+b,l-s,l+s+b],`Discharging helps serve the load. Subtract both local sources from ${l} kW.`);
        }
        f('Grid coordination','A utility asks flexible loads to move consumption from the evening peak to midday. Which resource is it using?',
          'Demand response|A higher transformer turns ratio|Additional conductor resistance|A fixed rectifier bridge',
          'Demand response coordinates when loads consume power and can reduce the peak without adding generation.');
        f('Energy conversion','A wind rotor turns a shaft and the connected machine delivers electrical power to a converter. What role does the machine perform?',
          'Generator|Motor|Transformer|Static rectifier',
          'Shaft power enters the machine and electrical power leaves it, which defines generator operation.');
        {
          const turns=pick(20,40,60),i=pick(1.5,2.5,3),b=pick(.2,.3,.4),a=.02,t=turns*i*a*b;
          n('Coil torque',`A ${turns}-turn loop of area 0.02 m² carries ${i} A in a uniform ${b} T field. Its normal is perpendicular to B. What is the torque magnitude?`,'N·m',
            [t,0,t/turns,2*t],`The magnetic moment NIA is perpendicular to B. The torque N I A B sin θ is at its maximum.`);
        }
        f('Rotating loop','A planar coil turns uniformly in a uniform magnetic field. When its normal is parallel to B, which statement is true?',
          'Flux linkage is at a maximum and EMF is zero|Flux linkage is zero and EMF is at a maximum|Both flux linkage and EMF are zero|Both are at their maximum magnitudes',
          'Flux linkage varies as cos θ. Its derivative vanishes at θ = 0, so the induced voltage is zero at that instant.');
        {
          const v=pick(120,208,240),ratio=pick(2,3,4);
          n('Transformer action',`An ideal transformer has ${ratio} secondary turns per primary turn. If the primary receives ${v} V RMS, what is the secondary RMS voltage?`,'V',
            [v*ratio,v/ratio,v,v*ratio*ratio],`The same changing flux links each turn. Voltage scales directly with the secondary-to-primary turns ratio, ${ratio}.`);
        }
        f('Wind conversion','In a full-converter wind turbine, which pair of stages connects a variable-frequency AC generator to an AC grid through a DC link?',
          'Rectifier followed by inverter|Inverter followed by rectifier|Two fixed transformers|Two series DC buck converters',
          'Rectification places generated power on the DC link. Inversion then establishes an AC waveform compatible with the grid.');
        f('Mechanical drive','Why can a geared wind turbine use a faster generator shaft than its rotor shaft?',
          'A gearbox trades torque for speed|A transformer multiplies mechanical frequency|A rectifier increases shaft torque without losses|The DC link fixes both shaft speeds',
          'A speed-increasing gearbox reduces torque in approximately inverse proportion to speed when losses are small.');
        {
          const pin=pick(5,10,20),eta=pick(82,86,92);
          n('Motor efficiency',`A motor takes ${pin} kW of electrical input and operates at ${eta}% efficiency. What is the total loss?`,'kW',
            [pin*(1-eta/100),pin*eta/100,pin*100/eta,pin],`Loss is input minus shaft output, so multiply ${pin} kW by the loss fraction ${F(1-eta/100)}.`);
        }
        f('Vehicle power path','Which device supplies a 12 V DC auxiliary bus from a higher-voltage DC traction battery?',
          'Step-down DC–DC converter|AC induction motor|Line-frequency transformer alone|Uncontrolled AC bridge rectifier',
          'Both terminals are DC buses. A step-down converter regulates the lower auxiliary voltage.');

        // Mock questions
        {
          const v=pick(240,360,480),i=pick(12,16,20),r=pick(.2,.3,.5);
          n('Sending voltage',`A DC receiver operates at ${v} V while drawing ${i} A. The complete line resistance is ${r} Ω. What voltage must the source supply?`,'V',
            [v+i*r,v-i*r,v+2*i*r,v],`Kirchhoff’s voltage balance gives Vs = Vr + IR. The full line drop is ${F(i*r)} V.`);
        }
        {
          const l=pick(8,10,12),s=pick(23,26,29),b=pick(3,4);
          n('Site balance',`A building uses ${l} kW, solar generates ${s} kW and storage absorbs ${b} kW. How much power is exported to the grid, as a positive magnitude?`,'kW',
            [s-l-b,s-l+b,s-l,l+b-s],`Battery charging consumes solar power. Export is the surplus after serving both the building and the battery.`);
        }
        break;
      }

      case 2: { // Magnetic Circuit Analysis
        f('Field direction','Looking at a coil face, you see conventional current circulating clockwise. Which way does the axial field point near the center?',
          'Away from you|Toward you|Radially outward|Tangential to the turns','Curl your right-hand fingers with the current. Your thumb points into the coil, away from the observer.');
        {
          const n1=pick(80,120,160),i=pick(1.5,2,3);
          n('Ampère’s law',`A contour links every turn of a ${n1}-turn winding carrying ${i} A in the positive sense. Find the circulation of H.`,'A·turn',
            [n1*i,n1/i,i,n1*i*2],`Each linked turn contributes ${i} A to the signed sum. Count all ${n1} turns.`);
        }
        f('Constitutive law','Two linear samples experience equal magnetic field intensity H. Material X has triple the permeability of material Y. How do their flux densities compare?',
          'Bₓ = 3Bᵧ|Bₓ = Bᵧ/3|Bₓ = Bᵧ|Bₓ = 9Bᵧ','In each sample B = μH. At fixed H the permeability ratio is also the flux-density ratio.');
        {
          const a=pick(6,12,18,24),b=pick(.3,.5,.7),p=a*b/10;
          n('Flux',`A uniform ${b} T field is perpendicular to a ${a} cm² face. Find flux through that face.`,'mWb',
            [p,p*10,p/10,p*1000],`Multiply B by ${a} × 10⁻⁴ m² and convert webers to milliwebers.`);
        }
        {
          const l=pick(.32,.48,.64),a=pick(8,12,16),u=pick(500,1000,1500),r=l/(mu0*u*a*100);
          n('Iron reluctance',`A uniform iron path has length ${l} m, area ${a} cm² and μᵣ = ${u}. Use μ₀ ≈ 4π × 10⁻⁷ H/m. Find its reluctance.`,'MA/Wb',
            [r,r*u,r*10,r/10],'Use ℜ = ℓ/(μ₀μᵣA), with area in m². Convert A/Wb to MA/Wb by dividing by one million.');
        }
        f('Magnetic circuit','A core operates linearly with one winding. At fixed current, doubling only the number of turns has what effect on flux?',
          'It doubles|It halves|It quadruples|It stays fixed','MMF is NI and the reluctance is unchanged. Each extra turn contributes the same driving force.');
        {
          const g=pick(.5,.8,1.2),a=pick(10,15,20),r=g/(mu0*a*1e5);
          n('Air-gap reluctance',`One air gap has length ${g} mm and area ${a} cm². Ignore fringing and take μ₀ ≈ 4π × 10⁻⁷ H/m. Find gap reluctance.`,'MA/Wb',
            [r,r*2,r*10,r/10],'Use g/(μ₀A). Convert mm to m and cm² to m² before scaling the result to MA/Wb.');
        }
        f('Fringing','When flux spreads outward at the edges of an air gap, what change in a lumped model captures that effect?',
          'Increase the effective gap area|Increase the iron length|Decrease the effective gap area|Set the core permeability to zero','A larger effective area reduces the estimated gap reluctance for the same physical separation.');
        {
          const k=pick(3,4,5,9);
          n('MMF allocation',`A gap has ${k} times the iron reluctance. They carry the same positive flux. What fraction of the total MMF drops across the gap, in percent?`,'%',
            [100*k/(1+k),100/(1+k),100/k,100*k],`Each MMF drop equals flux times reluctance. The gap therefore receives ${k}/${k+1} of the total.`);
        }
        f('Air-gap field','An iron core and gap have equal area. Flux is uniform with no leakage or fringing. With μᵣ much larger than 1 and nonzero flux, how do the fields compare?',
          'Equal B and greater H in air|Equal H and greater B in air|Equal B and greater H in iron|Equal H and equal B','Flux continuity fixes equal B. Since H = B/μ, the lower-permeability gap requires a larger field intensity.');
        {
          const r=pick(.12,.16,.2),s=pick(.35,.4,.5),p=pick(.5,.8,1.2);
          n('Series paths',`Two segments in series have reluctances ${r} and ${s} MA/Wb. What MMF drives ${p} mWb through both?`,'A·turn',
            [(r+s)*p*1000,(s-r)*p*1000,r*s/(r+s)*p*1000,s*p*1000],'Add the reluctances, then multiply by the common flux. A mWb times a MA/Wb gives 1,000 A·turn.');
        }
        f('Unequal areas','A leakage-free series path narrows from 15 cm² to 5 cm². What happens to B?',
          'It triples|It falls to one-third|It stays the same|It increases ninefold','The same flux crosses both sections. Reducing area to one-third triples Φ/A.');
        {
          const k=pick(2,3,4),p=pick(2.4,3.6,4.8);
          n('Flux division',`Two passive parallel branches carry ${p} mWb in total. Branch B has ${k} times the reluctance of A. Find flux in B.`,'mWb',
            [p/(k+1),p*k/(k+1),p,p/2],`Flux splits inversely with reluctance. Branch A carries ${k} times the flux in B, giving ${k+1} shares in all.`);
        }
        f('Branched cores','Which equality holds between two source-free magnetic branches connected across the same two nodes?',
          'Their MMF drops are equal|Their fluxes must be equal|Their mean lengths must be equal|Their flux densities must be equal','The two magnetic potential differences use identical endpoints. Each branch may have a different reluctance.');
        {
          const turns=pick(100,150,200),r=pick(.4,.5,.8),l=turns**2/(1000*r);
          n('Inductance',`All ${turns} turns link the flux in a linear path with reluctance ${r} MA/Wb. Find the inductance.`,'mH',
            [l,l/turns,l/1000,l*2],'Combining Φ = NI/ℜ with λ = NΦ gives L = N²/ℜ.');
        }
        {
          const l=pick(15,25,45),i=pick(1.5,2.5,3),e=.5*l*i*i;
          n('Stored energy',`What energy is stored in a linear ${l} mH inductor carrying ${i} A?`,'mJ',
            [e,2*e,e/i,e/2],'Stored energy W = ½LI². With L expressed in mH, the energy comes out in mJ.');
        }
        f('Core losses','Which design feature most directly limits eddy currents in a core exposed to alternating flux?',
          'Thin insulated laminations|One solid conductive block|A larger wire cross section|A higher excitation frequency','Insulation confines circulating currents to smaller loops, reducing their associated heating.');
        {
          const a=pick(4,9,16),b=pick(25,36,49),k=pick(.6,.75,.8),m=sqrt(a*b);
          n('Coupling',`The self-inductances are ${a} mH and ${b} mH. With coupling coefficient ${k}, what is the magnitude of mutual inductance?`,'mH',
            [k*m,m,m/k,k*(a+b)],`The geometric mean of the two inductances is ${m} mH. Multiply it by the coupling coefficient.`);
        }
        f('Winding polarity','Two coupled coils are connected in series aiding. What is the effect of reversing just one coil’s leads?',
          'The mutual term changes from +2M to −2M|Both self-inductances reverse sign|The mutual term becomes zero|The total inductance stays fixed for every M','Reversing one winding changes the relative orientation of the flux contributions, leaving the self terms unchanged.');
        f('Saturation','What feature of a B–H curve indicates approach to saturation as positive H increases?',
          'Incremental slope becomes small|B becomes proportional to H²|Flux density drops abruptly to zero|Incremental permeability grows without bound','In the high-field region, further increases in field intensity produce progressively smaller increases in flux density.');

        // Midterm
        {
          const h=pick(180,240,360),l=pick(.4,.5,.8),t=pick(60,90,120);
          n('Excitation current',`A uniform closed core needs H = ${h} A/m over ${l} m. Find the current in a ${t}-turn coil.`,'A',
            [h*l/t,h/(l*t),h/t,h*l],'The required MMF is Hℓ. Divide it by the number of turns to get current.');
        }
        {
          const p=pick(.24,.36,.48),a=pick(6,9,12),b=p*10/a;
          n('Flux density',`A narrow limb of area ${a} cm² carries ${p} mWb normal to its cross section. Find B.`,'T',
            [b,b/10,b*10,2*b],'Divide flux in webers by area in square meters. The prefix conversion gives B = 10 Φ(mWb)/A(cm²).');
        }
        f('Series terms','At fixed total MMF, a magnetic circuit gains additional positive reluctance in series. What happens in the original iron segment if its area and permeability stay fixed?',
          'Its MMF drop decreases|Its MMF drop increases|Its MMF drop stays fixed|Its flux density reverses direction','Flux falls as total reluctance rises. The original segment has the same reluctance, so its MMF drop Φℜ falls.');
        {
          const r=pick(.5,.8,1.2),k=pick(3,4,5);
          n('Equivalent path',`Three passive segments form a magnetic circuit. One ${r} MA/Wb segment is in series with two parallel segments of ${k} MA/Wb each. Find total reluctance.`,'MA/Wb',
            [r+k/2,r+2*k,r+k,k/2],'Two identical parallel reluctances have half the individual reluctance. The common segment adds to that equivalent.');
        }
        {
          const g=pick(.6,1.2,1.8),b=pick(.2,.3,.4),v=b*g*.001/mu0;
          n('Gap MMF',`A single ${g} mm air gap operates at ${b} T. Approximate μ₀ by 4π × 10⁻⁷ H/m. Find the MMF across the gap alone.`,'A·turn',
            [v,2*v,v/1000,v/2],'The field in air is B/μ₀. Multiply by the gap length in meters.');
        }
        f('Induced voltage','What voltage appears across a fixed ideal inductor while it carries steady nonzero DC?',
          'Zero|A voltage proportional to stored energy|A voltage increasing linearly in time|A voltage proportional to L times current','The derivative di/dt vanishes after current settles, even though the magnetic field stores energy.');
        {
          const t=pick(80,140,200),p=pick(.4,.6,.9),i=pick(1.5,2.5,3);
          n('Flux linkage',`A linear coil has ${t} turns. Each links ${p} mWb at ${i} A. Find L.`,'mH',
            [t*p/i,t*p,t*p*i,p/i],'Compute linkage as turns times flux per turn. Divide linkage by the current.');
        }
        f('Hysteresis','On a hysteresis loop, what is the positive residual flux density at H = 0 after driving the material to positive saturation?',
          'Remanence|Coercive field|Leakage flux|Initial permeability','Remanence is the B-axis intercept on the returning branch. The coercive field is the H value needed to bring B back to zero.');
        {
          const x=pick(12,15,18),y=pick(24,30,36),m=pick(3,5,7);
          n('Opposing windings',`A series-opposing connection has L₁ = ${x} mH, L₂ = ${y} mH and mutual inductance magnitude ${m} mH. What is the equivalent inductance?`,'mH',
            [x+y-2*m,x+y+2*m,x+y-m,x+y],'In series opposition each coil contributes a subtractive mutual term, yielding L₁ + L₂ − 2M.');
        }

        // Cumulative final
        f('Field energy','In a linear gapped core, 85% of the MMF drops across the gap. Both sections carry the same flux. What percentage of stored magnetic energy is in the gap?',
          '85%|15%|50%|72.25%','Energy in each segment equals ½Φ times its MMF drop. The common factor cancels when computing the share.');
        {
          const b=pick(.15,.25,.35),i=pick(1.5,2.5,3),q=pick(2,3);
          n('Linear scaling',`A fixed linear magnetic path has B = ${b} T at ${i} A. What current gives ${F(b*q)} T with the same winding?`,'A',
            [i*q,i/q,i*q*q,i],'With constant reluctance and area, flux density scales linearly with current.');
        }
        f('Leakage flux','A winding produces total flux Φ, but only 90% reaches a second winding. Which ideal assumption fails?',
          'All source flux links both coils|Flux has SI units of webers|Each winding has an integer turn count|A winding supplies MMF proportional to its current','The missing linked flux takes another path. This is the leakage component of the source flux.');
        {
          const l=pick(15,25,35),dt=pick(2,4,6),di=pick(.75,1.25,1.5);
          n('Current ramp',`A current rises by ${di} A in ${dt} ms at a constant rate through a ${l} mH inductor. Find the induced voltage magnitude.`,'V',
            [l*di/dt,l*di*dt,l*dt/di,l*di/dt/1000],'For fixed L, the voltage magnitude is L Δi/Δt. The milli prefixes in mH and ms cancel.');
        }
        break;
      }

      case 3: { // AC Circuit Analysis
        f('Complex arithmetic','What is the reciprocal of 3 + j4?',
          '0.12 − j0.16|0.12 + j0.16|0.6 − j0.8|3 − j4','Multiply by the conjugate and divide by 3² + 4² = 25.');
        {
          const a=pick(30,45,60),b=pick(10,15,20);
          n('Phasor division',`A voltage has phase +${a}° and its load impedance has phase −${b}°. What is the phase of V/Z?`,'degrees',
            [a+b,a-b,-a-b,b-a],'Division subtracts the denominator angle. Subtracting a negative angle increases the result.');
        }
        f('Node balance','Currents of 4 A and −j3 A enter a node as RMS phasors. A single outgoing branch completes the circuit. Find its RMS current magnitude.',
          '5 A|7 A|1 A|25 A','Kirchhoff’s current law gives 4 − j3 A in the outgoing branch. Orthogonal components add by the Pythagorean rule.');
        {
          const v=pick(12,24,48,120);
          n('RMS',`For v(t) = ${v} cos(ωt + 40°) V, find RMS voltage.`,'V',
            [v/sqrt(2),v*sqrt(2),v,v/2],'Divide sinusoidal peak voltage by √2. The fixed phase shift has no effect on RMS.');
        }
        f('Element phase','Using the passive sign convention, which current phasor leads its element voltage by 90°?',
          'Ideal capacitor current|Ideal inductor current|Resistor current|Current in a series RLC circuit at resonance','For a capacitor, i = C dv/dt. Differentiating a sinusoid advances phase by a quarter cycle.');
        {
          const freq=pick(50,60,400),l=pick(10,20,50),x=2*pi*freq*l/1000;
          n('Inductive reactance',`Find Xₗ for ${l} mH at ${freq} Hz.`,'Ω',
            [x,x/(2*pi),x*1000,1/x],'Use Xₗ = 2πfL, converting millihenries to henries.');
        }
        {
          const freq=pick(50,60,400),c=pick(25,50,80),x=1e6/(2*pi*freq*c);
          n('Capacitive reactance',`What is the magnitude of the impedance of ${c} μF at ${freq} Hz?`,'Ω',
            [x,-x,1/x,2*pi*x],'The impedance is −j/(ωC). Its magnitude is positive and inversely proportional to frequency.');
        }
        {
          const k=pick(1,2,3,4);
          n('Series RLC',`At one frequency R = ${3*k} Ω, Xₗ = ${9*k} Ω and the magnitude of capacitive reactance is ${5*k} Ω. Find the magnitude of the series impedance.`,'Ω',
            [5*k,7*k,17*k,4*k],`Subtract opposing reactances. The rectangular impedance is ${3*k} + j${4*k} Ω, so its magnitude follows a 3–4–5 triangle.`);
        }
        f('Resonance','A sinusoidal voltage source drives a series RLC circuit with R greater than zero. At resonance, how does source current relate to source voltage?',
          'In phase|Leading by 90°|Lagging by 90°|Zero for every source voltage','At resonance the two reactances cancel. The source sees the real resistance R.');
        f('Admittance','What is the equivalent admittance of 10 Ω in parallel with an ideal inductor of impedance j5 Ω?',
          '0.1 − j0.2 S|0.1 + j0.2 S|10 + j5 S|0.2 − j0.1 S','Parallel admittances add. The inductor contributes 1/(j5) = −j0.2 S.');
        {
          const v=pick(60,120,240),i=pick(3,5,8),pf=pick(.6,.75,.8);
          n('Real power',`A single-phase load draws ${i} A RMS from ${v} V RMS with power factor ${pf}. Both voltage and current are sinusoidal. Find average input power.`,'W',
            [v*i*pf,v*i,v*i/pf,v*i*pf/2],'For RMS quantities P = VI cos φ. Power factor supplies the cosine directly.');
        }
        f('Complex power','Which expression gives absorbed complex power using RMS phasors with current entering the positive voltage terminal?',
          'V times the conjugate of I|V times I|Conjugate of V times I|Half of V times the conjugate of I','Conjugating the current gives the phase difference θᵥ − θᵢ. RMS phasors already include the necessary magnitude scaling.');
        {
          const k=pick(1,2,3,5);
          n('Power triangle',`A load absorbs ${4*k} kW and supplies ${3*k} kvar. Find apparent power magnitude.`,'kVA',
            [5*k,k,7*k,4*k],'Compute √(P² + Q²). The sign of reactive power does not affect the magnitude.');
        }
        f('Reactive power','Which load has negative absorbed reactive power under the passive sign convention?',
          'A capacitive load with leading current|An inductive load with lagging current|An ideal resistor|A series RLC load at resonance','For leading current θᵥ − θᵢ is negative, so the imaginary part of VI* is negative.');
        f('Instantaneous power','For a sinusoidal single-phase pure inductor in steady state, what is the average power over one cycle?',
          'Zero|Positive and equal to VI|Negative and equal to −VI|Half the apparent power','An ideal inductor returns the energy stored during part of the cycle. Its quadrature current produces zero average real power.');
        {
          const v=pick(208,400,480,600);
          n('Wye connection',`A balanced wye load has ${v} V RMS line-to-line. Find RMS voltage across one phase.`,'V',
            [v/sqrt(3),v*sqrt(3),v,v/3],'Line voltage is the difference of two phase voltages separated by 120°. Its magnitude is √3 times one phase voltage.');
        }
        {
          const i=pick(4,8,10,15);
          n('Delta connection',`Each branch of a balanced delta load carries ${i} A RMS. What is RMS line current?`,'A',
            [sqrt(3)*i,i/sqrt(3),i,3*i],'The two branch phasors meeting at a terminal differ by 120°. Their vector difference has magnitude √3 times the branch current.');
        }
        f('Three-phase power','For positive-sequence sinusoidal voltages feeding identical linear phase impedances, what happens to the twice-frequency components of instantaneous phase powers?',
          'They cancel in the total|All three add in phase|They remain only in one phase|Their sum equals three times average power','The double-angle terms are spaced by 120° modulo a full cycle. Their sum is zero.');
        {
          const i=pick(10,15,20),r=pick(.12,.2,.35),p=i*i*r;
          n('Feeder loss',`Three identical phase conductors each have ${r} Ω resistance and carry ${i} A RMS. Ignore neutral current. What is total conductor loss?`,'W',
            [3*p,p,2*p,p*sqrt(3)],'Each phase dissipates I²R. Add the three real losses directly.');
        }
        f('Power factor','A balanced load maintains the same real power and line voltage while its power factor rises from 0.60 to 0.90. What happens to the line current magnitude?',
          'It falls to two-thirds|It rises by half|It falls to four-ninths|It stays fixed','From P = √3 VₗIₗ PF, current is inversely proportional to PF. Its ratio is 0.60/0.90.');

        // Midterm
        {
          const k=pick(2,3,5),v=pick(60,120,180),i=v/(5*k);
          n('Phasor magnitude',`A load of ${4*k} − j${3*k} Ω is supplied by ${v} V RMS. Find the RMS current magnitude.`,'A',
            [i,v/(4*k),v/(3*k),v/(7*k)],`Impedance magnitude is ${5*k} Ω. Divide the voltage magnitude by this value.`);
        }
        f('Sinusoid reference','What is the RMS cosine-reference phasor for i(t) = 10√2 sin(ωt + 30°) A?',
          '10 ∠ −60° A|10 ∠ 30° A|10 ∠ 120° A|14.14 ∠ −60° A','Replace sin α by cos(α − 90°) and divide peak magnitude by √2.');
        {
          const k=pick(1,2,4);
          n('Parallel branches',`The resistor in a parallel RL load carries ${3*k} A RMS and the ideal inductor carries ${4*k} A RMS. Find total RMS current.`,'A',
            [5*k,7*k,k,4*k],'The branch currents are 90° apart. The supply current is the vector sum.');
        }
        {
          const s=pick(10,15,20),pf=pick(.6,.8),q=pf===.6?.8:.6;
          n('Complex power',`A single-phase load draws ${s} kVA at ${pf} leading power factor. Find signed reactive power absorbed.`,'kvar',
            [-s*q,s*q,-s*pf,s*pf],'Leading current gives negative Q. Multiply the apparent power by −√(1 − PF²).');
        }
        {
          const v=pick(400,480,600),i=pick(10,20,30),pf=pick(.75,.85,.9),p=v*i*pf/1000;
          n('Balanced input',`A balanced three-phase load takes ${i} A line current at ${v} V line-to-line and ${pf} power factor. Use RMS values. Find total real power.`,'kW',
            [sqrt(3)*p,p,3*p,sqrt(3)*p/pf],'Use P = √3 VₗIₗ PF with line quantities. Divide watts by 1,000.');
        }

        // Cumulative final
        f('Frequency response','A series RLC load operates below its resonant frequency. How does the source current compare with voltage?',
          'It leads|It lags|It is exactly in phase|It vanishes','Below resonance, capacitive reactance magnitude exceeds inductive reactance. The load is net capacitive.');
        {
          const r=pick(9,18,30,45);
          n('Load conversion',`Each resistor in a balanced delta is ${r} Ω. Find each equivalent wye resistance for the same terminal behavior.`,'Ω',
            [r/3,3*r,r/sqrt(3),r],'Balanced delta-to-wye conversion divides each delta impedance by three.');
        }
        {
          const p=pick(5,10,15),q=pick(1,2,3);
          n('Reactive compensation',`A facility absorbs ${p} kvar inductive. A parallel capacitor supplies ${q} kvar. Find the remaining net inductive reactive power.`,'kvar',
            [p-q,p+q,p,-p+q],'The capacitor contributes negative absorbed reactive power. Add signed contributions.');
        }
        f('Phase sequence','Given positive-sequence voltages Va = V∠0° and Vb = V∠−120°, which phasor is Vc?',
          'V∠120°|V∠−60°|V∠90°|V∠180°','The third phasor lags Vb by another 120°. The equivalent angle is +120°.');
        {
          const w=pick(100,200,500),l=pick(.01,.02,.04),c=1e6/(w*w*l);
          n('Series tuning',`Which C gives series resonance at ${w} rad/s with L = ${l*1000} mH?`,'μF',
            [c,c*1000,c/(4*pi*pi),c*2],'At resonance ωL = 1/(ωC). Solve C = 1/(ω²L) using the supplied angular frequency directly.');
        }
        f('Reference directions','A passive-reference load has S = −6 + j2 kVA. What does it do?',
          'Supplies real power and absorbs reactive power|Absorbs both real and reactive power|Supplies both real and reactive power|Absorbs real power and supplies reactive power','A negative real component indicates real power leaving the device. Positive Q denotes net reactive absorption.');
        break;
      }

      case 4: { // Transformers
        f('Mutual induction','Which quantity must change in time for an open-circuit secondary winding to develop transformer EMF?',
          'Flux linking the secondary|Secondary load resistance|Core cross section|Secondary turn count','Faraday’s law makes induced voltage proportional to the rate of change of flux linkage.');
        f('Frequency','An ideal 4:1 transformer is excited by a 60 Hz sinusoid. At what frequency does its secondary voltage oscillate?',
          '60 Hz|15 Hz|240 Hz|30 Hz','Both windings link the same time-varying flux. The turns ratio scales voltage amplitude.');
        {
          const v=pick(240,360,600),a=pick(3,4,6);
          n('Voltage ratio',`An ideal transformer has N₁/N₂ = ${a} and ${v} V RMS across the primary. Find secondary RMS voltage.`,'V',
            [v/a,v*a,v/a**2,v],'The ideal voltage ratio equals the turns ratio. Divide primary voltage by N₁/N₂.');
        }
        {
          const a=pick(2,3,5),i=pick(6,12,18);
          n('Current ratio',`An ideal transformer has ${a} primary turns for each secondary turn. The load draws ${i} A RMS. Find primary current magnitude.`,'A',
            [i/a,i*a,i,i/a**2],'Ampere-turn magnitudes balance, so I₁ = I₂ N₂/N₁.');
        }
        {
          const r=pick(6,8,10),a=pick(2,3,4);
          n('Impedance reflection',`A ${r} Ω secondary resistor is supplied through an ideal transformer with N₁/N₂ = ${a}. What resistance is seen at the primary?`,'Ω',
            [r*a*a,r*a,r/a,r/a**2],'Voltage and current transform inversely. Their ratio, impedance, scales with the square of N₁/N₂.');
        }
        f('Load angle','An ideal transformer supplies a load at 0.75 lagging power factor. What power factor does the source see?',
          '0.75 lagging|0.75 leading|Unity|0.5625 lagging','Scaling impedance by a positive real turns-ratio square preserves its angle.');
        f('Impedance matching','For a resistive Thévenin source and an ideal matching transformer, when does the adjustable reflected load receive maximum power?',
          'When it equals the source resistance|When it approaches zero|When it approaches infinity|When it equals twice the source resistance','Load power is proportional to R′/(Rs + R′)². This has its maximum at R′ = Rs.');
        f('Equivalent circuit','Which parameter models the real power dissipated by hysteresis and eddy currents in a practical transformer?',
          'Core-loss resistance|Magnetizing reactance|Secondary leakage reactance|Primary winding resistance','The shunt core-loss resistance draws an in-phase current for the modeled iron loss.');
        f('Leakage flux','Flux produced by the primary that does not link the secondary contributes mainly to which circuit element?',
          'Primary series leakage reactance|Shunt core-loss resistance|Secondary copper resistance|Ideal turns ratio','Flux confined to a winding adds a self-induced voltage drop associated with its series leakage inductance.');
        {
          const v=pick(100,120,200),p=pick(20,25,40);
          n('Open-circuit test',`At ${v} V RMS an open-circuit test measures ${p} W. Neglect series voltage drops and winding loss. Find the core-loss resistance referred to the tested side.`,'Ω',
            [v*v/p,v/p,p/v,v*v/(2*p)],'The core-loss resistor dissipates V²/Rc. Set this equal to the wattmeter reading.');
        }
        {
          const k=pick(.1,.2,.3);
          n('Excitation phasor',`An open-circuit test gives total current ${F(5*k)} A and in-phase current ${F(3*k)} A. Find the quadrature magnetizing current magnitude.`,'A',
            [4*k,2*k,8*k,5*k],'The in-phase and quadrature components form a right triangle. Compute √(I₀² − Ic²).');
        }
        {
          const p=pick(45,75,90),i=pick(3,5,6);
          n('Short-circuit test',`A single-phase short-circuit test gives ${p} W at ${i} A. Assume negligible shunt power. Find equivalent series resistance on the test side.`,'Ω',
            [p/i**2,p/i,i**2/p,p*i**2],'At low applied voltage core loss is small. Divide measured copper loss by squared current.');
        }
        f('Polarity','Which voltage relation follows from the dot convention for two ideally coupled windings?',
          'Both dotted terminals are positive together relative to their undotted ends|The dots identify equal current magnitudes|The two dotted voltages must differ by 90°|The dots always mark the higher-voltage winding','Dots identify like instantaneous induced polarities. The turns determine the voltage magnitudes.');
        {
          const v=pick(110,120,230),r=pick(3,4,6);
          n('Regulation',`The no-load secondary voltage is ${F(v*(1+r/100))} V and the loaded voltage is ${v} V. Find regulation using loaded voltage as denominator.`,'%',
            [r,-r,100*r/(100+r),100+r],'Subtract loaded voltage from no-load voltage, then divide by loaded voltage and multiply by 100.');
        }
        f('Leading loads','Why can a transformer exhibit negative voltage regulation at a leading power factor?',
          'The reactive voltage contribution can offset the resistive drop|Core resistance becomes negative|Copper loss reverses direction|Load frequency falls below zero','For leading current the first-order voltage change contains R cos φ − X sin φ. This quantity can be negative.');
        {
          const p=pick(160,240,400),k=pick(.25,.5,.75);
          n('Copper loss',`Rated-current copper loss is ${p} W. At ${k*100}% of rated current with unchanged winding resistance, what copper loss is expected?`,'W',
            [p*k*k,p*k,p,p/k],'Copper loss scales with current squared. Multiply the rated loss by the square of the load fraction.');
        }
        {
          const p=pick(1500,2000,3000),c=pick(30,45,60),w=pick(80,100,120);
          n('Efficiency',`A transformer delivers ${p} W with ${c} W core loss and ${w} W copper loss. Find efficiency.`,'%',
            [100*p/(p+c+w),100*p/(p+c),100*p/(p+w),100*(p+c+w)/p],'Input real power equals delivered real power plus both losses. Use output divided by input.');
        }
        f('Peak efficiency','At fixed secondary terminal voltage and fixed positive power factor, a transformer has constant core loss and copper loss proportional to current squared. What condition gives the peak efficiency as current varies?',
          'Copper loss equals core loss|Copper loss vanishes|Output equals core loss|Output equals total loss','Balancing the fixed and variable losses minimizes loss per unit of output under the stated assumptions.');
        f('Laminations','What is the main purpose of insulating the thin magnetic sheets in a transformer core?',
          'Restrict circulating eddy currents|Eliminate the magnetizing current|Make the turns ratio adjustable|Increase the winding resistance','Dividing the core into insulated layers restricts induced currents to small paths and reduces heating.');
        f('Flux waveform','In a sinusoidal transformer, when does induced voltage magnitude reach a maximum?',
          'At a flux zero crossing|At positive peak flux|At negative peak flux|When the flux slope is zero','Induced voltage follows dΦ/dt. The slope of a sinusoid is greatest in magnitude at its zero crossings.');

        // Midterm
        {
          const v=pick(12,24,36),t=pick(15,20,30);
          n('Turns design',`A transformer produces ${v} V RMS from a ${t}-turn winding. How many turns on the same ideal core produce ${4*v} V RMS?`,'turns',
            [4*t,t,2*t,16*t],'The volts per turn are common to both windings. Quadrupling voltage requires four times as many turns.');
        }
        {
          const r=pick(2,4,8),k=pick(2,3,4);
          n('Speaker matching',`A source with ${r} Ω internal resistance drives a ${r*k*k} Ω speaker through an ideal transformer. Which N₂/N₁ gives maximum speaker power?`,'',
            [k,1/k,k*k,1/(k*k)],'The source sees RL/(N₂/N₁)². Set this equal to the internal resistance and take the positive square root.');
        }
        f('Steady excitation','Suppose the core flux has settled to a constant value. What is the secondary induced voltage in an open winding?',
          'Zero|The primary voltage times the turns ratio|A sinusoid at the original rated frequency|A constant proportional to the flux magnitude','A constant flux has zero time derivative, so the winding has no transformer EMF in this condition.');
        {
          const k=pick(1,2,4),i=pick(4,5,8);
          n('Leakage reactance',`A single-phase transformer short-circuit test reads ${5*k*i} V, ${i} A and ${3*k*i*i} W. Neglect the excitation branch. Find the magnitude of total series leakage reactance on that side.`,'Ω',
            [4*k,2*k,3*k,5*k],`The test gives Z = V/I = ${5*k} Ω and R = P/I² = ${3*k} Ω. Compute X = √(Z² − R²).`);
        }
        {
          const a=pick(4,6,8),x=pick(.12,.18,.24);
          n('Referred quantities',`The high-to-low turns ratio is ${a}. A leakage reactance of ${F(a*a*x)} Ω is given on the high side. Refer it to the low side.`,'Ω',
            [x,a*x,a*a*x,a*a*a*x],'A high-side impedance is divided by the square of the high-to-low turns ratio when referred to the low side.');
        }
        {
          const s=pick(10,15,20),k=pick(.5,.75),pf=pick(.8,.9);
          n('Output power',`A ${s} kVA single-phase transformer operates at rated terminal voltage and ${100*k}% rated current at ${pf} power factor. Find real output power.`,'kW',
            [s*k*pf,s*k,s*pf,s*k/pf],'Actual apparent power is the rated kVA times the load fraction. Multiply by the power factor.');
        }
        f('Parameter extraction','Why is an open-circuit test useful for estimating the excitation branch?',
          'The small no-load current usually makes series drops small|The open secondary forces zero flux|The open secondary draws rated current|The test eliminates hysteresis','With a small series drop the applied voltage closely approximates the voltage across the excitation branch.');
        {
          const v=pick(115,208,230);
          n('Polarity comparison',`Two ideal ${v} V secondary sources have opposite polarity when each is measured from a common reference. Find the RMS voltage between their other open terminals.`,'V',
            [2*v,0,v,v*sqrt(2)],'The measured difference is the magnitude of V − (−V), twice one winding voltage.');
        }
        {
          const r=pick(.15,.25,.4),i=pick(10,15,20),v=pick(100,150,200);
          n('Series drop',`A secondary supplies ${v} V at ${i} A and unity power factor. Its equivalent series resistance is ${r} Ω and reactance is negligible. Estimate no-load voltage with fixed primary excitation.`,'V',
            [v+i*r,v-i*r,v,v+i*i*r],'The resistive drop is in phase with terminal voltage at unity power factor. Add IR to the terminal voltage.');
        }
        {
          const k=pick(.4,.5,.6,.7),w=pick(200,400,800);
          n('Optimal loading',`Core loss is ${F(w*k*k)} W and full-load copper loss is ${w} W. At fixed voltage and power factor, what percent of rated current maximizes efficiency?`,'%',
            [k*100,k*k*100,100/k,100],'Solve x² Pcu,rated = Pcore for the positive load fraction x.');
        }
        f('Excitation branch','At its rated sinusoidal voltage, a transformer draws excitation current with a loss component and a magnetizing component. How do they combine?',
          'By phasor addition at right angles|By arithmetic addition of magnitudes|By subtracting magnitudes|By multiplying the components','The loss branch current follows voltage while ideal magnetizing current lags it by 90°.');

        // Cumulative final
        {
          const s=pick(12,18,24),v=pick(120,240,480),i=1000*s/v;
          n('Nameplate current',`A single-phase ${s} kVA transformer has a ${v} V winding. Find that winding’s rated RMS current.`,'A',
            [i,i/sqrt(3),i/3,i/1000],'For a single phase, divide rated VA by winding voltage.');
        }
        f('Voltage and flux','At fixed sinusoidal winding voltage and turns, supply frequency is halved. In the ideal voltage model, how does peak core flux change?',
          'It doubles|It halves|It quadruples|It remains unchanged','For a sinusoid, V ≈ 4.44 f N Φpeak. Lower frequency at fixed voltage raises required peak flux.');
        {
          const r=pick(4,6,8),v=pick(24,36,48),p=v*v/(4*r);
          n('Matched power',`A source of ${v} V RMS open-circuit voltage has ${r} Ω internal resistance. An ideal transformer reflects a matched resistive load. Find load power.`,'W',
            [p,2*p,4*p,p/2],'At a match, the reflected load receives half the source voltage. Its power is (V/2)²/Rs.');
        }
        {
          const v=pick(90,120,150),x=pick(.6,.8,1.2);
          n('Magnetizing branch',`A sinusoidal excitation branch draws ${x} A of purely magnetizing current at ${v} V RMS. Find magnetizing reactance.`,'Ω',
            [v/x,v*x,v/x/2,x/v],'The purely inductive branch obeys Im = V/Xm in magnitude.');
        }
        f('Model location','In an exact primary-referred equivalent circuit, the shunt excitation branch sees which voltage?',
          'The internal primary voltage after primary series drops|The external source voltage under all conditions|Only the primary leakage drop|Only the secondary winding resistive drop','Magnetizing flux is driven by the induced primary voltage. Moving the branch to the terminals is an approximation.');
        {
          const p=pick(500,800,1000),pf=pick(.7,.8,.9),a=pick(2,3,4);
          n('Input apparent power',`An ideal transformer with N₁/N₂ = ${a} delivers ${p} W at ${pf} power factor. Find source apparent power.`,'VA',
            [p/pf,p,p*pf,a*p/pf],'An ideal transformer conserves complex power. Divide output real power by load power factor.');
        }
        f('Regulation comparison','At fixed current magnitude and power factor magnitude between 0 and 1, how does first-order regulation change when current shifts from lagging to leading? Assume positive leakage reactance.',
          'It decreases|It increases|It stays the same|It must become exactly zero','The reactive term changes from +IX sin φ to −IX sin φ while the resistive term is unchanged.');
        {
          const k=pick(2,3),i=pick(5,8,10),r=pick(.1,.2,.3);
          n('Two winding losses',`An ideal current ratio gives I₁ = ${i} A and I₂ = ${i*k} A. Each winding has ${r} Ω resistance. Estimate total winding loss using those RMS currents.`,'W',
            [r*i*i*(1+k*k),r*i*i*(1+k)**2,r*i*i*k*k,2*r*i*i],'Use the current and resistance of each winding on its own side, then sum the two I²R losses.');
        }
        break;
      }

      case 5: { // Electromechanical Energy Conversion
        f('Force direction','A straight conductor carries current to the right in a magnetic field directed into the page. What is the force direction?',
          'Up the page|Down the page|Out of the page|To the right','Apply the right-hand rule to the current-length vector crossed with B.');
        {
          const b=pick(.3,.45,.6),l=pick(.25,.4,.5),i=pick(3,5,8);
          n('Conductor force',`A conductor of active length ${l} m carries ${i} A perpendicular to ${b} T. Find force magnitude.`,'N',
            [b*l*i,b*i,b*l/i,b*i/l],'For perpendicular current and field, F = Bℓi.');
        }
        {
          const b=pick(.25,.45,.6),v=pick(4,6,8),l=pick(.2,.3,.4);
          n('Motional voltage',`A ${l} m bar moves at ${v} m/s in a ${b} T field. Motion, bar and field are mutually perpendicular. Find induced voltage magnitude.`,'V',
            [b*l*v,b*v,b*v/l,b*l/v],'The conductor cuts field lines at a rate set by its swept area per second. Use e = Bℓv.');
        }
        f('Motion and field','An isolated conductor moves parallel to a uniform magnetic field. What motional EMF develops between its ends?',
          'Zero|Bℓv in all orientations|Half the perpendicular maximum|A value set by conductor resistance','For parallel vectors, v × B is zero, so integrating along the moving conductor gives zero.');
        {
          const f1=pick(8,12,20),v=pick(1.5,2,3);
          n('Mechanical power',`A bar travels at ${v} m/s in the direction of a ${f1} N force. How much mechanical power does the force deliver?`,'W',
            [v*f1,f1/v,v/f1,v*f1/2],'Mechanical power is the dot product of force and velocity.');
        }
        f('Energy conversion','For the ideal perpendicular sliding bar with consistent references, which relation connects the electrical and mechanical conversion ports?',
          'ei = Fv|ev = Fi|e/i = Fv|ei = F/v','Substitute e = Bℓv and F = Bℓi to obtain the same power at both ports.');
        {
          const v=pick(18,24,30),e=pick(5,7,8),r=pick(2,3,4);
          n('Back EMF',`A sliding-bar motor has supply ${v} V, opposing EMF ${e} V and resistance ${r} Ω. Find steady current.`,'A',
            [(v-e)/r,(v+e)/r,v/r,e/r],'At steady state the resistive drop is the supply voltage minus back EMF.');
        }
        f('Operating mode','A bar is pulled fast enough that its positive motional EMF exceeds the positive DC source voltage. The circuit has positive resistance and has settled. Which state follows?',
          'Current returns to the source|The motor draws more positive current|The current becomes exactly zero|Force continues to aid the imposed motion','From i = (V − e)/R the current reverses. Mechanical input is converted to electrical output.');
        {
          const v=pick(6,9,12),k=pick(.25,.4,.6);
          n('Ideal no-load speed',`A lossless mechanical load demands zero force from a linear motor. Its back EMF is ${k} V per m/s at a supply of ${v} V. Find ideal equilibrium speed.`,'m/s',
            [v/k,v*k,k/v,v/(2*k)],'With no opposing force or friction, equilibrium current is zero. Back EMF equals the source voltage.');
        }
        f('Electrical transient','A finite step in applied voltage excites a winding with finite positive inductance. What must be continuous at the switching instant?',
          'Winding current|Current derivative|Terminal voltage|Applied electrical power','A current jump would require an impulse in winding voltage. The current derivative can change immediately.');
        {
          const v=pick(10,15,20),l=pick(.1,.2,.4);
          n('Current slope',`At rest and zero current, a linear actuator winding has inductance ${l} H. A ${v} V source is applied. Find initial di/dt.`,'A/s',
            [v/l,v*l,l/v,0],'Initially the resistive drop and speed EMF vanish. All source voltage appears across L.');
        }
        {
          const f1=pick(12,18,24),d=pick(2,4,6),m=pick(3,5,8);
          n('Mechanical dynamics',`A ${m} kg slider has a ${f1} N forward force and a ${d} N opposing load. Find acceleration.`,'m/s²',
            [(f1-d)/m,(f1+d)/m,f1/m,(f1-d)*m],'Subtract the opposing load and divide the net force by mass.');
        }
        {
          const speed=pick(600,900,1200,1800);
          n('Angular speed',`Convert ${speed} rpm to angular speed.`,'rad/s',
            [speed*pi/30,speed/60,speed*pi/60,speed*2*pi],'Divide revolutions per minute by 60, then multiply by 2π radians per revolution.');
        }
        {
          const f1=pick(30,50,80),r=pick(.08,.12,.15);
          n('Torque',`One tangential force of ${f1} N acts at a radius of ${r} m. What torque magnitude results?`,'N·m',
            [f1*r,f1/r,2*f1*r,0],'Use the perpendicular lever arm, so torque is radius times tangential force.');
        }
        f('Stall','A stationary energized motor develops a nonzero torque. What is its instantaneous mechanical power at the shaft?',
          'Zero|Equal to input power|Equal to the torque in watts|Twice the copper loss','The product of torque and angular speed is zero at standstill.');
        f('Uniform field','For a current-carrying planar loop in a uniform field, which orientation gives maximum torque magnitude?',
          'Loop normal perpendicular to B|Loop normal tilted 30° from B|Loop normal parallel to B|Loop normal tilted 120° from B','Torque magnitude is NIAB sin θ when θ is the angle between the loop normal and B.');
        f('Radial field','Two active sides of a rotating loop carry opposite currents. Equal tangential forces act in opposite directions at opposite radii. What is the net effect?',
          'Zero net force and nonzero torque|Zero torque and nonzero net force|Both force and torque vanish|A net force along the shaft','The linear forces cancel while both moments point along the same shaft direction.');
        {
          const i=pick(2,3,5),s=pick(.1,.25,.4);
          n('Coenergy',`A linear actuator has dL/dx = ${s} H/m at a fixed ${i} A. Find the electromagnetic force along x.`,'N',
            [.5*i*i*s,i*i*s,.5*i*s,-.5*i*i*s],'Differentiate magnetic coenergy ½L(x)i² with respect to position at fixed current.');
        }
        f('Reluctance force','For a single linear winding with inductance increasing as overlap grows, what happens to the magnetic force if current reverses at the same magnitude?',
          'It still acts toward greater overlap|It reverses|It becomes zero|It doubles','The force is proportional to i² dL/dx, which is unchanged by reversing the current sign.');
        {
          const p=pick(400,600,800),a=pick(20,40,60),s=pick(80,100,120);
          n('Energy accounting',`A converter receives ${p} W electrically, loses ${a} W to heat and stores magnetic energy at ${s} J/s. Find mechanical output power.`,'W',
            [p-a-s,p-a+s,p-a,p-s],'Subtract heat loss and the rate of increase in stored energy from input power.');
        }
        // Cumulative final
        {
          const r=pick(.08,.1,.12),k=pick(.3,.4,.5),w=pick(80,120,150);
          n('Rotating conductors',`Two active conductors in series each have Bℓ = ${k} T·m and radius ${r} m. Their motional EMFs add in a radial field. Find total EMF at ${w} rad/s.`,'V',
            [2*k*r*w,k*r*w,k*w,2*k*w],'Each side moves at rω and contributes Bℓrω. Add both sides.');
        }
        f('Coenergy derivative','A variable-inductance device is analyzed by differentiating magnetic coenergy with respect to displacement. Which electrical variable is held fixed?',
          'Current|Flux linkage|Terminal voltage|Input power','The independent electrical variable of coenergy is current. Magnetic energy instead uses flux linkage.');
        {
          const t=pick(12,18,30),d=pick(3,5,7),j=pick(.2,.4,.5);
          n('Rotational dynamics',`A rotor of inertia ${j} kg·m² has electromagnetic torque ${t} N·m and opposing torque ${d} N·m. Find angular acceleration.`,'rad/s²',
            [(t-d)/j,t/j,(t+d)/j,(t-d)*j],'Use the rotational equation Jα = Te − Tload.');
        }
        break;
      }

      case 6: { // DC Machines
        f('Construction','In a conventional brushed DC motor, which part reverses the current connection of each rotating coil at appropriate angular positions?',
          'Commutator|Field pole|Shaft bearing|Stator yoke','The segmented commutator changes coil connections as the rotor moves past stationary brushes.');
        f('Brush voltage','What waveform reaches the brushes of an ideal uniformly rotating single-loop DC generator using a split ring in a uniform field?',
          'Pulsating unidirectional voltage|A pure sinusoid of alternating polarity|Perfectly constant DC|Zero at every rotor angle','The split ring swaps the coil connections every half-turn. The brush voltage follows the rectified coil EMF.');
        {
          const poles=pick(4,6,8),angle=pick(12,20,24);
          n('Electrical angle',`A ${poles}-pole armature rotates through ${angle} mechanical degrees. Find its electrical displacement.`,'degrees',
            [angle*poles/2,angle*poles,angle*2/poles,angle],'Electrical angle is mechanical angle times the number of pole pairs.');
        }
        f('Windings','A six-pole DC armature uses a simplex lap winding. How many parallel armature paths are present?',
          '6|2|3|12','The path count of a simplex lap winding equals the number of poles.');
        f('Windings','What is the parallel path count of a conventional simplex wave winding?',
          'Two|One per pole|One per pole pair|Twice the pole count','A simplex wave winding connects its conductors into two parallel paths across the brushes.');
        {
          const k=pick(.25,.4,.75),w=pick(100,120,180);
          n('Generated voltage',`With KₐΦ = ${k} V·s/rad, find the internal EMF at ${w} rad/s.`,'V',
            [k*w,w/k,k*w*2,k*w/(2*pi)],'The EMF constant multiplies mechanical angular speed directly.');
        }
        {
          const k=pick(.3,.5,.8),i=pick(12,18,24);
          n('Motor torque',`A DC motor has torque constant ${k} N·m/A and armature current ${i} A. Find developed torque.`,'N·m',
            [k*i,i/k,k*i/2,k*i*i],'Developed torque equals KₐΦ times armature current for fixed flux.');
        }
        {
          const v=pick(100,120,200),i=pick(15,20,30),r=pick(.15,.25,.4);
          n('Motor voltage',`A ${v} V motor armature draws ${i} A at steady state through ${r} Ω. Neglect brush drop. Find back EMF.`,'V',
            [v-i*r,v+i*r,v,i*r],'The internal voltage opposes the supply, so E = V − IₐRₐ.');
        }
        {
          const v=pick(100,120,220),i=pick(12,16,20),r=pick(.2,.3,.5);
          n('Generator voltage',`A DC generator delivers ${i} A from its armature at ${v} V terminal voltage. Armature resistance is ${r} Ω. Neglect brush drop. Find generated EMF.`,'V',
            [v+i*r,v-i*r,v,i*r],'Supplying positive output current requires internal EMF above the terminal voltage by IₐRₐ.');
        }
        f('Field connection','Which connection places the field winding directly across the armature terminals of a simple two-winding DC motor?',
          'Shunt|Series|Separately excited|Permanent magnet','A shunt field is parallel to the armature, so the two branches see the same voltage.');
        {
          const i=pick(25,30,40),v=pick(100,120,200),r=pick(80,100,120);
          n('Shunt motor',`A ${v} V shunt motor draws ${i} A from the line. Field resistance is ${r} Ω. Find steady armature current.`,'A',
            [i-v/r,i+v/r,i,v/r],`The field takes ${F(v/r)} A. Subtract this current from the total motor input.`);
        }
        {
          const i=pick(22,28,32),j=pick(.8,1.2,1.5);
          n('Shunt generator',`A shunt generator armature supplies ${i} A. Its shunt field takes ${j} A. How much current reaches the external load?`,'A',
            [i-j,i+j,i,j],'Generated armature current divides between the field branch and the external load.');
        }
        f('Series motor','In an unsaturated series DC motor with flux proportional to armature current, what happens to developed torque when current doubles?',
          'It quadruples|It doubles|It halves|It stays fixed','Both flux and current double in T = KₐΦIₐ, producing a factor of four.');
        f('Self-excitation','In a shunt generator with no external field supply, what produces the initial small voltage as the shaft begins to rotate?',
          'Residual magnetism|Full-load copper loss|External load current|Armature resistance alone','Remanent flux produces a small EMF that can supply reinforcing field current if the connection is correct.');
        f('Magnetization curve','At a fixed shaft speed, why does a DC generator’s open-circuit voltage rise more slowly at high field current?',
          'The magnetic circuit approaches saturation|Armature current increases without limit|The shaft frequency becomes zero|The number of turns decreases','Additional field MMF produces less extra flux in the saturated region. Generated EMF follows flux at fixed speed.');
        {
          const i=pick(8,12,15),r=pick(.12,.2,.3);
          n('Armature heating',`A steady ${i} A flows through a ${r} Ω DC armature. Find copper loss.`,'W',
            [i*i*r,i*r,i*i/r,i*i*r/2],'Use Pcu = Iₐ²Rₐ. DC current needs no peak-to-RMS conversion.');
        }
        {
          const e=pick(80,100,150),i=pick(12,20,24),p=pick(100,150,200);
          n('Shaft power',`A motor operates with E = ${e} V and Iₐ = ${i} A. Rotational losses total ${p} W. Find shaft output.`,'W',
            [e*i-p,e*i,e*i+p,p],`The air-gap conversion provides ${e*i} W. Subtract rotational loss to find usable shaft power.`);
        }
        f('Field weakening','At nearly constant back EMF, field flux falls to 80% of its earlier value. How does the ideal DC motor speed change?',
          'It rises by 25%|It rises by 20%|It falls by 20%|It stays fixed','For fixed E, speed is inversely proportional to flux. The ratio 1/0.8 equals 1.25.');
        f('Speed control','At fixed flux and fixed armature current, what is the effect of adding positive series resistance while keeping the supply voltage unchanged?',
          'Lower steady speed|Higher steady speed|Unchanged speed|Zero copper loss','More voltage drops in resistance, leaving a smaller back EMF. Lower E at fixed flux means lower speed.');
        f('Starting model','Why can V/Rₐ overestimate the current at the exact instant a stationary DC motor is energized from zero current?',
          'Finite armature inductance prevents an instantaneous current jump|Back EMF is already at its rated value|The armature circuit has infinite steady resistance|Torque is independent of armature current','The resistive approximation ignores Lₐ di/dt. The current builds over an electrical transient.');

        // Cumulative final
        {
          const v=pick(90,120,150),i=pick(50,60,75),r=pick(.1,.2,.3);
          n('Starting resistance',`In a zero-speed resistive approximation, what added series resistance limits a ${v} V armature with Rₐ = ${r} Ω to ${i} A?`,'Ω',
            [v/i-r,v/i+r,v/i,r],'Required total resistance equals V/I. Subtract the winding resistance already present.');
        }
        f('Compound excitation','Which compound connection causes series-field MMF to strengthen the shunt-field MMF as positive load current rises?',
          'Cumulative compound|Differential compound|Shunt only|Separate field only','Cumulative windings are oriented so the two positive MMF contributions aid each other.');
        {
          const k=pick(.4,.6,.8),t=pick(8,12,16),r=pick(.2,.3,.4),v=120,i=t/k;
          n('Load intersection',`A DC motor has E = ${k}ω and T = ${k}Iₐ in SI units, a 120 V supply and ${r} Ω armature resistance. It must develop ${t} N·m. Find steady speed.`,'rad/s',
            [(v-i*r)/k,v/k,(v+i*r)/k,(v-i*r)*k],`Required armature current is ${F(i)} A. Divide the resulting back EMF V − IₐRₐ by the machine constant.`);
        }
        {
          const v=pick(48,60,100),i=pick(25,30,35),shaft=Math.round(.8*v*i);
          n('Efficiency boundary',`A shunt motor’s total line current is ${i} A at ${v} V. It delivers ${shaft} W on the shaft. What is overall efficiency?`,'%',
            [80,20,125,100],'Use total terminal input VI, which already includes the shunt field. Divide shaft power by this input.');
        }
        f('Voltage build-up','For the usual no-load shunt generator approximation, what determines a nonzero equilibrium field current at fixed speed?',
          'Intersection of the open-circuit characteristic and the field-resistance line|Peak value of armature current|Intersection of two shaft torque curves|A zero of field resistance','Steady generated voltage must match the field voltage required by the same field current.');
        {
          const p=pick(4,6,8),z=pick(144,192,240);
          n('Machine constant',`A simplex lap armature has ${p} poles and ${z} conductors. Using Kₐ = pZ/(2πa), calculate Kₐ.`,'',
            [z/(2*pi),p*z/(4*pi),z/(4*pi),p*z/(2*pi)],'Simplex lap winding gives a = p, so Kₐ reduces to Z/(2π).');
        }
        f('Operating envelope','During ideal field weakening above base speed, assume rated armature current and nearly constant armature EMF. What quantity remains nearly constant?',
          'Converted power|Torque|Flux per pole|Armature speed','Converted power is E Iₐ. With both factors held nearly fixed, torque decreases as speed rises.');
        break;
      }

      case 7: { // Induction Machines
        f('Rotor construction','Which feature closes the electrical paths of a squirrel-cage rotor?',
          'Conducting end rings joining the bars|Brushes feeding a DC winding|An external three-phase supply|An insulated air gap','The end rings connect the rotor bars to provide closed paths for induced current.');
        f('Rotating field','What happens to the fundamental rotating field when any two stator supply phases are interchanged at fixed frequency?',
          'Its direction reverses at the same speed magnitude|Its speed doubles|Its direction stays fixed and speed halves|It becomes stationary','Reversing phase sequence reverses the traveling field. Frequency and pole count still set speed magnitude.');
        {
          const a=pick(100,180,240);
          n('Resultant MMF',`A balanced three-phase stator has windings spaced 120 electrical degrees apart. Each phase produces a sinusoidal fundamental MMF with peak ${a} A·turn. What is the magnitude of the combined rotating MMF?`,'A·turn',
            [1.5*a,3*a,a,sqrt(3)*a],'The space and time displacements of the three phases produce a constant resultant of 1.5 times one phase peak.');
        }
        {
          const p=pick(4,6,8),h=pick(50,60);
          n('Field speed',`A ${p}-pole induction motor is supplied at ${h} Hz. Find synchronous mechanical speed.`,'rpm',
            [120*h/p,60*h/p,240*h/p,120*h],'Use ns = 120f/p, where p counts all poles.');
        }
        {
          const s=pick(2,3,4,5),ns=pick(1200,1500,1800),r=ns*(100-s)/100;
          n('Slip',`The field moves at ${ns} rpm and the rotor at ${r} rpm in the same direction. Calculate percent slip.`,'%',
            [s,-s,100-s,100*s/(100-s)],'Subtract rotor speed from synchronous speed, then divide by synchronous speed and multiply by 100.');
        }
        {
          const h=pick(50,60),p=pick(4,6,8),s=pick(.02,.04,.06),ns=120*h/p;
          n('Rotor speed',`A ${p}-pole motor at ${h} Hz runs with slip ${s}. Find rotor speed.`,'rpm',
            [ns*(1-s),ns*s,ns*(1+s),ns],`Synchronous speed is ${ns} rpm. Multiply by 1 − s.`);
        }
        {
          const h=pick(50,60),s=pick(.015,.025,.035,.05);
          n('Rotor frequency',`A stator supply of ${h} Hz produces slip ${s}. What is the rotor electrical frequency?`,'Hz',
            [s*h,h*(1-s),h,h/s],'The rotor encounters the traveling field at the slip fraction of stator frequency.');
        }
        f('Reference frames','At steady positive motoring slip, how fast does the fundamental rotor MMF wave travel relative to the stator?',
          'At synchronous speed|At mechanical rotor speed|At slip speed|At twice synchronous speed','Rotor motion contributes (1 − s)ns and the rotor field adds sns relative to the rotor.');
        {
          const e=pick(80,120,160),s=pick(.03,.04,.05);
          n('Rotor EMF',`At fixed air-gap flux a rotor phase develops ${e} V RMS at standstill. What is its induced voltage magnitude at slip ${s}?`,'V',
            [e*s,e*(1-s),e/s,e],'The rotor winding voltage scales with relative speed. Multiply the standstill EMF by the magnitude of slip.');
        }
        f('Synchronous limit','In the ideal fundamental induction model, why is rotor torque zero at exact synchronous speed?',
          'Relative field speed and induced rotor EMF vanish|Stator frequency falls to zero|Rotor resistance becomes infinite physically|Air-gap flux must become zero','With no relative motion, the fundamental field induces no rotor current to produce torque.');
        {
          const r=pick(.12,.18,.24),s=pick(.03,.04,.06);
          n('Equivalent circuit',`A stator-referred rotor phase has R₂′ = ${r} Ω. Find the effective resistance R₂′/s at slip ${s}.`,'Ω',
            [r/s,r*s,r,r*(1-s)/s],'The effective rotor branch includes both the physical copper-loss term and a mechanical conversion term.');
        }
        f('Resistance split','Which term represents the mechanical conversion component when R₂′/s is split into two series resistances?',
          'R₂′(1 − s)/s|sR₂′|R₂′/(1 − s)|R₂′ alone','Subtract the copper term R₂′ from R₂′/s. The remainder represents converted power.');
        {
          const p=pick(8,12,20),s=pick(.02,.03,.05);
          n('Rotor copper loss',`A motor receives ${p} kW across the air gap at slip ${s}. Find rotor copper loss.`,'W',
            [p*s*1000,p*(1-s)*1000,p*s,p*1000],'Rotor copper loss is s times air-gap power. Convert kW to watts.');
        }
        {
          const p=pick(10,15,25),s=pick(.025,.04,.05);
          n('Converted power',`Air-gap power is ${p} kW and slip is ${s}. Find developed mechanical power before rotational losses.`,'kW',
            [p*(1-s),p*s,p/(1-s),p],'Subtract the rotor copper loss sPag from Pag.');
        }
        {
          const p=pick(6000,9000,12000),ns=pick(1200,1500,1800);
          n('Developed torque',`An induction machine has air-gap power ${p} W and synchronous speed ${ns} rpm. Find electromagnetic torque.`,'N·m',
            [30*p/(pi*ns),p/ns,p*60/ns,60*p/(pi*ns)],'Use Te = Pag/ωs. Convert synchronous rpm to mechanical rad/s by multiplying by 2π/60.');
        }
        f('Generation','A prime mover drives the rotor faster than the stator field in its direction of rotation. Which sign pair applies with positive power defined from stator to rotor?',
          'Negative slip and negative air-gap power|Positive slip and negative air-gap power|Negative slip and negative rotor copper loss|Positive slip and positive air-gap power','Above synchronous speed s is negative. Air-gap power reverses while physical rotor copper loss remains nonnegative.');
        f('Plugging','The rotor rotates opposite a stator field defined as positive. Which slip range describes this condition?',
          's greater than 1|s between 0 and 1|s equal to 0|s less than 0','With negative rotor speed, (ns − n)/ns exceeds 1. Electromagnetic torque opposes the motion.');
        f('Mechanical balance','For a constant load torque, which torque-speed slope gives a locally restoring equilibrium after a small speed increase?',
          'Negative developed torque slope versus speed|Positive developed torque slope versus speed|Zero torque at every speed|Any slope whenever slip is positive','A negative slope makes produced torque fall below load torque as speed rises, decelerating the rotor toward equilibrium.');
        {
          const p=pick(12,16,24),c=pick(.4,.6,.8),w=pick(.1,.2,.3);
          n('Stator balance',`A motor takes ${p} kW. Stator copper loss is ${c} kW and stator core loss is ${w} kW. Find air-gap power.`,'kW',
            [p-c-w,p-c,p-w,p+c+w],'The two stator losses occur before power crosses the air gap. Subtract both from terminal input.');
        }
        f('Efficiency boundary','Why does the ratio 1 − s usually exceed the complete motor efficiency in the motoring region?',
          'It accounts only for the rotor conversion stage|It includes all stator and mechanical losses|It counts shaft power twice|It equals the terminal power factor','The ratio Pconv/Pag excludes stator losses and rotational losses. Overall efficiency uses shaft output and terminal input.');

        // Cumulative final
        {
          const h=pick(50,60),p=pick(4,6),ns=120*h/p,k=pick(2,4,6),speed=ns*(100+k)/100;
          n('Generating frequency',`A ${p}-pole machine with a ${h} Hz stator supply is driven at ${speed} rpm in the field direction. Find rotor frequency magnitude.`,'Hz',
            [h*k/100,-h*k/100,h*(1+k/100),h],`At ${ns} rpm synchronous speed the slip is −${k}%. Use the absolute value for frequency magnitude.`);
        }
        {
          const i=pick(6,8,12),r=pick(.15,.2,.25),s=pick(.04,.05,.08),w=3*i*i*r;
          n('Rotor circuit',`Each referred rotor phase carries ${i} A RMS through R₂′ = ${r} Ω at slip ${s}. Find three-phase air-gap power.`,'W',
            [w/s,w,w/(3*s),w*(1-s)/s],'Each rotor branch represents I₂′²R₂′/s. Multiply by three for balanced phases.');
        }
        f('Standstill','At standstill with a nonzero stator frequency, what fraction of positive air-gap power becomes developed mechanical power in the basic induction model?',
          'Zero|One-quarter|One-half|All of it','Slip equals one. Torque can exist, but the stationary rotor has zero mechanical power.');
        {
          const p=pick(6000,9000,12000),s=pick(.03,.05,.06),w=pick(100,150,200);
          n('Shaft output',`An induction motor has Pag = ${p} W, slip ${s} and rotational losses ${w} W. Find delivered shaft power.`,'W',
            [p*(1-s)-w,p*(1-s),p-w,p*s+w],'First remove the slip fraction of air-gap power. Then subtract rotational losses.');
        }
        f('Rotor comparison','Which induction rotor normally makes its three-phase winding accessible through slip rings?',
          'Wound rotor|Cast squirrel cage|Solid end-ring cage|Double cage with shorted bars','A wound rotor has accessible phase connections. A cage closes its circuits internally.');
        {
          const h=pick(50,60),t=pick(60,80,120),k=pick(.85,.9,.95),p=pick(10,15,20),v=4.44*h*t*k*p/1000;
          n('Standstill winding EMF',`For sinusoidal flux of ${p} mWb peak, a rotor phase has ${t} series turns and winding factor ${k}. Find standstill RMS EMF at ${h} Hz.`,'V',
            [v,v/k,v*sqrt(2),v*sqrt(3)],'Use E = 4.44 f N Φpeak kw for one phase, converting milliwebers to webers.');
        }
        f('Field speed control','At fixed pole count, what must change to reduce synchronous speed by 20%?',
          'Reduce stator frequency by 20%|Reduce rotor resistance by 20%|Reduce shaft torque by 20%|Increase slip by 20 percentage points','The traveling field speed depends on frequency and pole count. Changing slip directly changes rotor speed relative to that field.');
        break;
      }

      case 8: { // Synchronous Machines
        f('Construction','In a conventional wound-field synchronous machine, where are the three-phase armature and DC field located?',
          'Armature on stator, field on rotor|Both on rotor|Armature on rotor, field on stator|Both on stator','Stationary three-phase windings exchange AC power while the rotor carries the field excitation.');
        f('Saliency','Why can one synchronous reactance be inadequate for a salient-pole rotor?',
          'Magnetic reluctance depends on rotor axis|The stator has only one phase|The shaft cannot turn synchronously|The electrical frequency always changes under load','The direct and quadrature axes see different effective air gaps, requiring distinct reactances in a more complete model.');
        {
          const p=pick(4,6,8),n1=pick(750,900,1200),h=n1*p/120;
          n('Generator frequency',`A ${p}-pole synchronous generator rotates at ${n1} rpm. Find electrical frequency.`,'Hz',
            [h,2*h,n1/60,h*60],'Each shaft revolution produces p/2 electrical cycles. Convert rpm to revolutions per second first.');
        }
        {
          const p=pick(4,6,8),d=pick(24,36,48);
          n('Load angle',`The field axes in a ${p}-pole synchronous machine differ by ${d} electrical degrees. What is the corresponding mechanical angle?`,'degrees',
            [2*d/p,d*p/2,d,d/p],'Divide the electrical angle by the number of pole pairs.');
        }
        f('Synchronous operation','A grid-connected synchronous motor operates on its stable branch with constant excitation and bus voltage. It stays synchronized after a modest increase in mechanical load. Which change is expected?',
          'The rotor falls farther behind the stator field in angle|Steady speed falls in proportion to torque|The rotor settles above synchronous speed|The stator frequency increases','The grid and pole count set steady speed. A larger torque angle supports more load on the stable branch.');
        f('Open circuit','A balanced synchronous generator has an open stator circuit. Neglecting losses and parasitic currents, how does phase terminal voltage relate to internal phase EMF?',
          'They are equal as phasors|Terminal voltage is zero|They differ by exactly 90°|Terminal voltage is twice the EMF','No armature current flows, so the armature impedance has no voltage drop.');
        {
          const v=pick(115,220,240,277);
          n('Line voltage',`An unloaded balanced wye-connected generator has induced phase voltage ${v} V RMS. Find RMS line-to-line voltage.`,'V',
            [v*sqrt(3),v/sqrt(3),v,3*v],'Two phase EMFs separated by 120° yield a line voltage equal to √3 times the phase voltage.');
        }
        f('Excitation curve','A generator turns at constant speed. At high field current, which phenomenon causes the open-circuit voltage curve to flatten?',
          'Magnetic saturation|Increasing slip|Loss of one pole pair|Rated armature load current','At high excitation, additional field current produces less incremental flux and therefore less extra EMF.');
        {
          const x=pick(.3,.4,.5),y=pick(1.2,1.5,1.8);
          n('Synchronous reactance',`A linear per-phase model has leakage reactance ${x} Ω and armature-reaction reactance ${y} Ω in series. Find Xs.`,'Ω',
            [x+y,y-x,x*y/(x+y),y],'The two inductive voltage drops add to give the synchronous reactance.');
        }
        f('Generator convention','With armature current I defined outward from a synchronous generator, which relation gives internal phase EMF?',
          'E = V + (Rₐ + jXs)I|E = V − (Rₐ + jXs)I|E = V + (Rₐ − jXs)I|E = V − RₐI + jXsI','Following outward current, the terminal voltage is the internal EMF minus the series impedance drop.');
        f('Reactance phasor','Where does the phasor jXsI point relative to I for positive Xs?',
          '90° ahead|90° behind|In phase|180° apart','Multiplication by positive j rotates a phasor counterclockwise by a quarter turn.');
        {
          const i=pick(10,15,20),r=pick(.1,.15,.2);
          n('Armature loss',`A balanced synchronous generator carries ${i} A RMS per phase through ${r} Ω per phase. Find total stator winding loss.`,'W',
            [3*i*i*r,i*i*r,3*i*r,9*i*i*r],'Sum the three equal phase losses I²Rₐ using RMS phase current.');
        }
        {
          const v=pick(100,120,200),e=pick(150,180,220),x=pick(2,3,4),p=3*v*e/(1000*x);
          n('Power angle',`A lossless round-rotor generator has RMS phase values V = ${v} V and E = ${e} V, with Xs = ${x} Ω. E leads V by 30°. Find three-phase real output.`,'kW',
            [p/2,p,p/6,p*sqrt(3)/2],'Use P = 3VE sin δ/Xs. At 30°, the sine is 0.5.');
        }
        f('Power transfer','At which positive load angle does the lossless round-rotor model first reach its maximum real power with V and E fixed?',
          '90 electrical degrees|0 electrical degrees|45 electrical degrees|180 electrical degrees','Power is proportional to sin δ, which reaches its first positive maximum at 90°.');
        f('Local stability','Near which operating point does the lossless round-rotor generator have a positive synchronizing slope dP/dδ?',
          'δ = 30°|δ = 90°|δ = 120°|δ = 150°','Differentiating the power-angle relation gives a slope proportional to cos δ. Only 30° has a positive cosine here.');
        f('Reactive power','Use positive reactive power for export. In the round-rotor lossless model, what is the sign of generator Q if E cos δ exceeds V?',
          'Positive|Negative|Exactly zero|Indeterminate without shaft speed','Q = 3V(E cos δ − V)/Xs. The positive voltage difference indicates reactive export.');
        {
          const v=pick(100,120,200),d=60;
          n('Unity power factor',`A lossless round-rotor generator has phase voltage ${v} V RMS and δ = ${d}°. What phase EMF gives zero reactive output?`,'V',
            [2*v,v,v/2,v*sqrt(3)],'Set E cos δ = V. The cosine of 60° is one-half.');
        }
        f('Reactive exchange','A lossless synchronized generator has δ = 0 and E greater than V. With positive current defined outward, which exchange occurs?',
          'Zero real power and positive reactive export|Both real and reactive power vanish|Positive real power and zero reactive power|Negative reactive export and positive real power','At zero angle the sine term vanishes. The excitation difference still drives reactive current.');
        f('Starting torque','An excited synchronous rotor is held stationary in a rotating stator field at fixed grid frequency. Ignore any damper cage. Why does it have zero average synchronous starting torque?',
          'The relative angle sweeps through aiding and opposing torque regions|The DC field produces no magnetic flux|The stator cannot create a rotating field|The air gap becomes nonmagnetic at standstill','The ideal synchronous torque changes sign as the field passes the stationary poles. Its cycle average is zero.');
        f('Damper winding','In an ideal damper-cage start, what happens to the fundamental cage current once the rotor locks into synchronism?',
          'It falls to zero|It becomes the DC field current|It rises to its standstill maximum|It doubles at each pole passage','The rotating fundamental field has zero relative speed at synchronism. It induces no steady fundamental cage voltage.');
        // Cumulative final
        {
          const k=pick(20,30,40),x=pick(2,4,5);
          n('Internal EMF',`A generator supplies ${3*k/x} A RMS per phase at unity power factor and ${4*k} V RMS phase voltage. With Xs = ${x} Ω and negligible Rₐ, find internal phase EMF magnitude.`,'V',
            [5*k,7*k,k,3*k],`The reactance drop is ${3*k} V in quadrature with terminal voltage. Use the magnitude of the vector sum.`);
        }
        {
          const v=pick(100,120,200),e=pick(220,240,300),x=pick(2,3,4),p=3*v*e/(x*1000);
          n('Motor operating point',`In a lossless round-rotor machine, phase EMF ${e} V lags the ${v} V phase terminal voltage by 30°. Xs = ${x} Ω. Use RMS values and positive power for export. Find signed three-phase real power.`,'kW',
            [-p/2,p/2,-p,p],'A lagging internal EMF means δ = −30° under the export convention. Use 3VE sin δ/Xs.');
        }
        f('Starting method','Why can a controlled variable-frequency drive start a synchronous motor without relying on sustained induction torque?',
          'It can establish a slowly rotating field and ramp its speed as the rotor follows|It makes the rotor permanently asynchronous|It fixes the field at full grid speed from rest|It changes the number of rotor poles continuously','With suitable excitation and control, the stator field accelerates from a low frequency while the rotor remains close to its moving equilibrium.');
        break;
      }

    }
    return questions;
  };
})(window);
