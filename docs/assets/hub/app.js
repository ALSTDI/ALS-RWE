'use strict';
const D=window.HUB, $=(s,base=document)=>base.querySelector(s), $$=(s,base=document)=>[...base.querySelectorAll(s)];
const root=document.documentElement.dataset.root, route=document.documentElement.dataset.route.replace(/\/$/,'');
const train='free-rwe-resources/train-the-trainer', commons='https://www.als.net/arc/data-commons/', forge='https://alstdi.github.io/RegistryForgeALS/', contact='mailto:dboyce@als.net';
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uniq=l=>Array.from(new Set(l));
const inBook=!!window.alsBook;
const url=p=>/^(https?:|mailto:|#|\?page=|\.\.?\/)/.test(p)?p:inBook?'?page='+p:root+(p?p+'/':'');
const queryUrl=(p,value)=>url(p)+(inBook?'&':'?')+'q='+encodeURIComponent(value);
const assetUrl=path=>inBook?window.alsBook.asset('assets/'+path):root+'assets/'+path;
// Exports should point to public resources even when generated from a local file.
function publicUrl(path){
 const u=new URL(path,location.href);
 if(!inBook||!u.searchParams.has('page'))return u.href;
 const page=u.searchParams.get('page');
 u.searchParams.delete('page');
 return 'https://alstdi.github.io/ALS-RWE/'+(page?page+'/':'')+u.search+u.hash
}
const researchLabel='Research & publications';
const nav=[['','Home'],['research',researchLabel],['tools','Tools & data'],['ecosystem','ALS/MND ecosystem'],['training','Training']];
const shapes={
 arrow:'M4 12h16m-6-6 6 6-6 6',up:'M5 19 19 5M6 5h13v13',back:'M20 12H4m6 6-6-6 6-6',
 cap:'m2 9 10-5 10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v8',
 data:'M4 6c0-4.8 16-4.8 16 0S4 10.8 4 6Zm0 0v12c0 4.8 16 4.8 16 0V6M4 12c0 4.8 16 4.8 16 0',
 paper:'M6 2h9l5 5v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM14 2v6h6M9 12h7m-7 4h5M9 8h1',
 book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 net:'M9 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM1 18a3 3 0 1 0 6 0 3 3 0 0 0-6 0Zm16 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM7 18h10M6 15l5-7m2 0 5 7',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
 menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M5 19 19 5',check:'m4 12 5 5L20 6',down:'m6 9 6 6 6-6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2',
 scope:'m10 2 5 3-5 9-5-3 5-9Zm-4 9-1 2 3 2 1-2M3 22h18M3 18h10m2-11a7 7 0 0 1 0 14',
 pulse:'M2 12h5l3-8 4 16 3-8h5',map:'m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3V6Zm7-3v15m6-12v15',
 list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 download:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 plus:'M5 12h14M12 5v14',flask:'M8 3h8M10 3v7l-7 10q0 1 1 1h16q1 0 1-1l-7-10V3M7 15h10',
 chart:'M3 3v18h18M8 16v-4m5 4V5m5 11V9',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM9 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
};
function icon(n,size=19){return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[n]}"/></svg>`}
function link(p,label,cls='textlink',ic='arrow'){return `<a class="${cls}" href="${safe(url(p))}">${safe(label)}${ic?icon(p.startsWith('https:')?'up':ic,17):''}</a>`}
const button=(p,t,alt=false)=>link(p,t,'button'+(alt?' alt':''));
const logo=`<a class="logo" aria-label="ALS Therapy Development Institute, Real World Evidence home" href="${url('')}"><img src="${assetUrl('ALSTDI-logo-stacked-color.png')}" alt="ALS Therapy Development Institute" width="88" height="68"></a>`;
const group=p=>p.startsWith(train)||p.startsWith('training')||[
 'glossary','free-rwe-resources','stardustt-approach','teaching','cohort-discovery','offline','case-study',
 'sql-lab','cohort-lab','case-lab','worksheets','planner','readiness','data-guide','trial-data','pilot',
 'file-lab','signal-lab','scoping-review'].includes(p)?'training':
 ['ga4gh','als-tdi-omop-data-set','omop-2026-refresh','regulatory','cdisc','guid'].includes(p)?'tools':
 ['mapping','risk-factors-vs-population','about','select-publications'].includes(p)?'research':p;
function frame(){
 $('#head').innerHTML=`<div class="wrap bar">${logo}
 <div class="headtools"><button class="search" aria-label="Search site" aria-haspopup="dialog">${icon('search',21)}<span>Search</span></button>
 <button class="menu" aria-label="Menu" aria-controls="nav" aria-expanded="false">${icon('menu',25)}</button><a class="train-mobile" href="${url('training')}" ${group(route)==='training'?'aria-current="true"':''}>${icon('cap',18)}Training</a></div><nav id="nav" aria-label="Main">${nav.map(([p,l])=>`<a href="${url(p)}" ${p==='training'?'class="train-tab"':''} ${group(route)===p?'aria-current="'+(route===p?'page':'true')+'"':''}>${p==='training'?icon('cap',20):''}${l}</a>`).join('')}</nav></div>`;
 $('#foot').innerHTML=`<div class="wrap"><div class="footgrid"><div>${logo}<p>Real world evidence resources from the ALS Therapy Development Institute, a nonprofit biotech dedicated to ending ALS.</p></div><div><strong>Explore</strong>${nav.slice(1).map(([p,l])=>link(p,l,'',false)).join('')}</div><div><strong>Quick links</strong>${[['ga4gh','ARC data dictionary'],['glossary','Glossary & FAQs'],['worksheets','Template library'],['teaching','For instructors'],['offline','Offline edition'],['site-map','Site directory'],['about','Team & citation']].map(([p,l])=>link(p,l,'',false)).join('')}</div><div><strong>Research contacts</strong>${link(commons,'Request ARC data access','')}${link('https://www.als.net/','ALS TDI','')}${link(contact,'dboyce@als.net','',false)}</div></div>
 <div class="credit">This work was supported in part by the Centers for Disease Control and Prevention, grant R01-TS000341. <span>Research and education only. This site does not provide medical advice.</span></div></div>`;
 const menu=$('.menu');
 function toggle(show){menu.setAttribute('aria-expanded',show);menu.innerHTML=icon(show?'close':'menu',25);$('#nav').classList.toggle('open',show)}
 // Keep the header actions in keyboard order when the navigation collapses.
 const compact=matchMedia('(max-width:1000px)'),search=$('.search');
 function positionControls(){
  toggle(false);
  if(compact.matches)menu.before(search)
  else $('.train-tab').before(search)
 }
 positionControls();
 compact.addEventListener('change',positionControls);
 menu.onclick=()=>toggle(!$('#nav').classList.contains('open'));
 document.addEventListener('click',e=>{if(!e.composedPath().includes($('#head')))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggle(false);menu.focus()}});
}
function intro(label,title,desc,extra='',parent=''){
 return `<section class="mast"><div class="wrap"><div class="crumb">${link('','Home','',false)}<span>/</span>${parent?link(parent,label,'',false):safe(label)}</div><h1>${safe(title)}</h1><p class="lead">${safe(desc)}</p>${extra}</div></section>`
}
const section=(t,p='',l='')=>`<div class="sectionhead"><h2>${t}</h2>${p?link(p,l):''}</div>`;
function card(p,ic,t,d){return `<a class="card" href="${safe(url(p))}"><div><span class="tile">${icon(ic,27)}</span>${icon(p.startsWith('http')?'up':'arrow',21)}</div><h3>${safe(t)}</h3><p>${safe(d)}</p></a>`}
function cards(items,n=3){return `<div class="cards cols${n}">${items.map(a=>card(...a)).join('')}</div>`}
const menuItems=[
 ['research','book',researchLabel,'Explore ALS TDI projects, journal articles, preprints, posters and talks.'],
 ['tools','data','Tools & data','Request ARC data access, cite the study and explore research tools.'],
 ['ecosystem','net','ALS/MND ecosystem','Find registries, research networks and data platforms worldwide.'],
 ['training','cap','Training','Take ALS lessons and explore interactive labs using synthetic data only.']
];
const work=[
 ['ga4gh','data','The ALS Research Collaborative','The ARC natural history study brings together surveys, movement and voice recordings, biological samples and health records. Explore which measures are available for research.'],
 [forge,'code','Registry Forge','Our open-source pipeline organizes participant-shared medical records for review and creates OMOP tables and GA4GH Phenopackets.'],
 ['als-tdi-omop-data-set','list','Harmonizing ALS data','See how ALS TDI maps registry and laboratory data to OMOP, including work with Answer ALS and the Critical Path Institute.'],
 ['mapping','map','Geography and access to care','Explore travel to specialty care, environmental context and the work of ALS TDI and GeoALS.'],
 ['https://pubmed.ncbi.nlm.nih.gov/39707523/','pulse','Digital measures of function','Read how researchers studied upper limb movement using wearable accelerometers during daily life.'],
 ['https://www.mdaconference.org/abstract-library/a-large-real-world-study-of-serum-nfl-from-people-with-als-enrolled-in-the-arc-study/','flask','Biomarkers in blood','See how the ARC team compared neurofilament light measurements across platforms and followed individual participants over time.']
];
const paths=[
 ['New to real world evidence','What can we learn from a medical record?', 'Follow a prescription from a clinician’s order to a pharmacy fill and the first reported dose. Learn which questions each record can answer.',[['training/evidence','Begin lesson 1'],['glossary','Look up a term'],['case-study','See a worked case']]],
 ['Researchers','Can the data answer my research question?', 'Find ARC variables, check the release you need and plan how to link data across studies.',[['tools','Request ARC access'],['ga4gh','Find ARC variables'],['guid','Plan record linkage'],['cdisc','Map trial data'],['als-tdi-omop-data-set','Review the OMOP release']]],
 ['Educators','How can I teach this to my team?', 'Lead a case discussion, download instructor slides and check how learners interpret a changing denominator.',[['teaching','Open the teaching guide'],[train+'/slides','Get the slides'],['worksheets','Use a worksheet'],['offline','Offline teaching edition']]]
];
function rolePanel(){
 return `<div class="roles"><div class="buttons" role="tablist" aria-label="Find your starting point">${paths.map(([label],i)=>`<button role="tab" id="path-${i}" data-path="${i}" aria-controls="pathPanel" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${label}</button>`).join('')}</div><div id="pathPanel" role="tabpanel" tabindex="0" aria-labelledby="path-0"></div></div>`
}
function roleEvents(){
 const tabs=$$('[data-path]'),panel=$('#pathPanel');
 function show(i){
  const [,title,body,links]=paths[i];
  tabs.forEach((b,n)=>{b.setAttribute('aria-selected',n===i);b.tabIndex=n===i?0:-1});
  panel.setAttribute('aria-labelledby',tabs[i].id);
  panel.innerHTML=`<h3>${title}</h3><p>${body}</p><div class="row">${links.map(l=>link(...l)).join('')}</div>`
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>show(i);
  b.onkeydown=e=>{
   const n=({ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[e.key];
   if(n===undefined)return;
   e.preventDefault();show(n);tabs[n].focus()
  }
 });
 show(0)
}
function home(){
 return `<section class="hero"><div class="wrap"><div class="herobody"><div class="kicker">ALS TDI Research Hub</div>
 <h1>Real world evidence<br><span>in ALS research</span></h1>
 <p>Explore how the ALS Therapy Development Institute uses health records, participant reports and digital measures to understand how ALS progresses.</p>
 <div class="row">${button('training','Start learning')}${button('research','Explore our research',true)}</div></div></div></section>
 <div class="wrap home-geo">${geoFeature()}</div>
 <section class="wrap block">${section('Explore the hub','site-map','View all resources')}${cards(menuItems,4)}</section>
 <section class="tint"><div class="wrap block">${section('Find your starting point')}${rolePanel()}</div></section>
 <section class="wrap block">${section('Featured research',url('research')+'#publications','All publications')}${D.papers.slice(0,2).map(p=>paper(p)).join('')}</section>
 <section class="wrap callout"><div><div class="kicker">ALS Research Collaborative</div><h2>Which ARC data fit your study?</h2><p>Compare the survey and OMOP data dictionaries, check the available measures and learn how researchers can request access.</p></div>${button('ga4gh','Explore ARC data')}</section>`
}
function research(){
 return intro(researchLabel,researchLabel,'Our teams study how amyotrophic lateral sclerosis (ALS) changes between clinic visits. We compare participant reports with health records, digital measures and laboratory results.',`<div class="row">${link('#publications','Browse publications','button','down')}${link('about','Meet the team')}${link('regulatory','Regulatory precedents')}${link(contact,'Contact the research team')}</div>`)+
 `<div class="wrap block"><h2>What we’re working on</h2>${cards(work)}<div class="spacer"></div>${geoFeature()}
 <section id="publications" aria-labelledby="pub-heading"><h2 id="pub-heading">Publications &amp; presentations</h2>
 <p class="measure">${pubDescription}</p>${pubLinks}${publicationList()}</section>
 <div class="notice"><h3>Work with us</h3><p>For a collaboration, share your question, population and the measures you need. Please leave out personal health information.</p>${link(contact,'Email dboyce@als.net')}</div></div>`
}
function paper(p){
 const action=p.kind==='Poster'?(p.url.includes('news/')?'Read recap':'Read abstract'):p.kind==='Presentation'?(p.url.includes('youtube')?'Watch talk':'Read transcript'):p.kind==='Preprint'?'Read preprint':'Read article';
 return `<article class="paper"><div class="meta"><span>${p.kind}</span> ${p.year}</div><div><h3><a href="${safe(p.url)}">${safe(p.title)}</a></h3><div class="by">${safe(p.authors)} · ${safe(p.venue)}</div><p>${safe(p.summary)}</p></div>${link(p.url,action)}</article>`
}
function filterbar(prompt,selects=[],exp=''){
 return `<div class="filters"><label class="field">${icon('search',20)}<input id="q" aria-label="${prompt}" type="search" placeholder="${prompt}"></label>${selects.map(([name,values],i)=>`<select id="sel${i}" aria-label="${name}"><option value="">${name}</option>${values.map(v=>`<option>${safe(v)}</option>`).join('')}</select>`).join('')}<button class="clear" id="clear">Reset</button></div>
 <div class="sectionhead resultbar"><span id="count" aria-live="polite"></span>${exp?`<button class="textlink" id="export">${icon('download',17)} ${exp}</button>`:''}</div><div id="results"></div>`
}
function download(name,s,type='text/plain'){const a=document.createElement('a'),uri=URL.createObjectURL(new Blob([s],{type}));a.href=uri;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),5000)}
function csv(name,rows){download(name,'\ufeff'+rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8')}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const matches=(r,q)=>q.trim().toLowerCase().split(/\s+/).every(k=>norm(r).includes(norm(k)));
function bindFilter(data,fields,render,noun,exporter,onupdate){
 const q=$('#q'),sels=$$('.filters select'),res=$('#results');
 const redraw=()=>{let list=data.filter(o=>matches(Object.values(o).join(' '),q.value)&&sels.every((el,i)=>!el.value||o[fields[i]]===el.value));
 $('#count').textContent=`${list.length} of ${data.length} ${noun}`;
 res.innerHTML=list.length?render(list):'<p class="notice">No matches. Try a shorter term or reset your filters.</p>';
 if(exporter){$('#export').disabled=!list.length;$('#export').onclick=()=>exporter(list)}if(onupdate)onupdate(list)};
 q.oninput=redraw;sels.forEach(s=>s.onchange=redraw);$('#clear').onclick=()=>{q.value='';sels.forEach(s=>s.selectedIndex=0);redraw();q.focus()};redraw();
}
const pubDescription='Selected journal articles, preprints, posters and talks from ALS TDI investigators and collaborators. Preprints have not completed peer review.';
const pubLinks=`<div class="row">${link('https://www.als.net/als-research/publications/','All ALS TDI publications')}${link('stardustt-approach','STARDUSTT white paper')}${link('scoping-review','Plan a scoping review')}</div>`;
function publicationList(){
 return `${filterbar('Search titles, authors or journals',[['All formats',uniq(D.papers.map(p=>p.kind))],['All topics',uniq(D.papers.map(p=>p.topic))]],'Export citations (CSV)')}<div class="row space">${link('https://scholar.google.com/citations?hl=en&user=GNWikhkAAAAJ','Danielle Boyce on Google Scholar')}${link('https://scholar.google.com/citations?user=c6s1O5IAAAAJ&hl=en','Fernando Vieira on Google Scholar')}</div>`
}
function publications(){
 return intro(researchLabel,'Publications & presentations',pubDescription,pubLinks,'research')+
 `<div class="wrap block">${publicationList()}</div>`
}
function pubEvents(){bindFilter(D.papers,['kind','topic'],a=>a.map(paper).join(''),'works',a=>csv('ALS-TDI-publications.csv',[Object.keys(a[0]),...a.map(p=>Object.values(p))]))}

const progressKey='alsrwe.learn.1';
let done=[];
try{done=JSON.parse(localStorage.getItem(progressKey)||'[]').filter(id=>D.lessons.some(x=>x.id===id))}catch{}
function saveProgress(){try{localStorage.setItem(progressKey,JSON.stringify(done))}catch{if($('#status'))$('#status').textContent+=' Progress could not be saved on this device.'}}
const lessonUrl=l=>'training/'+l.id;
const instructorLinks=[['cohort-discovery','Cohort Discovery'],[train,'OHDSI course'],[train+'/syllabus','Syllabus'],[train+'/feasibility-first','Feasibility First'],[train+'/slides','Slide decks & kits'],[train+'/resources','Notebooks & downloads'],['teaching','Teaching guide'],['offline','Offline teaching edition']];
const rowLinks=links=>`<div class="row">${links.map(a=>link(...a)).join('')}</div>`;
const anchoredLink=(p,t)=>`<a class="textlink" href="${safe(p)}">${safe(t)} ${icon('arrow',16)}</a>`;
const minEc=(anchor,t)=>anchoredLink(url('ecosystem')+'#'+anchor,t);
const filesFor={'access-review':'voice','site-audit':'respiratory','breathing':'respiratory','trial-reuse':'trial','digital':'movement','genetics':'genetics','schema-checks':'functional','social-context':'residential','exposures':'residential','function':'functional','linkage':'clinical','harmonization':'clinical'};
const worksheetFor={'evidence':'protocol','priorities':'outcome','sources':'request','timeline':'protocol','phenotype':'validation','cognition':'nlp','function':'followup','breathing':'pilot','capture':'files','harmonization':'mapping','linkage':'linkage','genetics':'schema','digital':'files','exposures':'sdoh','follow-up':'followup','comparisons':'comparison','communication':'summary','access-review':'amendment','site-audit':'multisite','note-validation':'nlp','trial-reuse':'cdisc','social-context':'sdoh','schema-checks':'schema','model-validation':'model','implementation':'implementation','capstone':'methods'};
function training(){
 const current=D.lessons.find(l=>!done.includes(l.id));
 return intro('Training','Real world evidence training for ALS','Follow a question from a clinic record to a study result. Each lesson includes a worked example, a practice task, a knowledge check and sources. You only need a web browser.',`<div class="row">${button(current?lessonUrl(current):'training/capstone',current?(done.length?'Continue learning':'Start lesson 1'):'Review capstone')}${link('#labs','Interactive labs')}${link('#study-practice','Planning & reviews')}${link('worksheets','Templates')}${link('offline',inBook?'Teaching plans':'Offline edition')}${link('glossary','Glossary & FAQs')}</div>`)+
 `<div class="wrap block"><div class="split"><aside><div class="sidebox"><div class="kicker">Your progress</div><h3>${done.length} of ${D.lessons.length} lessons</h3><progress max="${D.lessons.length}" value="${done.length}"></progress><p>About ${D.lessons.reduce((s,l)=>s+l.minutes,0)} minutes total. Progress is stored only in this browser.</p>${done.length?'<button id="resetLearn" class="clear">Reset progress</button>':''}</div>
 <div class="sidetoc"><strong>Course outline</strong>${uniq(D.lessons.map(l=>l.track)).map((t,i)=>link('#track'+i,t,'',false)).join('')}${link('#labs','Practice labs','',false)}${link('scoping-review','Scoping review toolkit','',false)}${link('#study-practice','Study planning','',false)}${link('pilot','90-day pilot','',false)}${link('worksheets','Template library','',false)}${link('#instructors','For instructors','',false)}${link('offline','Offline edition','',false)}${link('free-rwe-resources','Further learning','',false)}</div></aside>
 <div>${uniq(D.lessons.map(l=>l.track)).map((t,i)=>`<section class="track" id="track${i}"><h2>${t}</h2>${D.lessons.filter(l=>l.track===t).map(l=>`<a class="lessonrow" href="${url(lessonUrl(l))}"><span class="num ${done.includes(l.id)?'complete':''}">${done.includes(l.id)?'<span class="sr">Completed</span>'+icon('check'):String(D.lessons.indexOf(l)+1).padStart(2,'0')}</span><strong>${safe(l.title)}</strong><small>${l.minutes} min</small>${icon('arrow')}</a>`).join('')}</section>`).join('')}</div></div>
 <section id="labs">${section('Interactive labs','cohort-discovery','Cohort Discovery guide')}
 <p><strong>Synthetic data only.</strong> Practice with invented records and generated signals. The examples are independent of ARC and cannot be used to estimate study results.</p>${cards(labs)}</section>
 <section id="study-practice" class="train-sessions">${section('Plan a study or review','worksheets','Template library')}
 <p>Use synthetic data only for these activities. Save a blank template to reuse the structure in an approved workspace.</p>${cards(planning)}</section>
 <section class="notice" id="instructors"><h2>For instructors</h2><p>Use the one-hour ALS lesson or teach the full OHDSI and OMOP series. Download slides, exercises, quizzes and notebooks by session.</p>${rowLinks(instructorLinks)}</section></div>`
}
function lesson(l){
 const i=D.lessons.indexOf(l),last=i===D.lessons.length-1;
 return intro('Training',l.title,l.intro,`<div class="row meta">${l.track} · Lesson ${i+1} of ${D.lessons.length} · ${l.minutes} min</div>`,'training')+`<section class="wrap block split"><aside><div class="sidetoc"><strong>${l.track}</strong>${D.lessons.filter(o=>o.track===l.track).map(o=>link(lessonUrl(o),o.title,o===l?'active':'',false)).join('')}${link('training','All lessons')}${link('glossary','Glossary & FAQs')}</div></aside>
 <article class="reading">${l.sections.map(s=>`<h2>${safe(s.heading)}</h2><p>${safe(s.body)}</p>`).join('')}
 <div class="practice"><div class="kicker">Practice · Synthetic data only</div><p>${safe(l.exercise)}</p><details><summary>Show a worked answer</summary><p>${safe(l.solution)}</p></details></div>
 <form id="quiz"><fieldset><legend>Knowledge check</legend><p>${safe(l.question)}</p>${l.options.map((o,j)=>`<label class="choice"><input type="radio" name="choice" value="${j}" required> ${safe(o)}</label>`).join('')}</fieldset>
 <button class="button">Check answer</button><div id="feedback" aria-live="polite"></div></form>
 <div class="row">${['digital','function','access-review'].includes(l.id)?link('signal-lab','Try the audio & wearable lab'):''}${['evidence','sources','communication','capstone'].includes(l.id)?link('scoping-review','Scoping review toolkit'):''}${['trial-reuse','comparisons','evidence','genetics'].includes(l.id)?link('regulatory','Regulatory precedents'):''}${['linkage','access-review'].includes(l.id)?link('guid','GUID reference'):''}${['trial-reuse','harmonization'].includes(l.id)?link('cdisc','CDISC to OMOP'):''}${worksheetFor[l.id]?anchoredLink(wsUrl(worksheetFor[l.id]),'Practice worksheet'):''}${filesFor[l.id]?anchoredLink(fileUrl(filesFor[l.id]),'Inspect example files'):''}${['implementation','breathing','capstone'].includes(l.id)?link('pilot','90-day pilot'):''}${D.journeys.filter(j=>j[5]===l.id).map(j=>minEc('guide-'+j[0],'Study guide')).join('')}</div>
 <h3>Sources & further reading</h3><ul>${l.sources.map(s=>`<li>${link(s.url,s.label)}</li>`).join('')}</ul>
 <div id="status" role="status">${done.includes(l.id)?'Lesson completed in this browser.':''}</div>
 <div class="pager">${link(i?lessonUrl(D.lessons[i-1]):'training',i?'Previous lesson':'Course outline','textlink','back')}${button(last?'training':lessonUrl(D.lessons[i+1]),last?'Back to training':'Next lesson')}</div></article></section>`
}
function quizEvents(l){
 const form=$('#quiz');form.onchange=()=>$('#feedback').replaceChildren();
 form.onsubmit=e=>{e.preventDefault();const pass=Number(new FormData(form).get('choice'))===l.correct;
 $('#feedback').innerHTML=`<p class="notice"><strong>${pass?'Correct.':'Try again.'}</strong> ${safe(l.feedback)}</p>`;
 if(pass){done=uniq([...done,l.id]);$('#status').textContent=`Lesson completed. ${done.length} of ${D.lessons.length} complete.`;saveProgress()}};
}
function glossary(){
 return intro('Training','Glossary & frequently asked questions','Look up clinical measures, research methods and data standards. Each question links to a lesson with sources.','','training')+
 `<div class="wrap block"><div class="tabs"><button data-tab="0">Glossary</button><button data-tab="1">Frequently asked questions</button></div><div id="terms"></div></div>`
}
function glossaryEvents(){
 function show(faq){$$('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===faq));
 $('#terms').innerHTML=filterbar(faq?'Search questions and answers':'Search terms and definitions',faq?[]:[['All topics',uniq(D.glossary.map(e=>e.category))]],faq?'Download FAQs (CSV)':'Download terms (CSV)');
 if(faq)bindFilter(D.faq,[],l=>l.map(r=>`<details><summary>${safe(r.question)}</summary><p>${safe(r.answer)}</p>${link('training/'+r.lesson,'Read the lesson and sources')}</details>`).join(''),'questions',rows=>csv('ALS-questions.csv',[['Question','Answer','Lesson and sources','Training scope'],...rows.map(r=>[r.question,r.answer,publicUrl(url('training/'+r.lesson)),'Synthetic data only for exercises'])]));
 else bindFilter(D.glossary,['category'],l=>table(['Term','Meaning','Topic'],l.map(r=>[r.term,r.meaning,r.category])),'terms',l=>csv('ALS-glossary.csv',[['Term','Meaning','Topic'],...l.map(r=>[r.term,r.meaning,r.category])]))}
 $$('.tabs button').forEach((b,i)=>b.onclick=()=>show(i));show(location.hash==='#faq'?1:0);
}
const labs=[['cohort-discovery','scope','Cohort Discovery','Follow a case definition from the first code to the final analysis. Compare your results with an answer key.'],['cohort-lab','chart','Cohort explorer','Build Table 1 and a cohort flow diagram as you change eligibility and follow-up.'],['sql-lab','code','SQL lab','Query synthetic ALS records in a live SQLite database.'],['file-lab','list','File & field lab','Inspect source files, review unmapped records and estimate storage needs.'],['signal-lab','pulse','Audio & wearable lab','Listen to a generated tone and inspect simulated wrist motion. See how clipping and gaps change a measurement.'],['case-lab','paper','Clinical notes lab','Distinguish planned care, negated findings and actual events.']];
const planning=[['scoping-review','search','Scoping review toolkit','Write a protocol, plan a search and practice screening. Map the evidence by study and report.'],['case-study','book','One case, three measures','Examine a fictional timeline of speech, movement and self-reported function. Decide which visits can be compared.'],['pilot','clock','90-day pilot','Check local and central access options, define responsibilities and test a study of ventilation records.'],['planner','list','Study planner','Build a feasibility plan with an editable budget and timeline.'],['readiness','net','STARDUSTT assessment','Review nine questions about your team’s readiness to work with OMOP.'],['worksheets','paper','Template library','Edit or download worksheets for grants, data requests, mapping and reporting.']];
function table(cols,rows){return `<div class="scroll"><table><thead><tr>${cols.map(h=>`<th scope="col">${safe(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${safe(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function dictionary(){
 return intro('Tools & data','ARC data access & dictionaries','The ALS Research Collaborative (ARC) collects information directly from participants. Use this guide to check what you need before requesting the data.',`<div class="row">${button(arcForm,'Request ARC data access')}${link(arcDoi,'ARC DOI 10.71944/C3NA-9124')}${link('als-tdi-omop-data-set','OMOP release notes')}${link('https://www.youtube.com/watch?v=QrNcJS_XeMA','Watch the demo')}</div>`,'tools')+
 `<div class="wrap block"><h2>Before you request data</h2><div class="columns"><p>ARC Data Commons access is free for nonprofit and academic researchers. For-profit partners pay a system maintenance fee. Confirm the data use agreement, approved uses and available files with the ARC team.</p><p>Specify the population, version, months of follow-up and data types. A variable listed in a survey may be absent from the OMOP release. The dictionaries contain field names and descriptions only.</p></div>
 <div class="space" id="dictionary"><h2>Search the dictionaries</h2><div class="tabs"><button>ARC surveys</button><button>OMOP fields</button></div><div id="dict"></div></div>
 <div class="notice"><h3>Working with an approved ARC release</h3><p>Review release notes and document how identifiers, measurements and dates are carried into your analysis. A field list describes the structure of data, without displaying individual records.</p>${rowLinks([['omop-2026-refresh','2026 refresh'],[forge,'Registry Forge ALS'],['guid','Record linkage'],['cdisc','CDISC to OMOP']])}</div>
 <h3>How to cite ARC</h3><p>${arcCitation} ${link(arcDoi,'doi:10.71944/C3NA-9124')}</p></div>`
}
function dictionaryEvents(){
 function show(i){
  const records=i?D.cdm:D.survey,headers=i?['OMOP table','Field','Description']:['Survey sheet','Variable','Export type'];
  $$('.tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#dict').innerHTML=`<p>${i?'Selected OMOP fields for orientation. This list covers tables beyond the ARC extract. Check the '+link('https://ohdsi.github.io/CommonDataModel/cdm54.html','CDM v5.4 reference')+' for authoritative field definitions.':'Selected ARC surveys only. Export types such as “object” describe the stored data, not the response options.'}</p>${filterbar(i?'Search tables, fields or descriptions':'Search survey questions or types',[[i?'All tables':'All survey sheets',uniq(records.map(r=>r[0])).sort()]],'Export fields (CSV)')}`;
  function pages(a,start){$('#results').innerHTML=table(headers,a.slice(start,start+15))+`<div class="pager"><button class="clear" id="prev" ${start===0?'disabled':''}>Previous</button><span>${start+1}–${Math.min(start+15,a.length)} of ${a.length}</span><button class="clear" id="next" ${start+15>=a.length?'disabled':''}>Next</button></div>`;
  const jump=n=>{pages(a,n);$('.filters').scrollIntoView({block:'start'});$('th').setAttribute('tabindex','-1');$('th').focus({preventScroll:true})};$('#prev').onclick=()=>jump(start-15);$('#next').onclick=()=>jump(start+15)}
  bindFilter(records,[0],()=>'', 'fields',a=>csv(i?'OMOP-fields.csv':'ARC-surveys.csv',[headers,...a]),a=>{if(a.length)pages(a,0)});
 }
 $$('.tabs button').forEach((b,i)=>b.onclick=()=>show(i));show(location.hash==='#omop'?1:0)
}

function mapping(){
 return intro(researchLabel,'Geography and ALS','Where people live affects how they reach care and which environmental data can be linked to their history. Explore the ALS TDI and GeoALS collaboration.',rowLinks([['https://www.geoals.org/','GeoALS'],['https://home-geoals.hub.arcgis.com/','GeoALS Hub'],['#geoals-town-hall','GeoALS Town Hall']]),'research')+
 `<div class="wrap block">${geoFeature()}<h2 id="als-geospatial-story-map">Mapping the ARC cohort</h2><p class="measure">These draft slides illustrate different ways to describe the cohort. A county where many people have enrolled may have better recruitment or access to care. The maps cannot establish ALS incidence or individual exposure.</p>
 <div class="tabs" id="maps">${['Current residence','Residential history','Travel time','Neighborhoods','California','Colorado'].map((t,i)=>`<button data-map="${i}">${t}</button>`).join('')}</div><figure id="figure"></figure>
 ${rowLinks([['risk-factors-vs-population','ARC cohort geography'],['training/exposures','Exposure lesson'],['https://experience.arcgis.com/experience/d190038833ec4b8d8fb706cbb339fa02','GeoALS interactive mortality map']])}
 <section class="space" id="publicly-available-environmental-health-data"><h2>Environmental health data</h2><p>These selected US tools describe places. Check the geographic unit, coverage period and underlying indicator before using any layer in an ALS study.</p>${filterbar('Search by state, tool or organization',[['All scales',['National','State']]],'Export resources (CSV)')}</section>
 <div class="notice"><h3>Designing a place-based study</h3><p>Start with the date of symptom onset and the years spent at each residence. A move closer to a clinic after diagnosis can change both travel time and measured neighborhood characteristics. Keep the exposure window separate from that move.</p>
 ${rowLinks([['https://doi.org/10.1080/21678421.2024.2349920','Registry narratives'],['https://doi.org/10.1016/j.scitotenv.2025.178449','Mapping tools review'],['https://doi.org/10.1007/s44274-025-00247-1','Further reading'],[contact,'Discuss a collaboration']])}</div></div>`
}
function mapEvents(){
 const pics=[['geospatial/story-map-space-today.jpg','County of residence reported at the time of the ARC snapshot.'],['geospatial/story-map-time-ever-lived.jpg','Counties in reported residential histories. One person may have lived in several counties.'],['risk-factors/arc-drive-time-to-clinics.png','Modeled drive times to ALS clinics. Travel estimates depend on clinic locations and route assumptions.'],['risk-factors/arc-tapestry-segments.png','Esri Tapestry groups characterize neighborhoods. Avoid assigning a neighborhood profile to an individual.'],['geospatial/story-map-calenviroscreen.jpg','CalEnviroScreen illustrates cumulative pollution burden at the census tract level.'],['geospatial/story-map-colorado-enviroscreen.jpg','Colorado EnviroScreen illustrates local differences across census block groups.']];
 function show(i){const [p,t]=pics[i];$$('[data-map]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('#figure').innerHTML=`<a href="${assetUrl(p)}"><img src="${assetUrl(p)}" alt="${safe(t)}"></a><figcaption>${safe(t)} Select the image for the full-size figure.</figcaption>`}
 $$('[data-map]').forEach((b,i)=>b.onclick=()=>show(i));show(0);
 bindFilter(D.gis,[0],a=>a.map(r=>`<div class="gis">${link(r[4],r[2])}<span>${safe(r[3])}</span><small>${safe(r[1]||r[0])}</small></div>`).join(''),'resources',a=>csv('ALS-GIS.csv',[['Scale','State','Tool','Organization','URL'],...a.map(r=>r.slice(0,5))]));
}
const topSearch=[['tools','ARC study access & DOI','Request study data form and citation 10.71944/C3NA-9124 ARC Data Commons'],[url('mapping')+'#geoals-town-hall','GeoALS Town Hall','GIS and ALS Research Mapping Place Exposure and Risk August 25 2026 recording',researchLabel],['guid','GUIDs & record linkage','NeuroGUID NeuroSTAmP global unique identifiers biobank study linkage crosswalk'],['cdisc','CDISC to OMOP','SDTM conversion mapper ADaM trial mapping standards SQL SAS Python R'],['signal-lab','Audio & wearable lab','synthetic data only speech digital voice clipping waveform WAV movement accelerometer accelerometry missingness nonwear sensor wrist wearables'],['scoping-review','Scoping review toolkit','PRISMA ScR PCC review protocol JBI PubMed dual screening evidence map extraction records study reports'],['regulatory','ALS regulatory precedents','FDA EMA decisions approval withdrawal clinical trial biomarker evidence external controls tofersen Qalsody edaravone Radicava Relyvrio Albrioza AMX0035 NeuRx registry expanded access'],['offline','Offline teaching edition','workshop teaching plans class facilitator guide download one file HTML slides internet connection'],['cohort-discovery','Cohort Discovery','synthetic data only training case validation examples SQL ATLAS cohort flow Table 1'],['training','ALS training course','lessons learning exercises'],['ga4gh','ARC access & data dictionaries','survey request fields data commons'],['sql-lab','ALS SQL lab','practice data SQLite queries'],['select-publications','Publications & presentations','articles papers manuscripts preprints posters'],['glossary','Glossary & FAQs','terms definitions questions'],['ecosystem','ALS/MND ecosystem','networks research cohorts data'],['file-lab','File & field lab','samples CDISC digital biomarker VCF OMOP audit'],['worksheets','Template library','download blank forms editable guides and examples'],['pilot','90-day feasibility pilot','work plan NIV data access timeline'],[train+'/slides','Instructor slide decks','presentations pptx kits'],['mapping','Geography & GIS','GeoALS environmental health maps']];
function searchEvents(){
 const dialog=$('#searchBox');
 dialog.innerHTML=`<form method="dialog"><label class="field">${icon('search',22)}<input id="searchQ" autofocus type="search" placeholder="Search lessons, projects, tools and papers" aria-label="Search all resources"></label><button class="menu close" aria-label="Close search">${icon('close',23)}</button></form><div id="suggest"></div>`;
 const q=$('#searchQ'),out=$('#suggest');
 let index=[...topSearch,...Object.entries(D.index).filter(([p])=>p&&!topSearch.some(x=>x[0]===p)).map(([p,[t,d]])=>[p,t,d]),
 ...ecosystemViews.map(([k,n,d])=>[url('ecosystem')+'#'+k,'ALS/MND · '+n,d,'Interactive ecosystem']),
 ...D.journeys.map(([k,n,q,ids,d])=>[url('ecosystem')+'#guide-'+k,n,q+' '+d,'Study guide']),
 ...fieldLabLibrary.map((r,i)=>[fileUrl(fileKeys[i]),r.short+' · '+r.kind,r.topic+' '+r.story,'Training · Synthetic data only']),
 ...planSheets.map(r=>[wsUrl(r.id),r.title,[r.category,r.summary,...r.items.flat()].join(' '),'Training · Template']),
 ...D.papers.map(r=>[r.url,r.title,[r.authors,r.year,r.topic,r.venue,r.summary].join(' '),'Publication · '+r.year]),
 ...D.ecosystem.map(r=>[url('ecosystem')+'#resource-'+r.id,r.name,[r.description,r.category,r.region,...r.topics].join(' '),r.description?'Ecosystem profile':'Directory lead']),
 ...D.glossary.map(r=>[queryUrl('glossary',r.term),r.term,r.meaning,'Glossary']),
 ...D.faq.map(r=>[queryUrl('glossary',r.question)+'#faq',r.question,r.answer,'FAQ']),
 ...D.cdm.map(r=>[queryUrl('ga4gh',r[1])+'#omop',r[1],r[0],'OMOP dictionary · '+r[0]]),
 ...D.survey.map(r=>[queryUrl('ga4gh',r[1]),r[1],r[0],'ARC dictionary · '+r[0]])];
 const show=()=>{const text=q.value.trim(),all=text?index.filter(([,t,d])=>matches(t+' '+d,text)).sort((a,b)=>Number(matches(b[1],text))-Number(matches(a[1],text))):topSearch;
 out.innerHTML=`<div class="searchlabel" role="status">${text?(all.length>60?'First 60 of ':'')+all.length+' results':'Quick links'}</div>`+all.slice(0,60).map(([p,t,d,g])=>`<a href="${safe(p.includes('?')||p.includes('#')?p:url(p))}"><span><small>${safe(g||(group(p)==='training'?'Training · Synthetic exercises':nav.find(x=>x[0]===group(p))?.[1])||'Resource')}</small>${safe(t)}</span>${icon('arrow')}</a>`).join('')+(!all.length?'<p>Try “ALSFRS-R”, “wearables” or “data access”.</p>':'')};
 const open=()=>{q.value='';show();dialog.showModal();q.focus()};
 $('.search').onclick=open;q.oninput=show;dialog.onclick=e=>{if(e.target.closest('a')||e.target===dialog)dialog.close()};
 q.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close();return}if(['Enter','ArrowDown'].includes(e.key)){e.preventDefault();let a=$('a',out);if(a)e.key==='Enter'?a.click():a.focus()}};
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!dialog.open){e.preventDefault();open()}});
}
function sitemap(){
 return intro('Directory','Site directory','Browse by topic or search for a specific resource.')+`<div class="wrap block">${filterbar('Filter pages by title or keyword')} </div>`
}
function sitemapEvents(){
 let a=Object.entries(D.index).filter(([p])=>p&&p!=='site-map').map(([p,[n,t]])=>({p,n,t,g:p.startsWith(train)?'OHDSI instructor materials':nav.find(x=>x[0]===group(p))?.[1]||'Other resources'}));
 bindFilter(a,[],l=>uniq(l.map(r=>r.g)).map(g=>`<h2 class="sub">${g}</h2><div class="sitemap">${l.filter(r=>r.g===g).map(r=>link(r.p,r.n)).join('')}</div>`).join(''),'pages')
}
function article(){
 const a=$('#source'),folder=route.startsWith(train),path=group(route),label=nav.find(a=>a[0]===path)?.[1]||'Directory';
 const title=$('h1',a)?.textContent||D.index[route][0];$('h1',a)?.remove();
 const toc=$$('h2',a);const list=toc.length>1?'<strong>On this page</strong>'+toc.map(h=>link('#'+h.id,h.textContent,'',false)).join(''):'';
 $$('table',a).forEach(t=>{let s=document.createElement('div');s.className='scroll';t.before(s);s.append(t)});
 $$('a[target="_blank"]',a).forEach(b=>b.rel='noopener noreferrer');
 const extra=folder?instructorLinks:path==='tools'?[['tools','ARC access & DOI'],['ga4gh','Data dictionaries'],['cdisc','CDISC to OMOP'],['guid','GUIDs & linkage'],['regulatory','Regulatory precedents']]:path==='research'?[['research','Research overview'],['select-publications','Publications'],['ga4gh','ARC access']]:[['training','Training'],['tools','Tools & data'],['glossary','Glossary & FAQs']];
 return intro(label,title,'','',path)+`<div class="wrap block split"><aside><div class="sidetoc">${list}<strong>${folder?'Instructor materials':'Related resources'}</strong>${extra.filter(([p])=>p!==route).map(l=>link(...l)).join('')}<button class="textlink print" onclick="window.print()">Print this page</button></div></aside><article class="reading" id="guide">${a.innerHTML}</article></div>`
}
function boot(){
 if(route==='tools'&&['#practice','#plan'].includes(location.hash)){
  location.replace(url('training')+(location.hash==='#practice'?'#labs':'#study-practice'));return
 }
 frame();searchEvents();
 const l=D.lessons.find(l=>lessonUrl(l)===route);
 const screens={
 '':[home,roleEvents],research:[research,pubEvents],training:[training,()=>{if($('#resetLearn'))$('#resetLearn').onclick=()=>{if(confirm('Clear completed lessons in this browser?')){done=[];saveProgress();location.reload()}}}],
 'select-publications':[publications,pubEvents],glossary:[glossary,glossaryEvents],ecosystem:[ecosystem,ecoEvents],tools:[toolsPage,toolsEvents],guid:[article,guidEvents],cdisc:[article,cdiscEvents],ga4gh:[dictionary,dictionaryEvents],mapping:[mapping,mapEvents],'site-map':[sitemap,sitemapEvents],
 'sql-lab':[()=>intro('Training','ALS SQL lab','Run queries on fictional ALS records and inspect the results. All calculations stay in your browser. Use fictional records only.','','training')+'<div class="wrap block"><div id="sqlLab" aria-live="polite">Loading SQLite…</div></div>',()=>{if(inBook){window.openSqlLab();return}const s=document.createElement('script');s.src=root+'assets/lab/lab.js?v=synthetic';s.onload=()=>window.openSqlLab();s.onerror=()=>$('#sqlLab').textContent='The lab could not load. Check your connection and reload.';document.body.appendChild(s)}],
 'signal-lab':[signalsLab,signalsEvents],regulatory:[precedentsPage,precedentsEvents],
 'scoping-review':[reviewPage,reviewEvents],offline:[teachingPage,teachingEvents],
 ...window.toolPages,'file-lab':[fileLab,fileLabEvents],
 planner:[()=>planner(),()=>plannerEvents()],worksheets:[()=>templates(),()=>templatesEvents()]
 };
 const trainingNote=$('#source .synthetic-note');if(trainingNote)trainingNote.remove();
 const [view,events]=l?[()=>lesson(l),()=>quizEvents(l)]:screens[route]||[article];
 $('#main').innerHTML=view();
 if(trainingNote){
  const mast=$('.mast .wrap');
  if(mast)mast.append(trainingNote);else $('#main').prepend(trainingNote)
 }
 if(events)events();
 const side=$('.sidetoc');if(side){const d=document.createElement('details');d.className='mobilecontents';d.innerHTML='<summary>On this page & related links</summary>';d.append(side.cloneNode(true));side.before(d)}
 $$('.tabbed-set').forEach(el=>{const inputs=$$('input[type=radio]',el),blocks=$$('.tabbed-block',el);const show=()=>blocks.forEach((b,i)=>b.hidden=!inputs[i]?.checked);inputs.forEach(b=>b.onchange=show);show()});
 $$('#guide pre').forEach(pre=>{const b=document.createElement('button');b.className='copy clear';b.innerText='Copy code';pre.before(b);b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.innerText);b.innerText='Copied'}catch{const range=document.createRange();range.selectNodeContents(pre);getSelection().removeAllRanges();getSelection().addRange(range);b.innerText='Code selected'}setTimeout(()=>b.innerText='Copy code',1800)}});
 
 const oldAnchors={'search-the-als-tdi-data-dictionary':'dictionary','arc-cohort-geography':'maps','publicly-available-environmental-health-data':'publicly-available-environmental-health-data'};
 if(route==='ga4gh'&&location.hash==='#omop')$('#dictionary').scrollIntoView();
 if(route==='ga4gh'&&location.hash==='#prototype-patient-narrative')location.replace(url('case-study'));
 if(route===''&&location.hash==='#citation')location.replace(url('about')+'#cite-this-resource');
 const q=new URLSearchParams(location.search).get('q');if(q&&$('#q')){$('#q').value=q;$('#q').dispatchEvent(new Event('input'));if(route==='glossary')$('#results details')?.setAttribute('open','');$('#q').scrollIntoView({block:'center'})}
 if(location.hash){let anchor=document.getElementById(oldAnchors[location.hash.slice(1)]||location.hash.slice(1));if(anchor&&!q)requestAnimationFrame(()=>anchor.scrollIntoView())}
}
boot();

