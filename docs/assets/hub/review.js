'use strict';
// The protocol builder is independent of the fixed, fictional screening exercise.
const reviewTopics=[
 ['Movement at home','movement measured with wearable accelerometers','Wearable acceleration recorded during movement. Extract wear criteria, body site and time windows.','wearable*|acceleromet*|actigraph*|inertial sensor*|activity monitor*','"Accelerometry"[Mesh]'],
 ['Speech','acoustic measures of speech change','Speech or voice tasks linked to longitudinal assessment. Record language, task, recording device and exclusions.','speech|voice|acoustic*|dysarthri*|phonation|articulation','"Dysarthria"[Mesh]'],
 ['Respiratory support','documentation of noninvasive ventilation use','Evidence of use, with ordering, setup and delivery recorded separately. Extract the source and date of each event.','noninvasive ventilation|non-invasive ventilation|NIV|bilevel|BiPAP','"Noninvasive Ventilation"[Mesh]'],
 ['Function','repeated measurements of daily function','Repeated functional scales. Extract instrument version, respondent, mode, scoring rules and observation windows.','ALSFRS*|ALS functional rating scale|functional decline|functional status',''],
 ['Geography','geographical measures of access to care','Measured distance, travel time or service distribution. Extract address period, geographic unit and linkage method.','geospatial|travel time|distance|access to care|rural*|geographic*|spatial accessibility','']
];
const reviewSteps=[['plan','Protocol'],['search','Search'],['screen','Screening'],['map','Evidence map'],['report','Reporting']];
const reviewStudyFields=['Record','Study','Report title','Site','Measure','Schedule','Quality rule','Source location'];
const reviewTemplates={
 search:['Source','Platform','Date searched','Searcher','Search version','Full strategy','Limits and rationale','Coverage','Records','Export file','Update of'],
 decisions:['Record','Source','Identifier','Duplicate of','Title A','Title B','Title resolution','Report retrieval','Full text A','Full text B','Final decision','Primary exclusion reason','Resolution note','Reviewer','Date','Study'],
 chart:[...reviewStudyFields,'Citation','Region','Recruitment years','Design','ALS definition','MND subgroups','Sample size','Participants with usable data','Comparator','Units','Missingness','Overlap check','Extractor','Verifier','Limitations'],
 amendments:['Version','Date','Original rule','Revised rule','Rationale','Records affected','Rescreened by','Approval'],
 flow:['Source','Records found','Duplicate records','Other removals before screening','Records screened','Excluded at screening','Reports sought','Reports unavailable','Reports assessed','Reports excluded','Reports included','Distinct studies','Overlap notes']
};
const reviewDownload=(id,name,cls='textlink')=>`<button type="button" class="${cls}" id="rv-${id}">${icon('download',17)} ${name}</button>`;
function reviewPage(){
 const opts=a=>a.map((s,i)=>`<option value="${i}">${safe(s)}</option>`).join('');
 return intro('Training','ALS/MND scoping review toolkit','Draft a review question and a reproducible search. Then practice screening fictional reports and see how a second paper from one study changes the evidence map.','','training')+
 `<div id="rv" class="wrap block">
 <nav class="rv-nav" aria-label="Review steps">${reviewSteps.map(([id,title],n)=>`<a href="#review-${id}"><span>${n+1}</span>${title}</a>`).join('')}</nav>
 <section id="review-plan">
 <div class="rv-grid"><div>
 <h2>Frame the question</h2><p>Use a scoping review to map which methods and sources exist, where they differ and what is missing. A question about comparative benefit needs a different analysis plan.</p>
 <div class="rv-fields">
 <label>Population<select id="rv-pop">${opts(['ALS, separate results','ALS and other MND'])}</select></label>
 <label>Concept<select id="rv-topic">${opts(reviewTopics.map(t=>t[0]))}</select></label>
 <label>Context<select id="rv-setting">${opts(['Home and community','Clinic and hospital','Any setting'])}</select></label>
 </div></div>
 <div class="rv-panel"><div class="kicker">Protocol preview</div><div id="rv-preview" aria-live="polite"></div>${reviewDownload('protocol','Download protocol draft','button')}</div></div>
 <details><summary>What should the team settle before screening?</summary>
 <p>Check for existing reviews. Name the review team, document why a new map is useful and publish a dated protocol with a version history. Specify eligible designs, languages and periods, how to handle conference abstracts and preprints, and whether critical appraisal serves the objective. Give a reason for each restriction.</p>
 <p>Decide how to treat overlapping registries and mixed diagnoses. Pilot the rules on a shared set, compare decisions and revise the instructions. Record every amendment and revisit affected decisions. Pilot the charting form with two extractors before scaling up.</p></details>
 </section>
 <section id="review-search" hidden>
 <h2>Build a PubMed search</h2>
 <p id="rv-scope"></p>
 <div class="rv-grid"><div>
 <h3>Choose search blocks</h3>
 <label class="choice"><input type="checkbox" id="rv-mnd" checked>Include broader motor neuron disease terms</label>
 <label class="choice"><input type="checkbox" id="rv-short" checked>Include the abbreviations ALS and MND</label>
 <label class="choice"><input type="checkbox" id="rv-context">Require a setting term</label>
 <p class="small" id="rv-search-hint"></p>
 <p>Use OR within a block and AND between blocks. The title and abstract field is marked [tiab]. Check the translated search, wildcards and phrase warnings in PubMed. Abbreviations can retrieve unrelated records.</p>
 </div><div class="rv-panel"><div class="kicker">Draft query</div><code id="rv-query"></code>
 <div class="row"><a id="rv-run" class="button" target="_blank" rel="noopener noreferrer">Search PubMed online ${icon('up',17)}</a>${reviewDownload('strategy','Save search')}</div>
 <p class="small">Only the online search sends this query to PubMed. The draft is unvalidated. The screening exercise uses a separate, fixed collection.</p></div></div>
 <h3>Make the search reproducible</h3><ol>
 <li>Check the query against relevant published papers. Investigate a missed paper by checking its indexed terms, title, abstract and database coverage.</li>
 <li>Translate syntax and controlled vocabulary for additional sources such as Embase, CINAHL or IEEE Xplore. Consider trial registers, conference abstracts, reference lists and forward citation searches. Log each separately.</li>
 <li>Have a librarian review the strategy. Save the exact queries, platforms, dates, limits, counts and original exports before combining records. Plan an update search.</li></ol>
 <div class="row">${reviewDownload('log','Blank search log')}${link('https://pubmed.ncbi.nlm.nih.gov/help/','PubMed user guide')}${minEc('literature','ALS literature searches')}</div>
 </section>
 <section id="review-screen" hidden>
 <div class="kicker">Synthetic data only · Fixed practice review</div>
 <h2>Which reports qualify?</h2>
 <p>This exercise always uses the same ten invented citation records. Your protocol settings do not change them. Two simulated database exports contain one duplicate.</p>
 <div class="rv-rule"><strong>Eligibility rule</strong> Include primary reports with separate ALS results on wearable acceleration during daily life outside the clinic. Keep related publications. Advance uncertain abstracts to full text.</div>
 <div id="rv-duplicate"></div>
 <div id="rv-work" hidden><div class="rv-grid"><div>
 <div class="rv-row"><label>Record<select id="rv-record"></select></label><button type="button" class="clear" id="rv-next">Next unresolved ${icon('arrow',17)}</button></div>
 <div id="rv-card"></div></div>
 <div class="rv-panel"><h3>Screening progress</h3><div id="rv-progress" role="status"></div>
 <p class="small">Reviewer B is scripted and stays hidden until you decide. In a review, two people independently screen both stages. Resolve conflicts by consensus or a third reviewer.</p>
 <div class="row">${reviewDownload('audit','Decision log')}<button type="button" class="clear" id="rv-restart">Restart practice</button></div></div></div></div>
 <details><summary>Instructor key and worked counts</summary>
 <p><strong>Synthetic data only.</strong> Remove R02, a second export of R01. Screen nine records. Exclude R04 and R05 at title and abstract. Seek seven reports. R07 is unavailable. Assess six reports and exclude R06 for inseparable results. Keep R01, R03, R08, R09 and R10. R01 and R03 cover the same study.</p>
 <button type="button" class="button alt" id="rv-key">Load worked decisions</button>
 <p class="small">This replaces your practice decisions with the worked example. Download the decision log first to keep your work.</p></details>
 </section>
 <section id="review-map" hidden>
 <div class="kicker">Synthetic data only · Screening results</div>
 <h2>From records to studies</h2>
 <div id="rv-map"></div></section>
 <section id="review-report" hidden>
 <h2>Report a defensible map</h2>
 <div class="rv-grid"><div>
 <h3>What a reader should be able to trace</h3>
 <ul><li>Which sources and dates did the search cover? What changed after the protocol was released?</li>
 <li>How did both reviewers decide, resolve conflicts and handle unavailable reports? Provide one primary reason per full-text exclusion.</li>
 <li>Which reports share a study or population? State what the map counts and how you checked overlap.</li>
 <li>Which instruments, task conditions, follow-up windows and missingness rules can be compared? Describe limitations of both the evidence and the search.</li></ul>
 <p>When a cell is empty, say that no included study met those criteria in this search. A map alone cannot establish treatment effects or rank instruments.</p></div>
 <div class="rv-panel"><h3>Blank CSV templates</h3>
 <p class="small">Save the forms and edit offline. Use synthetic data only for training. The toolkit does not accept file uploads or store decisions after a reload.</p>
 <div class="rv-forms">${['Search log','Screening decisions','Study chart','Protocol changes','Flow counts'].map((x,i)=>reviewDownload('form-'+i,x)).join('')}</div></div></div>
 <h3>Published examples to check a wearable search</h3>
 <p>These are real publications, separate from the fictional screening exercise. Use them to test retrieval and refine extraction fields. This short reading list is illustrative.</p>
 <div class="rv-read">${[
 ['39707523','Upper limb monitoring','Which wrist was measured? Record dominant side, wear schedule and how the functional scale was completed.'],
 ['38582030','Hip accelerometry','What is the vertical movement measure? Separate the recording schedule from the duration of follow-up.'],
 ['41258169','Step counting','What served as the reference for counting steps? Distinguish algorithm validation from assessment of a clinical association.'],
 ['41572285','Prescribed upper limb exercises','Can results for a prescribed task answer a question about unrestricted daily movement? Check the full methods.']
 ].map(([id,title,note])=>`<div>${link('https://pubmed.ncbi.nlm.nih.gov/'+id+'/',title)}<p class="small">${note}</p></div>`).join('')}</div>
 <h3>Methods and reporting guidance</h3><p>Use JBI guidance for review conduct, PRISMA-ScR for reporting and PRISMA-S for documenting searches. Adapt the flow diagram to the sources searched.</p>
 ${rowLinks([['https://pubmed.ncbi.nlm.nih.gov/33038124/','JBI methods'],['https://www.prisma-statement.org/scoping','PRISMA-ScR'],['https://www.prisma-statement.org/prisma-search','PRISMA-S'],['https://www.prisma-statement.org/prisma-2020-flow-diagram','Flow diagrams'],['select-publications','ALS TDI publications']])}
 </section>
 <div class="pager" id="rv-pager"></div></div>`
}

