'use strict';
// One delivery at a time. Projections use the selected source tables only.
// No participant data or user-supplied code enters this page.
function cdiscEvents(){
 const root=$('#cdisc-plan');if(!root)return;
 const rows=[
  ['DM','Demographics','PERSON','BRTHDTC SEX RACE ETHNIC RFSTDTC ARMCD ACTARMCD','Check birth year, participant linkage and arm history.'],
  ['SV','Subject visits','VISIT_OCCURRENCE','VISITNUM SVSTDTC SVENDTC','Check actual encounters and unscheduled visits.'],
  ['SE','Subject elements','Trial layer','SESEQ ETCD SESTDTC SEENDTC','Reconcile observed periods, changes of arm and washout.'],
  ['DS','Disposition','Trial layer / DEATH','DSSEQ DSTERM DSDECOD DSCAT DSSTDTC','Separate discontinuation, withdrawal, death and loss to follow-up.'],
  ['QS','Questionnaires','OBSERVATION / MEASUREMENT','QSSEQ QSCAT QSTESTCD QSORRES QSSTRESC QSSTRESN QSDTC','Review scale version, respondent and completeness before scoring.'],
  ['FT','Functional tests','MEASUREMENT / OBSERVATION','FTSEQ FTTESTCD FTORRES FTSTRESN FTSTRESU FTDTC','Verify task, instructions and allowed assistance.'],
  ['RS','Clinical classifications','OBSERVATION / MEASUREMENT','RSSEQ RSTESTCD RSORRES RSSTRESC RSDTC','Separate classification and derivation from observed responses.'],
  ['LB','Laboratory results','MEASUREMENT','LBSEQ LBTESTCD LBSPEC LBORRES LBORRESU LBSTRESC LBSTRESN LBSTRESU LBDTC','Review analyte, specimen, method, unit and reference intervals.'],
  ['VS','Vital signs','MEASUREMENT','VSSEQ VSTESTCD VSPOS VSORRES VSORRESU VSSTRESN VSSTRESU VSDTC','Check posture, raw result and standardized units.'],
  ['MH','Medical history','CONDITION_OCCURRENCE / OBSERVATION','MHSEQ MHTERM MHDECOD MHSTDTC MHENDTC','Review ongoing and historical conditions separately.'],
  ['AE','Adverse events','CONDITION_OCCURRENCE / Trial layer','AESEQ AETERM AEDECOD AESTDTC AEENDTC AESER AESEV AEREL','Check event definition. Preserve attribution and seriousness.'],
  ['PR','Procedures','PROCEDURE_OCCURRENCE','PRSEQ PRTRT PRDECOD PRSTDTC PRENDTC','Review performed versus planned procedures and date precision.'],
  ['EX','Exposure','DRUG_EXPOSURE / Trial layer','EXSEQ EXTRT EXDOSE EXDOSU EXROUTE EXSTDTC EXENDTC','Review masking, placebo and intervals before mapping active exposure.'],
  ['EC','Exposure as collected','DRUG_EXPOSURE / Trial layer','ECSEQ ECTRT ECDOSE ECDOSU ECSTDTC ECENDTC','Match to EX and document which representation is used.'],
  ['CM','Concomitant medications','DRUG_EXPOSURE','CMSEQ CMTRT CMDECOD CMDOSE CMDOSU CMROUTE CMSTDTC CMENDTC','Review ingredient, formulation, indication and dates.'],
  ['RELREC','Record relationships','Trial layer','RDOMAIN IDVAR IDVARVAL RELTYPE RELID','Check record-level versus domain-level links. Some relationships have no person identifier.'],
  ['ADSL','Analysis populations','Trial layer','TRT01P TRT01A','Confirm actual variable names for treatments, analysis sets and censoring.']
 ];
 const presets=[['Function','DM SV DS QS FT ADSL'],['Labs & respiratory','DM SV DS LB VS'],['Treatment & safety','DM SE DS EX EC CM AE MH PR ADSL'],['All sources',rows.map(r=>r[0]).join(' ')]];
 const formats={SQL:'sql',R:'R',Python:'py',SAS:'sas'};
 const id=k=>$('#cd-'+k,root);
 const targets=uniq(rows.flatMap(r=>r[2].split(' / '))).sort();
 root.innerHTML=`<div class="notice" style="margin:12px 0;padding:clamp(14px,3vw,26px)">
 <div class="kicker">Source inventory</div>
 <div class="buttons" style="margin:14px 0">${presets.map(([name],i)=>`<button type="button" data-cd-set="${i}">${name}</button>`).join('')}<button type="button" id="cd-clear">Clear</button></div>
 <details id="cd-picker"><summary id="cd-summary"></summary>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:8px">${rows.map(([k,label])=>`<label class="choice" style="margin:0;font-size:15px"><input type="checkbox" value="${k}">${k} · ${label}</label>`).join('')}</div>
 <p class="small">Check the page’s full crosswalk for trial design, supplemental qualifiers and other analysis tables. The builder covers selected sources.</p></details>
 <p id="cd-selected" role="status" class="small"></p>
 <div class="row"><button class="button" type="button" id="cd-plan">${icon('download',17)} Mapping plan CSV</button>
 <label>Starter language <select id="cd-language">${Object.keys(formats).map(lang=>`<option>${lang}</option>`).join('')}</select></label>
 <button type="button" class="textlink" id="cd-download">${icon('download',17)} Download code</button></div>
 <details style="margin-top:16px"><summary>Preview source checks and code</summary>
 <p class="small">Run inside a controlled workspace only. Use one release per run with imported tables named by domain, uppercase source columns and approved access. R and Python expect a named list or dictionary of tables called <code>raw</code>. SAS expects the library <code>raw</code>. SQL uses the current schema. Adjust optional fields against Define-XML. The scripts profile source rows and missing study or subject keys. They do not insert events or assign concepts.</p>
 <pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code id="cd-preview"></code></pre></details></div>
 <details><summary>Look up source domains from an OMOP target</summary>
 <label>Target table or companion layer <select id="cd-target">${targets.map(name=>`<option>${name}</option>`).join('')}</select></label>
 <div id="cd-reverse"></div>
 <p class="small">Use this index to locate candidate source records. OMOP rows alone cannot recover trial forms, planned visits, analysis flags or the exact regulatory submission. Trace source row IDs through the ETL log.</p></details>`;
 const selected=()=>rows.filter(([k])=>$('input[value="'+k+'"]',root).checked);
 function script(){
  const lang=id('language').value,sql=lang==='SQL',sas=lang==='SAS';
  const comment=s=>sql?'-- '+s:sas?'/* '+s+' */':'# '+s;
  const parts=[comment('ALS trial source audit. One imported release per run in a controlled workspace.'),
   comment('Verify optional columns against Define-XML. No OMOP writes or concept assignments.'),
   comment('Counts below profile missing study or subject keys. Inspect exceptions before mapping.')];
  if(lang==='Python')parts.push('# raw maps uppercase source names to pandas DataFrames.\nimport pandas as pd');
  if(lang==='R')parts.push('# raw is a named list of data frames keyed by uppercase source name.');
  if(sas)parts.push('proc sql;');
  for(const [k,label,target,fields,check] of selected()){
   const cols=('STUDYID USUBJID '+fields).split(' ');
   const names=cols.map(s=>'"'+s+'"').join(', ');
   parts.push('',comment(k+' - '+label+' -> '+target),comment(check),comment('Inspect '+fields));
   if(sql||sas){
    const tableName=(sas?'raw.':'')+k;
    const empty=field=>sas?'missing('+field+')':field+" IS NULL OR TRIM("+field+") = ''";
    parts.push(`SELECT '${k}' AS source_domain,
       COUNT(*) AS source_rows,
       COUNT(CASE WHEN ${empty('STUDYID')} THEN 1 END) AS missing_study,
       COUNT(CASE WHEN ${empty('USUBJID')} THEN 1 END) AS missing_subject
FROM ${tableName};`);
   }else if(lang==='R'){
    parts.push(`d <- raw[["${k}"]]
stopifnot(is.data.frame(d))
fields <- c(${names})
print(setdiff(fields, names(d)))
stopifnot(all(c("STUDYID", "USUBJID") %in% names(d)))
blank <- function(x) sum(is.na(x) | trimws(as.character(x)) == "")
print(data.frame(domain="${k}", rows=nrow(d),
                 missing_study=blank(d[["STUDYID"]]),
                 missing_subject=blank(d[["USUBJID"]])))`);
   }else{
    parts.push(`d = raw["${k}"]
fields = [${names}]
print("${k} absent fields", sorted(set(fields) - set(d.columns)))
keys = d[["STUDYID", "USUBJID"]].astype("string").fillna("")
blank = keys.apply(lambda col: col.str.strip().eq("").sum())
print("${k}", len(d), "rows", blank.to_dict())`);
   }
  }
  if(sas)parts.push('quit;');
  return parts.join('\n')+'\n';
 }
 function update(){
  const a=selected(),list=a.map(r=>r[0]);
  id('selected').textContent=(list.length?list.join(' · '):'Select at least one source to download a plan or starter.')+(list.length&&!list.includes('DM')?' · Confirm how subjects will link without DM.':'');
  id('summary').textContent='Choose individual files ('+list.length+' of '+rows.length+')';
  id('plan').disabled=id('download').disabled=!list.length;
  id('preview').textContent=list.length?script():'No source selected.';
  $$('[data-cd-set]',root).forEach(b=>{
   const set=presets[+b.dataset.cdSet][1].split(' ');
   b.setAttribute('aria-pressed',String(set.length===list.length&&list.every(k=>set.includes(k))));
  });
 }
 function preset(s){
  const list=s.split(' ');
  $$('input',root).forEach(b=>b.checked=list.includes(b.value));update();
 }
 $$('[data-cd-set]',root).forEach(b=>b.onclick=()=>preset(presets[+b.dataset.cdSet][1]));
 id('clear').onclick=()=>preset('');
 $$('input, #cd-language',root).forEach(b=>b.onchange=update);
 id('target').onchange=()=>{id('reverse').innerHTML=table(['Source','Fields to inspect','Check'],rows.filter(r=>r[2].split(' / ').includes(id('target').value)).map(r=>[r[0],r[3],r[4]]))};
 id('plan').onclick=()=>csv('ALS-CDISC-OMOP-plan.csv',[
  ['Source','Meaning','Fields to review','Candidate routing','Verification','Release','Row key','Source vocabulary','Standard concept','Vocabulary version','Date rule','Unit rule','Exceptions','Owner','Review status'],
  ...selected().map(([k,label,target,fields,check])=>[k,label,'STUDYID USUBJID '+fields,target,check,'','','','','','','','','','Pending review'])
 ]);
 id('download').onclick=()=>download('ALS-CDISC-audit.'+formats[id('language').value],script());
 preset(presets[0][1]);id('target').value='MEASUREMENT';id('target').onchange();
}
