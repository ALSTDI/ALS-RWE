'use strict';
// Each item describes a dated action. Keep later findings distinct from evidence available at the time.
const alsPrecedents = (() => {
  const fda = 'https://www.accessdata.fda.gov/drugsatfda_docs/';
  const agency = 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/';
  const withdrawal = 'https://www.govinfo.gov/content/pkg/FR-2025-08-29/html/2025-16646.htm';
  const catalog = 'https://catalogues.ema.europa.eu/node/4266/';
  const guidance = [
    ['ALS drug development', 'Final · September 2019', 'amyotrophic-lateral-sclerosis-developing-drugs-treatment-guidance-industry'],
    ['Externally controlled trials', 'Draft · February 2023', 'considerations-design-and-conduct-externally-controlled-trials-drug-and-biological-products'],
    ['Registry assessment', 'Final · December 2023', 'real-world-data-assessing-registries-support-regulatory-decision-making-drug-and-biological-products'],
    ['Expanded access', 'Final · April 2026', 'expanded-access-investigational-drugs-treatment-use-questions-and-answers']
  ].map(([name,stage,slug])=>[name,stage,agency+slug]);
  const records = [
    {
      id:'tof-us', area:'United States', authority:'FDA', date:'2023-04-25', drug:'Qalsody', name:'Tofersen', action:'Accelerated approval',
      topic:'Surrogate endpoint and expanded access',
      decision:'FDA granted accelerated approval for adults with ALS and a mutation in SOD1. FDA considered a reduction in plasma neurofilament light chain (NfL) reasonably likely to predict clinical benefit in this setting. A confirmatory study was required.',
      evidence:'The trial’s primary comparison of change in the revised ALS Functional Rating Scale (ALSFRS-R) at week 28 did not reach statistical significance. The prespecified primary population comprised 60 people. The plasma NfL analysis in the label covered 108.',
      routine:'FDA’s safety review included myelitis reports from the trials and an expanded access program. Expanded access provides investigational treatment outside a clinical trial. Keep these safety reports separate from routine care observations and from the trial biomarker result that supported approval.',
      apply:'Keep trial and expanded access denominators separate. Check the assay, specimen type, visit window and genetic subgroup before comparing plasma NfL across sources. Measure clinical function separately.',
      refs:[
        ['FDA approval package · NDA 215887',fda+'nda/2023/215887Orig1s000Approv.pdf'],
        ['2023 label · section 14',fda+'label/2023/215887Orig1s000Correctedlbl.pdf#page=11'],
        ['FDA safety review · table 76',fda+'nda/2023/215887Orig1s000IntegratedR.pdf#page=163'],
        ['FDA surrogate endpoint case study','https://www.fda.gov/media/186135/download']
      ]
    },
    {
      id:'tof-eu', area:'European Union', authority:'EU', date:'2024-05-29', drug:'Qalsody', name:'Tofersen', action:'Exceptional circumstances',
      topic:'Long-term registry follow-up',
      decision:'The EU authorized tofersen under exceptional circumstances for adults with SOD1-associated ALS. The company must supply further long-term safety and effectiveness data and report registry data annually.',
      evidence:'The European Medicines Agency (EMA) discussed the inconclusive 28-week functional result alongside longer follow-up and changes in SOD1 protein and NfL. Those data came before the required registry follow-up.',
      routine:'The HMA-EMA catalogue describes an observational safety study using routine visits in two registry networks, Precision-ALS in Europe and ALS/MND NHC in the US. The protocol describes separate analyses by network, including serious adverse events. These are planned analyses.',
      apply:'Before pooling data, compare eligibility, treatment dates, follow-up time and how each network captures hospitalizations. Report missing coverage by site. A registry requirement alone establishes no treatment effect.',
      refs:[
        ['EMA assessment and obligations','https://www.ema.europa.eu/en/medicines/human/EPAR/qalsody'],
        ['Study 1000000365 · purpose',catalog+'administrative-details'],
        ['Registry methods and outcomes',catalog+'methodological-aspects']
      ]
    },
    {
      id:'amx-us',area:'United States',authority:'FDA',date:'2022-09-29',drug:'Relyvrio',name:'AMX0035 · sodium phenylbutyrate and taurursodiol',action:'Initial approval',
      topic:'External controls and survival',
      decision:'FDA approved Relyvrio for adults with ALS in 2022. FDA subsequently withdrew that approval on August 29, 2025. Read both records when describing its history.',
      evidence:'In addition to the randomized CENTAUR trial, reviewers examined the sponsor’s survival comparisons using the ENCALS prediction model and matched controls from PRO-ACT. The team planned both analyses after seeing unblinded trial results. FDA reviewers raised concerns about confounding and the lack of a common protocol.',
      routine:'PRO-ACT pools data from ALS clinical trials. Reusing trial data for an external comparison does not turn those observations into routine care data. A prediction model also differs from an observed concurrent control group.',
      apply:'Set eligibility, time zero, outcome ascertainment and matching rules before seeing outcomes. Compare disease severity, calendar era and availability of supportive care. Record unmeasured differences even if matching looks good.',
      refs:[
        ['FDA approval · NDA 216660',fda+'nda/2022/216660Orig1s000Approv.pdf'],
        ['Clinical and statistical review · pp. 119–120',fda+'nda/2022/216660Orig1s000Med_StatR.pdf#page=120'],
        ['Later withdrawal · Federal Register',withdrawal]
      ]
    },
    {
      id:'amx-withdraw',area:'United States',authority:'FDA',date:'2025-08-29',drug:'Relyvrio',name:'AMX0035 · sodium phenylbutyrate and taurursodiol',action:'Approval withdrawn',
      topic:'Withdrawal date and exposure history',
      decision:'FDA withdrew approval of the Relyvrio application at the sponsor’s request, effective August 29, 2025. In 2024 the company had already notified FDA of its plan to discontinue marketing.',
      evidence:'The notice cites PHOENIX, a 48-week randomized, placebo-controlled phase 3 trial. The trial missed its prespecified primary and secondary endpoints. FDA requested that the company seek voluntary withdrawal.',
      routine:'The notice attributes withdrawal to the trial findings. Pharmacy data might show when dispensing changed but cannot establish the regulatory reason or date.',
      apply:'Preserve the announcement, planned marketing stop, legal withdrawal and individual dispensing dates as different fields. Check how a changing supply of the product affects who can enter a comparison cohort.',
      refs:[
        ['FDA withdrawal · 90 FR, document 2025-16646',withdrawal],
        ['Original approval letter',fda+'appletter/2022/216660Orig1s000ltr.pdf']
      ]
    },
    {
      id:'amx-eu',area:'European Union',authority:'EU',date:'2024-01-05',drug:'Albrioza',name:'AMX0035 · sodium phenylbutyrate and ursodoxicoltaurine',action:'Authorization refused',
      topic:'Outcome reliability and re-examination',
      decision:'EMA confirmed its negative recommendation after re-examination on October 12, 2023. The European record gives January 5, 2024 as the date of refusal. Albrioza was the European name for the combination marketed in the US as Relyvrio.',
      evidence:'The principal study compared treatment with placebo in 137 people over 24 weeks. EMA found the evidence on functional decline unconvincing and questioned how survival data had been collected and analyzed.',
      routine:'A claim about long-term survival requires the source of vital status, the observation period and the rules for missing outcomes. The public summary does not establish that a routine care comparison resolved these concerns.',
      apply:'For each arm, separate confirmed deaths, verified survival at the planned cutoff and unknown status. Compare the dates of last contact and the completeness of death linkage across both arms.',
      refs:[
        ['EMA summary of the review','https://www.ema.europa.eu/en/documents/smop-initial/questions-answers-refusal-marketing-authorisation-albrioza-sodium-phenylbutyrate/ursodoxicoltaurine_en.pdf'],
        ['EMA refusal record and assessment','https://www.ema.europa.eu/en/medicines/human/EPAR/albrioza'],
        ['US record for the same combination',withdrawal]
      ]
    },
    {
      id:'amx-ca',area:'Canada',authority:'Health Canada',date:'2024-06-07',drug:'Albrioza',name:'AMX0035 · sodium phenylbutyrate and ursodoxicoltaurine',action:'Withdrawal announcement',
      topic:'Conditional authorization and restricted access',
      decision:'The June 2024 Canadian notice announced planned market withdrawal by December 31, 2024 and described restricted access for existing users. June 7 is the communication date. The notice alone does not verify the actual last dispensing date.',
      evidence:'Canada authorized the product with conditions in 2022 based on a randomized phase 2 study. Verification of benefit depended on a phase 3 study, which missed its primary and secondary endpoints.',
      routine:'Restricted continuation can leave only previous users visible in pharmacy data. Continued use under a support program is a selected exposure history and cannot demonstrate effectiveness.',
      apply:'Distinguish new use from continued use. Check whether the data source captures the support program before interpreting an apparent stop. Keep Canadian and US policy dates separate.',
      refs:[
        ['Health Canada communication · June 7, 2024','https://recalls-rappels.canada.ca/en/alert-recall/important-safety-and-efficacy-information-albrioza-sodium-phenylbutyrate-and']
      ]
    },
    {
      id:'eda-iv',area:'United States',authority:'FDA',date:'2017-05-05',drug:'Radicava',name:'Edaravone · intravenous',action:'Initial approval',
      topic:'Trial eligibility and generalizability',
      decision:'FDA approved intravenous edaravone for ALS. The study population described in the original label had specific functional and respiratory eligibility criteria.',
      evidence:'The 24-week Japanese randomized trial compared change in ALSFRS-R scores. Eligibility included at least 2 points on each item and forced vital capacity of at least 80% predicted. The estimated difference in change favored edaravone by 2.49 points (95% confidence interval 0.99 to 3.98).',
      routine:'The functional estimate comes from the trial. A clinic data set can show how often study eligibility can be reconstructed and how closely local patients resemble that population.',
      apply:'Locate the 12 individual ALSFRS-R scores and the dated respiratory measurement. A total score cannot identify every item score. Count indeterminate eligibility separately from confirmed exclusions.',
      refs:[
        ['FDA approval · NDA 209176',fda+'nda/2017/209176Orig1s000Approv.pdf'],
        ['2017 label · section 14, table 3',fda+'label/2017/209176lbl.pdf#page=8']
      ]
    },
    {
      id:'eda-oral',area:'United States',authority:'FDA',date:'2022-05-12',drug:'Radicava ORS',name:'Edaravone · oral suspension',action:'Oral formulation approved',
      topic:'Drug exposure across formulations',
      decision:'FDA approved the oral suspension of edaravone for adults with ALS. The assessment connected the new formulation to earlier efficacy evidence for intravenous edaravone.',
      evidence:'A pharmacokinetic study showed comparable blood levels with the two formulations. FDA referenced the prior randomized efficacy trial for the intravenous product.',
      routine:'Comparable exposure in the study leaves routine use, persistence and reasons for switching open to investigation. An oral prescription and an infusion administration give different information about exposure.',
      apply:'Retain route, formulation, source, dispensing date, days supplied and infusion dates. Analyze first use and switches separately. Check for gaps in pharmacy coverage before classifying discontinuation.',
      refs:[
        ['FDA approval · NDA 215446',fda+'nda/2023/215446Orig1s000Approv.pdf'],
        ['FDA explanation of the evidence','https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-oral-form-treatment-adults-amyotrophic-lateral-sclerosis-als']
      ]
    },
    {
      id:'neurx',area:'United States',authority:'FDA',date:'2011-09-28',drug:'NeuRx',name:'Diaphragm pacing system',action:'Humanitarian device exemption',
      topic:'Survival comparisons and time zero',
      decision:'In 2011 FDA approved a humanitarian device exemption for a defined ALS population with chronic hypoventilation. The decision record includes age, diaphragm and lung function criteria. This historical case includes important later evidence.',
      evidence:'FDA’s safety and probable benefit summary compared survival from several starting points. In 2015, the separate DiPALS randomized trial reported shorter survival with pacing plus noninvasive ventilation (NIV) than with NIV alone. DiPALS followed the original decision.',
      routine:'In clinical records, survival from diagnosis includes time before implantation. Selecting people because they later received a device can assign a guaranteed period of survival to the device group.',
      apply:'Align eligibility and follow-up in both groups. Record the first qualifying assessment, start of NIV, implant date, activation and actual use separately. Check which events are observable in each source.',
      refs:[
        ['FDA device record · H100006','https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfhde/hde.cfm?id=h100006'],
        ['Safety and probable benefit summary','https://www.accessdata.fda.gov/cdrh_docs/pdf10/H100006B.pdf'],
        ['DiPALS trial report · 2015','https://pubmed.ncbi.nlm.nih.gov/26234554/']
      ]
    }
  ];
  const pairs = [
    ['Tofersen','tof-us','tof-eu','Which evidence supported approval, and what will registry follow-up add?','Separate the surrogate endpoint in the US decision from the European registry obligation. Both actions concern SOD1-associated ALS. Neither makes NfL a universal surrogate for every form of ALS.'],
    ['Relyvrio over time','amx-us','amx-withdraw','What changed after the original US review?','Read the original analysis concerns alongside the later PHOENIX findings. A statement citing only the original approval would miss the subsequent withdrawal.'],
    ['Albrioza across borders','amx-eu','amx-ca','What does a record of exposure mean in two jurisdictions?','One record documents a refusal. The other describes restricted continuation following authorization with conditions. Align the policy calendar and access pathway before comparing dispensing rates.'],
    ['Edaravone','eda-iv','eda-oral','Did the oral formulation study repeat the clinical outcome trial?','The studies asked different questions. Keep blood concentrations separate from the week 24 functional outcome when extracting evidence.'],
    ['Survival bias','neurx','amx-us','What can make survival estimates misleading?','Check when follow-up started, who survived long enough to enter each group, which supportive care was available and whether the comparison was planned before results were known.']
  ];
  return {records,guidance,pairs};
})();

