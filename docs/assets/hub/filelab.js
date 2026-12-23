'use strict';

// Each file is an independent synthetic teaching extract unless explicitly paired.
const fieldLabLibrary = (() => {
 const sheet=(name,label,columns,...rows)=>({name,label,columns,rows});
 const xml=`<observation xmlns="urn:hl7-org:v3"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    classCode="OBS" moodCode="EVN">
  <id root="2.25.7001" extension="LAB-17"/>
  <code code="2160-0" codeSystem="2.16.840.1.113883.6.1"/>
  <statusCode code="completed"/>
  <effectiveTime value="20250407"/>
  <value xsi:type="PQ" value="8.1" unit="mg/L"/>
</observation>`;
 const obs={
  resourceType:'Observation',id:'demo-17',status:'final',
  identifier:[{system:'urn:oid:2.25.7001',value:'LAB-17'}],
  code:{coding:[{system:'http://loinc.org',code:'2160-0',display:'Creatinine [Mass/volume] in Serum or Plasma'}]},
  subject:{reference:'Patient/demo-01'},effectiveDateTime:'2025-04-07',issued:'2025-04-09T12:00:00Z',
  valueQuantity:{value:0.81,unit:'mg/dL',system:'http://unitsofmeasure.org',code:'mg/dL'}
 };
 // One staged source row per event, already linked to the transformation audit.
 // The status text here is a teaching label, never a replacement for an OMOP concept ID.
 const audit=sheet('fvc-audit.csv','Extract audit',
  ['site','source_row','local_field','value','unit','mapping_status'],
  ['A','A01','FVC_SIT',3.2,'L','mapped'],['A','A02','FVC_SIT',2.5,'L','mapped'],
  ['B','B01','VCF_ASSIS',2.6,'L','concept 0'],['B','B02','VCF_ASSIS',2.4,'L','concept 0'],
  ['B','B03','FVC_PRED',78,'%','concept 0'],
  ['C','C01','FVC_UP',2.8,'L','mapped'],['C','C02','FVC_UP',3.0,'L','row absent']);
 return [
  {short:'Clinical records',kind:'FHIR & C-CDA',topic:'One blood draw or two?',
   story:'A study of laboratory trends in ALS receives two exports for the same fictional person. Check whether the portal and the clinical document repeat one serum creatinine result.',
   files:[{label:'FHIR JSON',name:'observation.json',text:JSON.stringify(obs,null,2),type:'application/json'},
          {label:'C-CDA excerpt',name:'result-fragment.xml',text:xml,type:'application/xml'}],
   source:'FHIR Observation and C-CDA Results section',key:'Approved person key, identifier system and result ID',target:'One event per verified draw and analyte',
   fields:[['identifier · id','Both systems report LAB-17 under the same assigning authority. Verify the source identity and specimen before merging.'],['effectiveDateTime · effectiveTime','Both measurements refer to April 7. The FHIR record became available on April 9. Confirm collection time in the specimen file.'],['valueQuantity · value','Preserve the source units. Divide mg/L by 10 to obtain mg/dL. The XML is a fragment of a larger document.']],
   ask:'How should the team handle these two records?',
   choices:['Count two draws two days apart','Flag a likely duplicate and verify it','Average 0.81 and 8.1'],
   correct:1,why:'The result IDs, clinically relevant dates and converted values agree. A release date is a poor substitute for collection time. Resolve corrections and keep both source references if the lab confirms a single draw.',
   refs:[['https://hl7.org/fhir/R4/observation.html','FHIR Observation'],['https://build.fhir.org/ig/HL7/CDA-ccda/supportingguidance.html','C-CDA guidance'],['https://loinc.org/2160-0','LOINC 2160-0'],['sql-lab','Practice lab joins']]},
  {short:'Respiratory data',kind:'OMOP audit',topic:'Where did the FVC results go?',
   story:'A central analyst receives one extract per site. The target is seated forced vital capacity (FVC) in liters. Compare source rows with the OMOP MEASUREMENT table before pooling results.',
   files:[audit,sheet('measurement-subset.csv','OMOP excerpt',['measurement_id','measurement_source_value','measurement_concept_id','value_as_number','unit_source_value'],[201,'VCF_ASSIS',0,2.6,'L'],[202,'VCF_ASSIS',0,2.4,'L'],[203,'FVC_PRED',0,78,'%'])],
   source:'Site spirometry export and mapping log',key:'Site, extract version and source row ID',target:'Seated FVC in L with recorded posture',
   fields:[['measurement_concept_id','Here 0 flags a record with no mapped standard test. Compare the B excerpt with the audit. Site B uses local labels, so the data steward must verify what VCF_ASSIS measures.'],['measurement_source_value','Retain each local test name, posture and unit. Review local dictionaries and the original report. A percentage of predicted FVC needs a different outcome definition.'],['source_row','This audit key links one source result to the transformation log. The audit contains seven events. It does not count seven distinct people.']],
   ask:'Why does the standard test query return no records from B?',
   choices:['No one at B had spirometry','All three records belong in the pooled result','B has unmapped records that need review'],
   correct:2,why:'Two results in liters need a local definition check. The third uses percent predicted. The missing C02 row requires a separate check of the export, filters and transformation log. Repeat the audit by batch, year and site.',
   refs:[['https://ohdsi.github.io/CommonDataModel/cdm54.html#measurement','OMOP MEASUREMENT'],['https://pubmed.ncbi.nlm.nih.gov/11468332/','Posture and FVC in ALS'],['training/breathing','Respiratory measures']]},
  {short:'Functional scores',kind:'Registry CSV',topic:'Which forms can be paired?',
   story:'The analysis requires a complete self-reported ALSFRS-R at baseline and day 30. The final submitted revision for each visit supersedes earlier drafts.',
   files:[sheet('functional-forms.csv','Forms',['person','day','revision','status','respondent','items_scored','total'],
    ['R1',0,1,'final','self',12,41],['R1',30,1,'draft','self',11,''],['R1',30,2,'final','self',12,39],
    ['R2',0,1,'final','self',12,38],['R2',30,1,'final','proxy',12,36])],
   source:'Registry form export and scoring dictionary',key:'Person, instrument version, visit and revision',target:'One eligible total per assessment',
   fields:[['status · revision','Preserve the revision history. Select the eligible final form only after checking the form version and unique visit.'],['respondent','Keep the source of each answer. An independent proxy rating is distinct from a self-report entered with assistance.'],['items_scored · total','Check the 12 scored items against the instrument rules before using a total. Keep incomplete totals missing in this exercise.']],
   ask:'Which records support the specified 30-day change?',
   choices:['R1 only, with a change of −2','Both R1 and R2','Neither, because R1 submitted a draft'],
   correct:0,why:'R1 has two final self-reports. The day 30 revision supersedes the draft. R2 has a proxy follow-up and falls outside this particular definition. Document that exclusion and consider a separate analysis by respondent type.',
   refs:[['https://pubmed.ncbi.nlm.nih.gov/37728307/','ALSFRS-R administration'],['training/function','Functional scores'],['ga4gh','ARC dictionaries']]},
  {short:'Trial data',kind:'SDTM & ADaM',topic:'Can the trial result be reproduced?',
   story:'A fictional ALS trial reports serum creatinine change at week 4. Compare the tabulation and analysis extracts. Both are CSV views of selected columns, simplified for teaching.',
   files:[sheet('sdtm-lb.csv','SDTM · LB',['USUBJID','LBSEQ','LBDTC','LBTESTCD','LBSPEC','LBSTRESN','LBSTRESU'],
    ['T-01',1,'2025-02-01','CREAT','SERUM',0.9,'mg/dL'],['T-01',2,'2025-03-01','CREAT','SERUM',0.8,'mg/dL']),
    sheet('adam-adlb.csv','ADaM · ADLB',['USUBJID','PARAMCD','AVISIT','AVAL','BASE','CHG','SRCDOM','SRCSEQ'],['T-01','CREAT','Week 4',0.8,0.9,-0.1,'LB',2])],
   source:'Trial package, define.xml and analysis plan',key:'Study, USUBJID, source domain and sequence',target:'Change from the protocol baseline in mg/dL',
   fields:[['LBSEQ · LBSTRESN','Use the sequence to trace the standardized numeric result in SDTM. Verify specimen and units, baseline date and visit windows against the study documentation.'],['SRCDOM · SRCSEQ','This ADaM example links the analysis value to LB sequence 2 for T-01. Baseline comes from sequence 1 under the fictional plan.'],['AVAL · BASE · CHG','The trial defines change as the week 4 value minus baseline. Review derivations, exclusions and imputation before comparing with a registry.']],
   ask:'Which value belongs in an observed measurement table for week 4?',
   choices:['−0.1 mg/dL','0.8 mg/dL','0.9 mg/dL'],
   correct:1,why:'The standardized serum result is 0.8 mg/dL. The −0.1 mg/dL difference is derived. Retain that difference, the baseline rule and the analysis population separately. The abbreviated examples cannot serve as submission files.',
   refs:[['https://www.cdisc.org/standards/foundational/sdtmig','CDISC SDTMIG'],['https://www.cdisc.org/standards/foundational/adam','CDISC ADaM'],['trial-data','Trial reuse guide']]},
  {short:'Voice recordings',kind:'Audio manifest',topic:'Which speech sessions are comparable?',
   story:'One fictional speaker completed repeated reading tasks. The study compares reading rates for the same passage and language using clear audio processed with the same feature version.',
   files:[sheet('speech-manifest.csv','Session files',['day','file','task','language','quality','pipeline','words_per_min'],
    [0,'S01.wav','read A','en','pass','v2',128],[30,'S02.wav','read A','en','clipped','v2',95],[30,'S03.wav','read B','en','pass','v2',113],[60,'S04.wav','read A','en','pass','v2',116])],
   source:'Recording store and session manifest',key:'Person, task, session, recording and pipeline',target:'Reading rate for comparable sessions',
   fields:[['file · task','Verify the session link, language and passage. Compare microphone settings and recording instructions. This manifest lists invented file names only.'],['quality · pipeline','Review clipping and background noise before extracting features. Record the processing version and rules for pauses.'],['words_per_min','A feature can exist even when the recording fails quality review. Keep the exclusion reason with the session.']],
   ask:'Which follow-up can be compared with baseline under this rule?',
   choices:['S02.wav','S03.wav','S04.wav'],
   correct:2,why:'S04 is the only qualifying follow-up. Its reading rate is 12 words per minute below baseline. The day 30 recordings either failed quality review or used another passage. This contrast cannot identify the reason for the change.',
   refs:[['https://pubmed.ncbi.nlm.nih.gov/41981045/','ALS speech endpoints'],['case-study','Multimodal case']]},
  {short:'Wearable sensors',kind:'Movement CSV',topic:'What counts as an observed day?',
   story:'The study uses the median daily active minutes across at least three days with eight or more hours of valid right-wrist wear. This four-day exercise uses a fictional threshold.',
   files:[sheet('motion-days.csv','Daily summaries',['day','placement','wear_hours','active_min','algorithm'],[1,'right',11,52,'m2'],[2,'right',2,3,'m2'],[3,'left',10,61,'m2'],[4,'right',9,48,'m2']),
   sheet('motion-samples.csv','Sensor excerpt',['day','sensor','elapsed_ms','x_g','y_g','z_g'],[1,'right',0,0.01,0.08,0.99],[1,'right',40,0.02,0.08,0.98],[1,'right',80,0.03,0.05,0.99])],
   source:'Device stream, wear log and feature export',key:'Device assignment, wrist, session and clock',target:'Median active minutes per qualifying day',
   fields:[['elapsed_ms · x_g · y_g · z_g','The excerpt samples three axes at 40-millisecond intervals. Confirm the expected sampling rate, calibration, clock offset and gaps before aggregation.'],['wear_hours · placement','Separate low wear from low activity. Keep the recorded wrist and relevant task in the analysis definition.'],['algorithm','Check whether the same algorithm generated all daily features. Three raw samples alone cannot verify a daily total.']],
   ask:'Does this period qualify for the primary analysis?',
   choices:['No, only days 1 and 4 qualify','Yes, all four days have values','Yes, three days have sufficient hours'],
   correct:0,why:'Day 2 has insufficient wear and day 3 uses the other wrist. Keep the period missing under the stated rule. Report both exclusions separately and evaluate alternate thresholds in a sensitivity analysis.',
   refs:[['https://pubmed.ncbi.nlm.nih.gov/41572285/','ALS movement study'],['case-study','Review multimodal data']]},
  {short:'Genetic assays',kind:'Specimen manifest',topic:'Did the assay cover the repeat?',
   story:'A registry analysis needs a documented C9orf72 repeat expansion result. Inspect the assay manifest before classifying a sample. No sequence data or individual variants are included.',
   files:[sheet('assay-manifest.csv','Assay files',['person','sample','test','scope','status','report'],['G1','S71','sequence panel','small variants only','complete','S71.vcf'],['G2','S72','repeat assay','C9orf72 expansion','complete','S72.pdf'],['G3','S73','repeat assay','C9orf72 expansion','failed',''])],
   source:'Specimen manifest, assay specification and laboratory report',key:'Person, specimen, assay run and report version',target:'Documented repeat testing status and result',
   fields:[['sample · test','Trace the specimen to the approved study key. Check whether repeat testing was ordered and completed. A report name does not establish an assay’s scope.'],['scope','The sequence panel here covers small variants only. Inspect the repeat assay method and report separately.'],['status · report','Preserve failed, pending and untested states. Record the documented result only after checking the signed report and its version.']],
   ask:'Which result can be classified as negative from this manifest alone?',
   choices:['G1, because the VCF is complete','None of the three','G3, because no report is present'],
   correct:1,why:'G1 lacks documented repeat coverage. G2 has a report to review, but the manifest does not give its result. G3 had a failed assay. These represent different reasons the result is unknown.',
   refs:[['https://pubmed.ncbi.nlm.nih.gov/37691292/','ALS genetic testing guidelines'],['https://samtools.github.io/hts-specs/','GA4GH file specifications'],['data-guide','Molecular data guide']]},
  {short:'Residential history',kind:'Geography CSV',topic:'Which location belongs at baseline?',
   story:'An ALS study examines neighborhood context at a 2022 baseline visit. Match a residence interval to study day zero, then select the corresponding area estimate. Area keys and ranks in this exercise are fictional.',
   files:[sheet('residences.csv','Residential history',['person','first_day','last_day','area_key','boundary_year'],['H1',-700,-1,'X',2020],['H1',0,305,'Y',2020],['H1',306,800,'Z',2020]),
   sheet('area-lookup.csv','Area estimates',['area_key','boundary_year','release','reference','rank'],['X',2020,2022,'US',0.62],['Y',2020,2022,'US',0.35],['Y',2020,2022,'state',0.51],['Z',2020,2022,'US',0.74])],
   source:'Protected location history and contextual data release',key:'Residence interval, area key, boundary year and reference population',target:'National area rank at baseline',
   fields:[['first_day · last_day','The example includes both endpoints. Check overlaps, gaps and moving dates. Keep actual addresses and the linking key in the approved study environment.'],['area_key · boundary_year','Check whether boundaries changed between releases. Record the geocoding quality and how unmatched locations affect coverage.'],['release · reference','Use the same release and comparison population across sites. A national area rank and a state rank can differ for the same place.']],
   ask:'Which fictional national rank describes the baseline area?',
   choices:['0.74','0.51','0.35'],
   correct:2,why:'Area Y covers day zero. The US reference row gives 0.35. The state reference gives 0.51 and Z is a later residence. An area measure cannot establish a person’s resources or exposure.',
   refs:[['https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html','CDC/ATSDR SVI files'],['mapping','ALS geography & GIS']]}
 ];
})();

