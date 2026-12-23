# SQL Validation Mini Lab (Days 2 to 4)

This mini lab guides you through **validating Atlas outputs in your SQL client** (Databricks or DBeaver).  
Use the same source, vocabulary release and run date when comparing ATLAS results with a manual query. Match the unit of analysis before interpreting differences. Rows, distinct people and cohort entries are separate counts.

## Prerequisites

- An authorized synthetic training CDM, ATLAS access and a SQL client.
- Read access is sufficient to inspect existing results. Running generation scripts also requires a dedicated writable training schema. Never target the shared ATLAS cohort table.
- Review the [SQL examples](omop-vocab-sql-cheat-sheet.md). Adjust the schema and replace ID lists in the templates before execution.

## Lab submission

Keep work in an approved local project folder. Submit the cohort logic, query versions and permitted aggregate comparisons. Use synthetic records for every query, screenshot and submission. Exclude person identifiers, raw results, credentials and internal connection details.

---

## Day 2: Validate Concept Sets in SQL

### 1) Export Concept Set from Atlas
1. In Atlas, open your **Concept Set**.
2. Open the **Export** tab and copy the **concept identifier list** (the included concept IDs). Save the expression **JSON** as well, for version control.
3. Save both in your approved folder, for example `conceptset_<name>_v1.json` and `conceptset_<name>_v1_ids.txt`.

> Record the vocabulary release and exact concept list used for this run.

### 2) Run in Your SQL Client
1. Open **Databricks** (SQL Warehouse) or **DBeaver**.
2. Paste the concept IDs into the query below, or recreate the logic with `concept` + `concept_ancestor` (see examples).
3. **Run** and record: `N` concepts returned, any non-standard concepts, domain distribution.

```sql
-- Quick check for standard flags in your concept set list
SELECT c.concept_id, c.concept_name, c.domain_id, c.vocabulary_id, c.standard_concept
FROM omop.concept c
WHERE c.concept_id IN ( /* paste IDs from Atlas export */ );
```

### 3) Compare & Interpret
- Do counts in SQL match the number of concepts expected from Atlas?
- Any **non-standard** concepts? If yes, how did they get into the set? (A classification concept added with descendants is expected to show `C`.)
- Save results and a brief note to `labs/day2_sql_validation/notes.md`.

---

## Day 3: Validate Cohort SQL in Your Client

### 1) Export Cohort SQL from Atlas
1. Open your **Cohort Definition**.
2. Open the **Export** tab, choose **SQL**, and pick the dialect for your database. The SQL has parameters (CDM schema, target cohort table, cohort ID) to fill in before you run it.
3. Save as `cohort_<name>_v1.sql`.

> Record the generation date, definition ID, source and cohort entry rule.

### 2) Identify Key Tables and Joins
- Scan the SQL and **comment** where the entry events and inclusion rules are applied.
- Find the primary domain table(s): `condition_occurrence`, `drug_exposure`, etc.

```sql
-- Example: simple condition-based entry events
SELECT person_id, condition_concept_id, condition_start_date
FROM omop.condition_occurrence
WHERE condition_concept_id IN ( /* concept set IDs */ );
```

### 3) Run & Compare Counts
- With read access, count the generated cohort using the [Day 3 query](../exercises/day-03-cohorts.md). A reduced condition-only query checks candidate events, not the complete cohort.
- Compare **row counts** (and distinct person counts) with Atlas results.
- Note any differences and hypotheses (date windows, null handling, observation periods).

> Save an annotated version of your SQL with comments explaining each step.

---

## Day 4: Validate Extraction Output

### 1) Build & Export an Extraction Spec
- Using your site's extraction path (ATLAS-exported SQL or a local pipeline), set up a cohort-aligned extraction.
- Export or obtain the **SQL / spec** used to pull rows.

### 2) Re-run Manually in SQL Client
- Paste the extraction SQL into Databricks/DBeaver and run.
- Compare permitted aggregate counts by date window and visit type. Run equivalent filters against the cohort and the extract.

```sql
-- Distinct cohort members and people with a recorded condition by day 365
-- Databricks SQL. Keep the event filter in the join to preserve the denominator.
SELECT COUNT(DISTINCT c.subject_id) AS cohort_size,
       COUNT(DISTINCT e.person_id) AS with_condition
FROM results.cohort c
LEFT JOIN omop.condition_occurrence e
  ON e.person_id = c.subject_id
 AND e.condition_start_date BETWEEN DATE_ADD(c.cohort_start_date, 1)
                                AND DATE_ADD(c.cohort_start_date, 365)
 AND e.condition_concept_id IN ( /* replace with numeric condition IDs */ )
WHERE c.cohort_definition_id = :your_cohort_id;
```

### 3) Compare & Document
- Do your manual counts match tool outputs?
- If not, list potential causes (filters, join cardinality, missing links).
- Save an approved aggregate summary to `labs/day4_sql_validation/summary.md`.

---

## Troubleshooting Checklist
- **Schema:** Are you querying the correct schema (`omop.` vs site-specific)?
- **Dialect:** Did you export SQL in a dialect close to your DB (Postgres/SQL Server/SparkSQL)?
- **Filters:** Check date windows, `observation_period`, and null handling.
- **Joins:** Verify keys (`person_id`, `visit_occurrence_id`, `condition_concept_id`).

---

## Submission Checklist
- [ ] Atlas export(s) (SQL/JSON) saved
- [ ] SQL scripts (with comments) saved
- [ ] Counts & differences documented
- [ ] Results checked against local disclosure rules
- [ ] Approved materials stored in the designated training folder

---

## References
- [OMOP SQL Examples](../common_artifacts/omop-vocab-sql-cheat-sheet.md)
- [Book of OHDSI – Data Quality (Chapter 15)](https://ohdsi.github.io/TheBookOfOhdsi/DataQuality.html)
- [Book of OHDSI – Standardized Vocabularies](https://ohdsi.github.io/TheBookOfOhdsi/StandardizedVocabularies.html)
- [Book of OHDSI – Common Data Model](https://ohdsi.github.io/TheBookOfOhdsi/CommonDataModel.html)

---

*This lab strengthens the habit of validating GUI-driven logic in a familiar SQL environment — a core skill for OMOP analysts and trainers.*
