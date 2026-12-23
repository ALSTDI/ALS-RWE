'use strict';

// These deterministic examples are generated entirely in the browser.
// Keep the label in every export, including the embedded WAV INFO fields.
function signalsLab(){
 const tag='<span class="sg-tag">Synthetic data only</span>';
 const toggle=(id,name,hint,checked=true)=>`<label class="sg-switch"><input type="checkbox" id="sg-${id}" ${checked?'checked':''}><span><strong>${name}</strong><small>${hint}</small></span></label>`;
 const save=(id,label)=>`<button type="button" class="textlink" id="sg-${id}">${icon('download',17)}${label}</button>`;
 const chart=(id,name)=>`<figure class="sg-chart"><figcaption><strong>${name}</strong>${tag}</figcaption>
 <div id="sg-${id}-plot"></div>
 <div id="sg-${id}-values" class="sg-values" role="status" aria-atomic="true"></div></figure>`;
 const quiz=(name,question,choices)=>`<div class="sg-review"><fieldset><legend>${question}</legend>${choices.map((s,i)=>`<label class="choice"><input type="radio" name="sg-${name}-choice" value="${i}">${s}</label>`).join('')}</fieldset>
 <button class="button alt" type="button" id="sg-${name}-check">Check answer ${icon('check')}</button>
 <div class="sg-answer" role="status" id="sg-${name}-answer"></div></div>`;
 return intro('Training','Audio & wearable data lab','Can a recording gap look like a pause? Can a device on a table look like a quiet wrist? Test two quality checks before interpreting change in an ALS study.',
 rowLinks([['#audio','Audio'],['#wearable','Wearable'],['#report','Save your results']]),'training')+
 `<div class="wrap sg">
 <p class="sg-intro">No microphone or connected device is needed. The thresholds are teaching examples only.</p>

 <section id="audio" aria-labelledby="sg-audio-title">
 <div class="kicker">01 &nbsp; Audio · Synthetic data only</div>
 <h2 id="sg-audio-title">Find the false pause</h2>
 <p class="measure">Imagine an ALS speech study counting pauses during a reading task. Here, three artificial tones stand in for speech. Switch off the gap and watch the measured sound time. Then raise the gain. Can you trust the loudness of the peaks?</p>
 <div class="sg-grid">
 <div class="sg-panel">
 <h3>Change the audio</h3><p class="small">4 seconds · 16 kHz<br>One channel · 16-bit PCM</p>
 ${toggle('gap','Drop 0.40 seconds','Remove part of the middle tone.')}
 ${toggle('clip','Raise the gain','Triple the amplitude and clip its peaks.',false)}
 <audio id="sg-player" aria-label="Synthetic data only. Play three generated tones" controls controlslist="nodownload" preload="metadata"></audio>
 <p class="small">Optional preview at reduced volume. Start with low volume for the full-level WAV file.</p>
 </div>
 <div>${chart('audio','Audio waveform')}
 <p class="sg-read" id="sg-audio-note"></p></div>
 </div>
 <div class="sg-download">${tag}${save('wav','WAV at original level')}${save('samples','Audio samples CSV')}</div>
 <details><summary>How to reproduce the audio checks</summary>
 <p>At 16 kHz, each second has 16,000 samples. Three one-second tones begin at 0.25, 1.50 and 2.75 seconds. Each combines a sine wave and harmonics. The chart shows the minimum and maximum amplitude in each 5 ms interval relative to full scale. Orange marks clipped peaks. The gap removes samples from 1.80 to 2.20 seconds.</p>
 <p>Split the file into 160 frames of 25 ms each. For each complete frame, divide the integer samples by 32,767, square them, average the squares and take the square root. Count a frame as sound when this value exceeds 0.04. Add 25 ms for each such frame. Count clipped samples separately among present samples.</p>
 <p>The WAV file fills the gap with zeros to preserve timing. The CSV leaves those samples blank and flags the loss. Keep both files together. Without a capture log, zeros alone cannot tell you why a signal is silent.</p></details>
 ${quiz('audio','With the gap on, what belongs in the pause analysis?',[
 'Count the loss as a longer pause.',
 'Flag the missing interval and report the usable duration.',
 'Raise the gain to bring the missing tone back.'
 ])}
 </section>

 <section id="wearable" aria-labelledby="sg-wear-title">
 <div class="kicker">02 &nbsp; Wearable · Synthetic data only</div>
 <h2 id="sg-wear-title">Choose the right denominator</h2>
 <p class="measure">An ALS upper limb study needs to distinguish low movement from time without a usable wrist signal. Compare the quiet interval at 10 to 20 seconds with the next ten seconds. What does the simulated wear log add?</p>
 <div class="sg-grid">
 <div class="sg-panel">
 <h3>Change the wear log</h3><p class="small">60 seconds · 25 Hz<br>Left wrist · Three axes</p>
 ${toggle('off','Device off wrist','20 to 30 seconds on a table.')}
 ${toggle('loss','Missing samples','40 to 50 seconds lost in transfer.')}
 <label for="sg-limit"><strong>Movement threshold</strong></label>
 <select id="sg-limit"><option value="0.05">0.05 g</option><option value="0.10" selected>0.10 g</option><option value="0.20">0.20 g</option></select>
 <p class="small">Compare the variation in the x axis each second with this illustrative threshold.</p>
 </div>
 <div>${chart('wear','Wrist acceleration · x axis')}
 <p class="sg-read" id="sg-wear-note"></p></div>
 </div>
 <div class="sg-download">${tag}${save('motion','Three-axis samples CSV')}${save('epochs','One-second results CSV')}</div>
 <details><summary>Inspect the six intervals and calculation</summary>
 <p>The sensor generates 25 samples per second (25 Hz). Only seconds with all 25 samples and a log showing wear count toward usable time. The fictional log supplies wear status independently. Low variation by itself cannot tell you if a device is on a wrist.</p>
 <div class="scroll" id="sg-intervals" tabindex="0" role="region" aria-label="Synthetic data only. Ten-second intervals"></div>
 <p>The three axes use units of gravity (g). For each usable second, compute the population standard deviation of the 25 x values. Mark that second as moving if the result is strictly above the selected threshold. Divide moving seconds by usable seconds. This simple rule depends on orientation and ignores the y and z axes. It cannot measure arm strength or establish ALS progression.</p></details>
 ${quiz('wear','With both exclusions on, which seconds belong in the denominator?',[
 'Only the seconds that exceeded the movement threshold.',
 'All 60 seconds, including the missing interval.',
 'Every complete second of confirmed wear, even when movement is low.'
 ])}
 </section>

 <section id="report" aria-labelledby="sg-report-title">
 <div class="kicker">03 &nbsp; Review · Synthetic data only</div>
 <h2 id="sg-report-title">Document the exclusions</h2>
 <p class="measure">Save the current values, change one setting and export again. Which differences come from measurement or processing? Explain what you would check before comparing two ALS study visits.</p>
 <div id="sg-summary" class="sg-summary"></div>
 <div class="row"><button class="button" id="sg-report">Download results CSV ${icon('download')}</button><button class="clear" id="sg-reset">Restore starting settings</button></div>
 <p class="small sg-filehint">Synthetic data only. The report describes two independent demonstrations. Do not link them as records for one person.</p>
 <h3>Apply the checks to ALS research</h3>
 <p class="measure">For speech, compare the task, language, microphone settings and capture logs across visits. For movement, check the device, wrist, placement and valid wear time. Document the processing version and check who loses a usable visit under each quality rule.</p>
 ${rowLinks([['training/digital','Speech and wearable lesson'],['training/access-review','Speech file access'],['file-lab','File & field lab']])}
 <details><summary>Research context and further reading</summary>
 <p>The following studies provide context only. All examples, calculations and thresholds above were created for this lesson.</p>
 <ul><li>${link('https://pubmed.ncbi.nlm.nih.gov/37516990/','PROSA study design for remote speech tasks in ALS and FTD')}</li>
 <li>${link('https://pubmed.ncbi.nlm.nih.gov/39707523/','Upper limb monitoring with wrist accelerometers in ALS')}</li>
 <li>${link('https://www.fda.gov/regulatory-information/search-fda-guidance-documents/digital-health-technologies-remote-data-acquisition-clinical-investigations','FDA guidance on remote data collection')}</li></ul></details>
 </section></div>`
}