const fileKeys=['clinical','respiratory','functional','trial','voice','movement','genetics','residential'];
const fileUrl=k=>url('file-lab')+'#file-'+k;
function fileLab(){
 const list=fieldLabLibrary;
 return intro('Training','File & field lab','Inspect fictional ALS study files, trace each field to its source and check what a research team can use. Choose any example. No uploads or personal data are needed.','','training')+
 `<div class="wrap block" id="fl">
 <div class="fl-tools">
  <span id="fl-progress" role="status"></span>
  <div class="row">
   <button id="fl-map" class="textlink">${icon('download',17)} Field map (CSV)</button>
   <button id="fl-log" class="textlink">${icon('download',17)} Review log (CSV)</button>
   ${link("signal-lab","Try the audio & wearable lab")}
   <a class="textlink" href="#fl-storage">Estimate storage ${icon('down',16)}</a>
  </div>
 </div>
 <div class="fl-layout">
 <div class="fl-list" role="group" aria-label="File examples">${list.map((r,k)=>`<button data-fl-case="${k}"><span>${String(k+1).padStart(2,'0')}</span><span>${safe(r.short)}<small>${safe(r.kind)}</small></span></button>`).join('')}</div>
 <label class="fl-picker">Choose an example<select id="fl-select">${list.map((r,k)=>`<option value="${k}">${k+1}. ${safe(r.short)}</option>`).join('')}</select></label>
 <section id="fl-case" aria-labelledby="fl-title"></section>
 </div>
 <details id="fl-storage"><summary>Estimate storage for audio and movement files</summary>
 <p><strong>Synthetic data only.</strong> Plan an initial transfer from a simulated ALS cohort. Each session includes one audio recording and one period of wrist movement data. Adjust the assumed volume and retained copies.</p>
 <div class="fl-params">${[['People',[50,250,1000],250],['Sessions per person',[1,6,12,24],12],['Audio minutes',[1,3,5,10],3],['Sensor days',[1,3,7,14],7],['Total copies',[1,2,3],2]].map(([name,vals,init],i)=>`<label>${name}<select id="fl-param${i}">${vals.map(v=>`<option ${v===init?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}</div>
 <div id="fl-size" role="status"></div>
 <p class="small">Assume uncompressed mono audio at 16,000 samples per second and 2 bytes per sample. One sensor records 3 axes at 25 samples per second and 2 bytes per axis. One GB equals 1 billion bytes. These estimates exclude headers, timestamps, compression, derived files and temporary working space.</p>
 <p class="small">Before scaling up, measure a pilot export from each site. Compare file counts, byte sizes and checksums with the transfer manifest. Test whether the team can reopen the files and reproduce one derived feature.</p>
 </details>
 <div class="row">${link('data-guide','File and mapping guide')}${link('worksheets','Study worksheets')}${link('case-lab','Clinical notes lab')}</div>
 </div>`
}

function fileLabEvents(){
 const list=fieldLabLibrary,answers=Array(list.length).fill(null),pages=list.map(()=>0);
 let current=0;
 const showProgress=()=>{
  const count=answers.filter(a=>a!==null).length;
  $('#fl-progress').textContent=`${count} of ${list.length} reviewed · ${answers.filter((a,n)=>a===list[n].correct).length} correct`;
  $$('[data-fl-case]').forEach((b,n)=>{
   b.setAttribute('aria-pressed',n===current);
   b.firstElementChild.textContent=answers[n]===list[n].correct?'✓':String(n+1).padStart(2,'0');
  })
 };
 const activeFile=()=>list[current].files[pages[current]];
 function renderFile(){
  const f=activeFile();
  $$('[data-fl-file]').forEach((b,k)=>b.setAttribute('aria-pressed',k===pages[current]));
  $('#fl-download').innerHTML=icon('download',16)+' '+safe('synthetic-'+f.name);
  $('#fl-preview').innerHTML=f.columns?table(f.columns,f.rows):`<pre tabindex="0"><code>${safe(f.text)}</code></pre>`;
  const scroll=$('#fl-preview .scroll');
  if(scroll){scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',f.label+' table')}
 }
 function showAudit(){
  const rows=list[1].files[0].rows;
  const view=$('#fl-audit').value;
  const eligible=r=>r[5]==='mapped'||(view==='review'&&r[5]==='concept 0'&&r[4]==='L');
  $('#fl-bars').innerHTML=['A','B','C'].map(site=>{
   const events=rows.filter(r=>r[0]===site),n=events.filter(eligible).length;
   return `<div><span>Site ${site}</span><span class="fl-track"><span style="width:${100*n/events.length}%"></span></span><strong>${n} of ${events.length}</strong></div>`
  }).join('')+`<p class="small"><strong>Synthetic data only.</strong> ${view==='review'?'5 of 7 source rows reach the review queue. Two local tests remain unverified.':'3 of 7 source rows have a verified mapping to the target test.'} Each bar counts source records for one simulated site.</p>`
 }
 function check(){
  const r=list[current],value=answers[current];
  $('#fl-feedback').innerHTML=value===null?'':`<strong>${value===r.correct?'Correct.':'Review the fields and try again.'}</strong> ${safe(r.why)}`;
  showProgress();
 }
 function render(n,focus=false){
  current=n;
  const r=list[n],last=n===list.length-1;
  $('#fl-select').value=String(n);
  $('#fl-case').innerHTML=`<div class="kicker">${safe(r.kind)} · Synthetic data only</div>
   <h2 tabindex="-1" id="fl-title">${safe(r.topic)}</h2><p>${safe(r.story)}</p>
   <div class="fl-frame">
    <div class="fl-tools"><div class="buttons">${r.files.length>1?r.files.map((f,k)=>`<button data-fl-file="${k}">${safe(f.label)}</button>`).join(''):`<strong>${safe(r.files[0].label)}</strong>`}</div>
    <button class="textlink" id="fl-download"></button></div>
    <div id="fl-preview" aria-live="polite"></div>
   </div>
   ${n===1?`<div id="fl-audit-box"><label>Compare source coverage <select id="fl-audit"><option value="mapped">Verified mappings only</option><option value="review">Include local candidates in liters</option></select></label>
   <div id="fl-bars" role="status"></div></div>`:''}
   <dl class="fl-trace">${[r.source,r.key,r.target].map((v,k)=>`<div><dt>${['Source','Link on','Study variable'][k]}</dt><dd>${safe(v)}</dd></div>`).join('')}</dl>
   <details><summary>Inspect the fields</summary>
   ${r.fields.map(([field,desc])=>`<p><code>${safe(field)}</code><br>${safe(desc)}</p>`).join('')}</details>
   <fieldset><legend>${safe(r.ask)}</legend>
   ${r.choices.map((s,i)=>`<label class="choice"><input type="radio" name="fl-answer" value="${i}" ${answers[n]===i?'checked':''}>${safe(s)}</label>`).join('')}
   <div id="fl-feedback" role="status"></div></fieldset>
   <div class="fl-tools"><button class="button" id="fl-next">${last?'Return to first file':'Next example'} ${icon('arrow')}</button>
   <button class="clear" id="fl-again">Clear this answer</button></div>
   <div class="row fl-refs">${r.refs.map(([path,title])=>link(path,title)).join('')}${anchoredLink(wsUrl(['linkage','multisite','followup','cdisc','files','files','schema','sdoh'][n]),'Open the worksheet')}</div>`;
  $$('[data-fl-file]').forEach(b=>b.onclick=()=>{pages[n]=Number(b.dataset.flFile);renderFile()});
  $('#fl-download').onclick=()=>{
   const f=activeFile();
   const name='synthetic-'+f.name;
   // Preserve XML, FHIR, OMOP and CDISC field layouts in source examples.
   if(!f.columns)download(name,f.text,f.type);
   else if(/^(measurement-subset|sdtm-|adam-)/.test(f.name))csv(name,[f.columns,...f.rows]);
   else csv(name,[[...f.columns,'data_status'],...f.rows.map(row=>[...row,'Synthetic data only'])])
  };
  $$('input[name=fl-answer]').forEach(input=>input.onchange=()=>{answers[n]=Number(input.value);check()});
  $('#fl-next').onclick=()=>render((n+1)%list.length,true);
  $('#fl-again').onclick=()=>{answers[n]=null;$$('input[name=fl-answer]').forEach(input=>input.checked=false);check();$('input[name=fl-answer]').focus()};
  if(n===1){$('#fl-audit').onchange=showAudit;showAudit()}
  renderFile();check();
  if(focus){$('#fl-title').focus({preventScroll:true});$('#fl-case').scrollIntoView({block:'start'})}
 }
 $('#fl-map').onclick=()=>csv('ALS-synthetic-field-map.csv',[
  ['Example','Source','Linkage','Study variable','Fields','Verification','Reference','Data status'],
  ...list.flatMap(r=>r.fields.map(([field,check])=>[r.short,r.source,r.key,r.target,field,check,r.refs[0][0],'Synthetic data only']))
 ]);
 $('#fl-log').onclick=()=>csv('ALS-synthetic-file-review.csv',[
  ['Synthetic example','Files','Question','Selected answer','Status','Reasoning','Reviewer notes','Data status'],
  ...list.map((r,k)=>[r.short,r.files.map(x=>'synthetic-'+x.name).join(' | '),r.ask,r.choices[answers[k]]||'',answers[k]===null?'Pending':answers[k]===r.correct?'Correct':'Revisit',answers[k]===null?'':r.why,'','Synthetic data only'])
 ]);
 $$('[data-fl-case]').forEach(b=>b.onclick=()=>render(Number(b.dataset.flCase),true));
 $('#fl-select').onchange=e=>render(Number(e.target.value));
 function estimate(){
  const [people,sessions,minutes,days,copies]=$$('.fl-params select').map(s=>Number(s.value));
  const audio=people*sessions*minutes*60*16000*2/1e9,wear=people*sessions*days*86400*25*3*2/1e9;
  $('#fl-size').innerHTML=`<strong>${((audio+wear)*copies).toFixed(2)} GB across ${copies===1?'one copy':copies+' copies'}</strong><br>Each copy contains ${audio.toFixed(2)} GB of audio and ${wear.toFixed(2)} GB of movement data.`
 }
 $$('.fl-params select').forEach(s=>s.onchange=estimate);
 $('a[href="#fl-storage"]').onclick=()=>$('#fl-storage').open=true;
 const reveal=()=>{const n=fileKeys.indexOf(location.hash.slice(6));if(location.hash.startsWith('#file-')&&n>=0)render(n,true)};
 estimate();render(0);reveal();addEventListener('hashchange',reveal);
 if(location.hash==='#fl-storage')$('#fl-storage').open=true;
}
