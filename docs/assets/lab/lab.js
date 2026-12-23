/* Synthetic ALS study. Plain JS, local SQLite, no server or patient data. */
(() => {
  'use strict';
  const script = document.currentScript;
  const base = script?.src ? new URL('.', script.src) : new URL('assets/lab/', document.baseURI);
  const engine = new URL('sql-wasm-inline.js', base).href;
  const sources = {
    registry: {
      about: 'One row per participant. The study team reviewed the diagnosis independently of billing codes. Dates are fictional.',
      fields: 'person_id INTEGER PRIMARY KEY, enrolled TEXT, review TEXT, onset_site TEXT',
      rows: [
        [101,'2025-01-01','ALS','limb'], [102,'2025-01-04','ALS','bulbar'],
        [103,'2025-01-05','ALS','limb'], [104,'2025-01-15','ALS','limb'],
        [105,'2025-02-01','ALS','bulbar'], [106,'2025-02-15','ALS',null],
        [107,'2025-02-18','pending',null], [108,'2025-02-20','other MND','limb']
      ]
    },
    ehr_dx: {
      about: 'One diagnosis entry per row. Two entries on the same date can come from one visit. Codes use ICD-10-CM.',
      fields: 'person_id INTEGER, recorded TEXT, code TEXT',
      rows: [
        [101,'2024-08-01','G12.21'],[101,'2025-01-01','G12.21'],
        [102,'2024-10-13','G12.21'],[102,'2024-10-13','G12.21'],
        [103,'2025-01-01','G12.21'],[103,'2025-01-30','G12.21'],
        [104,'2025-01-01','G12.21'],[105,'2024-11-01','G12.21'],
        [105,'2025-02-15','G12.21'],[107,'2025-02-01','G12.21'],
        [107,'2025-02-20','G12.21'],[108,'2025-02-01','G12.20']
      ]
    },
    alsfrsr: {
      about: 'One self-reported ALS Functional Rating Scale–Revised assessment per person and date. A NULL total indicates an incomplete assessment. Higher totals reflect more retained function.',
      fields: 'person_id INTEGER, assessed TEXT, total INTEGER',
      rows: [
        [101,'2025-01-01',43],[101,'2025-02-02',42],[101,'2025-04-01',40],
        [102,'2025-01-04',38],[102,'2025-04-02',38],[103,'2025-01-05',40],
        [103,'2025-03-10',null],[104,'2025-01-15',29],[104,'2025-03-20',30],
        [105,'2025-02-01',42],[105,'2025-05-01',36],[105,'2025-06-01',34],
        [107,'2025-02-18',43],[108,'2025-02-20',44]
      ]
    },
    medication: {
      about: 'One dated medication record per row. An order and a dispensing event are different kinds of evidence. Neither establishes adherence.',
      fields: 'person_id INTEGER, recorded TEXT, ingredient TEXT, event TEXT',
      rows: [
        [101,'2024-11-15','riluzole','order'],[101,'2025-01-05','riluzole','dispense'],
        [101,'2025-02-04','riluzole','dispense'],[102,'2025-01-07','riluzole','order'],
        [103,'2025-02-01','edaravone','order'],[104,'2025-03-03','riluzole','dispense'],
        [105,'2025-02-01','riluzole','dispense'],[105,'2025-02-12','edaravone','dispense'],
        [107,'2025-02-19','riluzole','order']
      ]
    },
    registry_lab: {
      about: 'One registry specimen result. The lab_id identifies this result within the registry only. Dates are collection dates. Assay labels are invented.',
      fields: 'lab_id INTEGER PRIMARY KEY, person_id INTEGER, collected TEXT, analyte TEXT, specimen TEXT, value REAL, unit TEXT, assay TEXT',
      rows: [
        [1,101,'2025-01-01','creatinine','serum',0.8,'mg/dL','A'],
        [2,101,'2025-04-01','creatinine','serum',0.7,'mg/dL','A'],
        [3,102,'2025-01-05','creatinine','serum',0.6,'mg/dL','A'],
        [4,103,'2025-02-01','creatinine','serum',0.7,'mg/dL','A'],
        [5,104,'2025-01-15','creatinine','serum',0.9,'mg/dL','A'],
        [6,105,'2025-02-01','creatinine','serum',0.8,'mg/dL','A'],
        [7,106,'2025-02-15','creatinine','serum',0.6,'mg/dL','A'],
        [8,101,'2025-01-01','NfL','serum',68,'pg/mL','B'],
        [9,102,'2025-01-05','NfL','serum',44,'pg/mL','B']
      ]
    },
    ehr_lab: {
      about: 'One electronic health record (EHR) result. Some records differ in units, specimen, assay or timing. NfL means neurofilament light.',
      fields: 'lab_id INTEGER PRIMARY KEY, person_id INTEGER, collected TEXT, analyte TEXT, specimen TEXT, value REAL, unit TEXT, assay TEXT',
      rows: [
        [31,101,'2024-12-30','creatinine','serum',0.8,'mg/dL','A'],
        [32,101,'2025-01-02','creatinine','serum',8.1,'mg/L','A'],
        [33,101,'2025-04-01','creatinine','serum',0.7,'mg/dL','A'],
        [34,102,'2025-01-12','creatinine','serum',6.5,'mg/L','A'],
        [35,103,'2025-02-10','creatinine','serum',0.6,'mg/dL','A'],
        [36,104,'2025-01-15','creatinine','urine',76,'mg/dL','A'],
        [37,105,'2025-02-01','creatinine','serum',null,'mg/dL','A'],
        [38,105,'2025-02-04','creatinine','serum',0.8,'mg/dL','A'],
        [39,101,'2025-01-01','NfL','serum',71,'pg/mL','C'],
        [40,102,'2025-01-05','NfL','serum',45,'pg/mL','B']
      ]
    }
  };
  const examples = [
    {
      title: 'Count people and records',
      question: 'How many registry participants have an ALS code in the EHR?',
      sql: `SELECT COUNT(*) AS code_rows,
       COUNT(DISTINCT person_id) AS people,
       (SELECT COUNT(*) FROM registry) AS enrolled
FROM ehr_dx
WHERE code = 'G12.21';`,
      note: 'Eleven ALS-coded rows represent six of eight people. More visits can generate more codes for the same person. Remove DISTINCT to see how repeat entries inflate the count.'
    },
    {
      title: 'Compare an ALS screen with review',
      question: 'Who has an ALS code on two or more distinct dates, and how does that compare with registry review?',
      sql: `SELECT r.person_id, r.review,
       COUNT(DISTINCT d.recorded) AS coded_days,
       CASE WHEN COUNT(DISTINCT d.recorded) >= 2
            THEN 'yes' ELSE 'no' END AS screen
FROM registry r
LEFT JOIN ehr_dx d ON r.person_id = d.person_id
                  AND d.code = 'G12.21'
GROUP BY r.person_id, r.review
ORDER BY r.person_id;`,
      note: 'The example screen flags three of the six people with reviewed ALS, plus one person awaiting review. Person 102 has duplicate entries on one day. Keeping the code test in the JOIN preserves people without a matching record. This practice rule would require validation before research use.'
    },
    {
      title: 'Check ALSFRS-R follow-up',
      question: 'How many people with reviewed ALS have two or more complete ALSFRS-R scores?',
      sql: `SELECT r.person_id, COUNT(a.assessed) AS forms,
       COUNT(a.total) AS complete_scores,
       COUNT(a.assessed) - COUNT(a.total) AS incomplete
FROM registry r
LEFT JOIN alsfrsr a ON r.person_id = a.person_id
WHERE r.review = 'ALS'
GROUP BY r.person_id
ORDER BY r.person_id;`,
      note: 'Four of six people have at least two complete assessments. Person 103 has two forms but only one score. Person 106 has no forms. Replacing missing scores with zero would turn missing information into an apparent loss of function.'
    },
    {
      title: 'Measure change over time',
      question: 'How much did each person’s ALSFRS-R total change between their first and last complete assessments?',
      sql: `WITH dates AS (
  SELECT a.person_id, MIN(assessed) AS first_day,
         MAX(assessed) AS last_day
  FROM alsfrsr a JOIN registry r USING (person_id)
  WHERE r.review = 'ALS' AND total IS NOT NULL
  GROUP BY a.person_id
  HAVING COUNT(DISTINCT assessed) >= 2
)
SELECT d.person_id, f.total AS first_score,
       l.total AS last_score,
       l.total - f.total AS point_change,
       CAST(julianday(last_day) - julianday(first_day)
            AS INTEGER) AS days
FROM dates d
JOIN alsfrsr f ON f.person_id = d.person_id
              AND f.assessed = d.first_day
JOIN alsfrsr l ON l.person_id = d.person_id
              AND l.assessed = d.last_day
ORDER BY d.person_id;`,
      note: 'Person 101 lost three points over 90 days. Person 104 gained one point over a shorter interval. A two-visit difference ignores intermediate scores and depends on follow-up length. Compare those included here with everyone in the previous exercise.'
    },
    {
      title: 'Distinguish orders from dispensing',
      question: 'What evidence of riluzole use appears during the 30 days starting on the enrollment date?',
      sql: `SELECT r.person_id,
       MIN(CASE WHEN m.event = 'order'
                THEN m.recorded END) AS first_order,
       MIN(CASE WHEN m.event = 'dispense'
                THEN m.recorded END) AS first_dispense
FROM registry r
LEFT JOIN medication m
  ON m.person_id = r.person_id
 AND m.ingredient = 'riluzole'
 AND m.recorded >= r.enrolled
 AND m.recorded < date(r.enrolled, '+30 days')
WHERE r.review = 'ALS'
GROUP BY r.person_id
ORDER BY r.person_id;`,
      note: 'Two people have a dispensing record in days 0 through 29. Person 102 has an order only. Person 101’s order predates enrollment. A missing event can mean missing data, and a dispensing record cannot establish whether someone took the medication.'
    },
    {
      title: 'Audit laboratory matches',
      question: 'What goes wrong when laboratory results are linked by person alone?',
      sql: `SELECT r.person_id, r.lab_id AS registry_id,
       e.lab_id AS ehr_id, r.analyte AS registry_test,
       e.analyte AS ehr_test,
       r.unit AS registry_unit, e.unit AS ehr_unit,
       CASE
         WHEN r.analyte <> e.analyte THEN 'different test'
         WHEN r.specimen <> e.specimen THEN 'different specimen'
         WHEN r.assay <> e.assay THEN 'different assay'
         WHEN e.value IS NULL THEN 'missing result'
         WHEN ABS(julianday(e.collected) -
                  julianday(r.collected)) > 7 THEN 'outside window'
         WHEN r.unit <> e.unit THEN 'check units'
         ELSE 'candidate'
       END AS check_result
FROM registry_lab r
JOIN ehr_lab e USING (person_id)
ORDER BY r.lab_id, e.lab_id;`,
      note: 'A person-only join pairs unrelated tests and repeat specimens. Even NfL values in the same units can come from different assays. Each row shows the first issue found. A record with no EHR partner disappears from this inner join.'
    },
    {
      title: 'Link registry and EHR results',
      question: 'Which serum creatinine measurements have a comparable EHR result within seven days on either side?',
      sql: `WITH candidates AS (
  SELECT r.person_id, r.lab_id AS registry_id,
         e.lab_id AS ehr_id, r.value AS registry_mg_dl,
         CASE e.unit WHEN 'mg/L' THEN ROUND(e.value / 10.0, 3)
                     WHEN 'mg/dL' THEN e.value END AS ehr_mg_dl,
         CAST(julianday(e.collected) -
              julianday(r.collected) AS INTEGER) AS days_apart,
         ROW_NUMBER() OVER (
           PARTITION BY r.lab_id
           ORDER BY ABS(julianday(e.collected) -
                        julianday(r.collected)),
                    e.collected, e.lab_id
         ) AS preference
  FROM registry_lab r
  LEFT JOIN ehr_lab e ON e.person_id = r.person_id
    AND e.analyte = r.analyte AND e.specimen = r.specimen
    AND e.assay = r.assay AND e.value IS NOT NULL
    AND e.unit IN ('mg/L','mg/dL')
    AND ABS(julianday(e.collected) -
            julianday(r.collected)) <= 7
  WHERE r.analyte = 'creatinine' AND r.specimen = 'serum'
    AND r.unit = 'mg/dL' AND r.value IS NOT NULL
)
SELECT person_id, registry_id, ehr_id, days_apart,
       registry_mg_dl, ehr_mg_dl
FROM candidates
WHERE preference = 1
ORDER BY registry_id;`,
      note: 'Four of seven registry measurements have eligible matches. Person 101’s nearest result is 8.1 mg/L, or 0.81 mg/dL. The date difference is EHR minus registry. This example uses the earlier date to break ties and allows reuse of an EHR result across registry rows. Try a wider window and check who enters.'
    }
  ];

  // A fresh database for each run prevents prior queries from changing later exercises.
  async function queryWorker() {
    self.onmessage = async ({data}) => {
      try {
        const SQL = await self.initSqlJs();
        const db = new SQL.Database();
        db.run('PRAGMA hard_heap_limit=16777216;');
        for (const [name, {fields, rows}] of Object.entries(data.sources)) {
          db.run('CREATE TABLE ' + name + '(' + fields + ');');
          const insert = db.prepare('INSERT INTO ' + name + ' VALUES (' + rows[0].map(() => '?').join(',') + ')');
          for (const row of rows) insert.run(row);
          insert.free();
        }
        db.run('PRAGMA query_only=ON;');
        const input = data.sql.trim();
        const leading = input.replace(/^(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
        if (!/^(select|with)\b/i.test(leading)) throw Error('Start with SELECT or WITH to query the practice tables.');
        let columns, rows = [], trimmed = false;
        for (const statement of db.iterateStatements(input)) {
          if (columns) throw Error('Run one query at a time.');
          columns = statement.getColumnNames();
          if (columns.length > 40) throw Error('Select up to 40 columns at a time.');
          if (columns.some(value => value.length > 300)) throw Error('Use a shorter column alias with AS.');
          while (statement.step()) {
            if (rows.length === 200) { trimmed = true; break; }
            const values = statement.get();
            if (values.some(v => typeof v === 'object' && v !== null)) throw Error('Choose text or numeric results instead of binary data.');
            if (values.some(v => typeof v === 'string' && v.length > 2000)) throw Error('Limit text values to 2,000 characters. Try substr().');
            rows.push(values);
          }
        }
        if (!columns?.length) throw Error('Enter a SELECT query that returns columns.');
        db.close();
        self.postMessage({rows, columns, trimmed});
      } catch (error) { self.postMessage({error: String(error.message || error).slice(0,400)}); }
    };
  }

  function renderTable(container, columns, values, label) {
    const table = document.createElement('table');
    const caption = table.createCaption();
    caption.textContent = label + ' · Synthetic data only';
    caption.className = 'sl-visually-hidden';
    const head = table.createTHead().insertRow();
    for (const column of columns) {
      const th = document.createElement('th');
      th.scope = 'col'; th.textContent = column; head.append(th);
    }
    const body = table.createTBody();
    for (const row of values) {
      const tr = body.insertRow();
      for (const value of row) {
        const td = tr.insertCell();
        td.textContent = value === null ? 'NULL' : String(value);
        if (value === null) td.className = 'sl-null';
      }
    }
    container.replaceChildren(table);
  }

  function downloadFile(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 8000);
  }
  function csvCell(value) {
    let s = value === null ? '' : String(value);
    if (typeof value === 'string' && /^[\s\u0000]*[=+@-]/.test(value)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  let cleanup;
  window.openSqlLab = function openSqlLab() {
    cleanup?.();
    const host = document.getElementById('sqlLab');
    if (!host) return;
    host.innerHTML = `
      <p class="sl-intro">Choose an exercise to see its results. Edit the SQL and run it again to test a different rule. These six simplified tables contain eight fictional participants and use a shared <code>person_id</code>. They are for teaching only and do not reproduce the ARC or OMOP schema.</p>
      <details class="sl-explore">
        <summary>Explore the tables and sample records · Synthetic data only</summary>
        <div class="sl-explore-inner">
          <label for="sl-source">Table</label>
          <select id="sl-source"></select>
          <p id="sl-about"></p>
          <p class="sl-schema"><code id="sl-fields"></code></p>
          <div class="sl-scroll" id="sl-data" role="region" tabindex="0" aria-label="Practice table contents"></div>
        </div>
      </details>
      <label for="sl-exercise">Exercise</label>
      <select id="sl-exercise"></select>
      <p id="sl-question"></p>
      <label for="sl-code">SQLite query</label>
      <textarea id="sl-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="12000" aria-describedby="sl-help"></textarea>
      <div class="sl-actions">
        <button id="sl-run" class="sl-primary" type="button">Run query</button>
        <button id="sl-stop" type="button" hidden>Stop</button>
        <button id="sl-reset" type="button">Reset example</button>
        <button id="sl-export" type="button" disabled>Export CSV</button>
      </div>
      <p class="sl-small" id="sl-help">Run one SELECT or WITH query with Ctrl + Enter or ⌘ + Enter. Results and exports include up to 200 rows. NULL values export as blank fields. Each exported row includes a synthetic data label.</p>
      <div role="status" id="sl-status" aria-live="polite"></div>
      <div class="sl-scroll" id="sl-results" tabindex="0" role="region" aria-label="Query results" hidden></div>
      <div class="sl-note" id="sl-note" hidden><strong>Reading the results · Synthetic data only</strong><p></p></div>
      <p class="sl-small">Queries run in this browser on a fresh copy of the synthetic data. Keep real health information out of the editor. <a id="sl-license" target="_blank" rel="noopener">SQLite via sql.js · License</a></p>`;
    const el = id => host.querySelector('#sl-' + id);
    const exercise = el('exercise'), editor = el('code'), output = el('results');
    const picker = el('source'), status = el('status'), note = el('note');
    const example = () => examples[exercise.selectedIndex];
    const license = el('license');
    license.href = new URL('sql-js-license.txt', base).href;
    if (typeof window.alsSqlLicense === 'string') {
      license.href = '#';
      license.addEventListener('click', event => {
        event.preventDefault();
        downloadFile(new Blob([window.alsSqlLicense], {type:'text/plain'}),'sql-js-license.txt');
      });
    }
    for (const [name, source] of Object.entries(sources)) picker.add(new Option(name + ' · ' + source.rows.length + ' rows', name));
    function showData() {
      const name = picker.value, source = sources[name];
      el('fields').textContent = source.fields;
      el('about').textContent = source.about;
      renderTable(el('data'), source.fields.split(', ').map(f => f.split(' ')[0]), source.rows, name);
    }
    showData();
    picker.addEventListener('change', showData);
    examples.forEach((item, index) => exercise.add(new Option((index + 1) + '. ' + item.title, index)));
    let worker, url, timeout, result;
    function release() {
      clearTimeout(timeout);
      worker?.terminate(); worker = null;
      if (url) URL.revokeObjectURL(url);
      url = null;
      el('run').disabled = false;
      el('stop').hidden = true;
      output.removeAttribute('aria-busy');
    }
    cleanup = () => {
      clearTimeout(timeout); worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      worker = null; url = null;
    };
    function clear(message = '') {
      release(); result = null; el('export').disabled = true;
      output.hidden = true; output.replaceChildren(); note.hidden = true;
      status.textContent = message; status.className = '';
    }
    function fail(message) {
      clear(message); status.className = 'sl-error';
    }
    function run() {
      const sql = editor.value.trim();
      clear('Running query…');
      if (!sql) return fail('Enter a SELECT query or reset the example.');
      if (sql.length > 12000) return fail('Shorten this query to 12,000 characters or fewer.');
      const pendingText = window.alsSqlSource || ('importScripts(' + JSON.stringify(engine) + ');');
      try {
        url = URL.createObjectURL(new Blob([pendingText, '\n;(', queryWorker.toString(), ')();'], {type:'text/javascript'}));
        const current = worker = new Worker(url);
        el('run').disabled = true;
        el('stop').hidden = false;
        output.setAttribute('aria-busy','true');
        timeout = setTimeout(() => {
          if (current === worker) fail('Query stopped after 8 seconds. Try a simpler join or add a LIMIT.');
        }, 8000);
        current.onerror = event => {
          event.preventDefault();
          if (current === worker) fail('The SQLite engine could not load. Open this page on the hosted site or a local web server and try again.');
        };
        current.onmessage = ({data}) => {
          if (current !== worker) return;
          if (data.error) return fail('Query error. ' + data.error);
          release();
          result = data;
          const count = data.rows.length;
          status.textContent = 'Synthetic data only · ' + (data.trimmed ? 'Showing the first 200 rows. Narrow your query for a smaller result.' :
            count ? count + (count === 1 ? ' row returned' : ' rows returned') : 'No matching rows. Check the filters or join conditions.');
          renderTable(output, data.columns, data.rows, 'SQL result');
          output.hidden = false;
          el('export').disabled = !count;
          if (sql === example().sql) {
            note.querySelector('p').textContent = example().note;
            note.hidden = false;
          }
        };
        current.postMessage({sql,sources});
      } catch (error) {
        fail('This browser could not start the query worker. Try the hosted site in a modern browser.');
      }
    }
    function reset() {
      el('question').textContent = example().question;
      editor.value = example().sql;
      editor.rows = Math.max(5, Math.min(14, example().sql.split('\n').length + 1));
      editor.scrollTop = 0;
      run();
    }
    exercise.addEventListener('change', reset);
    editor.addEventListener('input', () => clear('Query changed. Run it to update the results.'));
    editor.addEventListener('keydown', event => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault(); run();
      }
    });
    el('run').addEventListener('click', run);
    el('stop').addEventListener('click', () => clear('Query stopped.'));
    el('reset').addEventListener('click', reset);
    el('export').addEventListener('click', () => {
      if (!result) return;
      const file = [result.columns, ...result.rows].map((row,i) => [...row, i ? 'Synthetic data only' : 'Data status'].map(csvCell).join(',')).join('\r\n');
      downloadFile(new Blob(['\uFEFF', file, '\r\n'], {type:'text/csv;charset=utf-8'}),'als-synthetic-results.csv');
    });
    reset();
  };
})();
