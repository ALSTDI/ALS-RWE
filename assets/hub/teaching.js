'use strict';

// Minutes, route, anchor, activity and learner prompt. The two handouts share the same plan.
const classPlans=[
 ['Audio and wrist motion','Identify a recording artifact before interpreting a change in function.',[
  [5,'case-study','','Read the fictional case','What could explain fewer active minutes with an unchanged functional score? Write down two explanations.'],
  [7,'signal-lab','audio','Find the gap','Toggle the recording gap while keeping gain fixed. Log both sound times. Turn up the gain in the model and mark which peaks you would question.'],
  [9,'signal-lab','wearable','Choose a denominator','At the default threshold, count worn, missing and off-wrist seconds. Compare active seconds divided by the whole minute with active seconds divided by valid wear time.'],
  [4,'signal-lab','report','Report the decision','Save the results and write a sentence about what the device measured. Which clinical inference would go beyond the data?']
 ],'The audio has 2.60 seconds of detected sound with the gap and 3.00 without it at the original gain. In the default wrist example, 30 active seconds are 50% of the minute and 75% of the 40 valid seconds. Ten seconds are missing and ten are off wrist. The signals and the separate fictional case do not establish progression.'],
 ['Cohort Discovery','Explain why two defensible follow-up rules can produce different results.',[
  [5,'cohort-discovery','','Choose a rule','Predict what happens if two billing entries on one day count as a single date.'],
  [10,'sql-lab','','Run the first two queries','Count code rows, people and people with codes on different dates. Explain how a pending review affects the result.'],
  [10,'cohort-lab','','Check follow-up','Use reviewed ALS and change only the day 90 window from 14 to 7 days on either side. Save both flow diagrams.'],
  [5,'cohort-discovery','','Defend the denominator','Use the answer key to check your counts. Explain why the two exercises cannot be joined.']
 ],'The SQL lab has 11 code rows, six people with codes and four people with codes on different dates. One of the four awaits review. In the independent cohort explorer, seven of 13 reviewed cases have paired scores in the wider window and five of 13 in the narrower one. The baseline requirement alone leaves 12.'],
 ['Map the evidence','Distinguish duplicate records from multiple reports of one study.',[
  [8,'scoping-review','review-plan','Write a protocol','Choose movement at home. Agree on the population and context. Decide whether an ALS subgroup must be separately described.'],
  [7,'scoping-review','review-search','Test search terms','Identify a term that improves recall and a term that might remove relevant studies. Save the query for later testing.'],
  [16,'scoping-review','review-screen','Screen the practice set','Apply the fixed exercise rules to the synthetic reports. Resolve a disagreement and record the reason.'],
  [9,'scoping-review','review-map','Map included studies','Compare the number of reports with the number of studies. Which rows share a study?'],
  [5,'scoping-review','review-report','Report a gap','Explain what an empty cell in your map can and cannot tell a reader.']
 ],'Remove repeated records for the same report. Keep eligible companion reports, link them to one study and check for overlapping samples. A gap describes this search and these eligibility criteria. It cannot establish that no research exists.'],
 ['Regulatory evidence','Distinguish the evidence for a decision from the questions left for follow-up.',[
  [5,'training/comparisons','','Define the contrast','Name the population, outcome and time zero needed for a fair comparison.'],
  [12,'regulatory','rg-list','Read a regulatory decision','Search for tofersen and open the US record for Qalsody. What evidence supported the decision at the time? What question remained for follow-up?'],
  [8,'trial-data','','Trace the outcome','Choose one endpoint and list three differences that could make a trial and an observational cohort hard to compare.'],
  [5,'training/trial-reuse','','Write a limitation','Name one difference between the groups that could bias the comparison. How would you investigate it?']
 ],'A change in a biomarker and a change in clinical function answer different questions. Distinguish the trial evidence from follow-up obligations. Document differences in eligibility, assessment timing and loss to follow-up before proposing any comparison. These are public historical decisions. Use only synthetic data in the exercise.']
];
const sessionMinutes=steps=>steps.reduce((sum,step)=>sum+step[0],0);
function teachingPage(){
 const title=inBook?'Teach from this copy':'Offline teaching edition';
 const desc=inBook?'This file contains the ALS TDI hub. Choose a teaching plan below or explore the full site. You can run the exercises without a connection.':'Take the ALS TDI lessons, practice labs and instructor materials into the classroom. Save one HTML file and open it in a desktop browser, even without Wi-Fi.';
 const action=inBook?button('','Open the full hub'):`<a class="button" id="teach-download" href="${root}ALS-RWE.html" download="ALS-RWE.html">${icon('download')} Download ALS-RWE.html</a>`;
 return intro('Training',title,desc,`<div class="row">${action}${link('#plans','Choose a teaching plan')}${link('teaching','60-minute workshop')}</div>`,'training')+
 `<div class="wrap block teach">
 <div class="tc-info">
 <div><div class="kicker">${inBook?'In this file':'Before class'}</div><h2>${inBook?'Start anywhere':'Save, open and test'}</h2>
 <p>${inBook?'Use the menus or local search to reach every page. Follow Teaching plans at the top of each page to return here.':'Save the file on each teaching computer. Open it from Downloads in a current desktop browser with JavaScript enabled. Disconnect briefly and try the first SQL query and audio preview. No installation or sign-in is needed.'}</p>
 <p>${D.lessons.length} lessons, the SQL engine, generated audio and movement samples, screening activities and the regulatory library are built in. You can also save the slide decks, workbooks and notebooks from the instructor pages.</p>
 <div class="row">${link('training','Lesson list')}${link(train+'/slides','Instructor kits')}${link('tools','All tools')}</div></div>
 <aside><h3>What needs a connection?</h3><p>External articles, agency documents, live searches, Colab and hosted ATLAS tools require internet access. The public summaries, local exercises and downloadable search strategies work offline.</p>
 <p>Save your work before leaving a page. Progress can depend on browser settings. Slides and notebooks need a compatible viewer or runtime.</p>
 <strong>Edition · ${D.edition}</strong> ${inBook?link('https://alstdi.github.io/ALS-RWE/offline/','Get the latest copy'):''}</aside></div>
 <section id="plans" aria-labelledby="tc-heading"><h2 id="tc-heading">Teaching plans</h2>
 <p class="measure">Choose a session. Open the activities in order, give learners the handout and keep the discussion notes for the facilitator.</p>
 <div class="tc-choices" role="group" aria-label="Select a session">${classPlans.map(([title,,steps],i)=>`<button data-lesson-plan="${i}" aria-pressed="false" aria-controls="tc-session">${safe(title)}<span>${sessionMinutes(steps)} minutes</span></button>`).join('')}</div>
 <div id="tc-session"></div></section></div>`
}
function teachingEvents(){
 const choices=$$('[data-lesson-plan]');
 function select(n){
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  const [title,goal,steps,key]=classPlans[n];
  let start=0;
  const agenda=steps.map(([minutes,p,anchor,label,prompt])=>{
   const span=start+'–'+(start+minutes)+' min';start+=minutes;
   return [span,url(p)+(anchor?'#'+anchor:''),label,prompt,D.index[p][0]]
  });
  $('#tc-session').innerHTML=`<div class="tc-head"><div><div class="kicker">${n===3?'Public decisions · Synthetic data only for practice':'Synthetic data only'} · ${start} minutes</div>
  <h3 role="status">${safe(title)}</h3><p>${safe(goal)}</p></div>
  <div class="row"><button class="textlink" id="tc-student">${icon('download',17)} Learner handout</button><button class="textlink" id="tc-key">${icon('download',17)} Facilitator notes</button></div></div>
  <ol>${agenda.map(([range,path,label,prompt,page])=>`<li><span>${range}</span><div><strong>${safe(label)}</strong><p>${safe(prompt)}</p></div>${anchoredLink(path,page)}</li>`).join('')}</ol>
  <details><summary>Facilitator discussion notes</summary><p>${safe(key)}</p><p>Ask each group to name the definition they used, one finding and one unresolved limitation.</p></details>`;
  function save(notes){
    const name=notes?'Facilitator notes':'Learner handout';
    const lines=['ALS TDI  |  '+name+'  |  '+D.edition,title+'  ·  '+start+' minutes', 'Synthetic data only. Use only invented records for exercises. Public agency decisions and references are historical sources.',goal,'Offline, open ALS-RWE.html and search for the page title. The web addresses below are optional.'];
    for(const [time,path,label,prompt,page] of agenda)lines.push([time+'  |  '+label,page,publicUrl(path),prompt,notes?'':'Response ________________________________________________'].join('\n'));
    lines.push('Exit question\nWhich definition did you use? State one finding and one unresolved limitation.');
    if(notes)lines.push('Discussion notes\n'+key);
    download('ALS-TDI-synthetic-session-'+(n+1)+(notes?'-facilitator':'-learner')+'.txt',lines.join('\n\n'))
  }
  $('#tc-student').onclick=()=>save(false);$('#tc-key').onclick=()=>save(true)
 }
 const picked=()=>Math.max(0,choices.findIndex(b=>'#'+b.id===location.hash));
 choices.forEach((b,i)=>{
  b.id='session-'+(i+1);
  b.onclick=()=>{
   select(i);
   try{history.replaceState(null,'','#'+b.id)}catch{}
  }
 });
 select(picked());
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#session-'))select(picked())})
}
