# CDISC to OMOP for ALS trials

Which parts of a trial can a research team reuse alongside a registry or health record? Start with the clinical fact you need to compare. An ALSFRS-R assessment, its assigned analysis week and an imputed change score can refer to the same visit and answer three different questions.

Use this reference to plan an extraction, transformation and load (ETL) into the **OMOP Common Data Model v5.4**. The mappings below are candidates for review. A study’s metadata, protocol and vocabulary release determine what the team can safely represent.

## Build a conversion plan

Choose the files in a single release. Download a mapping worksheet for review and starter code for a first pass through the source tables. This tool uses field names only. It does not accept trial files, connect to a database or generate a validated OMOP load.

<div id="cdisc-plan"></div>

## Identify the source package

1. **Confirm what was delivered.** Request the data transfer specification, protocol and amendments, annotated case report forms, statistical analysis plan, reviewer guides and access conditions. Inventory each file by study, release, version and row count. Check whether dates are shifted, treatments masked or study identifiers pooled.
2. **Read tabulations and analyses separately.** CDISC’s Study Data Tabulation Model (SDTM) organizes trial observations. The Analysis Data Model (ADaM) describes data prepared for analysis. Read the `define.xml` that belongs to each folder. Look for variable labels, value-level metadata, controlled terms, origins and derivations.
3. **Preserve the originals.** SAS transport files often end in `.xpt`. Inspect the file version, encoding, labels, numeric formats, missing-value conventions and identifier lengths. Import identifiers as text. Compare imported rows, blank values and code frequencies with the source inventory before joining files.
4. **Record the unit of each row.** One row may describe a person, test, question, drug interval or analysis parameter. Confirm the actual keys in the metadata. A pooled ALS trial extract may use a different structure even if the original trials used CDISC.