function reviewEvents(){
 const one=id=>$('#rv-'+id);
 const steps=reviewSteps.map(([id])=>$('#review-'+id));
 const go=move=>{
  const active=Math.max(0,steps.findIndex(el=>location.hash==='#'+el.id));
  $$('.rv-nav a').forEach((a,i)=>{
   if(i===active)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
   steps[i].hidden=i!==active;
  });
  const n=i=>'#'+steps[i].id;
  one('pager').innerHTML=(active?link(n(active-1),reviewSteps[active-1][1],'textlink','back'):'<span></span>')+
   (active<steps.length-1?button(n(active+1),reviewSteps[active+1][1]):link('#review-plan','Return to protocol'));
  if(move){
   const h=$('h2',steps[active]);h.tabIndex=-1;h.focus({preventScroll:true});$('.rv-nav').scrollIntoView({block:'start'});
  }
 };
 window.addEventListener('hashchange',()=>{if(!location.hash||location.hash.startsWith('#review-'))go(true)});
 function prepare(){
  const pop=+one('pop').value,setting=+one('setting').value,topic=reviewTopics[+one('topic').value];
  const place=['in home and community settings','in clinics and hospitals','across settings'][setting];
  const who=pop?'ALS or other motor neuron diseases':'ALS';
  const rule=pop?'Record the case definition and subgroup breakdown for each motor neuron disease.':'For mixed populations, require separate ALS results.';
  const q='How have studies described '+topic[1]+' among people with '+who+' '+place+'?';
  one('preview').innerHTML=`<h3>${safe(q)}</h3><p>${safe(rule)} ${safe(topic[2])}</p>`;
  const block=terms=>'('+terms.filter(Boolean).join(' OR ')+')';
  const tags=s=>s.split('|').map(t=>(t.includes(' ')?'"'+t+'"':t)+'[tiab]');
  const mnd=one('mnd'),context=one('context');
  if(pop)mnd.checked=true;
  mnd.disabled=!!pop;
  context.disabled=setting===2;
  if(context.disabled)context.checked=false;
  const terms=['"Amyotrophic Lateral Sclerosis"[Mesh]',...tags('amyotrophic lateral sclerosis')];
  if(mnd.checked)terms.push('"Motor Neuron Disease"[Mesh]',...tags('motor neuron disease*|motor neurone disease*'));
  if(one('short').checked)terms.push(...tags(mnd.checked?'ALS|MND':'ALS'));
  const blocks=[block(terms),block([topic[4],...tags(topic[3])])];
  if(context.checked)blocks.push(block(tags(setting?'clinic*|hospital*|inpatient*|outpatient*':'home|at home|community|free living|remote monitoring')));
  const query=blocks.join(' AND ');
  one('query').textContent=query;
  one('run').href='https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(query);
  one('scope').textContent=q;
  one('search-hint').textContent=(pop?'Broad disease terms are fixed for the mixed population. ':'')+(context.disabled?'No setting limit applies.':context.checked?'A setting filter may miss eligible studies when the abstract omits the location.':'Screen for setting later to avoid missing a report that omits its setting in the abstract.');
  const draft=[q,'','Population','People with '+who+'. '+rule,'','Concept',topic[2],'','Context','Studies '+place+'.','',
   'Eligibility','Specify eligible designs, report types, dates, languages and exclusions. Explain restrictions and define the unit of synthesis.',
   'Sources','Name databases, platforms, registers, conference sources and citation searches. Record dates, coverage, peer review and plans for updates.',
   'Selection','Log duplicates and retain all source IDs. Pilot criteria. Two reviewers independently assess titles and abstracts, then full texts. Resolve disagreements by discussion or a third reviewer. Log unavailable reports separately from exclusions.',
   'Charting','Pilot the form, assign extraction and verification roles and identify overlapping samples. Preserve study and report identifiers.',
   'Synthesis','Map unique studies by setting and measure. Decide whether critical appraisal is useful and document limitations.',
   'Reporting','Use PRISMA-ScR and include the full search, flow counts and changes from protocol. Add team members, date, version, conflicts, funding and public protocol location.',
   '','DRAFT PUBMED SEARCH',query,'Validate known papers and search translations before use.'].join('\n');
  one('protocol').onclick=()=>download('ALS-protocol-draft.txt','ALS/MND scoping review · Planning template\nUse synthetic data only for training.\n\n'+draft);
  one('strategy').onclick=()=>download('ALS-PubMed-strategy.txt','ALS/MND scoping review · Unvalidated draft\n'+q+'\n\nPubMed\n'+query+'\n\nLog the execution date, limits, translated search, record count and export filename.');
 }
 ['pop','setting','topic','short','mnd','context'].forEach(id=>one(id).onchange=prepare);
 Object.keys(reviewTemplates).forEach((id,i)=>one('form-'+i).onclick=()=>csv('ALS-review-'+id+'-template.csv',[reviewTemplates[id]]));
 one('log').onclick=one('form-0').onclick;
 prepare();
 reviewExercise(one);
 go(false);
}

