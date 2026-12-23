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
  return intro('Tools & data','Study planner','Test whether an ALS study could answer your question. Change the example assumptions to estimate how many people could contribute, how much the work might cost and how long it could take.','','tools')+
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

// Each worksheet includes an illustrative answer for every prompt.
// Drafts stay in memory until the page is closed or reloaded.
const planSheets = [
  ['grant','Planning','Grant aims and milestones','Build a short proposal around an ALS research question that a feasibility study can actually answer.','training/capstone',[
    ['Need','What decision is difficult with the evidence available?','We do not know how often routine blood draws align with functional assessments in our ALS cohort.'],
    ['Aim','State the population, measures, time frame and deliverable.','We will estimate the proportion of eligible people with paired creatinine and ALSFRS-R measurements at baseline and six months.'],
    ['Approach','How will you measure coverage and test assumptions?','We will compare seven-day and 14-day pairing windows, reporting who is lost at each step.'],
    ['Data availability','Can existing records support the proposed comparison?','We will count paired blood tests and functional assessments by site before selecting the analysis window.'],
    ['Milestone','When and how will you decide whether to proceed?','By month three we will compare observed coverage with the precision target agreed in the protocol.'],
    ['Contingency','What will you do if the planned study is infeasible?','If too few pairs are available, we will report coverage gaps and pilot revised collection timing.'],
    ['Deliverables','What can you share and with whom?','We will publish a methods summary, a reusable analysis plan and a worked example using fictional data.']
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
  ['outcome','Planning','Outcome definition and evidence','Specify the event, the data source and the limits of what can be inferred from the record.','training/priorities',[
    ['Outcome','Which event will count?','Measure time from referral to the first reported conversation using a communication device.'],
    ['Dates','Which timestamps describe separate steps?','Record referral, authorization, delivery, setup and first reported use separately.'],
    ['Source','Which record supports each event?','The equipment log records delivery. A dated survey response documents when the first conversation occurred.'],
    ['Respondent','Who supplied the answer?','Distinguish a response entered with assistance from an independent proxy assessment.'],
    ['Missing data','How will you handle an unknown event date?','If only delivery is documented, keep the date of first use unknown.'],
    ['Reporting','How will you describe the result?','Report how many referrals have a documented delivery and how many have a reported first use. Give each interval its own denominator.']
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
  ['summary','Analysis and reporting','Manuscript and methods summary','Turn one result into an interpretable plain-language paragraph and a reproducible methods note.','training/communication',[
    ['Status','How should readers interpret this work?','Fictional exercise. In a real summary, label a preprint, conference abstract or peer-reviewed article accurately.'],
    ['Question','Explain the outcome and its time scale in one sentence.','We asked how daily function changed in the six months after enrollment.'],
    ['Population','How many participated and how many contributed to the estimate?','Of 120 participants, 72 completed both assessments.'],
    ['Result','Give units, direction, uncertainty and denominator.','The average ALSFRS-R change in those 72 was a decrease of three points. Calculate uncertainty from the study data.'],
    ['Limitation','What would be misleading to infer?','We do not know how the missing assessments affected this average. It cannot predict an individual’s course.'],
    ['Reproduction','List the release, rules, tools and review process.','Provide the source version, scoring rules, pairing window, code version and permitted aggregate checks.'],
    ['Review','Who will check the interpretation?','Have a clinician and an analyst check the paragraph against the study definitions and results.']
  ]],
  ['teaching','Teaching','Facilitator worksheet','Run a 30-minute session on interpreting a clinical record with a fictional ALS example.','training/evidence',[
    ['Objective','What decision should a learner be able to defend?','Identify which event an ALS medication record supports and state the correct denominator.'],
    ['Opening · 5 min','What question will start the discussion?','Does a prescription date tell us when someone took their first dose?'],
    ['Case · 8 min','Give a short example and ask learners to calculate coverage.','Of 100 fictional orders, 80 people have linked pharmacy records and 60 have a fill within 30 days.'],
    ['Debrief · 7 min','What is a defensible answer?','Sixty of 80 people with coverage have a recorded fill (75%). We cannot identify first doses from these records.'],
    ['Extension · 5 min','Ask how the result might change with different data.','What could we learn from a dated participant report, and who might have trouble providing one?'],
    ['Exit question · 5 min','How will learners demonstrate understanding?','Write a result in one sentence with the time window, event and denominator, then add a limitation.']
  ]],
  ['methods','Planning','Grant methods draft','Adapt these paragraphs for an ALS biomarker proposal. Replace the example assumptions with a documented feasibility assessment.','training/capstone',[
    ['Design','Describe the question, design and time period.','We will conduct a retrospective cohort study to assess how often serum creatinine and ALSFRS-R measurements can be paired over six months.'],
    ['Sources','Specify the release, population and inclusion rules.','For each approved registry release, we will identify records with a confirmed ALS diagnosis and a dated serum measurement. We will describe the exclusions by source.'],
    ['Measurement','Define the index date and pairing algorithm.','We will anchor baseline at the first qualifying draw and select the closest complete assessment within 14 days. We will break ties in favor of the earlier assessment.'],
    ['Follow-up','Define the endpoint and rules for incomplete follow-up.','We will repeat the pairing procedure at the draw closest to day 180 within days 150 to 210. We will distinguish missing assessments, death and insufficient observation time.'],
    ['Analysis','Describe the denominator and uncertainty.','We will estimate the proportion with both pairs among those with a baseline pair and sufficient calendar time. We will report a confidence interval and repeat the analysis with a seven-day pairing window.'],
    ['Feasibility','What evidence will support the proposed precision?','We will obtain preliminary counts by site and estimate the precision attainable given the observed coverage. If the target is infeasible, the first analysis will characterize gaps in capture.']
  ]],
  ['pilot','Access and governance','First-week site feasibility','Find out who can reopen an ALS chart and what each site can verify before expanding a study.','training/access-review',[
    ['Day 1 · owner','Who can resolve an ambiguous event in the source chart?','A local respiratory clinician can check a ventilation order. The central analyst has only a structured extract. Record the contact role and approval status for each site.'],
    ['Day 2 · sources','Where is actual use documented?','Ask the data steward about respiratory notes, equipment records and questionnaires. List their coverage periods and any care delivered outside the network.'],
    ['Day 3 · counts','Which aggregate feasibility counts can the site provide?','Request distinct people with a new order, then counts with any follow-up evidence within 30 days. Include a count of people with no follow-up documentation.'],
    ['Day 4 · review','Which process can be piloted under current permissions?','Compare local abstraction with review in an approved shared environment. If chart access is unresolved, test the review guide on fictional examples.'],
    ['Day 5 · gaps','How will the team handle unresolved records?','Report unavailable notes, absent documentation and conflicting dates separately. Estimate staff time and list the unresolved source questions.'],
    ['Decision','What justifies extending the pilot?','Proceed only after the team confirms a review route and sufficient precision for the intended estimate. Otherwise describe order capture and leave use unresolved.']
  ]],
  ['amendment','Access and governance','Data use agreement amendment checklist','Prepare questions for privacy, contracts and research oversight teams before adding notes, voice files or device data. This planning aid provides no authorization or legal advice.','training/access-review',[
    ['Existing scope','Which data, uses, users and environments does the current agreement cover?','The site previously supplied structured EHR fields in an OMOP extract. Check the executed agreement and approved protocol for the actual scope.'],
    ['Proposed change','Which new material is needed, and what can stay at the site?','Request review of the proposal to add derived speech rate and quality flags. Compare it with a separate request for source audio.'],
    ['Purpose','What question requires the proposed change?','Estimate the overlap of usable speech assessments with ALSFRS-R visits. Assess whether site-derived features suffice before requesting recordings.'],
    ['Privacy review','Who assesses identifiers, linkage risk and redaction quality?','Ask the privacy team to review spoken names, filenames, metadata, text and the proposed linkage key. Specify who can inspect failed redactions.'],
    ['Access controls','Where would material move and who could process it?','Document the proposed storage location, permitted roles, transfer route and any external processing. Seek explicit review of model training or reuse.'],
    ['Closeout','What terms apply to derived files, review of outputs, incidents and retention?','Ask the contract owner to document release checks, incident reporting, retention periods and disposition of working copies and derived features.'],
    ['Decision log','Which approvals or amendments are pending?','Record each office, decision, agreement version, effective date and remaining conditions. Keep transfers on hold while authorization is unresolved.']
  ]],
  ['files','Access and governance','Multimodal file inventory','Trace a speech recording, wearable signal or assay result from the source system to the analytic file. Repeat this worksheet for each file type.','training/access-review',[
    ['Source','Where is the original stored, and which related files exist?','The speech platform stores a recording, a task log and a derived feature table. A clinic note documents that the task was scheduled.'],
    ['Unit','What does one row or file represent?','One audio file represents one attempt at reading a passage. Multiple attempts can occur in a single session.'],
    ['Linkage','Which approved keys and timestamps connect the files?','Match study, session and attempt keys. Compare task time with the visit date and check the handling of time zones.'],
    ['Format','Which metadata are needed to interpret the file?','Document the WAV encoding, sampling rate, channel count, microphone, passage, language and processing version.'],
    ['Reconciliation','How will the team account for missing or duplicate files?','Compare expected tasks with received files, readable files and valid features. Classify repeated attempts, clipping and missing audio separately.'],
    ['Delivery','Which items can be released and who will verify them?','The source team checks the manifest, opens a sample and confirms file counts. The approved analysis export contains permitted features and quality flags.']
  ]],
  ['cdisc','Data preparation','CDISC trial inventory and crosswalk','Trace an ALS trial outcome from the study package to an analysis variable and compare it with registry data.','training/trial-reuse',[
    ['Inventory','Which trial files and documentation were delivered?','Inventory the protocol, annotated forms, analysis plan, transfer files, Define-XML and reviewer guides. Record missing documents and the standards versions used.'],
    ['SDTM','Where are the tabulated observations and visit identifiers?','Use metadata to locate ALSFRS-R items, the instrument version and assessment dates. Confirm which visit labels refer to unscheduled assessments.'],
    ['ADaM','Which analysis population, baseline and derivations produced the published estimate?','Trace a six-month change score back to the baseline and follow-up values. Record analysis flags, visit windows and any imputation.'],
    ['Crosswalk','What is the corresponding registry field or OMOP representation?','Map the original item, scale and respondent to a candidate target. Keep a documented extension for information the target cannot represent.'],
    ['Verification','Can the team reproduce a published count and total?','Rebuild one visit denominator and independently calculate an eligible total from complete items. Reconcile discrepancies before using derived scores.'],
    ['Reuse decision','Which differences prevent an external comparison?','If eligibility at randomization cannot be reproduced at registry entry, report capture differences and defer estimation of treatment effects.']
  ]],
  ['multisite','Data preparation','Multi-site OMOP quality audit','Investigate a sudden difference in ventilation records across hospital extracts. Use one worksheet per site, batch and release.','training/site-audit',[
    ['Partition','What identifies each contributing source?','Retain hospital, extract, release and service dates. Check for overlapping refreshes and local identifiers reused in other sites.'],
    ['Baseline','Which counts distinguish missing source data from mapping loss?','Count distinct eligible people, raw orders, orders with a mapped concept and people with mapped orders by site and month.'],
    ['Source search','Where might relevant local values be hiding?','Review respiratory equipment orders, source descriptions and unmapped values. Search for NIV and noninvasive ventilation, then review ambiguous products with a clinician.'],
    ['Semantics','Which events need separate representations?','Distinguish an order, device delivery and documented use. Record rejected mappings and preserve the source value.'],
    ['Regression check','What changes after rerunning the transformation?','Compare unmatched values, distinct people and event dates before and after the mapping change. Inspect any jump concentrated at a software migration.'],
    ['Disposition','Which releases can be pooled?','Document the corrected vocabulary version and release. If one hospital lacks the source feed, report its missing coverage and analyze comparable periods separately.']
  ]],
  ['nlp','Data preparation','Clinical NLP abstraction and validation','Develop a review rubric for first documented ventilation use in ALS notes. Test a keyword rule or a more complex extractor.','training/note-validation',[
    ['Target','Which event and unit will count?','Identify the earliest dated account of current noninvasive ventilation use per person in the review window. Keep documentation date separate from reported start date.'],
    ['Labels','Which labels distinguish actual use from other mentions?','Use current use, planned use, explicit non-use, historical use, another person and uncertain. Record the evidence type using approved codes.'],
    ['Edge cases','How should reviewers handle conflicting evidence?','A plan to start next week remains planned. A copied history without timing stays uncertain until another source establishes timing.'],
    ['Reference review','How will the team sample and adjudicate records?','Include both screen-positive and screen-negative records across sites. Have two reviewers label a sample independently, then resolve disagreements under a versioned guide.'],
    ['Evaluation','What will be kept separate during rule refinement?','Keep all notes from one person in a single partition. Lock the rule before evaluating on held-out people, including a later reporting period.'],
    ['Results','Which errors, metrics and sampling details should be reported?','Report false positives and false negatives by context, estimate precision and recall with sampling weights where needed, and assess date agreement separately.']
  ]],
  ['schema','Data preparation','Schema and release checks','Turn a data dictionary into testable rules for longitudinal ALS assessments using LinkML or a comparable schema.','training/schema-checks',[
    ['Grain','What makes one record unique?','Use one row per study, person, visit and instrument administration. Keep repeat administrations distinguishable.'],
    ['Required fields','Which identifiers and metadata must be present?','Require an approved study key, administration key, instrument version and assessment timing. Keep total scores optional for incomplete forms.'],
    ['Value sets','Which categories need a controlled vocabulary?','Define respondent type, assessment mode and reasons for missing items. Distinguish unknown from skipped.'],
    ['Conditional rule','What needs a separate check beyond the field types?','If an assessment is labeled complete, verify that all expected items are present and the total follows the specified scoring rule.'],
    ['Test cases','Which fictional records should pass or fail?','Accept an incomplete form with a missing total and documented reason. Flag duplicate administrations and a complete form with a missing required item.'],
    ['Release','Who records and resolves validation failures?','Record the schema version, source release, rule, affected counts and responsible role. Rerun the checks after resolving each defect.']
  ]],
  ['sdoh','Analysis and reporting','Social context and GIS analysis','Separate individual evidence from area measures when studying access to specialty ALS care.','training/social-context',[
    ['Question','Which visit and geographic period define the analysis?','Describe completed clinic visits within 90 days of referral by area characteristics at referral. Define in-person and virtual visits separately.'],
    ['Individual evidence','Which social determinants of health (SDOH) are directly documented?','Check structured screening responses, recorded social needs and clinical notes for transport barriers. Record an absent screen as unknown.'],
    ['Area measure','Which index, comparison group and vintage will be used?','Record the CDC/ATSDR Social Vulnerability Index (SVI) release, census tract boundaries and national or state ranking. Keep the index at the area level.'],
    ['Linkage','How will the team account for address history and geographic precision?','Use an approved process to link the residence at referral to the appropriate geography. Classify unmatched records, moves and uncertain dates.'],
    ['Sensitivity','Which competing explanations deserve a check?','Compare linkage success across sites and examine changes after excluding records with uncertain residence dates. Review virtual care availability.'],
    ['Reporting','How will the team protect location information and limit claims?','Release only reviewed aggregates. Describe area-level associations and avoid attributing the reason for any individual missed visit.']
  ]],
  ['model','Analysis and reporting','Model evaluation plan','Specify how to validate an ALS prediction model before comparing algorithms.','training/model-validation',[
    ['Purpose','What is predicted, for whom and at what time?','At the baseline recording, estimate the probability of an unusable speech file at the next scheduled assessment for a research quality review.'],
    ['Outcome','Which records have a measurable outcome?','Classify files received as usable or unusable under a fixed audio review protocol. Describe missing submissions separately.'],
    ['Leakage','Which variables would be unavailable at prediction time?','Exclude future quality flags, later assessment scores, processing outcomes and identifiers that encode the outcome.'],
    ['Separation','How will the test set remain independent?','Keep every recording from a person in one partition. Reserve a later release or another site for independent evaluation without tuning.'],
    ['Benchmark','What simpler approach should the model improve on?','Compare with a rule based on baseline recording quality. Check calibration, discrimination and the workload at a prespecified threshold.'],
    ['Limits','Which performance differences need review?','Report uncertainty by device and language where counts allow. Investigate drift after software changes and document when the model should be reevaluated.']
  ]],
  ['implementation','Analysis and reporting','Clinic implementation pilot','Plan how a second ALS clinic could repeat a successful data collection workflow.','training/implementation',[
    ['Current workflow','Where is an ALSFRS-R administration recorded today?','Trace the assessment from the clinic form to the EHR, the research export and the analysis table. Record the owner of each step.'],
    ['Barrier','What prevents the next site from repeating it?','The second site stores totals in structured fields and individual items in a scanned form. Its export contains only totals.'],
    ['Strategy','Which change addresses that specific barrier?','Pilot a structured item export with the informatics team. Compare it with authorized local abstraction for the same visits.'],
    ['Adoption','What observable measure tracks uptake?','Report clinics using the workflow among those invited to the pilot, then eligible visits with a submitted form among all eligible visits.'],
    ['Quality and workload','What would show that the process works as intended?','Track agreement with source items, median review minutes per visit and repeated manual corrections for each site.'],
    ['Decision','Who will decide whether to expand, adapt or stop?','Review agreed quality and workload targets with the clinic lead after two release cycles. Record local adaptations and a repeat audit date.']
  ]],
  ['review','Analysis and reporting','Manuscript peer review','Audit one ALS real world evidence result before submission or draft a structured review.','training/communication',[
    ['Claim','Can the design support the headline finding?','Check whether an observed association between service access and ALSFRS-R change is described as causal without a defensible identification strategy.'],
    ['Provenance','Can another researcher identify the source and period?','Request the registry release, inclusion rules, linkage process and the dates for which sites contributed data.'],
    ['Time zero','Were eligibility, exposure and follow-up aligned?','Check whether the treated group had to survive from diagnosis to a later device order while the comparison group began at diagnosis.'],
    ['Denominator','Can the reader reproduce every exclusion?','Reconcile the flow diagram with Table 1 and the paired outcome count. Check whether follow-up deaths and missing scores are distinguished.'],
    ['Robustness','Which analysis would most change the interpretation?','Repeat the outcome definition with a narrower visit window and describe changes in baseline severity among eligible records.'],
    ['Response log','What exact revision will resolve the concern?','Record the issue, requested analysis, responsible author, revised section and remaining uncertainty.']
  ]],
  ['rubric','Teaching','Instructor practice rubric','Assess whether another trainer can teach an ALS data quality exercise independently.','training/evidence',[
    ['Objective','What should a learner be able to demonstrate?','Given an ALS medication order and a pharmacy record, identify which event is observed and defend a denominator.'],
    ['Prompt','Which fictional case will each trainer receive?','Of 100 orders for 100 people, 80 have linked pharmacy coverage and 60 of those have a recorded fill within 30 days.'],
    ['Answer key','Which answer earns credit?','Sixty of 80 people with coverage had a recorded fill within 30 days. The other 20 people without coverage have unknown fill status. A fill cannot establish first use.'],
    ['Observation','What behaviors should the observer document?','Record whether the trainer distinguished orders from fills, explained missing coverage and invited learners to defend a conclusion.'],
    ['Rating','How will the observer classify each behavior?','Use demonstrated independently, demonstrated with prompting or not yet demonstrated. Record the evidence for each rating.'],
    ['Practice','What should the trainer repeat?','Repeat the case with different counts and ask a second instructor to explain the same denominator using the revised guide.']
  ]]
].map(([id,category,title,summary,path,items])=>({id,category,title,summary,path,items}));
const sheetStages=['Planning','Access and governance','Data preparation','Analysis and reporting','Teaching'];
planSheets.sort((a,b)=>sheetStages.indexOf(a.category)-sheetStages.indexOf(b.category));
function templates(){
  return intro('Tools & data','Template library','Find a worksheet for your research question. Open it to draft responses beside a fictional ALS example, or download a blank copy to use with your team.','','tools')+
    `<div class="wrap block plan-library">
      <p class="worksheet-intro"><strong>Synthetic data only for training.</strong> Leave out individual health information. Edits stay in this tab while you filter. Download your work before leaving or refreshing.</p>
      <div class="sheet-options"><label><input type="checkbox" id="showExamples" checked autocomplete="off"> Show fictional examples</label>
        <label>Download <select id="sheetMode" aria-label="Download content" autocomplete="off"><option value="worked">Responses with examples</option><option value="draft">Responses only</option><option value="blank">Blank templates</option></select></label>
      </div>
      ${filterbar('Search worksheets and prompts',[['All stages',sheetStages]],'Download matching worksheets (CSV)')}
      <div class="row space">${link('planner','Estimate budget and time')}${link('teaching','Open the teaching guide')}${link('training/capstone','Try the ALS capstone')}</div>
    </div>`;
}
function templatesEvents(){
  const drafts=new Map(),expanded=new Set(),mode=$('#sheetMode'),results=$('#results');
  const key=(s,i)=>s.id+'-'+i;
  const answer=(s,i)=>drafts.get(key(s,i))||'';
  const response=(s,i)=>mode.value==='blank'?'':answer(s,i);
  // Keep spreadsheet software from evaluating an entered value as a formula.
  const cell=t=>/^[\s\uFEFF]*[=+@-]/.test(t)?"'"+t:t;
  const filename=s=>'ALS-'+(s?s.id:'study')+'-worksheet'+(s?'':'s')+'-'+mode.value;
  const asCsv=list=>{
    const worked=mode.value==='worked';
    csv(filename(list.length===1?list[0]:null)+'.csv',[
      ['Study stage','Worksheet','Section','Prompt',...(worked?['Synthetic example']:[]),'Your response','Training scope'],
      ...list.flatMap(s=>s.items.map(([label,prompt,example],i)=>[s.category,s.title,label,prompt,...(worked?[example]:[]),cell(response(s,i)),'Synthetic data only']))])
  };
  const progress=s=>{
    const n=s.items.filter((_,i)=>answer(s,i).trim()).length;
    return n?n+' of '+s.items.length+' drafted':s.items.length+' prompts';
  };
  function one(s){
    return `<details class="worksheet" id="worksheet-${s.id}" data-id="${s.id}" ${expanded.has(s.id)?'open':''}>
      <summary><strong>${safe(s.title)}</strong><span class="small" data-progress>${progress(s)}</span></summary>
      <div class="sheet-body">
        <p>${safe(s.summary)}</p>
        <div class="row sheet-links">${link(s.path,'Read the related lesson')}${link('#worksheet-'+s.id,'Link to this template','textlink',false)}</div>
        <div class="sheet-fields">${s.items.map(([label,prompt,example],i)=>`<div class="sheet-field">
          <div><label for="answer-${key(s,i)}"><strong>${safe(label)}</strong>${safe(prompt)}</label>
          <span class="sheet-example" id="example-${key(s,i)}"><b>Example</b> ${safe(example)}</span></div>
          <textarea autocomplete="off" spellcheck="false" rows="3" maxlength="5000" data-answer="${key(s,i)}" id="answer-${key(s,i)}" placeholder="Your response" aria-describedby="example-${key(s,i)}">${safe(answer(s,i))}</textarea>
        </div>`).join('')}</div>
        <div class="row">
          ${['CSV','TXT'].map(format=>`<button type="button" class="button${format==='CSV'?'':' alt'}" data-sheet="${s.id}" data-type="${format}" aria-label="Download ${safe(s.title)} (${format})">${icon('download',16)} ${format}</button>`).join('')}
          <span class="small" data-mode>${safe(mode.selectedOptions[0].textContent)}</span>
          <button type="button" class="clear" data-collapse>Close worksheet</button>
        </div>
      </div>
    </details>`;
  }
  const render=list=>uniq(list.map(s=>s.category)).map(c=>`<section class="sheet-group"><h2>${safe(c)}</h2>${list.filter(s=>s.category===c).map(one).join('')}</section>`).join('');
  bindFilter(planSheets,['category'],render,'worksheets',asCsv);
  $('#showExamples').onchange=e=>results.classList.toggle('sheet-hide',!e.target.checked);
  mode.onchange=()=>$$('[data-mode]',results).forEach(el=>el.textContent=mode.selectedOptions[0].textContent);
  results.addEventListener('toggle',e=>{
    if(!e.target.matches('.worksheet'))return;
    const id=e.target.dataset.id;
    if(e.target.open)expanded.add(id);else expanded.delete(id);
  },true);
  results.addEventListener('input',e=>{
    if(!e.target.matches('[data-answer]'))return;
    drafts.set(e.target.dataset.answer,e.target.value);
    const entry=e.target.closest('.worksheet');
    $('[data-progress]',entry).textContent=progress(planSheets.find(s=>s.id===entry.dataset.id));
    expanded.add(entry.dataset.id);
  });
  results.addEventListener('click',e=>{
    if(e.target.closest('[data-collapse]')){
      const entry=e.target.closest('.worksheet');
      entry.open=false;$('summary',entry).focus();entry.scrollIntoView({block:'start'});return;
    }
    const b=e.target.closest('[data-sheet]');
    if(!b)return;
    const s=planSheets.find(x=>x.id===b.dataset.sheet);
    if(b.dataset.type==='CSV')asCsv([s]);
    else download(filename(s)+'.txt',[s.title.toUpperCase(),s.summary,'Synthetic data only for training. Exclude individual health information.',
      ...s.items.map(([label,prompt,example],i)=>`${i+1}. ${label}\n${prompt}${mode.value==='worked'?'\nFictional example\n'+example:''}\n\nYour response\n${response(s,i)||'_______________________________'}\n`)].join('\n\n'),'text/plain;charset=utf-8');
  });
  function reveal(){
    const id=location.hash.slice(1);
    if(!planSheets.some(s=>'worksheet-'+s.id===id))return;
    if(!document.getElementById(id))$('#clear').click();
    const entry=document.getElementById(id);entry.open=true;
    requestAnimationFrame(()=>entry.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',reveal);reveal();
}
