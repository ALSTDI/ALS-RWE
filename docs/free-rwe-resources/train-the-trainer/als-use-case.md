# The ALS Use Case: Motor Neuron Disease, ALS Medications, and the ALSFRS-R

Follow an ALS example from vocabulary lookup to feasibility assessment. An initial motor neuron disease (MND) screen can include several diagnoses. An ALS-specific analysis needs a narrower, reviewed definition.

## The running question

> Among people with a recorded motor neuron disease diagnosis, how often is a Revised ALS Functional Rating Scale (ALSFRS-R) total available in the year after their first recorded riluzole exposure?

Count people who meet the entry criteria before looking at follow-up. Keep people without a score in that denominator. Report how many have at least one total in days 1 to 365, how many have repeated totals and how many have only item-level records. This exercise describes data coverage. Estimating treatment effects would require a different design.

| Part of the question | Domain | How it is defined in this program | Where it is taught |
|:--|:--|:--|:--|
| Motor neuron disease | Condition | The SNOMED concept "Motor neuron disease" (code 37340000) with its descendants, which include amyotrophic lateral sclerosis (ALS, concept_id 373182) | Day 1 hierarchy, Day 2 concept sets, Day 3 inclusion rule |
| ALS medications | Drug | The RxNorm ingredients riluzole and edaravone with their descendants, plus other ALS medications your site records | Day 2 concept sets, Day 3 entry event, Day 5 pathways |
| ALSFRS-R | Observation or Measurement, depending on the site | The LOINC codes for the scale, the total score, and the items | Day 1 domains, Day 2 data quality, Feasibility First |