function precedentsPage(){
 const {records,guidance,pairs}=alsPrecedents;
 const options=records.map(r=>`<option value="${r.id}">${safe(r.drug)} · ${r.authority} · ${r.date.slice(0,4)}</option>`).join('');
 return intro('Tools & data','ALS regulatory precedents','Follow the evidence behind nine regulatory records. Compare what regulators knew at the time with what an ALS registry, a trial or an expanded access program can tell us.',rowLinks([['#rg-list','Browse all records'],['#rg-methods','FDA guidance'],['scoping-review','Scoping review toolkit']]),'tools')+
 `<div class="wrap block rg">
   <section aria-labelledby="rg-compare">
     <div class="sectionhead">
       <h2 id="rg-compare" tabindex="-1">Compare the evidence</h2>
       <div class="row"><button type="button" id="rg-pair-csv" class="textlink">${icon('download',16)} Download pair (CSV)</button>
       <button type="button" id="rg-print" class="textlink">Print comparison</button></div>
     </div>
     <div class="buttons" role="group" aria-label="Suggested comparisons">${pairs.map(([title],i)=>`<button type="button" data-rg-pair="${i}">${title}</button>`).join('')}</div>
     <div class="rg-pickers">
       <label>First record<select id="rg-first">${options}</select></label>
       <label>Compare with<select id="rg-second">${options}</select></label>
     </div>
     <div class="sr" id="rg-status" role="status"></div>
     <div id="rg-read"></div>
     <p class="small rg-note">Selected public records reviewed in December 2026. Dates refer to the action or communication shown. Research suggestions are teaching examples. Check the original authority for current status and any subsequent changes. Source links require internet access.</p>
   </section>
   <section aria-labelledby="rg-list" class="space rg-secondary">
     <h2 id="rg-list">Browse all records</h2>
     <p>Search products, evidence or decisions. Choose a record to open it first in the comparison above.</p>
     <div class="filters">
       <label class="field">${icon('search')}<input type="search" aria-label="Search regulatory records" id="q" placeholder="Try registry, PRO-ACT or NfL"></label>
       <select id="rg-area" aria-label="Filter by jurisdiction"><option value="">All jurisdictions</option>${uniq(records.map(r=>r.area)).sort().map(a=>`<option>${a}</option>`).join('')}</select>
       <button class="clear" id="rg-reset" type="button">Reset</button>
     </div>
     <div class="row rg-tools"><span id="rg-count" role="status"></span><button type="button" id="rg-results-csv" class="textlink">${icon('download',16)} Download results (CSV)</button></div>
     <div id="rg-results"></div>
   </section>
   <section aria-labelledby="rg-methods" class="space rg-secondary">
     <h2 id="rg-methods">FDA guidance for study design</h2>
     <p class="measure">Real world evidence comes from analyzing routinely collected health and care data to assess the use, benefits or risks of a medical product. When reading a review, identify who collected the data, why they collected them and which claim the analysis supported. ${link('https://www.fda.gov/science-research/science-and-research-special-topics/real-world-evidence','FDA definitions')}</p>
     <div class="rg-guides">${guidance.map(([name,stage,href])=>`<div>${link(href,name)}<small>${stage}</small></div>`).join('')}</div>
     <div class="row">${link('training/comparisons','Treatment comparisons')}${link('training/trial-reuse','Reuse of trial data')}<a class="textlink" href="${safe(url('worksheets'))}#worksheet-comparison">External comparison checklist ${icon('arrow',17)}</a></div>
   </section>
 </div>`;
}

