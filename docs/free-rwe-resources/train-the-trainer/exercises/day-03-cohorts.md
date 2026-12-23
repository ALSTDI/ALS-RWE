# Exercises · Day 3 — Cohorts in ATLAS

!!! info "Primary tool: Atlas"
    These exercises use **Atlas** for cohort building and generation. Open Atlas and confirm you can
    create a new cohort definition and generate it against a synthetic training CDM before starting.

!!! note "No CDM access? Colab fallback"
    If you don't yet have a CDM connection, a synthetic-data companion notebook is available:
    [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/ALSTDI/ALS-RWE/blob/main/docs/free-rwe-resources/train-the-trainer/notebooks/Day3-Cohort-Building.ipynb)
    or [download it](../notebooks/Day3-Cohort-Building.ipynb).


!!! abstract "What you will do"
    1. Build a new-user riluzole cohort in ATLAS.
    2. Add an inclusion rule with a temporal window.
    3. Generate the cohort and read the attrition.
    4. Export the cohort SQL and re-run a count yourself.

!!! warning "Setup and extraction are site specific"
    These steps use Databricks as the warehouse and a generic SQL client, because that is what the reference site uses. Your site may use something else (for example Snowflake, Postgres, BigQuery, SQL Server, or Posit Workbench). Before reuse, check the SQL dialect, vocabulary version, source coverage and observation-period rules. Substitute your local tools wherever Databricks is mentioned.

---

## Step 1: Define the entry event
1. In ATLAS, open **Cohort Definitions**, then **New Cohort**.
2. Add an entry event of **drug exposure** using a riluzole concept set (build one if needed, with descendants).
3. Choose the **first recorded riluzole exposure in the person’s history**. Review placeholder dates and record type first. An order, dispensing and participant report provide different evidence of use.

## Step 2: Add an inclusion rule with a window
1. Require **at least 365 days of continuous observation before the entry event**, so that "new use" can be checked against a year of history. ATLAS offers this setting in the entry event section, which is how the written tutorial does it. If you add it as an inclusion rule instead (an observation period criterion), it becomes its own row in the attrition report.
2. Require a motor neuron disease diagnosis on or before entry. Repeat with the narrower ALS concept set and compare counts.
3. Check that no earlier riluzole exposure is recorded during days −365 to −1. This should already hold for the first-ever recorded event. Restricting to the first qualifying event after a washout can instead admit people restarting treatment. Record which design you used.
4. As a separate exercise, require zero edaravone occurrences in days −365 to −1. Report the change in eligibility and remove this extra restriction unless the study question calls for it.

A retrospective registry history can span 365 days without documenting every prescription. Treat this as an observed new-user definition and test how credible prior drug capture is for the source.

## Step 3: Generate and read attrition
1. Define the exit (for example, end of continuous riluzole exposure).
2. Verify the source name, then **generate** against the synthetic training CDM. If the source is uncertain, stop and use the notebook above.
3. Open the **attrition** report. Note how many people each inclusion rule removed. A rule that removes almost everyone, or no one, is a prompt to recheck the window and the logic.

Label each saved report **Synthetic data only**. These counts are for practicing cohort logic.

## Step 4: Export and validate the SQL
1. Export the cohort definition SQL from ATLAS (Export tab, SQL, your dialect). The exported SQL has parameters such as the CDM schema, the target cohort table, and the cohort ID that you fill in before running it.
2. For read-only access, use the count below and replace `:your_cohort_id` with the numeric ID. The full generation script can delete or replace cohort rows. Run it only against an authorized, dedicated training table, never the shared ATLAS table.

```sql
-- Sanity count of generated cohort (adjust schema/client to your site)
SELECT COUNT(DISTINCT subject_id) AS persons
FROM results.cohort
WHERE cohort_definition_id = :your_cohort_id;
```

If the counts disagree, check that you generated against the same CDM and vocabulary version you are querying.

---

## Homework
- Rebuild the cohort with a different prior-observation window (for example 180 days) and compare the attrition.
- Write one sentence on how the window changed the cohort size and why.

## Instructor notes
<details>
<summary>Show facilitation notes</summary>

- The riluzole new-user cohort is the canonical example in the written tutorial, so learners can follow along step for step.
- Spend time on the attrition report. It is the single best tool for teaching that cohort definitions are logic, not code lists.
- When learners export SQL, have each name their warehouse and client. This reinforces that the definition is portable but the execution environment is local.
</details>