function signalsEvents(){
 const get=id=>document.getElementById('sg-'+id), status='Synthetic data only';
 const rate=16000, length=4*rate, count=1500, pi=Math.PI;
 const player=get('player');
 const sound=new Int16Array(length), clipped=new Uint8Array(length), missing=new Uint8Array(length);
 let playerURL='', motion=[], epochs=[], reportA=[], reportW=[], aname='', wname='';
 function exportRows(file,rows){
  csv('Synthetic-data-only-'+file+'.csv',rows.map((r,i)=>[i?status:'Data status',...r]));
 }
 function stats(key,items){
  get(key+'-values').innerHTML=items.map(([v,k])=>`<div><strong>${v}</strong>${k}</div>`).join('');
 }
 // WAVE PCM with a LIST/INFO title and comment. A missing block is zero-filled only in the WAV.
 function wav(preview){
  const title=status+' - '+aname+(preview?' preview':'');
  const note=status+'. Generated tones. '+(get('gap').checked?'Missing 1.80 to 2.20 s filled with zeros. ':'No missing samples. ')+(preview?'Preview at 12 percent amplitude.':'Original amplitude.');
  const pad=s=>s+'\0'+(s.length%2?'':'\0');
  const info=[['INAM',title],['ICMT',note]];
  const size=4+info.reduce((n,[k,s])=>n+8+pad(s).length,0);
  const buf=new ArrayBuffer(44+2*length+8+size),v=new DataView(buf);
  let p=0;
  function str(s){for(const c of s)v.setUint8(p++,c.charCodeAt(0))}
  function u32(n){v.setUint32(p,n,true);p+=4}
  function u16(n){v.setUint16(p,n,true);p+=2}
  str('RIFF');u32(buf.byteLength-8);str('WAVEfmt ');u32(16);u16(1);u16(1);
  u32(rate);u32(rate*2);u16(2);u16(16);
  str('LIST');u32(size);str('INFO');
  for(const [k,s] of info){str(k);u32(s.length+1);str(pad(s))}
  str('data');u32(length*2);
  for(const s of sound){v.setInt16(p,preview?Math.round(s*.12):s,true);p+=2}
  return buf
 }
 function plot(key,label,max,ticks,art,flags,alt){
  const grid=ticks.map(t=>`<path d="M${800*t/ticks.at(-1)} 0v200"/>`).join('');
  const labels=ticks.map(t=>`<span style="left:${100*t/ticks.at(-1)}%">${t}</span>`).join('');
  get(key+'-plot').innerHTML=`<div class="sg-axis">${label}</div>
   <div class="sg-frame"><div class="sg-y"><span>+${max}</span><span>0</span><span>−${max}</span></div>
   <svg viewBox="0 0 800 200" preserveAspectRatio="none" role="img" aria-label="${safe(status+'. '+alt)}">
   <g stroke="#e3dce8" stroke-width="1.4" fill="none">${grid}<path d="M0 50h800 M0 150h800"/></g>
   <path stroke="#94859d" stroke-width="1.3" d="M0 100h800"/>${art}</svg>
   <div class="sg-x">${labels}</div></div><div class="sg-legend">${flags.map(([color,name])=>`<span><i class="sg-${color}"></i>${name}</span>`).join('')}</div>`;
 }
 function audio(){
  const lost=get('gap').checked, hot=get('clip').checked;
  const gain=hot?3:1;
  aname='audio-'+(lost?'gap':'intact')+'-'+gain+'x';
  let over=0,gaps=0,frames=0;
  for(let i=0;i<length;i++){
   const t=i/rate, k=Math.floor((t-.25)/1.25),u=t-.25-k*1.25;
   const a=2*pi*((175+k*16)*u+6*u*u);
   const tone=k<0||k>2||u>=1?0:Math.min(1,30*u,30*(1-u))*(.52+.09*Math.sin(4*pi*u))*(Math.sin(a)+.32*Math.sin(2*a)+.12*Math.sin(3*a));
   const val=tone*gain;
   missing[i]=lost&&i>=28800&&i<35200?1:0;
   clipped[i]=!missing[i]&&Math.abs(val)>1?1:0;
   sound[i]=missing[i]?0:Math.round(Math.max(-1,Math.min(1,val))*32767);
   over+=clipped[i];gaps+=missing[i];
  }
  for(let i=0;i<length;i+=400){
   let sum=0,n=0;
   for(let j=i;j<i+400;j++)if(!missing[j]){sum+=(sound[j]/32767)**2;n++}
   if(n===400&&Math.sqrt(sum/n)>.04)frames++;
  }
  let trace='',peaks='';
  for(let i=0;i<length;i+=80){
   if(missing[i])continue;
   const slice=sound.subarray(i,i+80),x=i/80+.5;
   const top=Math.max(...slice),bottom=Math.min(...slice);
   trace+=`M${x} ${(100-top*100/32767).toFixed(1)}V${(100-bottom*100/32767).toFixed(1)}`;
   if(top===32767)peaks+=`M${x} 0v7`;
   if(bottom===-32767)peaks+=`M${x} 200v-7`;
  }
  const duration=(frames*.025).toFixed(2),present=((length-gaps)/rate).toFixed(2),pct=(100*over/(length-gaps)).toFixed(1);
  const flags=[['trace','Generated tone']];
  if(lost)flags.push(['gap','Missing · 1.80 to 2.20 s']);
  if(hot)flags.push(['peak','Clipped peak']);
  plot('audio','Relative amplitude · seconds','1',[0,1,2,3,4],
   `${lost?'<rect x="360" width="80" height="200" fill="#e2e2ec"/>':''}<path d="${trace}" stroke="#78378a" stroke-width="1.4"/><path d="${peaks}" stroke="#bb4c0c" stroke-width="1.6"/>`,
   flags,`Three tones. ${lost?'Transfer gap in the middle tone. ':''}${pct}% of present samples clipped.`);
  stats('audio',[[present+' s','Available'],[duration+' s','Sound detected'],[pct+'%','Samples clipped']]);
  get('audio-note').textContent=(lost?'The extra silence in the middle tone comes from 6,400 missing samples.':'All three tones are intact in time. The planned silence adds up to one second.')+(hot?' Flat peaks hide the original amplitude. Flag this file before comparing loudness.':' No samples exceed full scale.');
  reportA=[['Gain multiplier',gain],['Available samples',length-gaps],['Missing samples',gaps],['Clipped samples',over],['Available seconds',present],['Sound seconds',duration],['Percent clipped among available',pct]];
  player.pause();
  if(playerURL)URL.revokeObjectURL(playerURL);
  playerURL=URL.createObjectURL(new Blob([wav(true)],{type:'audio/wav'}));
  player.src=playerURL;
 }

 function wrist(){
  const limit=Number(get('limit').value),lost=get('loss').checked,off=get('off').checked;
  wname='wrist-'+(lost?'gap':'intact')+(off?'-off':'-worn')+'-'+limit+'g';
  let trace='',table='',active=0,valid=0;
  const round=x=>Number(x.toFixed(6));
  motion=[];epochs=[];
  for(let j=0;j<60;j++){
   const k=Math.floor(j/10),gap=lost&&k===4,tabletop=off&&k===2;
   const state=gap?'Missing samples':tabletop?'Off wrist':'Worn';
   const xs=[];
   for(let i=0;i<25;i++){
    const n=j*25+i,t=n/25;
    if(gap){motion.push([t,state,null,null,null]);continue}
    const angle=2*pi*t;
    const amplitude=tabletop?0:[.37,.018,.023,.17,.014,.31][k];
    const x=round(amplitude*Math.sin(angle)+.003*Math.cos(3*angle));
    const y=round(.42*amplitude*Math.cos(angle)+.004*Math.sin(5*angle));
    const z=round(Math.sqrt(1-x*x-y*y)+.025*amplitude*Math.sin(4*angle));
    motion.push([t,state,x,y,z]);xs.push(x);
    trace+=(n===0||(lost&&n===1250)?'M':'L')+(800*n/count).toFixed(2)+' '+(100-200*x).toFixed(2);
   }
   const use=!gap&&!tabletop;
   const mean=use?xs.reduce((a,b)=>a+b,0)/25:0;
   const sd=use?Math.sqrt(xs.reduce((s,x)=>s+(x-mean)**2,0)/25):null;
   const move=use?Number(sd>limit):null;
   if(use){valid++;active+=move}
   epochs.push([j,state,xs.length,Number(use),use?round(sd):null,limit,move]);
   if(j%10===9){
    const n=epochs.slice(-10).reduce((s,r)=>s+(r[6]||0),0);
    table+=`<tr><td>${j-9} to ${j+1}</td><td>${state}</td><td>${gap?0:250}</td><td>${use?10:0}</td><td>${use?n:'Excluded'}</td></tr>`;
   }
  }
  get('intervals').innerHTML=`<table><caption>Synthetic data only · Left wrist</caption><thead><tr><th>Time (s)</th><th>Log</th><th>Samples</th><th>Usable (s)</th><th>Moving (s)</th></tr></thead><tbody>${table}</tbody></table>`;
  const flags=[['line','x axis']];
  if(off)flags.push(['off','Off wrist · 20 to 30 s']);
  if(lost)flags.push(['gap','Missing · 40 to 50 s']);
  const share=(100*active/valid).toFixed(1)+'%';
  const band=(index,color)=>`<rect x="${800*index/6}" width="${800/6}" height="200" fill="${color}"/>`;
  plot('wear','Acceleration in g · seconds','0.5',[0,10,20,30,40,50,60],
   `${off?band(2,'#f7d899'):''}${lost?band(4,'#e2e2ec'):''}<path d="${trace}" fill="none" stroke="#4853a2" vector-effect="non-scaling-stroke" stroke-width="2"/>`,
   flags,`Wrist movement with bursts in the first, fourth and last intervals. ${flags.slice(1).map(x=>x[1]).join('. ')}`);
  stats('wear',[[valid+' s','Usable wear'],[active+' s','Moving'],[share,'Moving share']]);
  get('wear-note').textContent=`${active} of ${valid} usable seconds exceed the threshold. ${valid<60?'Counting excluded time as quiet would lower the share to '+(100*active/60).toFixed(1)+'%.':'All 60 seconds qualify. Change the threshold to see which movements still count.'}`;
  reportW=[['Threshold in g',limit],['Off wrist seconds',off?10:0],['Missing seconds',lost?10:0],['Usable wear seconds',valid],['Moving seconds',active],['Percent moving during usable wear',share.slice(0,-1)]];
 }
 function summary(){
  get('summary').innerHTML=`<p><strong>Audio · ${status}</strong>${reportA[2][1].toLocaleString('en-US')} missing samples and ${reportA[3][1].toLocaleString('en-US')} clipped samples at ${reportA[0][1]}× gain.</p>
  <p><strong>Wearable · ${status}</strong>${reportW[1][1]} seconds off wrist and ${reportW[2][1]} seconds missing. ${reportW[4][1]} moving seconds among ${reportW[3][1]} usable at ${reportW[0][1]} g.</p>`
 }
 function check(key,right,answers){
  const choices=document.querySelectorAll('input[name="sg-'+key+'-choice"]'),result=get(key+'-answer');
  choices.forEach(el=>el.onchange=()=>result.textContent='');
  get(key+'-check').onclick=()=>{
   const i=[...choices].findIndex(el=>el.checked);
   result.textContent=i<0?'Select an answer first.':(i===right?'Correct. ':'Try again. ')+answers[i];
  };
 }
 check('audio',1,['A capture loss can mimic a pause. Check the known gap before counting.','The log identifies a technical loss. Separate the missing 0.40 seconds from the planned quiet time.','Gain changes amplitude. The lost samples are unavailable.']);
 check('wear',2,['Dropping quiet seconds inflates the percentage moving.','The sensor cannot describe the wrist while on the table or during missing seconds.','Ten seconds off wrist and ten missing leave 40 usable seconds, including quiet wear.']);
 get('wav').onclick=()=>download('Synthetic-data-only-'+aname+'.wav',wav(false),'audio/wav');
 get('samples').onclick=()=>exportRows(aname,[['Sample index','Time (s)','Gain','Available','PCM value','Clipped'],...Array.from(sound,(v,i)=>[i,i/rate,get('clip').checked?3:1,1-missing[i],missing[i]?null:v,missing[i]?null:clipped[i]])]);
 get('motion').onclick=()=>exportRows(wname+'-samples',[['Time (s)','Left wrist status','x (g)','y (g)','z (g)'],...motion]);
 get('epochs').onclick=()=>exportRows(wname+'-seconds',[['Start (s)','Left wrist status','Samples','Usable','x SD (g)','Threshold (g)','Moving'],...epochs]);
 get('report').onclick=()=>exportRows('quality-report',[['Exercise','Measure','Value'],...reportA.map(r=>['Audio',...r]),...reportW.map(r=>['Wearable',...r])]);
 for(const id of ['gap','clip','off','loss','limit'])get(id).onchange=()=>{
  if(id==='gap'||id==='clip')audio();else wrist();summary()
 };
 get('reset').onclick=()=>{
  for(const id of ['gap','clip','off','loss'])get(id).checked=id!=='clip';
  get('limit').value='0.10';
  document.querySelectorAll('.sg-review input').forEach(el=>el.checked=false);
  get('audio-answer').textContent=get('wear-answer').textContent='';
  audio();wrist();summary()
 };
 audio();wrist();summary()
}
