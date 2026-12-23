'use strict';
const arcForm='https://www.als.net/arc/data-commons/contact-us/';
const arcDoi='https://doi.org/10.71944/C3NA-9124';
const arcCitation='ALS Therapy Development Institute (ALS TDI). (2023). ALS Research Collaborative (ARC) [Data set]. Amyotrophic Lateral Sclerosis Therapy Development Institute.';
const geoArchive='https://www.als.net/als-town-hall/archive/08252026/';
function geoFeature(){
 return `<section class="geo-session" id="geoals-town-hall" aria-labelledby="geo-heading">
 <div class="geo-panel">
 <div class="kicker">ALS TDI &amp; GeoALS</div>
 <h2 id="geo-heading">GIS and ALS Research<span>Mapping Place, Exposure, and Risk</span></h2>
 <p>How far is the nearest ALS clinic? Which address belongs in an exposure study? Explore how geographic information systems connect research questions to place.</p>
 <div class="row">${link(geoArchive,'View the Town Hall at ALS TDI')}${route==='mapping'?link('#als-geospatial-story-map','Explore the maps'):link('mapping','Explore geography and ALS')}</div>
 <small>ALS TDI asks for contact information to access this recording.</small>
 </div>
 <a class="geo-cover" href="${geoArchive}" aria-label="Open the August 25, 2026 GeoALS Town Hall in the ALS TDI archive">
  <span>${icon('map',39)}</span><strong>GeoALS Town Hall</strong><span>August 25, 2026</span>
 </a></section>`
}
function toolsPage(){
 const data=[
  ['ga4gh','list','ARC data dictionaries','Search the survey and OMOP field names. Confirm which variables are available in the specific release you request.'],
  ['als-tdi-omop-data-set','data','ARC in OMOP','Review the content, coverage, source systems and limitations of the ALS TDI OMOP release.'],
  ['omop-2026-refresh','clock','2026 data refresh','Compare releases and check changes to the survey rounds, linked laboratory results and vocabulary versions.']
 ];
 const methods=[
  [forge,'code','Registry Forge ALS','Explore ALS TDI’s open-source software for organizing electronic health records and producing OMOP tables and Phenopackets.'],
  ['guid','net','GUIDs & record linkage','Check identifier compatibility across ALS registries, clinical studies and biobanks. Create a linkage plan without entering identifiers.'],
  ['cdisc','list','CDISC to OMOP','Compare trial domains with OMOP tables. Build a conversion plan and review starter code for a selected domain.'],
  ['mapping','map','Geography & GIS','Explore ALS TDI’s geographic research, the GeoALS Town Hall and environmental health resources.'],
  ['regulatory','book','ALS regulatory precedents','Compare dated agency decisions and follow the evidence back to its original sources.'],
  ['ecosystem','scope','ALS/MND ecosystem','Locate registries, research groups and standards. Check each provider’s documentation and access process.']
 ];
 return `<section class="mast arc-mast"><div class="wrap">
 <div class="crumb">${link('','Home','',false)}<span>/</span>Tools &amp; data</div>
 <div class="arc-intro"><div><div class="kicker">Researcher access</div><h1>ALS Research Collaborative <span>(ARC)</span></h1>
 <p class="lead">The ARC Study is ALS TDI’s longitudinal natural history study. Researchers can request access to surveys, functional assessments, speech, movement and genetic data through the ARC Data Commons.</p>
 <div class="row">${button(arcForm,'Request ARC data access')}${link(commons,'ARC Data Commons')}</div></div>
 <aside aria-labelledby="arc-citation"><h2 id="arc-citation">Cite the ARC data set</h2>
 <a href="${arcDoi}" class="arc-doi">DOI 10.71944/C3NA-9124 ${icon('up',16)}</a>
 <p id="arc-reference">${arcCitation}</p><button type="button" class="textlink" id="copy-arc">${icon('paper',17)} Copy citation with DOI</button>
 <span role="status" id="arc-copied"></span></aside></div></div></section>
 <div class="wrap block">
 <section id="access">${section('Work with ARC data','ga4gh','Browse dictionaries')}
 <p class="measure">Use the request form to contact the ARC team with your research question, study population and measures. Confirm coverage, permitted uses and available files with the team. Individual ARC records are available only through approved access.</p>
 ${cards(data)}</section>
 <section class="space" id="research-tools">${section('Research tools & references')}${cards(methods)}</section>
 <p class="small space">The ARC citation follows ${link(commons,'ALS TDI’s data citation instructions')}. For analyses of a specific extract, also record its version and release date.</p>
 </div>`
}
function toolsEvents(){
 $('#copy-arc').onclick=async()=>{
  const citation=arcCitation+' '+arcDoi;
  try{await navigator.clipboard.writeText(citation);$('#arc-copied').textContent='Citation copied.'}
  catch{download('ARC-citation.txt',citation+'\n');$('#arc-copied').textContent='Citation saved as a text file.'}
 }
}
