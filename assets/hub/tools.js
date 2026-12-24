'use strict';
const checkItems=[
 ['Secure data','Which approved environment can hold the records, voice files and locations? Verify the uses covered by the agreement and the review process for outputs.','Data steward'],
 ['Technology awareness','Can the team load a synthetic file and reproduce the conversion in the intended environment? Record software and dependency versions.','Engineer'],
 ['Active clinical representation','Have a clinician check the study question, assessment schedule and outcome definition against the source records. Document which changes the instrument can detect.','Clinical lead and analyst'],
 ['Relational databases','Trace one fictional person across surveys, visits and laboratory tables. Check how repeated records affect the join.','Analyst'],
 ['Data quality','Count missing assessments, repeated scores, non-wear days and dates used as placeholders. Review exclusions by source and calendar year.','Data quality lead'],
 ['Utilization of Git','Record the code release, review a change and reproduce the table from that version. Keep participant records and credentials out of Git.','Developer'],
 ['Standardized vocabularies','Document the vocabulary version, local mappings and source codes. Check which functional measures and onset sites remain unmapped.','Terminology specialist'],
 ['Training & documentation','Ask a new analyst to reproduce a coverage table from the written instructions. Record where they need help.','Trainer'],
 ['Translation & communication','Show who was left out of the analysis. Ask a second analyst to check the denominator and flag any conclusions the data cannot support.','Study lead']
];
function readiness(){
 return intro('Training','STARDUSTT readiness check','Use ALS TDI’s framework to review how your team handles ALS data in OMOP. Trace records across tables, check vocabulary mappings and test whether someone else can reproduce a result.',rowLinks([['stardustt-approach','Read the white paper'],['https://youtu.be/9h89iHEiIPs','Watch the presentation']]),'training')+
 `<div class="wrap block narrow"><div id="done" class="meta" role="status"></div>${checkItems.map(([t,d,r],i)=>`<label class="choice task"><input type="checkbox" name="ready" value="${i}"><span><strong>${i+1}. ${t}</strong><span>${d}</span><small>Suggested lead · ${r}</small></span></label>`).join('')}<div class="row space"><button class="button" id="actions">Download action list ${icon('download')}</button><button class="clear" id="restore">Reset</button></div><p class="small space">This discussion guide does not certify readiness or authorize access. Your selections reset when you leave the page.</p></div>`
}
function readyEvents(){
 function left(){return $$('[name=ready]').flatMap((b,i)=>b.checked?[]:[checkItems[i]])}
 function count(){$('#done').textContent=(9-left().length)+' of 9 reviewed · '+left().length+' remaining';$('#actions').disabled=left().length===0}
 $$('[name=ready]').forEach(b=>b.onchange=count);count();
 $('#actions').onclick=()=>csv('STARDUSTT-actions.csv',[['Component','Action','Suggested lead'],...left()]);
 $('#restore').onclick=()=>{$$('[name=ready]').forEach(b=>b.checked=false);count()};
}
const noteCases=[
 ['“Discussed a trial of NIV at the next visit. No equipment at home yet.”','Planned','Discussion establishes an intention. The note gives no evidence of current home use.'],
 ['“Using BiPAP for about four hours every night since early May, per participant.”','Current use','Keep the respondent and the approximate start month. The statement supports use without confirming the device mode or an exact start date.'],
 ['“Mother used noninvasive ventilation after a procedure. Patient equipment list unavailable.”','Unknown','The device belonged to a relative. A missing equipment list leaves this person’s status unknown.'],
 ['“NIV delivered yesterday. Has not used it. Training call scheduled for Friday.”','No current use','Delivery and instruction are distinct from use. Record the explicit absence of use at the assessment date.'],
 ['“Last year’s note states ‘uses NIV nightly.’ No respiratory update today.”','Unknown','The historical note establishes past use only. A copied statement cannot confirm current status.'],
 ['“Wears the mask every night. Partner confirms nightly use of the bilevel ventilator.”','Current use','The meaning is clear even though a search restricted to NIV would miss it. Confirm ambiguous equipment with a reviewer.']
];
function noteLab(){
 return intro('Training','Clinical notes lab','Can a note establish current home use of noninvasive ventilation (NIV)? Read six fictional excerpts. Separate plans and earlier events from what is documented today.','','training')+
 `<div class="wrap block narrow"><div class="tabs" id="cases">${noteCases.map((r,i)=>`<button data-case="${i}">Note ${i+1}</button>`).join('')}</div><div id="review"></div>
 <h2 class="space">What would a keyword search miss?</h2><p>Compare the two searches below. A regular expression can flag text for review. It cannot establish who used a device or when.</p><div class="tabs"><button id="simple">NIV only</button><button id="broad">Include synonyms</button></div>
 <pre id="pattern"></pre><p id="hits" aria-live="polite"></p><details><summary>Show matches and missed cases</summary><div id="matchlist"></div></details>
 <div class="notice"><h3>Plan a validation sample</h3><p>Sample matched and unmatched notes across clinics, authors and time periods. Ask reviewers to record the person, date, supporting text and uncertainty. Resolve disagreements before estimating how often the search finds cases or flags irrelevant notes. The six examples here cannot estimate clinical performance.</p>${rowLinks([['data-guide','Source files & NLP'],['training/breathing','Respiratory measures'],['training/phenotype','Case definitions']])}</div></div>`
}
function noteEvents(){
 const choices=['Current use','No current use','Planned','Unknown'],answers=[];
 function show(i){
 const [note,key,why]=noteCases[i];$$('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('#review').innerHTML=`<div class="practice"><div class="kicker">Synthetic data only · Note ${i+1} of 6</div><blockquote>${safe(note)}</blockquote><h3>Which label best fits this note?</h3><p class="small">Use “Planned” for a proposed trial. Use “No current use” when the person explicitly reports not using a device they have.</p>${choices.map(o=>`<label class="choice"><input type="radio" name="answer" value="${o}" ${o===answers[i]?'checked':''}>${o}</label>`).join('')}<div role="status" id="why"></div></div>
 <div class="pager"><strong id="tally"></strong><button id="advance" class="textlink">${i<5?'Next note':'Return to first note'} ${icon('arrow')}</button></div>`;
 function update(){$('#why').innerHTML=answers[i]?`<p class="space"><strong>${key===answers[i]?'Correct.':'Review the context.'}</strong> ${why}</p>`:'';$('#tally').textContent=answers.filter((x,j)=>x===noteCases[j][1]).length+' of 6 correct'}
 $$('[name=answer]').forEach(b=>b.onchange=()=>{answers[i]=b.value;update()});update();$('#advance').onclick=()=>{show((i+1)%6);$('#cases').scrollIntoView()}
 }
 $$('[data-case]').forEach((b,i)=>b.onclick=()=>show(i));show(0);
 function test(broad){const re=broad?/\b(NIV|BiPAP|non[- ]?invasive ventilation|bilevel ventilator)\b/i:/\bNIV\b/i;
 $('#pattern').textContent=String(re);$('#simple').setAttribute('aria-pressed',!broad);$('#broad').setAttribute('aria-pressed',broad);
 const hits=noteCases.filter(r=>re.test(r[0]));$('#hits').textContent=`Synthetic data only. ${hits.length} notes matched. ${hits.filter(r=>r[1]==='Current use').length} of 2 current-use notes found.`;
 $('#matchlist').innerHTML=table(['Note','Matched term','Review label'],noteCases.map(([s,k],i)=>[i+1,s.match(re)?.[0]||'No match',k]))}
 $('#simple').onclick=()=>test(false);$('#broad').onclick=()=>test(true);test(false)
}
// Each row is a single fictional candidate, with one planned follow-up.
const cohortRows=[
 ['A01','ALS',2,41,84,39,'Riluzole','Edaravone',57,'Limb'],
 ['A02','ALS',1,38,90,37,'Riluzole','',72,'Bulbar'],
 ['A03','ALS',3,35,110,32,'Edaravone','Riluzole',61,'Limb'],
 ['A04','ALS',2,31,null,null,'Riluzole','',78,'Bulbar'],
 ['A05','Other MND',1,44,95,43,'','',55,null],
 ['A06','Pending',2,36,85,34,'Riluzole','',62,'Limb'],
 ['A07','ALS',2,42,87,41,'','',null,'Limb'],
 ['A08','ALS',1,43,98,41,'Edaravone','',68,'Bulbar'],
 ['A09','ALS',2,null,94,38,'Riluzole','',70,null],
 ['A10','ALS',3,37,92,33,'Riluzole','Edaravone',65,'Limb'],
 ['A11','ALS',1,39,67,39,'Riluzole','',48,'Limb'],
 ['A12','Pending',1,null,null,null,'','',null,null],
 ['A13','ALS',3,33,103,30,'Riluzole','',59,'Bulbar'],
 ['A14','ALS',2,46,89,null,'Riluzole','',73,'Bulbar'],
 ['A15','ALS',2,41,119,36,'Edaravone','',50,null],
 ['A16','ALS',1,34,88,29,'','',53,'Limb']
];
function cohortLab(){return intro('Training','Cohort explorer','How many people have enough data to describe change in ALSFRS-R around day 90? Adjust the rules and watch the denominator change. All 16 candidates are synthetic. Their records are independent of the SQL lab and the ARC release.','','training')+
 `<div class="wrap block"><div class="cohort split"><aside><div class="sidebox"><h3>Choose the rules</h3><label>Case definition<select id="def"><option>Reviewed ALS</option><option>Any MND code</option><option>Two MND code dates</option></select></label><label>Day 90 window<select id="win"><option value="7">± 7 days</option><option selected value="14">± 14 days</option><option value="30">± 30 days</option></select></label><button id="defaults" class="clear">Restore defaults</button></div><p class="small">All candidates have an MND code. Some have another diagnosis or await review. The two-date rule counts separate dates, regardless of review status.</p></aside>
 <div><h2>Who remains in the analysis?</h2><p class="small"><strong>Synthetic data only.</strong> Counts refer to the 16 teaching records. Each exclusion applies once.</p><div id="flow" aria-live="polite"></div>
 <div class="row"><button class="textlink" id="getFlow">${icon('download',17)} Cohort flow (CSV)</button><button class="textlink" id="getDiagram">${icon('download',17)} Flow diagram (SVG)</button></div>
 <div id="finding" class="notice"></div></div></div>
 <section aria-labelledby="baseline-title" class="cohort-baseline">
 <div class="sectionhead"><h2 id="baseline-title">Table 1. Baseline characteristics</h2><button class="textlink" id="getTable1">${icon('download',17)} Table 1 (CSV)</button></div>
 <p class="measure"><strong>Synthetic data only.</strong> Compare people who contributed paired scores with everyone else who met the case definition. A missing baseline score prevents a pair even when the follow-up is complete.</p>
 <div id="cohortTable"></div>
 <p class="small measure">Age and ALSFRS-R summaries show the mean and sample standard deviation (SD) among observed values. A single observation has no sample SD. Percentages use the full column count, including missing observations. Onset site refers to where symptoms first appeared.</p>
 <p class="measure" id="cohortNote"></p></section>
 <h2>Recorded medication sequences</h2><p class="measure"><strong>Synthetic data only.</strong> The inner ring shows the first recorded medication for people with paired scores. The outer ring shows the next distinct medication, if recorded by day 90. A missing record can reflect care outside the source. This teaching example cannot establish treatment effects.</p><div id="paths"></div>
 <div class="sectionhead space"><h2>Check the records</h2><button id="getRows" class="textlink">${icon('download')} Export all rows</button></div>
 <p><strong>Synthetic data only.</strong> Baseline is study entry. Scores are complete totals when present. A blank means the observation is missing.</p><div id="records"></div>${rowLinks([['training/follow-up','Study missing visits'],['training/function','Read ALSFRS-R scores'],['training/comparisons','Compare treatments'],[train+'/modules/day-05-pathways','Teach pathways in ATLAS']])}</div>`}
function cohortEvents(){
 const def=$('#def'),win=$('#win');
 function calc(){
 const k=def.selectedIndex,w=+win.value;
 const eligible=r=>k===0?r[1]==='ALS':k===1||r[2]>=2;
 const stage=r=>!eligible(r)?0:r[3]===null?1:r[4]===null?2:Math.abs(r[4]-90)>w?3:r[5]===null?4:5;
 const count=i=>cohortRows.filter(r=>stage(r)>=i).length;
 const stages=['Candidates','Meet case definition','Have baseline score','Have a return visit','Return in window','Have paired scores'];
 const reasons=['Outside case rule','No baseline score','No return visit','Outside window','Incomplete follow-up','Included'];
 const flow=stages.map((name,i)=>({name,remaining:count(i),lost:i?count(i-1)-count(i):0,reason:i?reasons[i-1]:''}));
 const all=cohortRows.filter(eligible),pairs=all.filter(r=>stage(r)===5),unpaired=all.filter(r=>stage(r)<5);
 const context=[def.value,90-w,90+w,'Synthetic data only'],header=['Cohort rule','First eligible day','Last eligible day','Data status'];
 $('#flow').innerHTML=flow.map(({name,remaining,lost,reason},i)=>`<div class="flowrow"><span>${name}${i?`<small>${lost} excluded · ${reason}</small>`:''}</span><div><div style="width:${100*remaining/cohortRows.length}%"></div></div><strong>${remaining}</strong></div>`).join('');
 $('#getFlow').onclick=()=>csv('ALS-synthetic-flow.csv',[[...header,'Step','Criterion','Entering','Excluded at step','Reason','Remaining'],...flow.map((v,i)=>[...context,i+1,v.name,v.remaining+v.lost,v.lost,v.reason,v.remaining])]);
 $('#getDiagram').onclick=()=>download('ALS-synthetic-flow.svg',cohortDiagram(flow,context),'image/svg+xml');
 const mean=(rows,col)=>rows.length?(rows.reduce((s,r)=>s+col(r),0)/rows.length).toFixed(1):'unavailable';
 $('#finding').innerHTML=`<div class="kicker">Synthetic data only</div><h3>${pairs.length} of ${all.length} eligible people have paired scores (${Math.round(100*pairs.length/all.length)}%).</h3><p>Mean change among those with paired scores is ${mean(pairs,r=>r[5]-r[3])} points. The window includes days ${90-w} through ${90+w}. The mean describes this teaching cohort only.</p><p>Widen the window to include more visits. How much extra variation in follow-up time does that introduce?</p>`;
 const groups=[all,pairs,unpaired];
 const names=['All eligible','Paired scores','Eligible without a pair'];
 const headings=['Characteristic',...groups.map((g,i)=>names[i]+' (n = '+g.length+')')];
 const describe=(g,index)=>{
  const xs=g.map(r=>r[index]).filter(x=>x!==null);
  if(!xs.length)return 'Unavailable';
  const avg=xs.reduce((s,x)=>s+x,0)/xs.length;
  const sd=xs.length>1?Math.sqrt(xs.reduce((s,x)=>s+(x-avg)**2,0)/(xs.length-1)).toFixed(1):'unavailable';
  return `${avg.toFixed(1)} (${sd})`
 };
 const stat=(label,fn)=>[label,...groups.map(fn)];
 const freq=(label,index,value)=>stat(label+', n (%)',g=>{
  const n=g.filter(r=>r[index]===value).length;
  return g.length?`${n} (${(100*n/g.length).toFixed(1)}%)`:'Unavailable'
 });
 const baseline=[
  stat('People, n',g=>g.length),
  stat('Age at entry, years, mean (SD)',g=>describe(g,8)),freq('Age missing',8,null),
  freq('Limb onset',9,'Limb'),freq('Bulbar onset',9,'Bulbar'),freq('Onset site missing',9,null),
  stat('ALSFRS-R, mean (SD)',g=>describe(g,3)),freq('ALSFRS-R missing',3,null),
  freq('Reviewed ALS',1,'ALS'),freq('Other MND',1,'Other MND'),freq('Review pending',1,'Pending')
 ];
 $('#cohortTable').innerHTML=table(headings,baseline);
 const scroller=$('#cohortTable .scroll');
 scroller.setAttribute('role','region');scroller.setAttribute('aria-labelledby','baseline-title');scroller.tabIndex=0;
 $$('#cohortTable tbody td:first-child').forEach(td=>{const th=document.createElement('th');th.scope='row';th.textContent=td.textContent;td.replaceWith(th)});
 const withBase=unpaired.filter(r=>r[3]!==null);
 $('#cohortNote').textContent=`Among the ${unpaired.length} people without a pair, ${withBase.length} had a baseline score. Their mean was ${mean(withBase,r=>r[3])} points, compared with ${mean(pairs,r=>r[3])} among those with a pair. These differences can flag selection concerns. They cannot explain why visits were missed.`;
 $('#getTable1').onclick=()=>csv('ALS-synthetic-table-1.csv',[[...header,...headings],...baseline.map(row=>[...context,...row])]);
 const colors=['#843d90','#386579','#b05269'];let legend='',rings='',offset=0;
 function arc(radius,n,start,color){let c=2*Math.PI*radius;return `<circle cx="112" cy="112" r="${radius}" fill="none" stroke="${color}" stroke-width="32" stroke-dasharray="${Math.max(0,c*n/pairs.length-1)} ${c}" stroke-dashoffset="${-start*c/pairs.length}" transform="rotate(-90 112 112)"/>`}
 for(const [i,t] of ['Riluzole','Edaravone',''].entries()){
 let set=pairs.filter(r=>r[6]===t);if(!set.length)continue;
 rings+=arc(55,set.length,offset,colors[i]);legend+=`<p><span class="dot" style="background:${colors[i]}"></span><strong>${t||'No medication recorded'} · ${set.length}</strong></p>`;
 for(let u of uniq(set.map(r=>r[7]))){let n=set.filter(r=>r[7]===u).length;
 rings+=arc(90,n,offset,u?colors[u==='Riluzole'?0:1]:'#d9d5df');offset+=n;legend+=`<div>${t?'Then '+(u||'no further record'):'No next record'} · ${n}</div>`}
 }
 $('#paths').innerHTML=`<div class="ring"><svg viewBox="0 0 224 224" width="230" role="img" aria-label="Synthetic data only. Medication sequences for ${pairs.length} fictional participants. Counts appear alongside.">${rings}<text x="112" y="121" text-anchor="middle" font-size="27">${pairs.length}</text></svg><div>${legend}</div></div>`;
 const cols=['ID','Review','MND dates','Baseline','Visit day','Follow-up','First drug','Next drug','Age at entry','Onset site','Result'];
 const rows=cohortRows.map(r=>[...r,reasons[stage(r)]]);
 $('#records').innerHTML=table(cols,rows);$('#getRows').onclick=()=>csv('ALS-synthetic-cohort.csv',[cols.concat(['Rule','Tolerance (days)','Data status']),...rows.map(r=>[...r,def.value,w,'Synthetic data only'])])
 }
 def.onchange=win.onchange=calc;$('#defaults').onclick=()=>{def.selectedIndex=0;win.value='14';calc()};calc()
}
function cohortDiagram(flow,[definition,from,to]){
 const steps=flow.map(({name,remaining,lost,reason},i)=>{
  const y=105+86*i,final=i===flow.length-1;
  return `<g transform="translate(32 ${y})">
    ${i?`<path d="M186 -26v22m-5 -5 5 5 5 -5" stroke="#6d2f77" stroke-width="2" fill="none"/>
    <path d="M186 -15H406m-5 -5 5 5 -5 5" stroke="#96789d" stroke-width="1.5" fill="none"/>
    <text x="420" y="-9" fill="#50475d" font-size="17">${lost} excluded · ${safe(reason)}</text>`:''}
    <rect width="372" height="60" rx="9" fill="${final?'#6d2f77':'#f6eff9'}"/>
    <g fill="${final?'#fff':'#292038'}" font-weight="bold"><text x="18" y="37" font-size="19">${safe(name)}</text><text x="349" y="37" font-size="22" text-anchor="end">${remaining}</text></g>
   </g>`
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 670" width="850" height="670" font-family="Arial,sans-serif" role="img">
 <title>ALS cohort selection · Synthetic data only</title><desc>${flow.map(s=>safe(s.name)+' '+s.remaining).join('. ')}</desc>
 <rect width="850" height="670" fill="#fff"/><text x="32" y="42" font-size="27" fill="#292038" font-weight="bold">ALS cohort selection · Synthetic data only</text>
 <text x="32" y="75" font-size="18" fill="#50475d">${safe(definition)} · Study days ${from} to ${to}, inclusive</text>
 ${steps}<text x="32" y="638" fill="#50475d" font-size="16">ALS TDI teaching example · Synthetic data only · Each person exits at the first failed criterion.</text></svg>`
}
window.toolPages={'cohort-lab':[cohortLab,cohortEvents],'case-lab':[noteLab,noteEvents],readiness:[readiness,readyEvents]};