Read the [CDISC implementation guides](https://www.cdisc.org/standards/foundational/sdtmig), [Define-XML specification](https://www.cdisc.org/standards/data-exchange/define-xml), [controlled terminology](https://www.cdisc.org/standards/terminology/controlled-terminology) and [ADaM traceability overview](https://www.cdisc.org/standards/foundational/adam/primer).

## Crosswalk by clinical fact

A domain name is a starting point. Select OMOP tables by the meaning and domain of each standard concept. Keep trial-specific structures in documented companion tables when the common model cannot express a distinction. These companion tables are local design choices outside the OMOP specification.

### People, visits and time under observation

| Source | Candidate destination | Decision to document |
|---|---|---|
| DM · Demographics | `PERSON` plus trial participation | Assign an internal `person_id` using an approved identity crosswalk. Keep study, site, planned arm and actual arm distinct. OMOP v5.4 requires a birth year. If absent, follow the PERSON conventions and account for exclusions. |
| SV · Subject visits | `VISIT_OCCURRENCE` when a qualifying encounter is documented | Separate actual start and end times from scheduled visit names. An assessment uploaded from home may have no associated clinical encounter. |
| TA, TE, TV and SE · Arms, elements, visits and subject elements | Trial design and participation tables | Retain sequence, epoch and crossover. Compare each person’s observed periods with the planned schedule before constructing exposure intervals. |
| DS and DM · Disposition and death information | Follow-up table, `DEATH` for supported deaths | Separate treatment discontinuation, withdrawal, loss to follow-up and confirmed death. Reconcile competing dates with the study documentation. |
| Documented follow-up across domains | `OBSERVATION_PERIOD` under a justified coverage rule | Describe which events could be captured and when. Enrollment through closeout does not guarantee complete capture of hospitalizations outside the trial. |

### Measurements and clinical outcomes

| Source | Candidate destination | ALS-specific check |
|---|---|---|
| QS, FT or RS · Questionnaires, functional tests or clinical classifications | `MEASUREMENT` or `OBSERVATION` by concept | Verify the instrument, version, administration method, item, total and respondent. Check the actual assessment domain in the metadata. |
| LB · Laboratory results | `MEASUREMENT` | For neurofilament light, record serum versus plasma, assay platform, lower limit and units. Preserve below-limit results and their operators. |
| VS or a documented respiratory test domain | `MEASUREMENT` | Keep forced and slow vital capacity distinct. Map liters and percent predicted separately. Capture posture and reference equation where available. |
| MH and AE · Medical history and adverse events | `CONDITION_OCCURRENCE` or other concept-appropriate table, with event details retained | Separate a past diagnosis from an incident event. Preserve onset, seriousness, severity, outcome and attribution. An adverse event alone does not establish a causal relationship. |
| PR · Procedures | `PROCEDURE_OCCURRENCE` when performed | Distinguish an order or discussion of gastrostomy from placement, and placement from later use. |
| EX, EC and CM · Exposure, exposure as collected and concomitant medications | `DRUG_EXPOSURE` for supported drug facts | Reconcile collected and standardized records. Verify ingredient, route, dose, breaks and interval boundaries. Retain placebo, masking and assignment in the study layer. |
| Device records and related assessments | `DEVICE_EXPOSURE` for documented device exposure, `MEASUREMENT` for appropriate results | Distinguish delivery, use and measured hours of noninvasive ventilation. Preserve device settings and source provenance. |

### Analysis and relationships

| Source | Preserve separately | Why |
|---|---|---|
| ADSL · Subject-level analysis data | Randomization, populations, treatment variables, censoring rules | Eligibility for an analysis can differ from enrollment. |
| ADaM analysis parameters | `PARAMCD`, `AVAL` or `AVALC`, `BASE`, `CHG`, `AVISIT`, record selection and derivation flags where supplied | An imputed score or analysis-window assignment must remain distinguishable from a directly observed result. |
| SUPP-- and RELREC | Parent keys, supplemental qualifiers and relationship groups | Joining on a person alone can attach one qualifier to every visit. Track the specific target records and retain the relationship type. |

## Trace an ALS outcome

<details markdown="1">
<summary>ALSFRS-R from item to analysis endpoint</summary>

Identify the revised instrument in the study’s assessment metadata. If it appears in QS, inspect `QSCAT`, `QSTESTCD`, `QSORRES`, `QSSTRESN`, `QSDTC` and status fields where supplied. Check the original response, score, assessment mode and any supplemental qualifier. Distinguish a skipped item from a scored response.

Keep item results, collected totals and recomputed totals distinguishable. Document how the study selects alternative feeding-related items and handles incomplete forms. Verify the permitted scoring algorithm and scale version before calculating a total.

Trace the analysis parameter back to its assessment using the specified source variables, such as `SRCDOM`, `SRCVAR` and `SRCSEQ` where available. For derived records, follow the analysis plan through every contributing record. Compare baseline selection, window assignment, visit priority and missing-data rules before interpreting change.

[CDISC guidance on questionnaires, ratings and scales](https://www.cdisc.org/standards/foundational/qrs)

</details>

<details markdown="1">
<summary>Laboratory results from LB to MEASUREMENT</summary>

| Source | OMOP v5.4 target or retained metadata |
|---|---|
| `LBTESTCD`, `LBTEST`, `LBSPEC`, `LBMETHOD` and a verified code such as `LBLOINC` | Resolve the standard `measurement_concept_id`. Retain the test identifier in `measurement_source_value` and the source concept when available. |
| `LBDTC` | Parse the specimen collection date and time into `measurement_date` and `measurement_datetime` when supported. Keep the original precision. |
| `LBORRES` and `LBORRESU` | Preserve the original result and units in `value_source_value` and `unit_source_value` within field limits. Retain the full source in staging. |
| `LBSTRESN`, `LBSTRESC` and `LBSTRESU` | Validate the standardized result against the source. Use `value_as_number` or `value_as_concept_id` as appropriate. Resolve `unit_concept_id` for the value actually loaded. Preserve comparators through `operator_concept_id` where supported. |
| `LBSTAT` and `LBREASND` | Preserve noncompletion and reason in the source audit. A test marked “not done” supplies no measured result. |

Select a valid `measurement_type_concept_id` for the source provenance. Link the person, supported encounter and original source row. Test unit conversions, censored values and duplicated samples independently.

</details>

<details markdown="1">
<summary>Relative study days, incomplete dates and visits</summary>

Under the conventional SDTM rule, the subject reference start date (`RFSTDTC`) is day 1. The preceding day is −1. There is no day zero. Use the actual dates for duration calculations and verify whether the reference start is randomization, treatment initiation or another milestone.

Where only study day survives, retain that relative time axis. Keep incomplete dates and precision flags in a companion table when a required date cannot be supported. Avoid manufacturing calendar dates from a visit label. Review date-shifting rules before linking sources.

[SDTMIG v3.3, section 4.4.4](https://www.cdisc.org/standards/foundational/sdtmig/sdtmig-v3-3/html)

</details>

## Review terminology mappings

Use a fixed [OHDSI vocabulary release](https://athena.ohdsi.org/) and check the source dictionary version and permissions. These are search directions. A match on a display name does not establish equivalence.

| Source terminology | Candidate target | Review before accepting |
|---|---|---|
| MedDRA event or history code | Standard clinical concept, often SNOMED CT | Confirm the coding level and source term. Check mapping coverage, multiple targets and target domain. Preserve safety coding for reporting. |
| WHODrug or a sponsor product code | RxNorm or RxNorm Extension | Verify ingredients, strength, dose form and country-specific product. Retain the original product when only the ingredient can be supported. Keep masked products unresolved. |
| LB test code or local assay name | LOINC | Confirm analyte, specimen, property, timing, scale and method. A local abbreviation can cover several different tests. |
| Original and standardized units | UCUM unit concepts where applicable | Match the unit to the loaded result and document the conversion. Preserve the original precision and unit text. |
| ALSFRS-R item or response code | Instrument-specific question and answer concepts when available | Review the scale version and each response meaning separately. Keep unmapped items and local scoring rules visible in the audit. |

The [OHDSI vocabulary guide](https://ohdsi.github.io/BookOfOhdsi-2ndEdition/representation/vocabularies.html) describes concept roles and relationships. Check active `Maps to` and, where applicable, `Maps to value` relationships. Retain distinct mappings for the question and the answer.

## Preserve identity and provenance

- **Study keys.** Retain source system, study, release and `USUBJID` in the restricted crosswalk. Verify whether keys persist across releases. Reuse an internal identifier only when the linkage is supported. A site-local `SUBJID` can recur.
- **Source rows.** Record the domain, row identifier such as `LBSEQ`, file and release. For `SUPP--`, interpret `RDOMAIN`, `IDVAR` and `IDVARVAL` with study and person keys. Inspect group-level qualifiers and repeated `QNAM` values before pivoting. Use `RELID` and the documented relationship keys within RELREC.
- **Vocabulary decisions.** Pin the vocabulary version. Review source codes, their vocabulary, active standard targets, domain, validity and any one-to-many mappings. Follow the [OHDSI conventions](https://ohdsi.github.io/CommonDataModel/dataModelConventions.html) for concept ID zero and null values. A numeric result of zero has a different meaning.
- **Audit trail.** Store source keys, transformation rule, version, target table and row ID, exception reason and reviewer. A single observation can have multiple target rows. Keep clinical facts separate from the log of how they were transformed.

## Verify before pooling

| Check | Evidence to retain |
|---|---|
| Coverage | Counts of people, visits and source rows by study, arm, site and release. Reconcile loaded, deferred, combined and excluded rows. |
| Clinical meaning | Review mappings for common and consequential low-frequency terms. Quantify unmapped and ambiguous values, unit failures and lost precision. |
| Timing | Inspect duplicate visits, intervals, crossovers, events after death and missing end dates. Compare relative days with calendar dates wherever both exist. |
| Endpoint reproduction | Reconstruct one analysis population and one endpoint using the original analysis rules. Document differences in denominator, observation window and imputation. |
| Release | Record the ETL version, model and vocabulary versions, reviewer decisions and unresolved limitations. Re-run checks after each refresh. |

Use the [OMOP v5.4 table specification](https://ohdsi.github.io/CommonDataModel/cdm54.html) and [OHDSI Data Quality Dashboard](https://ohdsi.github.io/DataQualityDashboard/) alongside trial-specific reconciliation. A successful conversion alone cannot establish that an observational cohort can serve as an external comparator.

[Compare trial and observational data](trial-data.md) · [Trial inventory worksheet](worksheets/index.md#worksheet-cdisc) · [Trial reuse lesson](training/trial-reuse/index.md)
