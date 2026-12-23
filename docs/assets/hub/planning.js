'use strict';

// No persistence or network calls. The study description only enters the plain-text export.
const planCases = [
  ['Blood tests and function',
   'Can we pair blood creatinine with ALSFRS-R assessments at baseline and six months?',
   'People with ALS in a registry with permission to use linked laboratory results. Check the release, testing method, specimen and units.',
   'Start at the first eligible draw. Match the nearest complete ALSFRS-R within 14 days. Repeat around the draw closest to day 180 within days 150 to 210, breaking ties toward the earlier assessment.',
   'Report coverage, unmatched draws and conflicting scores. Repeat with a seven-day pairing window and compare baseline function by follow-up status.'],
  ['Wrist movement at home',
   'How often can we compare wrist movement and self-reported hand function over three months?',
   'Participants with ALS invited to wear a study device and complete an ALSFRS-R. Request device placement, wear time, processing version, item scores and dates.',
   'Define baseline as the first scheduled recording week. Require four days of at least eight recorded hours and a complete hand-function item within seven days. Repeat in the week starting on day 90.',
   'Report missing recordings separately from low movement. Check for switches in wrist or device. Test other wear-time rules and describe who can complete the task.'],
  ['Access to ventilation',
   'Among people with ALS who received a new noninvasive ventilation order, how often can we establish time to first reported use?',
   'People with ALS with permission to link clinic orders to participant reports or equipment records. Confirm which providers and dates are covered.',
   'Start at the first documented new order. Verify prior use. Seek a participant report of use or non-use by day 30. Separate delivery dates from the first reported use date.',
   'Report confirmed use, non-use, death and unknown status separately. Review discrepancies with device records where available and describe gaps in coverage.'],
  ['Access to an ALS clinic',
   'Can we estimate travel time to specialty care and describe attendance at a subsequent visit?',
   'People with ALS offered an in-person visit. Confirm access to protected location data and public clinic locations for the study period.',
   'Start at the first visit offer. Derive travel time for the residence at that date in a protected setting. Check visit status within 90 days, distinguishing in-person, virtual and rescheduled visits.',
   'Compare coverage across regions. Review location precision and missing visit records. Release only reviewed aggregates and keep individual locations restricted.']
];
const planPrompts = ['Research question','Population and data needed','Baseline and follow-up rules','Quality checks and reporting'];
const planWork = [
  ['Clinical review',12,2,90,1,2],
  ['Access and coordination',16,8,100,1,4],
  ['Extraction and mapping',24,12,120,5,2],
  ['Clinical validation',12,6,140,7,2],
  ['Analysis and checks',30,2,120,9,3],
  ['Reporting and methods review',16,2,100,12,2]
];
function planNumber(key,label,value,min,max,step=1){
  return `<label><span>${safe(label)}</span><input type="number" autocomplete="off" required id="pl-${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
}
function planner(){
  return intro('Training','Study planner','Test whether an ALS study could answer your question. Change the example assumptions to estimate how many people could contribute, how much the work might cost and how long it could take.','','training')+
  `<div class="wrap block plan-ui">
    <p class="plan-note"><strong>Synthetic data only for training.</strong> Leave out names, dates of birth, addresses and individual health details. This tool keeps edits on this page without saving or sending them. Download your plan before leaving.</p>
    <div class="plan-top">
      <section><h2>1. Frame the question</h2>
      <label>Choose an example<select id="pl-case" autocomplete="off">${planCases.map(([t],i)=>`<option value="${i}">${safe(t)}</option>`).join('')}</select></label>
      <p class="small">Changing the example replaces the four text fields below. Your estimates stay in place.</p>
      ${planPrompts.map((p,i)=>`<label>${p}<textarea autocomplete="off" spellcheck="false" required maxlength="1400" id="pl-text${i}" rows="${i===0?2:4}">${safe(planCases[0][i+1])}</textarea></label>`).join('')}
      </section>
      <section><h2>2. Estimate coverage</h2>
      <p>Start with distinct people across all sites. Each percentage applies to people remaining after the previous step.</p>
      <div class="plan-fields">
        ${planNumber('initial','People screened',500,1,100000000)}
        ${planNumber('target','Target with follow-up',100,1,100000000)}
        ${planNumber('eligible','Meet study criteria (%)',80,0,100,0.1)}
        ${planNumber('baseline','Usable baseline (%)',75,0,100,0.1)}
        ${planNumber('repeat','Usable follow-up (%)',60,0,100,0.1)}
      </div>
      <div class="plan-box" id="pl-cohort" aria-live="polite"></div>
      <p class="small">These examples use hypothetical rates. The target is your planning goal for people with usable baseline and follow-up data. A formal sample size calculation requires a defined analysis, expected variability and precision.</p>
      ${link('cohort-lab','Test rules on fictional records')}
      </section>
    </div>
    <section class="space"><h2>3. Budget the work</h2>
      <p>Enter shared hours once and site hours for one site. This model assumes the same effort per site. Each row uses a blended hourly rate. Enter additional project costs once for items such as software, access fees or travel.</p>
      <div class="plan-fields plan-narrow">${planNumber('sites','Number of sites',2,1,1000)}${planNumber('other','Additional costs (USD)',500,0,100000000,0.01)}</div>
      <p class="small">All rates, hours and schedules are examples. Confirm local costs and review timelines. Changing the cohort size does not automatically change hours.</p>
      <div class="plan-tasks">${planWork.map(([name,a,b,c,d,e],i)=>`<fieldset><legend>${name}</legend>
        ${planNumber('shared'+i,'Shared hours',a,0,100000,0.25)}${planNumber('local'+i,'Hours per site',b,0,100000,0.25)}
        ${planNumber('rate'+i,'USD per hour',c,0,10000,0.01)}${planNumber('start'+i,'Start week',d,1,520)}${planNumber('span'+i,'Weeks',e,1,520)}
        <div class="plan-amt"><span>Cost</span><strong id="pl-cost${i}"></strong></div>
      </fieldset>`).join('')}</div>
      <p id="pl-budget" class="plan-note" aria-live="polite"></p>
    </section>
    <section class="space"><h2>4. Review the schedule</h2>
      <p>Start weeks count from the beginning of the project. Tasks can overlap. Adjust the schedule to reflect dependencies, including access before extraction.</p>
      <div id="pl-gantt"></div>
    </section>
    <div class="notice"><h2>Keep your plan</h2><p id="pl-status" role="status"></p>
      <div class="row"><button type="button" class="button" id="pl-save">${icon('download')} Download plan (TXT)</button>
      <button type="button" class="button alt" id="pl-csv">${icon('download')} Budget & schedule (CSV)</button>
      <button type="button" class="clear" id="pl-reset">Reset examples</button></div>
    </div>
    <div class="row">${link('training/capstone','Work through the capstone')}${link('training/follow-up','Understand missing visits')}</div>
  </div>`;
}
function plannerEvents(){
  const el=k=>document.getElementById('pl-'+k), n=k=>el(k).valueAsNumber, fmt=x=>x.toLocaleString('en-US');
  const money=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(x)?0:2});
  const panel=$('.plan-ui'), fields=$$('input,textarea',panel);
  const valid=f=>f.validity.valid && f.value.trim().length>0;
  function update(){
    const bad=fields.find(f=>!valid(f));
    fields.forEach(f=>f.setAttribute('aria-invalid',String(!valid(f))));
    const counts=['initial','target','eligible','baseline','repeat'];
    let cohort='',schedule=[],notes=[],budget='';
    if(counts.every(k=>valid(el(k)))){
      const initial=n('initial'),target=n('target');
      let portion=1;
      const stages=['Screened','Eligible','With baseline','With follow-up'].map((name,i)=>{
        const pct=i?n(counts[i+1]):100;
        portion*=pct/100;
        return [name,Math.round(initial*portion),pct];
      });
      const total=stages[3][1],yieldPct=+(100*portion).toFixed(3);
      const decision=portion===0?'At least one step has zero coverage. Revisit that assumption before estimating the size of the source cohort.':total<target?
        `About ${fmt(target-total)} short of the target. At the same rates, screening roughly ${fmt(Math.ceil(target/portion-1e-8))} people would yield the target on average.`:
        `The projected count meets the planning target of ${fmt(target)}. Check the assumptions with each site.`;
      el('cohort').innerHTML=`<div class="kicker">Estimated coverage</div>${stages.map(([name,v])=>`<div class="plan-stage"><span>${name}</span><strong>${fmt(v)}</strong></div><div class="plan-track"><i style="width:${100*v/initial}%"></i></div>`).join('')}
        <p><strong>${fmt(total)} people · ${yieldPct<0.01&&portion>0?'under 0.01':fmt(yieldPct)}%</strong></p><p>${decision}</p><small>Counts are rounded only for display. Percentages use unrounded projections.</small>`;
      cohort=[...stages.map(([t,v,p],j)=>t+'  '+fmt(v)+(j?'  ('+fmt(p)+'% of prior stage)':'')),'Target  '+fmt(target),decision].join('\n');
    }else el('cohort').textContent='Check the counts and percentages. Counts must be positive whole numbers and percentages must be between 0 and 100 with at most one decimal place.';
    const sites=n('sites'),other=n('other');
    if($$('input',panel).filter(f=>!counts.some(k=>el(k)===f)).every(valid)){
      schedule=planWork.map(([name],i)=>{
        const shared=n('shared'+i),local=n('local'+i),hours=shared+local*sites,rate=n('rate'+i),start=n('start'+i),span=n('span'+i);
        const cost=Math.round(hours*Math.round(rate*100))/100;
        el('cost'+i).textContent=money(cost);
        return {name,shared,local,rate,hours,cost,start,span,end:start+span-1};
      });
      const weeks=Math.max(...schedule.map(r=>r.end)),hours=schedule.reduce((s,r)=>s+r.hours,0),labor=schedule.reduce((s,r)=>s+Math.round(r.cost*100),0)/100;
      const total=(Math.round(labor*100)+Math.round(other*100))/100;
      budget=`${fmt(sites)} site${sites===1?'':'s'} · ${fmt(hours)} hours · ${money(labor)} labor + ${money(other)} additional costs = ${money(total)} total · ${weeks} weeks`;
      el('budget').textContent=budget;
      if(schedule[2].start<=schedule[1].end)notes.push('Extraction overlaps or precedes access coordination. Confirm authorization before working with records.');
      if(schedule[4].start<=schedule[3].end)notes.push('Analysis begins before validation ends. Set a quality review before interpreting the findings.');
      el('gantt').innerHTML=`<div class="plan-scale"><span>Week 1</span><span>Week ${weeks}</span></div>${schedule.map(r=>`<div class="plan-line">
        <strong>${r.name}</strong><div class="plan-track"><i style="margin-left:${100*(r.start-1)/weeks}%;width:${100*r.span/weeks}%"></i></div><span>${r.start===r.end?'Week '+r.start:'Weeks '+r.start+' to '+r.end}</span>
      </div>`).join('')}${notes.map(t=>`<p class="plan-note">${t}</p>`).join('')}`;
    }else{
      planWork.forEach((_,i)=>el('cost'+i).textContent='');
      el('budget').textContent='Check the highlighted budget or timeline field. Use whole weeks beginning at week 1 and quarter-hour increments for effort.';
      el('gantt').replaceChildren();
    }
    el('save').disabled=!!bad;
    el('csv').disabled=!schedule.length;
    el('status').textContent=bad?'Check the highlighted field. '+bad.validationMessage:'The plan includes your study description, assumptions, estimates and timeline. The spreadsheet contains the budget and schedule.';
    if(bad&&bad.tagName==='TEXTAREA')el('status').textContent='Complete the highlighted study description before downloading the full plan.';
    return {schedule,cohort,budget,notes,sites,other};
  }
  function loadCase(){
    const c=planCases[Number(el('case').value)];
    planPrompts.forEach((_,i)=>el('text'+i).value=c[i+1]);update();
  }
  panel.addEventListener('input',e=>{if(e.target.matches('input,textarea'))update()});
  el('case').onchange=loadCase;
  el('reset').onclick=()=>{el('case').selectedIndex=0;$$('input',panel).forEach(f=>f.value=f.defaultValue);loadCase();el('case').focus()};
  el('save').onclick=()=>{
    const {schedule,cohort,budget,notes}=update();
    if(el('save').disabled)return;
    const text=['ALS STUDY FEASIBILITY PLAN','Synthetic data only for training. Planning assumptions only. Confirm coverage, access, sample size, rates and timelines with the study team.',
      ...planPrompts.map((p,i)=>p.toUpperCase()+'\n'+el('text'+i).value.trim()),
      'PROJECTED COVERAGE\n'+cohort+'\nEstimates apply conditional percentages to all screened people. Counts are rounded for display.',
      'BUDGET AND SCHEDULE (USD)\n'+budget,
      ...schedule.map(r=>`${r.name} · weeks ${r.start} to ${r.end}\n${fmt(r.shared)} shared hours + ${fmt(r.local)} hours × ${fmt(n('sites'))} sites = ${fmt(r.hours)} hours at ${money(r.rate)} per hour. Cost ${money(r.cost)}.`),
      ...notes,'REVIEW BEFORE PROCEEDING\nConfirm the study purpose, permitted uses and available fields. Compare participation and missing data across sites. Agree on the uncertainty the study can tolerate and document how missing observations affect interpretation.'];
    download('ALS-feasibility-plan.txt',text.join('\n\n'),'text/plain;charset=utf-8');
  };
  el('csv').onclick=()=>{
    const {schedule,sites,other}=update();
    if(!schedule.length)return;
    csv('ALS-budget-and-timeline.csv',[
      ['Task','Sites','Shared hours','Hours per site','USD per hour','Total hours','Cost USD','Start week','Duration in weeks','End week'],
      ...schedule.map(r=>[r.name,sites,r.shared,r.local,r.rate,r.hours,r.cost,r.start,r.span,r.end]),
      ['Additional costs','','','','','',other,'','',''],
      ['Total',sites,'','','',schedule.reduce((s,r)=>s+r.hours,0),schedule.reduce((s,r)=>s+Math.round(r.cost*100),Math.round(other*100))/100,1,Math.max(...schedule.map(r=>r.end)),Math.max(...schedule.map(r=>r.end))]]);
  };
  update();
}