// Record, source, fabricated report ID, title, abstract, full text, study ID,
// body site, measure, schedule and quality rule. Two records can refer to the
// same report, and two distinct reports can refer to the same study.
function reviewExercise(one){
 const records=[
  ['R01','A','AX1','Wrist motion during everyday tasks','A community ALS study measured movement between clinic appointments using a wrist accelerometer.','Study Fern analyzed flexion during routine activity. The team required four valid days per week.','Fern','Wrist','Flexion','7 days monthly','4 valid days'],
  ['R02','B','AX1','Wrist motion during everyday tasks'],
  ['R03','B','AX2','Missing days in a wrist monitoring study','An ALS cohort contributed wrist acceleration during daily life. This analysis describes data loss.','The authors reanalyzed the same participants and recording weeks as AX1 in Study Fern. They counted days below eight hours of wear.','Fern','Wrist','Missing days','7 days monthly','Below 8 hours flagged'],
  ['R04','A','BX1','Movement in an ALS mouse model','Only mice contributed home cage acceleration measurements.','No human observations.','Wren','Animal model','Movement','Unreported','Unreported'],
  ['R05','A','CX1','Walking in an ALS clinic','All wearable measurements took place on a treadmill during a single hospital visit.','No daily life data were collected.','Elm','Clinic only','Walking','1 visit','Unreported'],
  ['R06','B','DX1','Activity during daily routines in motor neuron disease','ALS and other MND were represented in a home acceleration study.','All movement results combine diagnoses. No separate ALS results appear in the tables or supplement.','Oak','Unreported','Mixed cohort activity','Unreported','Unreported'],
  ['R07','B','EX1','An ankle sensor in ALS','An abstract mentions daily recordings at home. The device type is unclear.',null],
  ['R08','A','FX1','Ankle movement between visits','A study of ALS included both supervised tests and unsupervised activity recordings.','In Study Moss an ankle accelerometer measured steps at home separately from the supervised test. Home step counts required ten hours of daily wear.','Moss','Ankle','Steps','14 days once','10 hours per day'],
  ['R09','B','GX1','Remote activity monitoring in ALS','The team measured movement at home. The abstract omits the type of sensor.','Study Reed measured vertical acceleration with a hip sensor during daily life. The report does not state a wear threshold.','Reed','Hip','Vertical acceleration','5 days quarterly','Unreported'],
  ['R10','B','HX1','Bilateral hand activity at home','Adults with ALS wore accelerometers on both wrists during daily routines.','Study Ivy estimated activity duration outside clinic visits. It excluded days without simultaneous recordings from both wrists.','Ivy','Wrist','Duration','3 days twice','Paired wrists required']
 ];
 const notices='Synthetic data only',primary=records.filter(r=>r[0]!=='R02');
 const names={seek:'Seek full text',include:'Include',population:'Exclude · Population',setting:'Exclude · Setting',measure:'Exclude · Measure',absent:'Unavailable'};
 // Independent scripted ratings. Two disagreements are intentional.
 const key=(id,n)=>n?(id==='R06'?'population':'include'):({R04:'population',R05:'setting'}[id]||'seek');
 const other=(id,n)=>id==='R09'&&!n?'measure':id==='R08'&&n?'setting':key(id,n);
 const notes={
  R01:'AX1 includes daily movement and reports how many days were required. Keep this report when checking for related analyses.',
  R03:'The same sample can support a different research question. Link AX2 to AX1 through the study identifier. Keep both reports.',
  R04:'The population rule requires human ALS results.',
  R05:'Clinic-only measurements fail the daily life requirement.',
  R06:'At first the subgroup detail is unclear. After retrieval, exclude the report because results cannot be separated by diagnosis.',
  R07:'The report was requested but could not be retrieved. Report this separately from a full-text exclusion.',
  R08:'The supervised test alone would fail eligibility. The report also provides separate daily life measurements.',
  R09:'An unspecified sensor warrants full-text review. Missing information about a wear threshold belongs in the chart.',
  R10:'Bilateral monitoring meets the rule. Capture the paired-wrist requirement when comparing missing data.'
 };
 let decisions={},started=false;
 const state=id=>decisions[id],current=()=>one('record').value;
 const done=id=>!!state(id).full.final||!!state(id).title.final&&state(id).title.final!=='seek';
 const find=id=>records.find(r=>r[0]===id);
 const disposition=id=>!done(id)?'Pending':names[state(id).full.final||state(id).title.final];
 const exportRows=(id,heads,list)=>csv('ALS-synthetic-review-'+id+'.csv',[[...heads,'Data status'],...list.map(r=>[...r,notices])]);
 const panel=one('duplicate');
 function reset(){
  started=false;
  decisions=Object.fromEntries(primary.map(([id])=>[id,{title:{},full:{}}]));
  one('work').hidden=true;
  panel.hidden=false;
  panel.innerHTML=`<h3>First, identify the duplicate</h3><p>Compare the first three records. Source A and source B use the same report identifiers. Check identifier and title before merging. Retain both sources in the log.</p>
  ${table(['Record','Export','Report ID','Title'],records.slice(0,3))}
  <div class="row"><button class="button alt" data-merge="R02">Merge R02 into R01</button><button class="button alt" data-merge="R03">Merge R03 into R01</button><button class="clear" data-merge="no">Keep all three</button></div>
  <p id="rv-merge-feedback" role="status"></p>`;
  $$('[data-merge]',panel).forEach(b=>b.onclick=()=>{
   if(b.dataset.merge!=='R02'){one('merge-feedback').textContent='Check the report IDs again. AX1 occurs twice. AX2 has its own title and identifier.';return}
   begin();
  });
  tally();
 }
 function begin(){
  started=true;panel.hidden=true;one('work').hidden=false;show(primary[0][0]);one('record').focus();
 }
 function tally(){
  const ids=primary.map(r=>r[0]),n=ids.filter(done).length;
  const accepted=primary.filter(([id])=>state(id).full.final==='include');
  const studies=uniq(accepted.map(r=>r[6]));
  const count=(stage,fn)=>ids.filter(id=>fn(state(id)[stage])).length;
  const at=count('title',d=>!!d.final),sought=count('title',d=>d.final==='seek');
  const missing=count('full',d=>d.final==='absent'),assessed=count('full',d=>!!d.final&&d.final!=='absent');
  const exclusions=assessed-accepted.length;
  const flow=[
   ['Records identified',records.length],['Duplicate records removed',1],['Records after merging',ids.length],
   ['Title decisions complete',at],['Excluded at title or abstract',at-sought],['Reports sought',sought],
   ['Reports unavailable',missing],['Full-text decisions complete',assessed],['Excluded at full text',exclusions],
   ['Included reports',accepted.length],['Distinct included studies',studies.length]
  ];
  const byReason=['population','setting','measure'].map(k=>[names[k].split(' · ')[1],count('title',d=>d.final===k),count('full',d=>d.final===k)]);
  const chart=accepted.map(([id,,,t,,,study,site,measure,schedule,other])=>[id,study,t,site,measure,schedule,other,'Simulated full text']);
  const summary=`<strong>${n} of ${ids.length} records resolved</strong><progress value="${n}" max="${ids.length}" aria-label="Screening completion"></progress>`;
  const disputed=ids.filter(id=>[state(id).title,state(id).full].some(stage=>stage.a&&!stage.final)).length;
  const issues=ids.filter(id=>{
   const d=state(id);
   return done(id)&&(d.title.final!==key(id,0)||(d.title.final==='seek'&&d.full.final!==(find(id)[5]===null?'absent':key(id,1))));
  });
  const feedback=issues.length?`<p class="rv-conflict">Review ${issues.join(', ')}. Your decisions for these records differ from the key. The counts below reflect your choices.</p>`:'';
  one('progress').innerHTML=summary+`<p>${disputed} unresolved disagreements</p>${feedback}<p>${accepted.length} included reports · ${studies.length} distinct studies</p>${link('#review-map','Review the flow and map')}`;
  one('next').disabled=!ids.some(id=>!done(id)&&id!==current());
  if(!started){
   one('map').innerHTML=`<p>Finish the duplicate check in Screening to start the live counts, or load the instructor’s worked example for an immediate walkthrough.</p><div class="row">${button('#review-screen','Start screening')}<button class="textlink" id="rv-example">Show worked map ${icon('arrow',17)}</button></div>`;
   one('example').onclick=example;
   return;
  }
  const group=uniq(chart.map(r=>r[3])).map(site=>{
   const rows=chart.filter(r=>r[3]===site);
   return [site,rows.length,uniq(rows.map(r=>r[1])).length,rows.map(r=>r[4]).join(', ')];
  });
  const bar=(n,label)=>`<div class="rv-bar"><span>${label}</span><i aria-hidden="true" style="width:${100*n/ids.length}%"></i><strong>${n}</strong></div>`;
  one('map').innerHTML=`<div class="rv-grid">
  <div><h3>Selection flow</h3>${table(['Stage','Count'],flow)}${reviewDownload('flow','Flow and reasons')}</div>
  <div><div class="rv-panel">${summary}${feedback}
  <p>${n===ids.length?'All decisions are resolved.':'These are provisional counts. Unresolved decisions have no final classification.'}</p>
  <div class="rv-bars">${bar(ids.length,'After merging')}${bar(sought,'Reports sought')}${bar(accepted.length,'Included reports')}${bar(studies.length,'Distinct studies')}</div>
  ${link('#review-screen','Review decisions')}</div>
  <h3>Reasons for exclusion</h3>${table(['Reason','Title','Full text'],byReason)}</div></div>
  <h3>Evidence by sensor location</h3>
  ${chart.length?`<p>Each row counts linked studies once per body site. Verify overlap before combining sample sizes across reports.</p>
  ${table(['Sensor site','Reports','Studies','Measures'],group)}
  ${accepted.some(r=>r[0]==='R01')&&accepted.some(r=>r[0]==='R03')?'<p class="rv-rule">Fern contributes two reports from the same recordings. Counting them as independent cohorts would inflate the wrist evidence.</p>':''}
  <details><summary>Inspect the charted reports</summary>${table(reviewStudyFields,chart)}</details>
  <div class="row">${reviewDownload('chart','Charted reports')}${reviewDownload('matrix','Evidence map')}</div>`:
  '<p>Include a report at full text to see its study, sensor location and measurement rules here.</p>'}
  <details><summary>What would you check before comparing measures?</summary>
  <p>Compare the sensor placement, movement definition, wear rules, valid days, time windows and opportunities for missing follow-up. An unreported wear threshold is unknown. It does not mean zero hours were required.</p></details>`;
  one('flow').onclick=()=>exportRows('flow',['Stage','Count'],[...flow,...byReason.flatMap(([name,a,b])=>[['At title · '+name,a],['At full text · '+name,b]]),['Unresolved',ids.length-n]]);
  if(chart.length){
   one('chart').onclick=()=>exportRows('chart',reviewStudyFields,chart);
   one('matrix').onclick=()=>exportRows('map',['Sensor site','Reports','Studies','Measures'],group);
  }
 }


 function show(id,focus=false){
  const [,,rid,title,abstract,report]=find(id),d=state(id);
  one('record').innerHTML=primary.map(([k])=>`<option value="${k}" ${k===id?'selected':''}>${k} · ${disposition(k)}</option>`).join('');
  const stage=n=>{
   const part=n?d.full:d.title,choices=[n?'include':'seek','population','setting','measure'];
   if(n&&report==null)return '<p><strong>Unavailable.</strong> The library could not retrieve the report after follow-up. Document the retrieval attempt.</p>';
   const disputed=part.a&&!part.final;
   const action=part.a?'Resolve':'Choose';
   const title=n?'Full text':'Title and abstract';
   return `<div class="rv-stage"><h4>${title}</h4><p>${safe(n?report:abstract)}</p>
   ${part.a?`<p class="small">${d.worked?'Worked example':'You'} chose <strong>${names[part.a]}</strong>. Reviewer B chose <strong>${names[other(id,n)]}</strong>.</p>`:''}
   ${disputed?'<p class="rv-conflict">Resolve the disagreement using the eligibility rule. Select the final decision below.</p>':''}
   ${part.final?`<p class="rv-verdict">Decision · ${names[part.final]}</p>`:
    `<fieldset><legend>${action} a decision</legend>
    <div class="rv-decisions">${choices.map(k=>`<button type="button" class="button alt" data-rate="${k}" data-stage="${n}">${names[k]}</button>`).join('')}</div></fieldset>`}</div>`
  };
  const matches=d.title.final===key(id,0)&&(d.title.final!=='seek'||d.full.final===(report==null?'absent':key(id,1)));
  const finished=done(id);
  one('card').innerHTML=`<div class="rv-card" tabindex="-1">
  <div class="kicker">Synthetic data only · ${id} · ${rid}</div><h3>${title}</h3>
  ${stage(0)}${d.title.final==='seek'?stage(1):''}
  ${finished?`<p class="rv-rule"><strong>${matches?'Matches the key.':'Revisit this decision.'}</strong> ${notes[id]}</p>`:''}
  <div class="row">${d.title.a?'<button type="button" class="clear" id="rv-again">Reassess this record</button>':''}
  ${finished?'<button type="button" class="button" id="rv-advance"></button>':''}</div></div>`;
  tally();
  $$('[data-rate]',one('card')).forEach(b=>b.onclick=()=>{
   const k=b.dataset.rate,n=+b.dataset.stage,part=n?d.full:d.title;
   if(part.a)part.final=k;
   else{
    part.a=k;
    if(k===other(id,n))part.final=k;
   }
   if(d.title.final==='seek'&&report==null)d.full.final='absent';
   show(id,true);
  });
  if(one('again'))one('again').onclick=()=>{decisions[id]={title:{},full:{}};show(id,true)};
  if(finished){
   one('advance').textContent=one('next').disabled?'View evidence map':'Next unresolved';
   one('advance').onclick=()=>{if(one('next').disabled)location.hash='review-map';else next()};
  }
  if(focus){
   const target=d.title.a?$$('.rv-stage',one('card')).at(-1):$('.rv-card',one('card'));
   target.tabIndex=-1;target.focus({preventScroll:true});
   if(target.getBoundingClientRect().top<95||target.getBoundingClientRect().bottom>innerHeight)target.scrollIntoView({block:'start'});
  }
 }
 function next(){
  const p=primary.findIndex(([id])=>id===current());
  const q=primary.slice(p+1).concat(primary.slice(0,p+1)).find(([id])=>!done(id));
  if(q)show(q[0],true);
 }
 function example(){
  primary.forEach(([id,,,,,report])=>{
   const a=key(id,0),b=key(id,1);
   decisions[id]={worked:true,title:{a,final:a},full:a!=='seek'?{}:report==null?{final:'absent'}:{a:b,final:b}};
  });
  started=true;panel.hidden=true;one('work').hidden=false;show('R01');
  if(location.hash!=='#review-map')location.hash='review-map';
  else $('#review-map h2').focus();
 }
 one('key').onclick=example;
 one('record').onchange=()=>show(current());
 one('next').onclick=next;
 one('restart').onclick=()=>{if(confirm('Clear your practice decisions? Download the log first to keep a copy.')){reset();$('[data-merge]',panel).focus()}};
 one('audit').onclick=()=>{
  const rows=records.map(([id,source,rid,t])=>{
   if(id==='R02')return [id,source,rid,records[0][3],'R01','','','','','','','','Merged',''];
   const d=state(id);
   const result=(o,n)=>[names[o.a],o.a?names[other(id,n)]:'',names[o.final]];
   return [id,source,rid,t,'',...result(d.title,0),...result(d.full,1),find(id)[6]&&d.full.final==='include'?find(id)[6]:'',disposition(id),d.worked?'Worked example':'Practice'];
  });
  exportRows('decisions',['Record','Export','Report','Title','Merged into','Title A','Title B','Title resolution','Full text A','Full text B','Full text resolution','Study','Disposition','Decision source'],rows);
 };
 reset();
}