Confirm every concept ID and code in [Athena](https://athena.ohdsi.org/) for the vocabulary version your site runs. The lookup queries below do that inside your own CDM.

## Motor neuron disease and the terms below it

Compare the broad set with a second concept set based on amyotrophic lateral sclerosis (SNOMED CT code `86044005`). Review the extra diagnoses with a clinician and report how counts change. The release documentation identifies OMOP concept ID `373182` for ALS. Verify that mapping locally.

The examples use `cdm` as the schema. Bind the colon-prefixed parameter to the OMOP concept ID returned by the first query or replace it with that numeric ID in a training copy.

```sql
-- Find the concept, then list what sits below it
SELECT concept_id, concept_name, standard_concept
FROM cdm.concept
WHERE vocabulary_id = 'SNOMED' AND concept_code = '37340000'
  AND standard_concept = 'S' AND invalid_reason IS NULL;

SELECT c.concept_id, c.concept_name, ca.min_levels_of_separation
FROM cdm.concept_ancestor ca
JOIN cdm.concept c ON c.concept_id = ca.descendant_concept_id
WHERE ca.ancestor_concept_id = :motor_neuron_disease_concept_id
ORDER BY ca.min_levels_of_separation, c.concept_name;
```

Trace ICD-10-CM G12.21 (amyotrophic lateral sclerosis) through the active `Maps to` relationships in your vocabulary using the [Day 1 queries](exercises/code_snippets/day-01-snippets.md). Verify that your extract uses these mappings.

## ALS medications

Build separate ingredient sets for riluzole and edaravone, including descendants. Use only the riluzole set for entry. Confirm whether the source records orders, administrations, dispensing or self-reports. Two points about data capture come up in the labs:

- A medication given by infusion in a clinic may be recorded as a procedure, or not at all, and will then be missing from `drug_exposure`.
- Medications supplied outside the health system may not appear in an EHR-derived CDM.

```sql
SELECT concept_id, concept_name
FROM cdm.concept
WHERE vocabulary_id = 'RxNorm'
  AND concept_class_id = 'Ingredient'
  AND standard_concept = 'S' AND invalid_reason IS NULL
  AND LOWER(concept_name) IN ('riluzole', 'edaravone');
```

Riluzole also sits under the ATC class N07XX (other nervous system drugs). That class is a classification concept and is too broad to use as an ALS medication set, which is why the labs list ingredients.

## The ALSFRS-R: coded in LOINC, often recorded in notes

LOINC distinguishes the panel, individual questions and total score. For the primary coverage check, use a numeric total from 0 through 48. Count item-level records and panel mentions separately. Check the local vocabulary for active mappings, standard status and assigned domains.

| LOINC code | Name |
|:--|:--|
| 82954-9 | Amyotrophic lateral sclerosis functional rating scale - revised [ALSFRS-R] (the panel) |
| 82953-1 | Total score [ALSFRS-R] |
| 82940-8 | Speech [ALSFRS-R] |
| 82941-6 | Salivation [ALSFRS-R] |
| 82948-1 | Walking [ALSFRS-R] |

The remaining items have their own codes in the same panel, including an alternate "cutting food" item for people with a gastrostomy. LOINC describes the scale as twelve items, each rated 0 to 4, for a total of 0 to 48.

A clinic may store the score in a structured form, a note or both. Check which sources reached the extract. These initial counts cover the entire database. Restrict to the study cohort and follow-up dates when calculating the coverage proportion.

```sql
-- 1. The ALSFRS-R concepts in your vocabulary, with the domain each one is assigned to
SELECT concept_id, concept_code, concept_name, domain_id, standard_concept
FROM cdm.concept
WHERE vocabulary_id = 'LOINC' AND concept_name LIKE '%ALSFRS-R%'
ORDER BY concept_code;

-- 2. Count candidate numeric totals, separately for each source table.
SELECT 'observation' AS source_table, COUNT(*) AS n_rows,
       COUNT(DISTINCT o.person_id) AS persons
FROM cdm.observation o
JOIN cdm.concept c ON c.concept_id = o.observation_concept_id
WHERE c.vocabulary_id = 'LOINC' AND c.concept_code = '82953-1'
  AND o.value_as_number BETWEEN 0 AND 48
UNION ALL
SELECT 'measurement', COUNT(*), COUNT(DISTINCT m.person_id)
FROM cdm.measurement m
JOIN cdm.concept c ON c.concept_id = m.measurement_concept_id
WHERE c.vocabulary_id = 'LOINC' AND c.concept_code = '82953-1'
  AND m.value_as_number BETWEEN 0 AND 48;

-- 3. If your CDM has a NOTE table, do the notes mention the scale?
SELECT COUNT(*) AS notes, COUNT(DISTINCT person_id) AS persons
FROM cdm.note
WHERE LOWER(note_text) LIKE '%alsfrs%';
```

A zero count means this query found no qualifying totals. Check the vocabulary release, local codes, source fields, value types, domain mapping and extraction scope before concluding that scores were never collected. Review out-of-range values and distinguish missing totals from incomplete item sets. If both tables contain scores, look for duplicates before combining them.

Run the note query only against a training table of synthetic notes. A text match can be a template, reference to the original ALSFRS, or an earlier result copied into a later note. Validate the score, instrument version and assessment date against a reviewed sample before using extracted results.

## How the ALS TDI OMOP data set records these

The [ALS TDI OMOP data set](../../als-tdi-omop-data-set.md) is an example of a source that does hold structured ALSFRS-R scores. As documented on that page and in the [2026 data refresh](../../omop-2026-refresh.md):

- **ALSFRS-R** item and total rows are recorded in `observation` with numeric scores in `value_as_number`. Confirm the concept-to-item mapping for the release. Check for duplicate assessments on the same day and link items to the correct assessment before deriving a total.
- **Diagnosis** entries use `condition_occurrence`. The release includes controls and asymptomatic carriers. Inspect the participant group and source response before counting ALS cases.
- **Medication** records come from participant reports in `drug_exposure`. In this release `1900-01-01` can indicate an unknown start. Flag it before choosing an index date. The recorded history can predate active follow-up, so a year-long observation period alone cannot verify a new start.

## Sources

- LOINC, ALSFRS-R panel: <https://loinc.org/82954-9>
- LOINC, ALSFRS-R total score: <https://loinc.org/82953-1/>
- ALS TDI OMOP data set documentation on this site: [overview](../../als-tdi-omop-data-set.md) and [2026 data refresh](../../omop-2026-refresh.md)
- OMOP CDM v5.4 table reference (NOTE and NOTE_NLP): <https://ohdsi.github.io/CommonDataModel/cdm54.html>
