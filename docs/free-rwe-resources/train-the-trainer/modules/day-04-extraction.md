# Day 4 · Data Extraction (Site Specific)

!!! info "White-label, fill in for your site"
    Use the training warehouse and permissions approved by your site. Compare the site’s CDM version, available domains, provenance, SQL dialect and governance rules with those assumed by the exercise.

## Objectives
By the end of Day 4 you will be able to:

1. Describe what "extraction" means in an OHDSI workflow: turning a defined cohort into an analytic data set.
2. Identify the extraction path used at your site.
3. Re-run an extraction and validate the result against ATLAS.
4. Recognize the common reasons a count does not reconcile.

## From cohort to extract
Regardless of tooling, extraction follows the same shape:

1. **Start from a defined, generated cohort** (the Day 3 output). Extraction is meaningless without a cohort definition behind it.
2. **Decide what to pull:** which domains and time windows (conditions, drugs, measurements, observation periods relative to cohort entry).
3. **Run the extraction** using your site's method (exported SQL or a local pipeline).
4. **Validate:** independently re-count a key number (cohort size, event count) and confirm it matches the source. Reconciliation is the main skill this day teaches.
5. **Document** the CDM version, vocabulary version, and date, so the extract is reproducible.

!!! example "Where Registry Forge fits"
    ALS TDI’s [Registry Forge](https://alstdi.github.io/RegistryForgeALS/) processes participant-shared health records such as C-CDA documents and FHIR bundles. Its OMOP tables are inputs for review and further analysis. Check source coverage, mappings and dates before extracting a study cohort. Try the synthetic example before working with approved records.

## Your site's extraction setup (fill this in)
Trainers: complete this table for your institution before the session, the same
way you complete the environment checklist.

| Item | Your site's answer |
|---|---|
| Primary warehouse (Databricks, Snowflake, Postgres, BigQuery, SQL Server, other) | *(insert)* |
| SQL client or interface | *(insert)* |
| Extraction method (ATLAS-exported SQL, local pipeline, other) | *(insert)* |
| Where extracts are written (path, bucket, schema) | *(insert)* |
| Access or approval needed before extracting | *(insert)* |
| CDM and vocabulary version in use | *(insert)* |
| Who to contact for extraction help | *(insert)* |

## Validation: the part that is universal
Count the original cohort first. Replace the schema and bind or substitute your numeric cohort ID. Compare this denominator with a cohort-level extract that retains all eligible people, including those with no subsequent measurements.

```sql
-- Adjust schema and client to your site
SELECT COUNT(DISTINCT subject_id) AS persons_in_cohort
FROM results.cohort
WHERE cohort_definition_id = :your_cohort_id;
```

A table containing only follow-up events may have fewer people than the cohort. Reconcile missing records and duplicate rows by examining inclusion rules, date windows, source codes, joins and the data refresh. Count distinct people and distinct cohort entries separately. For repeated ALSFRS-R measures, also verify the number of assessments per entry.

---

## Materials
The hands-on lab is on the [Day 4 exercise](../exercises/day-04-extraction.md)
page and is written as a template for you to adapt to your site. Day 4 has no
fixed slide deck because the steps are local; build a short site-specific deck
from the [plain template](../resources.md) if you need one for your group.

## Further reading
- The Book of OHDSI, Chapter 9 (SQL and R), which covers querying the CDM: https://ohdsi.github.io/TheBookOfOhdsi/SqlAndR.html
- The [OMOP Vocabulary and SQL Cheat Sheet](../common_artifacts/omop-vocab-sql-cheat-sheet.md) for query patterns.
