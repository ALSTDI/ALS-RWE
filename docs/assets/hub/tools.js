'use strict';
const mndBase='https://boycelab.github.io/MND-ecosystem/#v=';
const mndViews=[
 ['network','Network','Follow the connections around one organization, registry or topic.'],
 ['landscape','Landscape','Compare sectors and see which organizations focus on similar research questions.'],
 ['datarwe','Data & RWE','Trace a path from a data source through standards, methods and research groups.'],
 ['pathways&p=p-new-investigators','Investigator tour','Explore research networks, funding sources, samples and data for new ALS investigators.'],
 ['timeline','Timeline','Explore milestones in science, advocacy and ALS TDI research.'],
 ['directory','Full directory','Find organizations, collections, studies, data standards and methods.'],
 ['opportunities','Opportunities','Find potential meetings and funding opportunities. Confirm dates with the organizer.'],
 ['feed','Latest research','Explore recent publications, preprints and trial records. Results depend on external services.'],
 ['qc','Quality & export','Review data checks and download ecosystem records.']
];
function mapMenu(){
 return `<section class="mapBox" id="network"><div class="kicker">Interactive MND ecosystem</div><h2>Explore the research network</h2>
 <p>Start with the full network or choose another view. The BoyceLab resource is in development. Some records are AI-drafted. Check relationships and deadlines with the original organizations.</p>
 <div class="row"><button class="button" id="launch">${icon('net')} Explore network here</button>${link(mndBase+'network','Open full screen')}${link('#curated','Browse the curated directory','textlink','down')}</div>
 <div class="tabs" aria-label="Ecosystem views">${mndViews.map(([key,title,desc])=>`<a class="maplink" href="${safe(mndBase+key)}" data-view="${safe(key)}" title="${safe(desc)}">${safe(title)}</a>`).join('')}</div>
 <div id="mapMount" hidden></div></section><h2 id="curated">Curated directory</h2>`
}
function embedEvents(){
 const m=$('#mapMount');
 function choose(key){
 const [id,title,desc]=mndViews.find(v=>v[0]===key);const dest=mndBase+id;
 $$('.maplink').forEach(a=>a.classList.toggle('chosen',a.dataset.view===id));m.hidden=false;
 m.innerHTML=`<div class="sectionhead"><strong>${safe(title)}</strong><button id="hideMap" class="clear">Close view ${icon('close')}</button></div><p>${safe(desc)} ${link(dest,'Open this view in BoyceLab')}</p>
 <iframe referrerpolicy="no-referrer" title="BoyceLab MND ecosystem · ${safe(title)}" src="${safe(dest)}"></iframe>`;
 $('#hideMap').onclick=()=>{m.replaceChildren();m.hidden=true;$$('.maplink').forEach(a=>a.classList.remove('chosen'));$('#launch').focus()};
 m.scrollIntoView({block:'start'});$('#hideMap').focus({preventScroll:true})
 }
 $('#launch').onclick=()=>choose('network');
 $$('.maplink').forEach(a=>a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();choose(a.dataset.view)}});
}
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
 return intro('Tools & data','STARDUSTT readiness check','Use the nine parts of the ALS TDI framework to plan an OMOP project with your team. Mark each discussion complete and download the remaining actions.',rowLinks([['stardustt-approach','Read the white paper'],['https://youtu.be/9h89iHEiIPs','Watch the presentation']]),'tools')+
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
 return intro('Tools & data','Clinical notes lab','Can a note establish current home use of noninvasive ventilation (NIV)? Read six fictional excerpts. Separate plans and earlier events from what is documented today.','','tools')+
 `<div class="wrap block narrow"><div class="tabs" id="cases">${noteCases.map((r,i)=>`<button data-case="${i}">Note ${i+1}</button>`).join('')}</div><div id="review"></div>
 <h2 class="space">What would a keyword search miss?</h2><p>Compare the two searches below. A regular expression can flag text for review. It cannot establish who used a device or when.</p><div class="tabs"><button id="simple">NIV only</button><button id="broad">Include synonyms</button></div>
 <pre id="pattern"></pre><p id="hits" aria-live="polite"></p><details><summary>Show matches and missed cases</summary><div id="matchlist"></div></details>
 <div class="notice"><h3>Plan a validation sample</h3><p>Sample matched and unmatched notes across clinics, authors and time periods. Ask reviewers to record the person, date, supporting text and uncertainty. Resolve disagreements before estimating how often the search finds cases or flags irrelevant notes. The six examples here cannot estimate clinical performance.</p>${rowLinks([['data-guide','Source files & NLP'],['training/breathing','Respiratory measures'],['training/phenotype','Case definitions']])}</div></div>`
}
function noteEvents(){
 const choices=['Current use','No current use','Planned','Unknown'],answers=[];
 function show(i){
 const [note,key,why]=noteCases[i];$$('[data-case]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('#review').innerHTML=`<div class="practice"><div class="kicker">Synthetic note ${i+1} of 6</div><blockquote>${safe(note)}</blockquote><h3>Which label best fits this note?</h3><p class="small">Use “Planned” for a proposed trial. Use “No current use” when the person explicitly reports not using a device they have.</p>${choices.map(o=>`<label class="choice"><input type="radio" name="answer" value="${o}" ${o===answers[i]?'checked':''}>${o}</label>`).join('')}<div role="status" id="why"></div></div>
 <div class="pager"><strong id="tally"></strong><button id="advance" class="textlink">${i<5?'Next note':'Return to first note'} ${icon('arrow')}</button></div>`;
 function update(){$('#why').innerHTML=answers[i]?`<p class="space"><strong>${key===answers[i]?'Correct.':'Review the context.'}</strong> ${why}</p>`:'';$('#tally').textContent=answers.filter((x,j)=>x===noteCases[j][1]).length+' of 6 correct'}
 $$('[name=answer]').forEach(b=>b.onchange=()=>{answers[i]=b.value;update()});update();$('#advance').onclick=()=>{show((i+1)%6);$('#cases').scrollIntoView()}
 }
 $$('[data-case]').forEach((b,i)=>b.onclick=()=>show(i));show(0);
 function test(broad){const re=broad?/\b(NIV|BiPAP|non[- ]?invasive ventilation|bilevel ventilator)\b/i:/\bNIV\b/i;
 $('#pattern').textContent=String(re);$('#simple').setAttribute('aria-pressed',!broad);$('#broad').setAttribute('aria-pressed',broad);
 const hits=noteCases.filter(r=>re.test(r[0]));$('#hits').textContent=`${hits.length} notes matched. ${hits.filter(r=>r[1]==='Current use').length} of 2 current-use notes found.`;
 $('#matchlist').innerHTML=table(['Note','Matched term','Review label'],noteCases.map(([s,k],i)=>[i+1,s.match(re)?.[0]||'No match',k]))}
 $('#simple').onclick=()=>test(false);$('#broad').onclick=()=>test(true);test(false)
}
// Each row is a single fictional candidate, with one planned follow-up.
const cohortRows=[
 ['A01','ALS',2,41,84,39,'Riluzole','Edaravone'],
 ['A02','ALS',1,38,90,37,'Riluzole',''],
 ['A03','ALS',3,35,110,32,'Edaravone','Riluzole'],
 ['A04','ALS',2,31,null,null,'Riluzole',''],
 ['A05','Other MND',1,44,95,43,'',''],
 ['A06','Pending',2,36,85,34,'Riluzole',''],
 ['A07','ALS',2,42,87,41,'',''],
 ['A08','ALS',1,43,98,41,'Edaravone',''],
 ['A09','ALS',2,null,94,38,'Riluzole',''],
 ['A10','ALS',3,37,92,33,'Riluzole','Edaravone'],
 ['A11','ALS',1,39,67,39,'Riluzole',''],
 ['A12','Pending',1,null,null,null,'',''],
 ['A13','ALS',3,33,103,30,'Riluzole',''],
 ['A14','ALS',2,46,89,null,'Riluzole',''],
 ['A15','ALS',2,41,119,36,'Edaravone',''],
 ['A16','ALS',1,34,88,29,'','']
];
function cohortLab(){return intro('Tools & data','Cohort explorer','How many people have enough data to describe change in ALSFRS-R around day 90? Adjust the rules and watch the denominator change. These 16 fictional candidates are independent of the SQL lab and ARC release.','','tools')+
 `<div class="wrap block"><div class="cohort split"><aside><div class="sidebox"><h3>Choose the rules</h3><label>Case definition<select id="def"><option>Reviewed ALS</option><option>Any MND code</option><option>Two MND code dates</option></select></label><label>Day 90 window<select id="win"><option value="7">± 7 days</option><option selected value="14">± 14 days</option><option value="30">± 30 days</option></select></label><button id="defaults" class="clear">Restore defaults</button></div><p class="small">All candidates have an MND code. Some have another diagnosis or await review. The two-date rule counts separate dates, regardless of review status.</p></aside>
 <div><h2>Who remains in the analysis?</h2><div id="flow" aria-live="polite"></div><div id="finding" class="notice"></div></div></div>
 <h2>Recorded medication sequences</h2><p class="measure">The inner ring shows the first recorded medication for people with paired scores. The outer ring shows the next distinct medication, if recorded by day 90. A missing record can reflect care outside the source. This teaching example cannot establish treatment effects.</p><div id="paths"></div>
 <div class="sectionhead space"><h2>Check the records</h2><button id="getRows" class="textlink">${icon('download')} Export all rows</button></div>
 <p>Baseline is study entry. Scores are complete totals when present. A blank means the observation is missing.</p><div id="records"></div>${rowLinks([['training/follow-up','Study missing visits'],['training/function','Read ALSFRS-R scores'],['training/comparisons','Compare treatments'],[train+'/modules/day-05-pathways','Teach pathways in ATLAS']])}</div>`}
function cohortEvents(){
 const def=$('#def'),win=$('#win');
 function calc(){
 const k=def.selectedIndex,w=+win.value;
 const stage=r=>!(k===0?r[1]==='ALS':k===1||r[2]>=2)?0:r[3]===null?1:r[4]===null||Math.abs(r[4]-90)>w?2:r[5]===null?3:4;
 const cnt=i=>cohortRows.filter(r=>stage(r)>=i).length;
 const pairs=cohortRows.filter(r=>stage(r)===4);
 $('#flow').innerHTML=['Candidates','Meet case definition','Have baseline score','Return in window','Have paired scores'].map((l,i)=>`<div class="flowrow"><span>${l}</span><div><div style="width:${100*cnt(i)/16}%"></div></div><strong>${cnt(i)}</strong></div>`).join('');
 const mean=(rows,col)=>rows.length?(rows.reduce((s,r)=>s+col(r),0)/rows.length).toFixed(1):'unavailable';
 $('#finding').innerHTML=`<h3>${cnt(4)} of ${cnt(1)} eligible people have two usable scores (${Math.round(100*cnt(4)/cnt(1))}%).</h3><p>Mean change among those with paired scores is ${mean(pairs,r=>r[5]-r[3])} points. Mean baseline is ${mean(pairs,r=>r[3])} for that group and ${mean(cohortRows.filter(r=>stage(r)===2||stage(r)===3),r=>r[3])} for people with a baseline but no usable follow-up.</p><p>Change the time window. Wider windows allow more variation in the length of follow-up. Which people enter your estimate?</p>`;
 const colors=['#843d90','#386579','#b05269'];let legend='',rings='',offset=0;
 function arc(radius,n,start,color){let c=2*Math.PI*radius;return `<circle cx="112" cy="112" r="${radius}" fill="none" stroke="${color}" stroke-width="32" stroke-dasharray="${Math.max(0,c*n/pairs.length-1)} ${c}" stroke-dashoffset="${-start*c/pairs.length}" transform="rotate(-90 112 112)"/>`}
 for(const [i,t] of ['Riluzole','Edaravone',''].entries()){
 let set=pairs.filter(r=>r[6]===t);if(!set.length)continue;
 rings+=arc(55,set.length,offset,colors[i]);legend+=`<p><span class="dot" style="background:${colors[i]}"></span><strong>${t||'No medication recorded'} · ${set.length}</strong></p>`;
 for(let u of uniq(set.map(r=>r[7]))){let n=set.filter(r=>r[7]===u).length;
 rings+=arc(90,n,offset,u?colors[u==='Riluzole'?0:1]:'#d9d5df');offset+=n;legend+=`<div>${t?'Then '+(u||'no further record'):'No next record'} · ${n}</div>`}
 }
 $('#paths').innerHTML=`<div class="ring"><svg viewBox="0 0 224 224" width="230" role="img" aria-label="Medication sequences for ${pairs.length} fictional participants. Counts appear alongside.">${rings}<text x="112" y="121" text-anchor="middle" font-size="27">${pairs.length}</text></svg><div>${legend}</div></div>`;
 const reasons=['Case rule','No baseline','Missing or outside window','Incomplete score','Included'],cols=['ID','Review','MND dates','Baseline','Visit day','Follow-up','First drug','Next drug','Result'];
 const rows=cohortRows.map(r=>[...r,reasons[stage(r)]]);
 $('#records').innerHTML=table(cols,rows);$('#getRows').onclick=()=>csv('ALS-fictional-cohort.csv',[cols.concat(['Rule','Tolerance (days)']),...rows.map(r=>[...r,def.value,w])])
 }
 def.onchange=win.onchange=calc;$('#defaults').onclick=()=>{def.selectedIndex=0;win.value='14';calc()};calc()
}
window.toolPages={'cohort-lab':[cohortLab,cohortEvents],'case-lab':[noteLab,noteEvents],readiness:[readiness,readyEvents]};

