'use strict';
// Planning categories only. No person-level inputs, network requests or persistent storage.
function guidEvents(){
 const panel=$('#guid-plan');
 if(!panel)return;
 const aims=[
  ['Count overlap','Ask the authorized linkage team for distinct counts in each source, confirmed overlap, unresolved records and exclusions. Release only approved summaries.'],
  ['Describe change over time','Request a project key and the minimum repeated measures needed. Confirm the start date, visit windows and handling of changes in data coverage.'],
  ['Pair measurements or specimens','Request a project key plus the event and specimen keys needed for the pairing. Define the time window and tie rule, then count unpaired events.']
 ];
 const systems=[
  ['Unknown or mixed systems','Inventory the issuer, study, scope and release of each identifier before choosing a matching method.'],
  ['Verified common GUID system','Ask the steward to confirm the same identifier scope and version, assess missing codes and resolve duplicates in the approved environment.'],
  ['Different NeuroSTAmPs','Request an authorized crosswalk from the responsible linkage team. The codes can differ for the same person across applications.'],
  ['Local IDs only','Ask whether an approved mapping or linkage service exists. If no permitted route exists, report source-specific summaries and leave overlap unknown.']
 ];
 const sources=[
  ['ALS registry','Separate people from registrations. Check for repeat enrollment, proxy reports and changes to local IDs.'],
  ['Clinical trial','Document eligibility dates, randomization and extension phases. Check for overlap before using an external comparison group.'],
  ['Health records','Confirm coverage by facility and period. Check how sites handle medical record number changes and duplicate exports.'],
  ['Biobank','Distinguish donors, draws, aliquots and assay runs. Obtain the permitted specimen manifest for event matching.'],
  ['Speech or wearable data','Distinguish participants from devices and sessions. Confirm whether permissions cover recordings or only derived features.']
 ];
 const checks=[
  ['Purpose','Investigator','The team has defined the intended use, source releases, study period and minimum output.'],
  ['Permission','Study and privacy leads','The responsible offices have confirmed the proposed linkage and use for every source.'],
  ['Method','Data steward','The team has documented the permitted linkage method, roles, environment and crosswalk access.'],
  ['Quality','Analyst','The plan accounts for ambiguous, missed and incorrect links and differences in coverage.'],
  ['Release','Release reviewer','The team has agreed on disclosure review, retention, corrections and withdrawal handling.']
 ];
 const options=list=>list.map(([label],i)=>`<option value="${i}">${safe(label)}</option>`).join('');
 panel.innerHTML=`<div class="sidebox">
  <div class="columns">
   <label><strong>Purpose</strong><br><select id="guid-aim">${options(aims)}</select></label>
   <label><strong>Available identifiers</strong><br><select id="guid-system">${options(systems)}</select></label>
  </div>
  <fieldset class="space"><legend>Sources in scope</legend>
   ${sources.map(([label],i)=>`<label class="choice"><input type="checkbox" name="guid-source" value="${i}" ${i<2?'checked':''}>${safe(label)}</label>`).join('')}
  </fieldset>
  <div id="guid-actions" aria-live="polite"></div>
 </div>
 <h3>Decisions to document</h3>
 <p class="small">Check each item once the team has documented it. Changing the scope resets the checklist. Download a copy to retain the plan.</p>
 ${checks.map(([key,owner,task],i)=>`<label class="choice task"><input type="checkbox" name="guid-check" value="${i}"><span><strong>${key}</strong><span>${task}</span><small>Suggested lead · ${owner}</small></span></label>`).join('')}
 <p id="guid-status" role="status"></p>
 <div class="row">
  <button type="button" class="button" id="guid-export">${icon('download',16)} Download plan (CSV)</button>
  <button type="button" class="textlink" id="guid-blank">${icon('download',16)} Blank template (CSV)</button>
  <button type="button" class="textlink" id="guid-reset">Reset</button>
 </div>`;
 const field=id=>$('#guid-'+id,panel);
 const src=$$('[name=guid-source]',panel),review=$$('[name=guid-check]',panel);
 const scope=()=>sources.filter((_,i)=>src[i].checked);
 const purpose=()=>aims[field('aim').value],method=()=>systems[field('system').value];
 function status(){
  const open=checks.filter((_,i)=>!review[i].checked);
  field('status').textContent=scope().length<2?'Select at least two sources to prepare a plan.':
    open.length?`${checks.length-open.length} of ${checks.length} documented. Next item for review · ${open[0][0]}`:
    'All checklist items marked. Verify the formal decisions in each source’s approved documentation.';
 }
 function update(){
  const selected=scope(),missing=selected.length<2;
  field('export').disabled=missing;
  review.forEach(box=>{box.checked=false;box.disabled=missing});
  field('actions').innerHTML=missing?'<p>Choose at least two sources above.</p>':
   `<h3>What to request</h3><p>${purpose()[1]}</p>
    <h3>How to handle identifiers</h3><p>${method()[1]}</p>
    <h3>Source checks</h3><ul>${selected.map(([label,task])=>`<li><strong>${label}.</strong> ${task}</li>`).join('')}</ul>`;
  status();
 }
 function exportPlan(blank){
  const rows=[['Planning item','Selection','Question or action','Suggested lead','Review status','Decision reference (no personal data)','Review date']];
  function add(label,selected,action,role='',state=''){rows.push([label,selected,action,role,state,'',''])}
  add('Purpose',blank?'':purpose()[0],blank?'What is the minimum output needed for this research question?':purpose()[1],'Investigator');
  add('Identifiers',blank?'':method()[0],blank?'Which system and scope applies to each source? How can an authorized team resolve the links?':method()[1],'Data steward');
  if(blank){
   for(let i=1;i<=sources.length;i++)add('Source '+i,'','Record the source type and release, unit of observation, linkage constraints and coverage.','Source steward');
  }else{
   scope().forEach(([label,task],i)=>add('Source '+(i+1),label,task,'Source steward'));
  }
  checks.forEach(([key,owner,task],i)=>add(key,'',task,owner,blank?'':review[i].checked?'Marked documented':'Pending'));
  add('Scope reminder','','Planning only. This worksheet grants no permission. Do not enter identifiers or personal data.');
  csv('ALS-linkage-'+(blank?'template':'plan')+'.csv',rows);
 }
 [...src,field('aim'),field('system')].forEach(el=>el.onchange=update);
 review.forEach(box=>box.onchange=status);
 field('export').onclick=()=>exportPlan(false);
 field('blank').onclick=()=>exportPlan(true);
 field('reset').onclick=()=>{
  field('aim').selectedIndex=field('system').selectedIndex=0;
  src.forEach((box,i)=>box.checked=i<2);
  update();field('aim').focus();
 };
 update();
}
