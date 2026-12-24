'use strict';

function renderTimeline(out){
  const records=D.milestones, topics=uniq(records.map(r=>r[1]));
  out.innerHTML=`<section class="av av-timeline">
    <h2>Milestones in ALS research</h2>
    <p class="measure">Trace selected changes in ALS measurement, data sharing and study methods. Each entry links to the original publication or announcement and a related resource in the network.</p>
    <div class="buttons" role="group" aria-label="Filter timeline by topic">
      ${['All topics',...topics].map((name,i)=>`<button type="button" data-topic="${i}" aria-pressed="${!i}">${safe(name)}</button>`).join('')}
    </div>
    <div class="av-actions">
      <span class="av-count" role="status"></span>
      <select aria-label="Jump to a year" class="av-jump"></select>
      <button type="button" class="textlink av-csv">${icon('download',16)} Download timeline (CSV)</button>
    </div>
    <div class="av-years"></div></section>`;
  const find=q=>out.querySelector(q),jump=find('.av-jump');
  const draw=i=>{
    const shown=records.filter(r=>!i||r[1]===topics[i-1]),years=uniq(shown.map(r=>r[0])).sort((a,b)=>a-b);
    out.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.topic)===i));
    find('.av-count').textContent=shown.length+' of '+records.length+' milestones';
    jump.innerHTML='<option value="">Jump to year</option>'+years.map(y=>`<option>${safe(y)}</option>`).join('');
    find('.av-years').innerHTML=years.map(y=>`<section class="av-year" id="av-year-${safe(y)}">
      <h3 tabindex="-1">${safe(y)}</h3><div>${shown.filter(r=>r[0]===y).map(([,topic,title,desc,id,src])=>{
        const profile=D.ecosystem.find(r=>r.id===id);
        return `<article><span class="av-topic">${safe(topic)}</span><h4>${safe(title)}</h4><p>${safe(desc)}</p>
          <div class="row">${profile?link('#resource-'+id,profile.name):''}${link(src,'Original source')}</div></article>`
      }).join('')}</div></section>`).join('');
    find('.av-csv').onclick=()=>csv('ALS-research-timeline.csv',[['Year','Topic','Milestone','Research context','Network resource','Source'],...shown.map(([y,topic,title,desc,id,src])=>[y,topic,title,desc,D.ecosystem.find(r=>r.id===id)?.name||'',src])]);
  };
  jump.onchange=()=>{
    if(!jump.value)return;
    const h=find('#av-year-'+jump.value+' h3');h.focus({preventScroll:true});h.scrollIntoView({block:'start'});jump.selectedIndex=0
  };
  out.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>draw(Number(b.dataset.topic)));
  draw(0);
}

