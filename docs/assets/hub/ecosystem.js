'use strict';
const ecosystemViews=[
 ['network','Network','Explore a resource and its connections'],
 ['directory','Directory','Compare and export sources by topic, category or region'],
 ['journeys','Study guides','Sources, standards, methods and practice for nine research questions'],
 ['timeline','Timeline','Milestones in ALS TDI research, data sharing and measurement'],
 ['opportunities','Funding & venues','Grants, conferences, meetings, abstracts and journals'],
 ['literature','Literature','Find recent ALS articles and trial records by topic'],
 ['quality','Sources & exports','Data quality, provenance, CSV and JSON downloads']
];
const wsUrl=id=>url('worksheets')+'#worksheet-'+id;
const ecoUrl=id=>url('ecosystem')+'#resource-'+id;
const resource=id=>D.ecosystem.find(r=>r.id===id);
function ecosystem(){
 return `<div class="ec"><section class="ec-head"><div class="wrap">
 <div class="kicker">Research directory</div><h1>ALS/MND ecosystem</h1>
 <p>Explore research groups, data sources and methods for amyotrophic lateral sclerosis and motor neuron disease.</p>
 <nav class="ec-nav" aria-label="Ecosystem">${ecosystemViews.map(([id,label])=>`<a href="#${id}" data-ec-view="${id}">${safe(label)}</a>`).join('')}</nav>
 </div></section><div class="wrap ec-body"><div id="ec-main" tabindex="-1"></div>
 <details class="ec-foot"><summary>About these resources and connections</summary>
 <p>Research profiles include an example question and access notes. Directory leads identify additional organizations and resources to investigate. A topic connection does not establish a partnership, record linkage or permission to use data.</p>
 <p>Adapted from <cite>MND Ecosystem Atlas</cite>, ALS Therapy Development Institute, v0.4.1, ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. Selection, topic associations, research questions and navigation have changed. ${link('#quality','Source notes & exports')}</p></details>
 </div></div>`
}
function ecoEvents(){
 const out=$('#ec-main'),all=D.ecosystem,byId=new Map(all.map(r=>[r.id,r])),get=id=>byId.get(id);
 const profile=r=>!!r.description,profiles=all.filter(profile);
 const topics=uniq(all.flatMap(x=>x.topics)).sort(),categories=uniq(all.map(x=>x.category)).sort();
 let focus='arc',view='',neighbors=0,compare=[],guide=0;
 const filters={text:'',category:'',region:'',topic:'',scope:'',page:0};
 const shortNames={'arc':'ARC Study','als-tdi':'ALS TDI','alsfrs-r':'ALSFRS-R','forge':'Registry Forge','neuromine':'Answer ALS Neuromine','cdc':'National ALS Registry','cdc-svi':'Social Vulnerability Index','clinics':'ALS clinic directory','als-geospatial-hub':'GeoALS hub','cdc-samples':'National ALS Biorepository','mine':'Project MinE browser','cde':'NINDS ALS data elements','ecas':'ECAS','omop':'OMOP CDM','speech':'EverythingALS speech data','hpo':'HPO','mondo':'Mondo','ecto':'ECTO','phenopackets':'GA4GH Phenopackets','cdisc':'CDISC guide','alliance':'International Alliance','fhir':'FHIR Observation','neals':'NEALS trial data','record':'RECORD checklist','cran':'MND research advisory network','encals-meeting':'ENCALS meeting','symposium-als-mnd':'ALS/MND Symposium','funding-mnda':'MND research grants','neals-meeting':'NEALS meeting','healey':'HEALEY platform trial'};
 const nick=r=>shortNames[r.id]||r.name;
 const tint=r=>['Registries & cohorts','Data platforms'].includes(r.category)?'berry':['Geography & exposure','Genetics & samples','Clinical measures'].includes(r.category)?'blue':['Funding','Meetings','Journals'].includes(r.category)?'gold':'violet';
 const note=r=>profile(r)?'Research profile':'Directory lead';
 const find=(r,s)=>matches([r.name,nick(r),r.id,r.category,r.region,...r.topics,r.description||'',r.use||''].join(' '),s);
 const keyLink=(id,label)=>link('#resource-'+id,label||nick(get(id)));
 const options=(list,sel)=>list.map(k=>`<option ${k===sel?'selected':''}>${safe(k)}</option>`).join('');
 const minilink=(href,text)=>`<a class="textlink" href="${safe(href)}">${safe(text)} ${icon('arrow',16)}</a>`;
 const dl=(id,label)=>`<button type="button" class="textlink" id="${id}">${icon('download',17)} ${label}</button>`;
 const guidance={
 'Research centers':'Identify the program and its publications on the institution’s research pages. Confirm current affiliations and any requirements for collaboration.',
 'Research organizations':'Check the organization’s research portfolio for a program that addresses your question.',
 'Funding':'Check applicant eligibility, geography and the closing date. A project listed in an awards database may reflect past funding.',
 'Meetings':'Check the year, submission categories, deadline and rules about prior publication with the organizer.',
 'Journals':'Review the journal’s scope, article types, reporting requirements and current author instructions.',
 'Standards & methods':'Check the specification version, permitted uses and coverage of the fields required for your ALS study.',
 'Geography & exposure':'Check the observation period, geographic scale and uncertainty before linking to an ALS cohort.',
 'Research discovery':'Search by full disease name, author or identifier. Confirm the source record, date and publication status.',
 'Registries & cohorts':'Check case definitions, sampling frame, follow-up and the current process for requesting data.',
 'Data platforms':'Check release dates, identifiers, file availability and the data use requirements for each source.',
 'Genetics & samples':'Check collection protocols, available assays, specimen dates and the scope of permitted linkage.'
 };
 const summary=r=>r.description||guidance[r.category]||'Review the original source to confirm its scope and access terms.';
 const pathTo=id=>D.journeys.find(j=>j[3].split(' ').includes(id));
 const sorted=all.slice().sort((a,b)=>a.name.localeCompare(b.name));
 // Topic suggestions fill sparse views without inferring institutional relationships.
 function nearby(r){
  const graph=new Map(),push=(id,why)=>{if(id!==r.id&&!graph.has(id))graph.set(id,why)};
  r.related.forEach(id=>push(id,'Related resource'));
  for(const j of D.journeys){let ids=j[3].split(' ');if(ids.includes(r.id))ids.forEach(id=>push(id,j[1]))}
  if(graph.size<6){
   const pool=all.map(x=>[x,x.topics.filter(t=>r.topics.includes(t))]).filter(([x,t])=>x.id!==r.id&&t.length).sort(([a,t],[b,u])=>u.length-t.length||Number(profile(b))-Number(profile(a)));
   for(let [x,t] of pool){if(graph.size>=6)break;push(x.id,t[0])}
  }
  if(graph.size<6)for(const x of sorted)if(x.category===r.category&&graph.size<6)push(x.id,r.category);
  return [...graph];
 }
 const compareButton=r=>`<button type="button" class="ec-add" aria-pressed="${compare.includes(r.id)}" data-add="${r.id}" aria-label="Compare ${safe(r.name)}" ${compare.length===3&&!compare.includes(r.id)?'disabled':''}>${compare.includes(r.id)?'✓ Selected':'+ Compare'}</button>`;
 function comparison(){
  if(compare.length===1)return `<div class="ec-summary" role="status"><strong>${safe(nick(get(compare[0])))} selected</strong><span>Select up to two more resources to compare.</span><button type="button" class="clear" data-empty="true">Clear selection</button></div>`;
  return compare.length?`<div class="ec-comparison"><div class="ec-between"><strong>${compare.length} of 3 selected</strong><div class="row">${compare.length>1?dl('ec-cmp-export','Export comparison'):''}<button class="clear" data-empty="true">Clear selection</button></div></div><div class="ec-compgrid">${compare.map(id=>{const r=get(id);return `<article><button type="button" data-add="${id}" class="clear" aria-label="Remove ${safe(r.name)}">Remove</button><h3>${keyLink(id,r.name)}</h3><small>${safe(r.region)} · ${note(r)}</small><p>${safe(summary(r))}</p>${r.use?`<strong>${safe(r.use)}</strong><p>${safe(r.access)}</p>`:''}${link(r.url,'Original source')}</article>`}).join('')}</div></div>`:''
 }
 function exportRows(rows,name='directory'){
  csv('ALS-MND-'+name+'.csv',[['Name','Scope','Category','Region','Topics','Description or review step','Research question','Access notes','Source','Related resources','Hub profile'],...rows.map(r=>[r.name,note(r),r.category,r.region,r.topics.join(' | '),summary(r),r.use||'',r.access||'',r.url,r.related.map(i=>get(i).name).join(' | '),publicUrl(ecoUrl(r.id))])])
 }
 function profileBox(r){
  const j=pathTo(r.id);
  return `<aside class="ec-profile"><div class="ec-between"><span class="ec-kind">${note(r)}</span>${compareButton(r)}</div>
  <h2>${safe(r.name)}</h2><p class="ec-meta">${safe(r.category)} · ${safe(r.region)}</p>
  <p>${safe(summary(r))}</p>${r.use?`<h3>${safe(r.use)}</h3><p>${safe(r.access)}</p>`:'<p class="small">This lead comes from a preliminary directory. Verify current details with the organization.</p>'}
  <div class="row">${link(r.url,'Original source')}${j?minilink('#guide-'+j[0],'Study guide'):''}</div>
  <div class="ec-tags">${r.topics.map(t=>`<button type="button" data-topic="${safe(t)}">${safe(t)}</button>`).join('')}</div></aside>`;
 }
 function draw(){
  const r=get(focus),connections=nearby(r),list=connections.slice(neighbors*6,neighbors*6+6);
  const slots=[0,3,1,4,2,5];
  const lines=['M50 50 C28 50 39 16.7 15 16.7','M50 50 H15','M50 50 C28 50 39 83.3 15 83.3','M50 50 C72 50 61 16.7 85 16.7','M50 50 H85','M50 50 C72 50 61 83.3 85 83.3'];
  $('#ec-panel').innerHTML=`<div class="ec-layout"><section class="ec-diagram">
  <div class="ec-between"><strong>Related resources</strong><small>${connections.length>6?(neighbors*6+1)+'–'+(neighbors*6+list.length)+' of ':''}${connections.length} connections</small></div>
  <div class="ec-graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${list.map((_,i)=>`<path d="${lines[slots[i]]}" />`).join('')}</svg>
  <div class="ec-center" title="${safe(r.name)}">${icon('net',30)}<strong>${safe(nick(r))}</strong></div>
  ${list.map(([id,why],i)=>{let v=get(id);return `<a class="ec-node ${tint(v)} slot-${slots[i]}" href="#resource-${id}" title="${safe(v.name+' · '+why)}"><span><small>${safe(why==='Related resource'?v.category:why)}</small><strong>${safe(nick(v))}</strong></span>${icon('arrow',15)}</a>`}).join('')}</div>
  <div class="ec-between"><small>Select a resource to center the network on it.</small><div class="ec-turn">${neighbors?'<button class="clear" id="ec-prev">Previous</button>':''}${connections.length>neighbors*6+6?'<button class="clear" id="ec-more">More connections</button>':''}</div></div></section>${profileBox(r)}</div>
  <div id="ec-comp">${comparison()}</div>
  <p class="small ec-hint">Connections show related research questions, topics or resource types. Check the original source for formal relationships and access terms.</p>
  <div class="ec-between ec-end">${minilink('#directory','Browse all '+all.length+' resources')}${dl('ec-neighbors','Export connections')}</div>`;
  if($('#ec-more'))$('#ec-more').onclick=()=>{neighbors++;draw();$('.ec-node').focus({preventScroll:true})};
  if($('#ec-prev'))$('#ec-prev').onclick=()=>{neighbors--;draw();$('.ec-node').focus({preventScroll:true})};
  $('#ec-neighbors').onclick=()=>csv('ALS-MND-connections.csv',[['Selected','Related','Reason for display','Source','Scope'],...connections.map(([id,why])=>[r.name,get(id).name,why,get(id).url,'Topic or resource association only'])]);
 }
 function network(){
  out.innerHTML=`<div class="ec-controls"><div class="ec-find"><label class="field">${icon('search',20)}<input type="search" id="ec-search" placeholder="Find an organization, source or method" aria-label="Search the network" autocomplete="off" aria-controls="ec-options"></label><div id="ec-options" hidden></div></div>
  <div class="ec-quick"><span>Explore</span>${['arc','geoals','proact','hpo','ohdsi'].map(id=>`<a href="#resource-${id}" ${id===focus?'aria-current="true"':''}>${safe(nick(get(id)))}</a>`).join('')}</div></div><div id="ec-panel"></div>`;
  const input=$('#ec-search'),box=$('#ec-options');
  input.oninput=()=>{
   const q=input.value.trim(),list=all.filter(x=>find(x,q)).sort((a,b)=>Number(matches(b.name,q))-Number(matches(a.name,q))||Number(profile(b))-Number(profile(a)));
   box.hidden=!q;
   box.innerHTML=`<small role="status">${list.length?list.length+' matches':'No results. Try a shorter search.'}</small>`+list.slice(0,7).map(r=>`<a href="#resource-${r.id}"><strong>${safe(r.name)}</strong><small>${safe(r.category)} · ${safe(r.region)}</small></a>`).join('')+(list.length>7?' <button id="ec-all" class="clear">See all matches in directory</button>':'');
   if($('#ec-all'))$('#ec-all').onclick=()=>{setFilters({text:q});location.hash='directory'}
  };
  $('.ec-find').onkeydown=e=>{
   let links=[input,...$$('a,button',box)],i=links.indexOf(e.target);
   if(e.key==='Escape'){box.hidden=true;input.focus()}
   if(e.key==='Enter'&&e.target===input&&!box.hidden){e.preventDefault();links[1]?.click()}
   if(['ArrowDown','ArrowUp'].includes(e.key)&&!box.hidden){e.preventDefault();links[(i+(e.key==='ArrowDown'?1:links.length-1))%links.length].focus()}
  };
  $('.ec-find').onfocusout=e=>{if(e.relatedTarget&&!$('.ec-find')?.contains(e.relatedTarget))box.hidden=true};
  draw();
 }
 function setFilters(values){Object.assign(filters,{text:'',topic:'',region:'',category:'',scope:'',page:0},values)}
 function directory(){
  const label=(id,title,values)=>`<select aria-label="${title}" data-filter="${id}"><option value="">${title}</option>${options(values,filters[id])}</select>`;
  out.innerHTML=`<h2>Research directory</h2><p>Compare up to three resources. The ${profiles.length} research profiles include study questions and access notes. The other ${all.length-profiles.length} entries are leads to check with the original source.</p>
  <div class="ec-filter"><label class="field">${icon('search',20)}<input id="ec-query" type="search" aria-label="Search directory" placeholder="Search the directory" value="${safe(filters.text)}"></label>
  ${label('category','All categories',categories)}${label('region','All regions',uniq(all.map(x=>x.region)).sort())}${label('topic','All topics',topics)}${label('scope','All entries',['Research profile','Directory lead'])}<button type="button" class="clear" id="ec-reset">Reset</button></div>
  <div id="ec-comp">${comparison()}</div><div id="ec-list"></div>`;
  $('#ec-reset').onclick=()=>{setFilters({});directory();$('#ec-query').focus()};
  $('#ec-query').oninput=e=>{filters.text=e.target.value;filters.page=0;renderList()};
  $$('[data-filter]',out).forEach(s=>s.onchange=()=>{filters[s.dataset.filter]=s.value;filters.page=0;renderList()});
  renderList();
 }
 function renderList(){
  const f=filters,results=sorted.filter(r=>['category','region'].every(k=>!f[k]||r[k]===f[k])&&(!f.topic||r.topics.includes(f.topic))&&(!f.scope||note(r)===f.scope)&&find(r,f.text));
  const start=f.page*12,rows=results.slice(start,start+12);
  $('#ec-list').innerHTML=`<div class="ec-between ec-count"><strong role="status">${rows.length?(start+1)+'–'+(start+rows.length)+' of '+results.length+' resources':'No results. Try fewer filters.'}</strong>${rows.length?dl('ec-export','Export filtered CSV'):''}</div>
  ${rows.map(r=>`<article class="ec-entry"><div><small>${safe(r.category)} · ${safe(r.region)}</small><h3>${keyLink(r.id,r.name)}</h3></div><div>${r.use?safe(r.use):safe(r.topics.join(' · '))}<small>${note(r)}</small></div>${compareButton(r)}</article>`).join('')}
  <div class="ec-between ec-end"><button class="clear" id="ec-back" ${start?'':'disabled'}>Previous</button><span class="small">${results.length?'Page '+(f.page+1)+' of '+Math.ceil(results.length/12):''}</span><button class="clear" id="ec-next" ${start+12<results.length?'':'disabled'}>Next</button></div>`;
  if(rows.length)$('#ec-export').onclick=()=>exportRows(results);
  const go=n=>{filters.page+=n;renderList();$('#ec-list').scrollIntoView();$('.ec-entry a')?.focus({preventScroll:true})};
  $('#ec-back').onclick=()=>go(-1);$('#ec-next').onclick=()=>go(1);
 }
 function guides(){
  const [key,title,question,ids,task,lesson,tool,label,sheet]=D.journeys[guide];
  const labHref=tool==='file-lab'?fileUrl({digital:'voice',genomics:'genetics',multisite:'respiratory'}[key]):url(tool);
  out.innerHTML=`<div class="ec-guides"><select id="ec-guide-pick" aria-label="Select a study guide">${D.journeys.map(([id,t],i)=>`<option value="${id}" ${guide===i?'selected':''}>${safe(t)}</option>`).join('')}</select><nav aria-label="Study guides">${D.journeys.map(([id,t],i)=>`<a href="#guide-${id}" ${i===guide?'aria-current="true"':''}><span>${String(i+1).padStart(2,'0')}</span>${safe(t)}</a>`).join('')}</nav>
   <div><div class="kicker">${safe(title)}</div><h2>${safe(question)}</h2><p>${safe(task)}</p><aside class="synthetic-note"><strong>Synthetic data only</strong><span>Use invented records for the exercises. The sources below are references for study planning.</span></aside>
   <ol>${ids.split(' ').map(id=>{let r=get(id);return `<li>${keyLink(id,r.name)}<p>${safe(r.use||summary(r))}</p></li>`}).join('')}</ol>
   <div class="row"><a class="button" href="${safe(labHref)}">${safe(label)} ${icon('arrow')}</a>${key==='digital'?anchoredLink(fileUrl('voice'),'Inspect file metadata'):''}${key==='trials'?link('regulatory','Regulatory precedents'):''}${link('training/'+lesson,'Related lesson')}${minilink(wsUrl(sheet),'Open worksheet')}</div>
   <div class="ec-end">${dl('ec-guide-export','Download study guide')}</div></div></div>`;
  $('#ec-guide-pick').onchange=e=>{location.hash='guide-'+e.target.value};
  $('#ec-guide-export').onclick=()=>download('ALS-'+key+'-guide.txt',[title,'Synthetic data only for exercises. Resource descriptions are for study planning.',question,task,...ids.split(' ').map(id=>{let r=get(id);return [r.name,r.use||summary(r),r.url].join('\n')}),...['training/'+lesson,tool,'worksheets'].map(p=>publicUrl(p==='worksheets'?wsUrl(sheet):p===tool?labHref:url(p)))].join('\n\n'))
 }
 function quality(){
  const edges=all.flatMap(r=>nearby(r).map(([id,why])=>[r.id,id,why]));
  out.innerHTML=`<h2>Sources & exports</h2><p class="measure">The network, guides, timeline and directory are part of the ALS TDI site. The literature search offers an optional connection to external research indexes.</p>
  <div class="ec-stats">${[[profiles.length,'Research profiles'],[all.length-profiles.length,'Directory leads'],[topics.length,'Research topics'],[D.milestones.length,'Cited milestones']].map(([n,t])=>`<div><strong>${n}</strong> ${t}</div>`).join('')}</div>
  <div class="ec-two"><div><h3>How to read an entry</h3><p>Research profiles provide a source, a question and a note on use. The wider directory draws on a preliminary, AI-drafted collection. The original descriptions have been omitted. Names, topics and research affiliations may change. Some links identify a host organization or an earlier event. Verify current details with the source.</p>
  <h3>How the network works</h3><p>Each view starts with related profiles, then resources in the same study guide. A smaller network also shows suggestions based on shared topics or categories. Up to six appear at a time. The exported connections include their display reason. These are navigation aids and cannot establish who shares data, funds research or collaborates.</p>
  <h3>What was checked</h3><p>Each build checks unique identifiers, internal references and source URL structure. These checks cannot verify external content, data availability, deadlines or study eligibility.</p></div>
  <aside class="sidebox"><h3>Use the research index</h3><p>The CSV includes descriptions or review steps, study questions, access notes and source links. JSON also includes the study guides and milestones.</p>
  ${dl('ec-csv','Directory CSV')}<br>${dl('ec-edge','Network CSV')}<br>${dl('ec-json','Full local index (JSON)')}
  <h3>Data credit</h3><p>Adapted from <cite>MND Ecosystem Atlas</cite>, ALS Therapy Development Institute, v0.4.1, under ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. Revised selection, topic links, summaries, interface and educational content. The directory is a local edition and does not update automatically.</p>${link('about','Research contacts & corrections')}</aside></div>`;
  $('#ec-csv').onclick=()=>exportRows(all);
  $('#ec-edge').onclick=()=>csv('ALS-MND-network.csv',[['From ID','To ID','Display reason','From','To','Connection type'],...edges.map(([i,j,w])=>[i,j,w,get(i).name,get(j).name,'Exploration only'])]);
  $('#ec-json').onclick=()=>download('ALS-MND-index.json',JSON.stringify({credit:'Adapted from MND Ecosystem Atlas, ALS Therapy Development Institute, v0.4.1. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/',scope:'Research leads. Connections are for navigation only.',resources:all,connections:edges,studyGuides:D.journeys,milestones:D.milestones},null,2),'application/json')
 }
 function routeView(initial=false){
  let code=location.hash.slice(1);
  if(code==='main'&&view)return;
  if(code==='curated')code='directory';
  if(code.startsWith('resource-')&&get(code.slice(9))){focus=code.slice(9);code='network'}
  if(code.startsWith('guide-')){guide=Math.max(0,D.journeys.findIndex(j=>j[0]===code.slice(6)));code='journeys'}
  const screens={network,directory,journeys:guides,timeline:()=>renderTimeline(out),opportunities:()=>renderOpportunities(out),literature:()=>renderLiterature(out),quality};
  view=Object.hasOwn(screens,code)?code:'network';
  neighbors=0;
  $$('[data-ec-view]').forEach(a=>a.dataset.ecView===view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  screens[view]();
  if(!initial){out.focus({preventScroll:true});$('.ec-nav').scrollIntoView({block:'start'})}
 }
 out.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return;
  if(t.hasAttribute('data-topic')&&t.closest('.ec-tags')){setFilters({topic:t.dataset.topic});location.hash='directory'}
  if(t.dataset.add||t.dataset.empty){
   const id=t.dataset.add;
   if(!id)compare=[];else if(compare.includes(id))compare=compare.filter(i=>i!==id);else if(compare.length<3)compare.push(id);
   $$('.ec-add',out).forEach(b=>{let on=compare.includes(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Selected':'+ Compare';b.disabled=compare.length===3&&!on});
   $('#ec-comp').innerHTML=comparison();
   if(compare.length>1&&t.classList.contains('ec-add'))$('#ec-comp').scrollIntoView({block:'start'});
   if(!document.contains(t))($('[data-empty]',out)||$('.ec-add',out))?.focus({preventScroll:true});
  }
  if(t.id==='ec-cmp-export')exportRows(compare.map(get),'comparison');
  if(t.hash&&location.hash===t.hash&&t.hash.startsWith('#resource-')){e.preventDefault();routeView()}
 });
 document.addEventListener('click',e=>{const box=$('#ec-options');if(box&&!e.target.closest('.ec-find'))box.hidden=true});
 addEventListener('hashchange',()=>routeView());
 const q=new URLSearchParams(location.search).get('q');
 if(q&&!location.hash){setFilters({text:q});history.replaceState(null,'',url('ecosystem')+'#directory')}
 routeView(true)
}
