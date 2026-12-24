# Compare ALS trial and observational data

A trial can show how investigators collected an outcome, provide a benchmark for study planning or contribute a comparison group. Each use needs a different level of evidence. Start with the protocol and a single outcome such as change in the revised ALS Functional Rating Scale (ALSFRS-R) at week 24.

Use the [ALS regulatory precedent library](regulatory/index.md) to see which studies informed a specific decision and read the agency’s review. To inventory study designs before choosing a comparator, start a [scoping review](scoping-review/index.md).

## Find the files

Look up the trial on [ClinicalTrials.gov](https://clinicaltrials.gov/) to identify the registration number, eligibility criteria, intervention, planned outcomes and any participant data sharing statement. Ask the sponsor or repository for the approved data package, protocol amendments, case report forms, statistical analysis plan, data dictionary and release notes.

The [PRO-ACT catalog](https://ncri1.partners.org/ProACT/Data/Index/1) lists pooled ALS trial data by topic. Check the documentation for each table and apply for access through the repository. A pooled extract may use its own variable names, relative days or harmonized measures. Confirm which trial, treatment and timing details are available before choosing a design.

## Read a CDISC package

[Open the ALS CDISC to OMOP mapper](cdisc.md) to compare domains, build a conversion plan and inspect starter code.

The Clinical Data Interchange Standards Consortium (CDISC) provides separate structures for tabulating trial observations and preparing trial analyses. A file extension alone cannot identify the structure. Look for the following materials.

| Material | What to inspect |
|---|---|
| Annotated case report form and study protocol | Where investigators recorded a response, who provided it and when it was due |
| Study Data Tabulation Model (SDTM), often in an `sdtm` folder | Domain files such as `dm.xpt`, `qs.xpt` and `lb.xpt`. Read SAS transport files with an XPT reader that preserves column names and labels. |
| Analysis Data Model (ADaM), often in an `adam` folder | `adsl.xpt` for participant-level information. Look up the file that holds the outcome, population flag, baseline, visit window and analysis value. |
| `define.xml` and reviewer guides | Variable definitions, controlled terms, origins, derivations and study-specific deviations. Use the metadata that accompanies each folder. |

Consult the [SDTM implementation guide](https://www.cdisc.org/standards/foundational/sdtmig), [questionnaire and rating scale guidance](https://www.cdisc.org/standards/foundational/qrs), [ADaM standards](https://www.cdisc.org/standards/foundational/adam) and [FDA study data technical guide](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/study-data-technical-conformance-guide-technical-specifications-document). Confirm the versions used for the actual study.

## Trace one outcome into OMOP

Map observed facts first. Retain trial assignment, protocol visits, analysis flags and derivations in linked study tables so that another analyst can reconstruct the trial endpoint. These are candidate mappings for review against the [OMOP specification](https://ohdsi.github.io/CommonDataModel/cdm54.html).

| Starting point | What to preserve | Candidate destination |
|---|---|---|
| DM and ADSL | Study and participant keys, arm, randomization date, eligibility and analysis populations | PERSON for demographics and a separate trial participation table |
| QS or the documented assessment domain | Scale version, item or total, original response, score, respondent and actual date | OBSERVATION or MEASUREMENT according to the standard concept and documented conventions |
| LB for labs | Original and standardized values, specimen, method, units and collection date | MEASUREMENT with source values and units |
| EX for study exposure and CM for other medication | Ingredient, dose, route, start and end, placebo, event type and uncertainty | DRUG_EXPOSURE for supported drug facts. Retain assigned arm separately. |
| DS for disposition and death records | Withdrawal, completion, follow-up status and documented death date | Participant follow-up table and DEATH for verified deaths only |

**Worked example.** Suppose one participant has a baseline total of 41 and an observed score of 37 on day 172. The analysis file assigns that observation to week 24. Trace the parameter code (`PARAMCD`), analysis value (`AVAL`), baseline (`BASE`) and change (`CHG`) back to the source records. Here the change is 37 − 41 = −4 points. Retain day 172 and the assigned visit label. If an analysis value was imputed, flag it separately from observed scores.

Reconcile participant counts by study and arm, missing forms, duplicate visits and calculated changes. Investigate discrepancies before combining sources. A planned research visit may have no corresponding clinical encounter.

## Could a trial supply an external comparison?

Imagine a single-arm ALS study that reports function at week 24. Investigators propose comparing its participants with people in the placebo arm of a completed trial. Before looking at outcome differences, complete this comparison.

1. **Population.** Reapply both protocols where possible. Compare onset site, symptom duration, prior rate of functional change, respiratory status, genotype where relevant and background treatment. Mark criteria that cannot be measured.
2. **Time zero.** Align eligibility, treatment assignment and the start of follow-up. Check whether either trial selected participants after an observation period. Requiring a later completed assessment for entry selects people who remained under observation.
3. **Measurement.** Verify original versus revised ALSFRS, self-report versus interview, baseline rules, visit windows and scoring. Prespecify how to handle competing assessments, withdrawal and death before week 24.
4. **Comparability.** Examine care era, geography and availability of supportive care. Quantify overlap and covariate balance before and after any adjustment. Report how many people the comparison excludes.
5. **Decision.** If treatment assignment is unavailable, the scale versions cannot be reconciled or key severity measures have little overlap, use descriptive benchmarks. A historical placebo group loses the protection of randomization when compared across trials.

See [ALS trial eligibility research](https://pubmed.ncbi.nlm.nih.gov/30626653/) and the FDA’s [February 2023 draft guidance on external controls](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/considerations-design-and-conduct-externally-controlled-trials-drug-and-biological-products). The example is for study planning.

## Emulate a target trial in routine care

A separate question asks what might happen if eligible people with ALS began one of two therapies for the same symptom. Write the hypothetical randomized trial first. Then document how closely the observational data can reproduce each decision.

| Protocol choice | Illustrative rule |
|---|---|
| Eligibility | People with reviewed ALS who could receive either therapy, with 180 days of observable pharmacy history and no recorded use of either during that interval |
| Strategies and start | Initiate A or B on the first qualifying dispensing date. Assess eligibility and start follow-up on that date. Resolve simultaneous starts in advance. |
| Outcome and contrast | Compare 180-day risk of a first all-cause hospitalization after starting A versus B. Report the risk difference in percentage points. |
| Follow-up | Continue after treatment switches for this initiation question. Treat death before admission as a competing event. Record loss of coverage separately. |
| Adjustment | Use baseline severity, respiratory support, prior admissions, symptom burden and access to care. Inspect overlap, balance and extreme weights. |
| Sensitivity checks | Vary prior coverage requirements, assess loss to follow-up and examine how missing severity data could change the comparison. |

If the extract contains only self-reported medications with uncertain dates or lacks hospitalization coverage, this design needs another source. Matching cannot recover unmeasured treatment indications. Review [Hernán and colleagues on time zero](https://pubmed.ncbi.nlm.nih.gov/27237061/) and the [treatment comparison lesson](training/comparisons/index.md).

**Team exercise.** Build a two-column inventory for the trial and the [ARC data dictionary](ga4gh.md). For each eligibility rule and outcome, label the evidence *direct*, *derived*, *missing* or *uncertain*. Identify one missing field that would change the study decision.
