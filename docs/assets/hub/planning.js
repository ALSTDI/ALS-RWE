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
  ['Community review',12,2,90,1,2],
  ['Access and coordination',16,8,100,1,4],
  ['Extraction and mapping',24,12,120,5,2],
  ['Clinical validation',12,6,140,7,2],
  ['Analysis and checks',30,2,120,9,3],
  ['Reporting and return of results',16,2,100,12,2]
];
function planNumber(key,label,value,min,max,step=1){
  return `<label><span>${safe(label)}</span><input type="number" autocomplete="off" required id="pl-${key}" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
}
function planner(){
  return intro('Tools & data','Study planner','Test whether an ALS study could answer your question. Change the example assumptions to estimate how many people could contribute, how much the work might cost and how long it could take.','','tools')+
  `<div class="wrap block plan-ui">
    <p class="plan-note"><strong>Use fictional or aggregate information only.</strong> Leave out names, dates of birth, addresses and individual health details. This tool keeps edits on this page without saving or sending them. Download your plan before leaving.</p>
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
    <div class="row">${link('worksheets','Download study worksheets')}${link('training/capstone','Work through the capstone')}${link('training/follow-up','Understand missing visits')}</div>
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
      const decision=portion===0?'At least one step has zero coverage. Revisit that assumption before planning recruitment.':total<target?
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
    const text=['ALS STUDY FEASIBILITY PLAN','Planning assumptions only. Confirm coverage, access, sample size, rates and timelines with the study team.',
      ...planPrompts.map((p,i)=>p.toUpperCase()+'\n'+el('text'+i).value.trim()),
      'PROJECTED COVERAGE\n'+cohort+'\nEstimates apply conditional percentages to all screened people. Counts are rounded for display.',
      'BUDGET AND SCHEDULE (USD)\n'+budget,
      ...schedule.map(r=>`${r.name} · weeks ${r.start} to ${r.end}\n${fmt(r.shared)} shared hours + ${fmt(r.local)} hours × ${fmt(n('sites'))} sites = ${fmt(r.hours)} hours at ${money(r.rate)} per hour. Cost ${money(r.cost)}.`),
      ...notes,'REVIEW BEFORE PROCEEDING\nConfirm the study purpose, permitted uses and available fields. Compare participation and missing data across sites. Agree on the uncertainty the study can tolerate and involve community partners in interpreting results.'];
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

// Each worksheet includes an illustrative answer for every prompt.
// Downloads contain only these fixed examples, plus an empty response column.
const planSheets = [
  ['grant','Planning','Grant aims and milestones','Build a short proposal around an ALS research question that a feasibility study can actually answer.','training/capstone',[
    ['Need','What decision is difficult with the evidence available?','We do not know how often routine blood draws align with functional assessments in our ALS cohort.'],
    ['Aim','State the population, measures, time frame and deliverable.','We will estimate the proportion of eligible people with paired creatinine and ALSFRS-R measurements at baseline and six months.'],
    ['Approach','How will you measure coverage and test assumptions?','We will compare seven-day and 14-day pairing windows, reporting who is lost at each step.'],
    ['Community input','Which design choice will people living with ALS help make?','We will ask partners how much additional blood collection would be acceptable and budget for their time.'],
    ['Milestone','When and how will you decide whether to proceed?','By month three we will compare observed coverage with the precision target agreed in the protocol.'],
    ['Contingency','What will you do if the planned study is infeasible?','If too few pairs are available, we will report coverage gaps and pilot revised collection timing.'],
    ['Deliverables','What can you share and with whom?','We will return a plain-language summary to participants and provide a reusable analysis plan and fictional example.']
  ]],
  ['request','Planning','Data request and access checklist','Ask a data steward for specific fields, overlap counts and a release that fits the question.','training/sources',[
    ['Purpose','What is the smallest request that answers the next question?','First request aggregate feasibility counts for an ALS function and blood test study.'],
    ['Population','Which people and observation periods should the count include?','Adults with a documented ALS diagnosis eligible for six months of follow-up in the chosen release.'],
    ['Release','Which source, version, date range and study subset do you need?','Identify the registry release with repeated ALSFRS-R scores and centralized laboratory results. Confirm collection years.'],
    ['Variables','Which fields, units, coding systems and repeat visits are needed?','Request assessment and draw intervals, specimen type, creatinine units, item completeness and data origin.'],
    ['Overlap','Ask for distinct people, then for overlap within a time window.','Count people with both measures within 14 days, then those with a second qualifying pair near six months.'],
    ['Review','Which permissions, reviews and infrastructure must the team confirm?','Ask whether the proposed analysis is permitted, where it may run and which outputs require review.'],
    ['Delivery','Confirm file formats, dictionary, release notes, contact role and expected timing.','Request machine-readable tables and a field dictionary. Ask the data manager how corrections are communicated.']
  ]],
  ['protocol','Planning','Observational study protocol','Define who enters, when observation begins and what your result will mean.','training/comparisons',[
    ['Question','Write a single measurable question with a time horizon.','How often is first use of noninvasive ventilation documented within 30 days of a new order?'],
    ['Eligibility','Define ALS confirmation, lookback and exclusion rules.','Include clinically confirmed ALS. Check earlier equipment records for prior use and flag incomplete history.'],
    ['Time zero','What event starts the clock for every person?','Use the first qualifying order at a site with documented equipment coverage.'],
    ['Outcome','What evidence establishes the outcome?','Use a dated participant report or valid device record. Preserve order and delivery as separate events.'],
    ['Follow-up','Describe death, loss of coverage and unresolved status.','Report known use, known non-use, death before use and unknown status through day 30.'],
    ['Analysis','Choose the summary, denominator and measure of uncertainty.','Report the share with confirmed use among all eligible people and a confidence interval. Show the unknown share alongside it.'],
    ['Robustness','Which alternate definitions could change the interpretation?','Repeat using device confirmation alone. Compare missingness by site and baseline function.']
  ]],
  ['partners','Planning','Community partnership plan','Record how people with ALS and care partners influence the study from design to dissemination.','training/priorities',[
    ['Representation','Whose experience might the group miss?','Include people who communicate with eye gaze and people living far from a specialty clinic.'],
    ['Choice','What will partners help decide?','Choose whether to measure communication device delivery, first successful use or both.'],
    ['Access','Which participation options will be available?','Offer comments by text, advance questions, flexible breaks and time for asynchronous responses.'],
    ['Resources','What costs and staff time should be included?','Budget for preparation, review time, communication support and accessible materials.'],
    ['Decision log','How will the team track what changed?','Document each proposed outcome, the decision and the reason in a shared study log.'],
    ['Return','How will partners review interpretation and results?','Invite feedback on language about missing data and prepare a short summary in accessible formats.']
  ]],
  ['mapping','Data preparation','Field mapping and quality checks','Trace one source field into a shared model. Repeat for each field or value set.','training/harmonization',[
    ['Definition','Define the variable, clinical context and grain of a row.','One reported serum creatinine result for a single specimen collection.'],
    ['Source','Record the source field, coding system, units and provenance.','Review the Observation code, value, unit, specimen and source facility in the FHIR export.'],
    ['Target','Specify the target table, fields and vocabulary release.','Verify the measurement concept in the installed OMOP vocabulary. Retain source code and unit in MEASUREMENT.'],
    ['Timing','Which date describes the clinical event?','Review the clinically relevant time and specimen date. Keep report release time separate.'],
    ['Transformation','Document normalization, duplicates and unmapped results.','Group corrected versions by source identifier. Keep unresolved units out of pooled summaries pending review.'],
    ['Test','What would reveal a mapping error?','Compare counts of people and results, unit distributions and extremes by source before and after conversion.'],
    ['Sign-off','Who resolves exceptions and how is the decision versioned?','A laboratory specialist checks specimen equivalence. The data engineer records the mapping version and decision.']
  ]],
  ['validation','Data preparation','ALS case validation','Test a coded ALS definition against independent review and describe which cases the rule misses.','training/phenotype',[
    ['Scope','Which motor neuron diseases qualify?','Include ALS. Review unspecified MND and primary lateral sclerosis separately.'],
    ['Rule','Document code system, version, setting and date requirements.','Compare a US ICD-10-CM G12.21 screen with a rule requiring two distinct encounter dates.'],
    ['Reference','What independent evidence confirms a case?','Define clinical documentation sufficient for confirmation with the ALS clinician before sampling.'],
    ['Sample','How will flagged and unflagged people enter review?','Sample from both groups by site and time period. Save selection probabilities for weighted estimates.'],
    ['Disagreement','How are uncertain records handled?','Separate uncertain cases. Have a clinician adjudicate conflicting interpretations under written rules.'],
    ['Results','What validation metrics and denominators will be reported?','Estimate sensitivity and positive predictive value with uncertainty and account for sampling.'],
    ['Failures','Which subgroups may be missed?','Inspect people who moved clinics or died before a second coded encounter.']
  ]],
  ['linkage','Data preparation','Record linkage review','Describe which records may be connected and evaluate uncertain or missed matches.','training/linkage',[
    ['Purpose','What question requires both sources?','Compare participant-reported medication starts with pharmacy dispensing records.'],
    ['Scope','Which sources, uses and identifiers are approved?','Confirm authorization for the proposed link before matching. Request only fields needed for that purpose.'],
    ['Roles','Who matches records and who receives the analysis file?','An approved linkage team manages identifiers. Analysts receive only the permitted study fields.'],
    ['Rule','How will the team decide whether records match?','Document the approved study key, uniqueness check and process for multiple candidate records.'],
    ['Uncertainty','How will you assess missed and incorrect matches?','Review an authorized sample independently and compare linkage rates across sites.'],
    ['Reporting','Which denominators describe coverage?','Report people eligible for linkage, accepted matches, unresolved matches and people without a match.']
  ]],
  ['followup','Analysis and reporting','Follow-up and missing data','Track which participants contribute to a six-month functional outcome.','training/follow-up',[
    ['Initial group','Which participants entered the study?','Begin with 120 fictional participants with a complete baseline ALSFRS-R.'],
    ['Due','How many had enough time to reach the visit?','Ten have not reached month six. Use 110 as the number due.'],
    ['Observed','How many have an acceptable assessment?','Seventy have a complete score in the prespecified follow-up window.'],
    ['Unobserved','Give mutually exclusive reasons for the remaining count.','Of the 40 others, 12 died before assessment, 18 are alive with no score and 10 have unknown status.'],
    ['Reconciliation','Do all counts sum to the original group?','Ten not yet due plus 70 observed, 12 deaths, 18 missed and 10 unknown equals 120.'],
    ['Sensitivity','How could missing data change the conclusion?','Compare baseline function by response status and examine how plausible changes among known survivors affect the estimate.']
  ]],
  ['comparison','Analysis and reporting','External comparison checklist','Compare an ALS registry with a historical trial before considering an external control.','training/comparisons',[
    ['Decision','Which strategies and population would the intended trial compare?','Specify the intervention, comparator and six-month outcome for people eligible for either strategy.'],
    ['Eligibility','Can both sources reproduce the same inclusion rules?','Compare symptom duration, prior treatment and respiratory eligibility. Record rules that cannot be evaluated.'],
    ['Start','Can eligibility, assignment and follow-up start together?','Compare trial randomization with the first eligible treatment start. Investigate delays before registry entry.'],
    ['Measures','Are the outcome versions, timing and respondents comparable?','Compare scheduled clinician assessments with participant reports and align visit windows.'],
    ['Overlap','Which factors influence treatment choice and outcome?','Compare baseline function, symptom duration, access to care and care era. Inspect group overlap.'],
    ['Decision rule','When would you limit the work to a description?','If key eligibility or severity variables are unavailable, document the capture differences and avoid a treatment-effect claim.']
  ]],
  ['summary','Analysis and reporting','Manuscript and community summary','Turn one result into an interpretable plain-language paragraph and a reproducible methods note.','training/communication',[
    ['Status','How should readers interpret this work?','Fictional exercise. In a real summary, label a preprint, conference abstract or peer-reviewed article accurately.'],
    ['Question','Explain the outcome and its time scale in one sentence.','We asked how daily function changed in the six months after enrollment.'],
    ['Population','How many participated and how many contributed to the estimate?','Of 120 participants, 72 completed both assessments.'],
    ['Result','Give units, direction, uncertainty and denominator.','The average ALSFRS-R change in those 72 was a decrease of three points. Calculate uncertainty from the study data.'],
    ['Limitation','What would be misleading to infer?','We do not know how the missing assessments affected this average. It cannot predict an individual’s course.'],
    ['Reproduction','List the release, rules, tools and review process.','Provide the source version, scoring rules, pairing window, code version and permitted aggregate checks.'],
    ['Review','Who will check the interpretation?','Invite a community partner and an analyst to review the same paragraph and record any revisions.']
  ]],
  ['teaching','Teaching','Facilitator worksheet','Run a 30-minute session on interpreting a clinical record with a fictional ALS example.','training/evidence',[
    ['Objective','What decision should a learner be able to defend?','Identify which event an ALS medication record supports and state the correct denominator.'],
    ['Opening · 5 min','What question will start the discussion?','Does a prescription date tell us when someone took their first dose?'],
    ['Case · 8 min','Give a short example and ask learners to calculate coverage.','Of 100 fictional orders, 80 people have linked pharmacy records and 60 have a fill within 30 days.'],
    ['Debrief · 7 min','What is a defensible answer?','Sixty of 80 people with coverage have a recorded fill (75%). We cannot identify first doses from these records.'],
    ['Extension · 5 min','Ask how the result might change with different data.','What could we learn from a dated participant report, and who might have trouble providing one?'],
    ['Exit question · 5 min','How will learners demonstrate understanding?','Write a result in one sentence with the time window, event and denominator, then add a limitation.']
  ]]
].map(([id,category,title,summary,path,items])=>({id,category,title,summary,path,items}));
function templates(){
  return intro('Tools & data','Template library','Start with a worked ALS example, then adapt the prompts for your team. Each worksheet has space for your own responses in a spreadsheet or text document.','','tools')+
  `<div class="wrap block plan-library">
    <p class="worksheet-intro">All examples are fictional. Keep individual health information out of project worksheets. Confirm requirements with the people responsible for the study.</p>
    ${filterbar('Search worksheets and prompts',[['All stages',uniq(planSheets.map(s=>s.category))]],'Download matching worksheets (CSV)')}
    <div class="row space">${link('planner','Estimate budget and time')}${link('teaching','Open the teaching guide')}${link('training/capstone','Try the ALS capstone')}</div>
  </div>`;
}
function templatesEvents(){
  const asCsv=list=>csv(list.length===1?'ALS-'+list[0].id+'-worksheet.csv':'ALS-study-worksheets.csv',[
    ['Study stage','Worksheet','Section','Prompt','Fictional example','Your response'],
    ...list.flatMap(s=>s.items.map(([label,prompt,example])=>[s.category,s.title,label,prompt,example,'']))]);
  bindFilter(planSheets,['category'],list=>`<div class="worksheet-list">${list.map(s=>`
    <article class="worksheet" id="worksheet-${s.id}">
      <div class="kicker">${safe(s.category)}</div><h3>${safe(s.title)}</h3><p>${safe(s.summary)}</p>
      <details><summary>Preview ${s.items.length} prompts and examples</summary><dl>${s.items.map(([label,prompt,example])=>`<dt>${safe(label)}</dt><dd>${safe(prompt)}<span>${safe(example)}</span></dd>`).join('')}</dl>${link(s.path,'Read the related lesson')}</details>
      <div class="row">${['CSV','TXT'].map(format=>`<button type="button" class="button${format==='CSV'?'':' alt'}" data-sheet="${s.id}" data-type="${format}" aria-label="Download ${safe(s.title)} (${format})">${icon('download',16)} ${format}</button>`).join('')}</div>
    </article>`).join('')}</div>`,'worksheets',asCsv);
  $('#results').addEventListener('click',e=>{
    const b=e.target.closest('[data-sheet]');
    if(!b)return;
    const s=planSheets.find(x=>x.id===b.dataset.sheet);
    if(b.dataset.type==='CSV')asCsv([s]);
    else download('ALS-'+s.id+'-worksheet.txt',[s.title.toUpperCase(),s.summary,'Fictional examples. Do not include individual health information.',
      ...s.items.map(([label,prompt,example],i)=>`${i+1}. ${label}\n${prompt}\nExample response\n${example}\n\nYour response\n_______________________________\n`)].join('\n\n'),'text/plain;charset=utf-8');
  });
}