function renderOpportunities(out){
  const guides=[
    ['Meetings','Explore conference abstracts','Look for ALS studies that use the same measure or data source. Check the dates, the cohort definition and how many people contributed follow-up data. Look for a later paper with fuller methods.'],
    ['Journals','Compare published methods','Choose two papers on the same ALS outcome. Compare how the authors defined baseline, accounted for missing visits and reported uncertainty.']
  ];
  const leads=D.ecosystem.filter(r=>guides.some(g=>g[0]===r.category));
  const prompts={
    'aan-annual':'Review prior motor neuron disease presentations for clinical outcomes and progression measures.',
    'mda-conference':'Compare published abstracts on ALS biomarkers, digital measures and neuromuscular cohorts.',
    'alstdi-summit':'Review the research highlights to identify ongoing questions and related ALS TDI projects.',
    'als-canada-forum':'Compare the meeting tracks with the scientific question and the investigator’s career stage.',
    'amia-symposium':'Look for informatics evaluations of clinical data quality, cohort identification and NLP.',
    'ispor-annual':'Compare how authors define treatment groups and account for missing outcomes.',
    'ohdsi-symposium':'Compare cohort definitions, vocabulary mapping and reproducible network studies.',
    'ismb':'Review computational approaches to linking molecular measurements with clinical phenotypes.',
    'sfn':'Look for mechanistic work that could help interpret observed biomarker patterns.',
    'wms-congress':'Review neuromuscular outcomes and assess whether findings apply to an ALS cohort.',
    'target-als-meeting':'Review examples of research using shared ALS specimens and linked clinical data.',
    'icnmd':'Compare disease definitions and outcome measures across neuromuscular studies.',
    'ean-congress':'Look for European registry methods and descriptions of care across countries.',
    'ashg':'Review genetic subgroup definitions and approaches to reporting variant interpretation.',
    'amia-summit':'Find research on informatics infrastructure, clinical data extraction and translational methods.',
    'ispor-europe':'Compare how European health systems capture follow-up visits and outcomes.',
    'ga4gh-connect':'Look for updates on genomic data access, phenotype exchange and responsible data sharing.',
    'mnd-australia-symposium':'Use this archived report to identify regional research topics. Confirm future meetings separately.',
    'j-als-ftd':'Compare ALS-specific outcome definitions and approaches to reporting cognitive or behavioral change.',
    'j-jnnp':'Look for cohort studies linking neurology, cognition and functional change.',
    'j-lancet-neurol':'Assess the relevance of the study question to a broad clinical neurology audience.',
    'j-brain':'Compare studies connecting clinical phenotypes with biological mechanisms.',
    'j-annals':'Look for translational neurology papers with comparable clinical and biomarker evidence.',
    'j-muscle-nerve':'Compare studies using respiratory, electrophysiological and neuromuscular measures.',
    'j-neurology':'Review examples of clinical epidemiology and longitudinal neurological outcomes.',
    'j-jnd':'Compare MND study designs with other neuromuscular disease cohorts.',
    'j-jamia':'Check whether the informatics method is evaluated across sites or data sources.',
    'j-jbi':'Assess whether the method offers a transferable contribution beyond this ALS application.',
    'j-sci-data':'Review data description, technical validation and access documentation for comparable resources.',
    'j-plos-dh':'Compare evaluations of digital speech or movement measures across devices and settings.',
    'j-ojrd':'Look for rare disease registry methods and evidence on representativeness.',
    'j-pds':'Compare approaches to defining medication exposure, confounding and follow-up.',
    'j-value-health':'Look for studies of health economics, measurement and outcomes research.'
  };
  const description=r=>prompts[r.id]||r.use||r.description||r.topics.join(' · ');
  const saved=new Set();
  out.innerHTML=`<section class="av av-opps"><h2>Meetings & journals</h2>
    <p class="measure">Find examples of ALS/MND data analysis in journal articles, posters and talks. Some meetings have already taken place. Check the original source for the program or abstract archive.</p>
    <div class="buttons" role="group" aria-label="Resource type">${guides.map(([name],i)=>`<button type="button" data-kind="${i}" aria-pressed="${!i}">${name} (${leads.filter(r=>r.category===name).length})</button>`).join('')}</div>
    <div class="av-guide"></div>
    <div class="av-fields">
      <label class="field">${icon('search',18)}<input class="av-query" type="search" placeholder="Search this category" aria-label="Search this category"></label>
      <select class="av-region" aria-label="Filter by region"></select>
      <button type="button" class="clear av-reset">Reset filters</button>
    </div>
    <div class="av-actions"><span class="av-count" role="status"></span>
      <button type="button" class="textlink av-save">${icon('download',16)} Download shortlist (CSV)</button>
      <button type="button" class="textlink av-csv">${icon('download',16)} Export results (CSV)</button>
    </div>
    <p class="small">Save meetings and journals in one shortlist. Download the list before leaving this view.</p>
    <div class="av-grid"></div></section>`;
  const find=q=>out.querySelector(q),q=find('.av-query'),region=find('.av-region'),save=find('.av-save');
  let group=[], shown=[];
  const exportList=(rows,name)=>csv('ALS-'+name+'.csv',[['Type','Name','Region','What to look for','Source','Study population','Outcome definition','Notes'],...rows.map(r=>[r.category,r.name,r.region,description(r),r.url,'','',''])]);
  const count=()=>{
    find('.av-count').textContent=shown.length+' of '+group.length+' results · '+saved.size+' shortlisted';
    save.disabled=!saved.size;find('.av-csv').disabled=!shown.length;
  };
  function refresh(){
    shown=group.filter(r=>(!region.value||r.region===region.value)&&matches([r.name,r.id,r.region,(r.topics||[]).join(' '),description(r)].join(' '),q.value));
    find('.av-grid').innerHTML=shown.map(r=>`<article>
      <span class="av-topic">${safe(r.region)}</span>
      <h3><a href="#resource-${safe(r.id)}">${safe(r.name)}</a></h3><p>${safe(description(r))}</p>
      <div class="row">${link(r.url,'Original source')}<label><input type="checkbox" value="${safe(r.id)}" ${saved.has(r.id)?'checked':''}> Shortlist<span class="sr"> ${safe(r.name)}</span></label></div>
    </article>`).join('')||'<p class="notice">No matching leads. Try a shorter term or reset the filters.</p>';
    count();
  }
  function choose(i){
    const [category,title,body]=guides[i];
    group=leads.filter(r=>r.category===category);
    out.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.kind)===i));
    find('.av-guide').innerHTML=`<div><h3>${title}</h3><p>${body}</p></div>`;
    region.innerHTML='<option value="">All regions</option>'+uniq(group.map(r=>r.region)).sort().map(n=>`<option>${safe(n)}</option>`).join('');
    q.value='';refresh()
  }
  q.oninput=region.onchange=refresh;
  find('.av-reset').onclick=()=>{q.value='';region.selectedIndex=0;refresh();q.focus()};
  find('.av-grid').onchange=e=>{const b=e.target;if(b.checked)saved.add(b.value);else saved.delete(b.value);count()};
  find('.av-csv').onclick=()=>exportList(shown,'venue-results');
  save.onclick=()=>exportList(leads.filter(r=>saved.has(r.id)),'shortlist');
  out.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>choose(Number(b.dataset.kind)));
  choose(0);
}