function precedentsEvents(){
 const {records,pairs}=alsPrecedents;
 const byId=id=>records.find(r=>r.id===id);
 const fmt=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const first=$('#rg-first'),second=$('#rg-second'),area=$('#rg-area'),q=$('#q');
 const exportRows=(list,part)=>csv('ALS-regulatory-'+part+'.csv',[
   ['Date of record','Jurisdiction','Authority or region','Product','Name','Action','Topic','Record summary','Evidence and timing','Link to routine data','Research suggestion','Original sources','Library review month'],
   ...list.map(r=>[r.date,r.area,r.authority,r.drug,r.name,r.action,r.topic,r.decision,r.evidence,r.routine,r.apply,r.refs.map(([title,href])=>title+' '+href).join(' | '),'2026-12'])
 ]);
 function show(a,b){
   first.value=a;second.value=b;
   const list=[byId(a),byId(b)];
   const preset=pairs.find(([,l,r])=>(l===a&&r===b)||(l===b&&r===a));
   $$('[data-rg-pair]').forEach((btn,i)=>btn.setAttribute('aria-pressed',pairs[i]===preset));
   for(const [box,other] of [[first,b],[second,a]])for(const op of box.options)op.disabled=op.value===other;
   $('#rg-read').innerHTML=`<p class="rg-question">${safe(preset?.[3]||'What was measured, what was decided and what remains uncertain?')}</p>
    <div class="rg-grid">${list.map(r=>`<article>
      <div class="rg-stamp">${r.area} · <time datetime="${r.date}">${fmt(r.date)}</time></div>
      <h3>${r.drug}</h3><p class="rg-name">${safe(r.name)}</p>
      <div><h4>${r.action}</h4><p>${r.decision}</p></div>
      <div><h4>What the studies measured</h4><p>${r.evidence}</p></div>
      <div><h4>How routine care data fit in</h4><p>${r.routine}</p></div>
      <div class="rg-apply"><h4>Apply this to an ALS study</h4><p>${r.apply}</p></div>
      <div class="rg-refs"><h4>Read the source documents</h4>${r.refs.map(([title,href])=>link(href,title)).join('')}</div>
    </article>`).join('')}</div>
    <details class="rg-answer"><summary>Check your interpretation</summary><p>${safe(preset?.[4]||'Write one sentence for each record naming the population, decision, source and endpoint. Separate evidence available at the time from later studies. State which missing observation would prevent the same analysis in a local data set.')}</p></details>`;
   $('#rg-status').textContent='Comparing '+list.map(r=>r.drug+' '+r.authority+' '+r.date.slice(0,4)).join(' and ');
   $('#rg-pair-csv').onclick=()=>exportRows(list,'comparison');
 }
 first.onchange=second.onchange=()=>show(first.value,second.value);
 $$('[data-rg-pair]').forEach((btn,i)=>btn.onclick=()=>show(pairs[i][1],pairs[i][2]));
 $('#rg-print').onclick=()=>window.print();
 function find(){
  const results=records.filter(r=>(!area.value||r.area===area.value)&&matches(Object.values(r).join(' '),q.value)).sort((a,b)=>b.date.localeCompare(a.date));
  $('#rg-count').textContent=results.length+' of '+records.length+' records';
  $('#rg-results-csv').disabled=!results.length;
  $('#rg-results-csv').onclick=()=>exportRows(results,'records');
  $('#rg-results').innerHTML=results.length?results.map(r=>`<button type="button" class="rg-entry" data-rg-open="${r.id}">
    <span>${fmt(r.date)}<small>${r.area}</small></span><span><strong>${r.drug}</strong><small>${r.action}</small></span><span>${r.topic}</span>${icon('arrow')}
  </button>`).join(''):'<p>No records match. Try a different term or reset the filters.</p>';
  $$('[data-rg-open]').forEach(btn=>btn.onclick=()=>{
    const id=btn.dataset.rgOpen;
    show(id,id===second.value?first.value:second.value);
    $('#rg-compare').focus({preventScroll:true});$('#rg-compare').scrollIntoView();
  });
 }
 q.oninput=find;area.onchange=find;
 $('#rg-reset').onclick=()=>{q.value='';area.value='';find();q.focus()};
 show(pairs[0][1],pairs[0][2]);find();
}
