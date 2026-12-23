'use strict';

// No requests on render or filter change. A reader can run the prepared search
// at a source, or explicitly request a short preview from Europe PMC.
function renderLiterature(out){
 const topics=[
  ['All ALS and MND research',[],[]],
  ['Natural history and registries',['natural history','registry','registries','observational cohort','longitudinal cohort'],['Natural history']],
  ['Health records and real world evidence',['electronic health records','electronic medical records','real world evidence','real world data','FHIR','claims data'],['Health records']],
  ['Harmonization and data standards',['harmonization','harmonisation','common data model','OMOP','CDISC','phenopackets'],['Data harmonization']],
  ['Speech, movement and digital measures',['digital biomarker','wearable','accelerometry','speech analysis','remote monitoring','digital endpoint'],['Digital measures']],
  ['Biomarkers and neurofilaments',['neurofilament','NfL','biomarker','proteomics','metabolomics'],['Biomarkers']],
  ['Risk factors, geography and exposures',['environmental exposure','risk factors','geospatial','social determinants','residential history','exposome'],['Risk factors']],
  ['Genetics and ALS heterogeneity',['C9orf72','SOD1','FUS','TARDBP','genetic heterogeneity','repeat expansion'],[]],
  ['Cognition, behavior and ALS-FTD',['frontotemporal dementia','cognitive impairment','behavioral impairment','behavioural impairment','ALS-FTD','ECAS'],[]],
  ['Respiratory outcomes',['forced vital capacity','slow vital capacity','noninvasive ventilation','respiratory decline'],[]],
  ['Trial design and external comparators',['external control','historical control','target trial emulation','platform trial','synthetic control'],[]],
  ['Functional outcomes and progression',['ALSFRS-R','functional decline','rate of progression','functional rating scale'],[]]
 ];
 const diseases=['amyotrophic lateral sclerosis','motor neuron disease','motor neurone disease'];
 const now=new Date().getFullYear();
 const years=init=>Array.from({length:now-1949},(_,i)=>`<option ${now-i===init?'selected':''}>${now-i}</option>`).join('');
 out.innerHTML=`<section class="lit" aria-labelledby="lit-heading">
  <h2 id="lit-heading">Literature and trial records</h2>
  <p class="measure">Choose a topic and a range of years. Compare work featured by ALS TDI with published studies and trial registrations.</p>
  <div class="row">${link("scoping-review","Plan a scoping review")}${link("regulatory","Review regulatory decisions")}</div>
  <div class="lit-options">
   <label>Research topic<select id="lit-topic">${topics.map(([name],i)=>`<option value="${i}">${safe(name)}</option>`).join('')}</select></label>
   <label>From<select id="lit-start">${years(now-4)}</select></label>
   <label>Through<select id="lit-end">${years(now)}</select></label>
  </div>
  <div id="lit-valid" role="status"></div>
  <div id="lit-results"></div>
 </section>`;
 const box=out.querySelector('.lit'),get=id=>box.querySelector('#lit-'+id);
 let pending;
 const ext=(url,label)=>`<a class="textlink" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(label)} ${icon('up',16)}</a>`;
 const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/\breal[-‐‑–—]world\b/gi,m=>m.replace(/[-‐‑–—]/,' '));
 const citation=(url,title,meta)=>`<li><a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(clean(title))} ${icon('up',15)}</a><small>${safe(clean(meta.filter(Boolean).join(' · ')))}</small></li>`;
 const quoted=(terms,kind)=>'('+terms.map(t=>kind==='pubmed'?`"${t}"[tiab]`:kind==='epmc'?`TITLE_ABS:"${t}"`:`"${t}"`).join(' OR ')+')';
 function update(){
  pending?.abort();
  const n=Number(get('topic').value),[title,terms,local]=topics[n];
  const a=Number(get('start').value),b=Number(get('end').value);
  get('results').replaceChildren();
  get('valid').textContent=a>b?'The first year must be earlier than or equal to the last year.':'';
  if(a>b)return;
  const base=kind=>quoted(diseases,kind)+(terms.length?' AND '+quoted(terms,kind):'');
  const pm=base('pubmed')+` AND ${a}:${b}[dp]`;
  const ep=base('epmc')+` AND FIRST_PDATE:[${a}-01-01 TO ${b}-12-31]`;
  const trial=(terms.length?quoted(terms,'trial')+' AND ':'')+`AREA[StudyFirstPostDate]RANGE[01/01/${a}, 12/31/${b}]`;
  const cond=quoted(diseases,'trial');
  const targets=[
   ['PubMed','https://pubmed.ncbi.nlm.nih.gov/?'+new URLSearchParams({term:pm,sort:'date'}),pm],
   ['Europe PMC','https://europepmc.org/search?'+new URLSearchParams({query:ep}),ep],
   ['ClinicalTrials.gov','https://clinicaltrials.gov/search?'+new URLSearchParams({cond,term:trial}),'Condition · '+cond+'\nOther terms · '+trial]
  ];
  const localHits=D.papers.filter(p=>Number(p.year)>=a&&Number(p.year)<=b&&(!n||local.includes(p.topic)));
  const localLinks=localHits.map(p=>citation(p.url,p.title,[p.year,p.kind,p.venue,p.authors]));
  get('results').innerHTML=`
   <div class="lit-external">
    <div class="row">${targets.map(([name,href])=>ext(href,name)).join('')}</div>
    <p class="small">Links open in a new tab. Publications use publication year. Trial records use the year first posted, regardless of recruitment status. Compare the protocol, eligibility criteria and outcomes before using a study as a comparator.</p>
    <details><summary>Review and save the search strategy</summary>
     <p class="small">These starter searches use full disease names to reduce ambiguous acronym matches. Articles mentioning only an abbreviation may be missed. Review synonyms and indexing before a systematic review.</p>
     ${targets.map(([name,,query])=>`<strong>${name}</strong><code>${safe(query)}</code>`).join('')}
     <button class="textlink" id="lit-save">${icon('download',17)} Save searches (TXT)</button>
    </details>
   </div>
   <div class="lit-pane">
    <h3>Recent records from Europe PMC</h3>
    <p class="small">Load up to six recent matches for the selected years. This sends the search terms and dates to Europe PMC. Results may include preprints and have not been reviewed by ALS TDI.</p>
    <button id="lit-load" class="button alt">${icon('search',17)} Search Europe PMC here</button>
    <div id="lit-live" aria-live="polite" aria-atomic="true"></div>
   </div>
   <div class="lit-pane">
    <h3>From the ALS TDI collection</h3>
    <p class="small" role="status">${localHits.length?`${localHits.length} ${localHits.length===1?'item':'items'} matched by collection topic and year. This selection includes research and presentations.`:'No items in the local collection match this topic and year range. Try a broader topic or run a database search above.'}</p>
    ${localLinks.length?`<ul>${localLinks.slice(0,4).join('')}</ul>`:''}
    ${localLinks.length>4?`<details><summary>Show ${localLinks.length-4} more</summary><ul>${localLinks.slice(4).join('')}</ul></details>`:''}
    ${link('select-publications','Browse the full collection')}
   </div>`;
  get('save').onclick=()=>download('ALS-literature-searches.txt',[
   'ALS TDI · Literature and trial searches',title,a+' through '+b,'Prepared '+new Date().toISOString().slice(0,10)+' UTC',
   'Publication year for articles. Study first posted year for trial records. Record search dates and results separately.',
   ...targets.map(([name,href,query])=>[name,query,href].join('\n'))
  ].join('\n\n'));
  if(inBook){
   get('load').closest('.lit-pane').innerHTML='<h3>Working offline</h3><p class="small">Save the search strategy now and open the database links when connected. You can filter the ALS TDI collection here.</p>';
   return
  }
  get('load').onclick=async()=>{
   const live=get('live'),button=get('load'),request=new AbortController();
   pending=request;
   button.disabled=true;
   live.textContent='Searching Europe PMC…';
   const timer=setTimeout(()=>request.abort(),10000);
   try{
    const params=new URLSearchParams({query:ep+' sort_date:y',format:'json',pageSize:'6',resultType:'lite'});
    const response=await fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+params,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('Search unavailable');
    const data=await response.json(),records=data?.resultList?.result;
    if(!Array.isArray(records))throw Error('Missing results');
    const recent=records.filter(x=>x&&x.title&&/^[A-Z0-9]+$/.test(x.source)&&/^[A-Za-z0-9._-]+$/.test(x.id)).slice(0,6);
    if(!recent.length&&Number(data.hitCount)!==0)throw Error('Incomplete response');
    live.innerHTML=recent.length?`<ul>${recent.map(x=>citation('https://europepmc.org/abstract/'+encodeURIComponent(x.source)+'/'+encodeURIComponent(x.id),x.title,[x.firstPublicationDate||x.pubYear,x.source==='PPR'?'Preprint':x.journalTitle,x.authorString?x.authorString.split(',')[0]+(x.authorString.includes(',')?' et al.':''):''])).join('')}</ul>${ext(targets[1][1],'See all matches in Europe PMC')}`:'No records matched. Broaden the date range or change the topic.';
   }catch{
    live.innerHTML=`<p>The live preview is unavailable. The ALS TDI collection and downloadable search strategy still work. ${ext(targets[1][1],'Open the search in Europe PMC')}</p>`
   }finally{
    clearTimeout(timer);button.disabled=false;
    if(pending===request)pending=null
   }
  }
 }
 box.querySelectorAll('select').forEach(s=>s.onchange=update);
 update()
}
