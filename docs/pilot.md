# A 90-day ALS/MND feasibility pilot

**Can two ALS clinics document home use of noninvasive ventilation (NIV) within 30 days of a new order?** A hospital may export an order while the equipment provider holds the usage data. This pilot tests what each source can establish before the team invests in a larger study.

The schedule, counts and decision thresholds are fictional. The 90 days describe project work. The 30 days describe follow-up in existing records. Use synthetic records throughout this exercise. Keep actual study records and counts out of the training tools.

## Week one · Define the study

Start the [first-week worksheet](worksheets/index.md#worksheet-pilot) with the clinical lead and data steward at each site.

| Day | Owner | Decision to document |
|---|---|---|
| 1 | Investigator | Define the ALS case criteria, eligible dates and prior history needed to distinguish a new order from renewal. Specify how to handle other MND diagnoses. |
| 2 | Respiratory clinician | Separate order, delivery, setup and home use. Identify where dated evidence of each event lives. |
| 3 | Site analyst | Count distinct eligible people, then count those with device records, reports or notes. Show overlaps and gaps. |
| 4 | Data steward | Identify who can reopen the chart, which files can move and where each review may run. |
| 5 | Project lead | Choose a review route for each clinic. Assign unresolved questions and estimate staff time per case, including unsuccessful searches. |

Use the first qualifying order per person as day zero. Count a dated account of actual home use or a verified home device record showing use on days 0 through 30 inclusive. Preserve the date of documentation separately. A day 20 note saying “using nightly” supports use by day 20 while leaving the first night unknown. See [respiratory measures](training/breathing/index.md) and [research on measuring NIV use](https://pubmed.ncbi.nlm.nih.gov/34257099/).

## Days 8 to 30 · Choose where review happens

Compare the project scope with the approved protocol, consent terms and data use agreement. Ask the responsible offices to review any proposed additions to an existing structured export. Use the [amendment checklist](worksheets/index.md#worksheet-amendment), [file inventory](worksheets/index.md#worksheet-files) and [access lesson](training/access-review/index.md).

| Decision | Local review | Centralized files |
|---|---|---|
| Who reviews? | Authorized site staff inspect charts and device records. | Authorized central reviewers inspect approved files in a shared research environment. |
| What moves? | Sites return approved counts and quality summaries. | Sites transfer approved fields or files with a manifest and study keys. |
| Who resolves gaps? | Site reviewers check original records against a common rubric. | Central reviewers send discrepancies to a named site reviewer with source access. |
| What costs time? | Local review, calibration across clinics and repeat abstraction. | Preparing files, privacy checks, secure storage and verification after transfer. |

The clinics can choose different routes. If only aggregates can leave a clinic, use a common count specification. Check for overlap before adding site totals. If overlap cannot be assessed, report sites separately.

## Days 31 to 60 · Test the workflow

- **Data engineer.** Trace one positive case and one missing result per extract. Inspect local labels, unmapped values and excluded feeds. Practice in the [file lab](file-lab/index.md) and record findings in the [multi-site audit](worksheets/index.md#worksheet-multisite).
- **Clinical reviewers.** Independently classify a sample of flagged and unflagged records, reconcile differences and revise the rubric. Use the [NLP worksheet](worksheets/index.md#worksheet-nlp) and [note validation lesson](training/note-validation/index.md). Reserve unseen records for retesting.
- **Analyst.** Retain everyone eligible, including those without follow-up. Recalculate coverage using device records alone. Explore changing denominators in the [cohort lab](cohort-lab/index.md), which uses a separate fictional example.

## Days 61 to 75 · Reconcile the counts

These fictional clinics have no overlapping cases. Assign each person one status. Resolve contradictory dates before classifying use. Record a death after documented use in the use group and retain the death date separately.

| Status by day 30 | Clinic A | Clinic B | Total |
|---|---:|---:|---:|
| Documented home use | 30 | 18 | 48 |
| Explicit nonuse throughout the window | 4 | 7 | 11 |
| Confirmed death before use | 2 | 3 | 5 |
| No qualifying follow-up evidence | 9 | 12 | 21 |
| Unresolved linkage or timing | 5 | 10 | 15 |
| **All eligible people** | **50** | **50** | **100** |

The records document use for 48 of 100 people. Another 36 have unknown use status. Clinic B has 22 unknowns out of 50 (44%) versus 14 of 50 (28%) at Clinic A. Check the equipment feed and linkage failures before interpreting the difference between clinics.

## Days 76 to 90 · Make the decision

For this exercise, the team agreed in week one to expand only if unknown status stayed at or below 30% at each clinic and reviewers could resolve discrepancies. **Repeat the pilot at Clinic B** before expanding. Retest the same cases after correcting any confirmed export problem, then check a fresh sample.

By day 90, deliver three items.

1. **Methods package.** Include eligibility rules, the versioned review guide, source inventory, mapping decisions and approved review routes.
2. **Feasibility report.** Show counts by clinic, reviewer agreement, unresolved cases, sensitivity analyses and review minutes. Use the [RECORD reporting checklist](https://pubmed.ncbi.nlm.nih.gov/26440803/).
3. **Decision memo.** Name the owner, next audit date and remaining approvals. Estimate costs with the [study planner](planner/index.md), counting shared work once. Use the [implementation worksheet](worksheets/index.md#worksheet-implementation) for a second run. A future prediction study needs its own [model evaluation plan](worksheets/index.md#worksheet-model).
