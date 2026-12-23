# Cohort Discovery

Which fictional records meet an ALS study definition, and how many have enough follow-up to answer the question? Use the independent synthetic examples below. They run in the browser without a database connection.

## Start with a synthetic cohort

| Exercise | Synthetic records | Decision to document |
|---|---|---|
| [ALS SQL lab](sql-lab/index.md) | Eight fictional enrollees | Count rows, distinct people and people with ALS codes on two dates. Compare the code rule with the fictional case review. |
| [Cohort explorer](cohort-lab/index.md) | Sixteen fictional candidates | Choose a case definition and visit window. Examine exclusions, Table 1 and recorded medication sequences. |
| [File and field lab](file-lab/index.md#file-respiratory) | Separate examples from three fictional sites | Compare mapped respiratory measurements with local candidates. Check the source definition and units before changing the rule. |
| [Clinical notes lab](case-lab/index.md) | Fictional excerpts | Identify whether a note describes actual use, a plan, family history or a negated finding. |

Each exercise has its own records. Never join the examples across labs or use their counts to estimate the size of the ARC cohort.

## Work through one question

**What changes when the definition requires a second ALS code on a different date?**

1. Open the [SQL lab](sql-lab/index.md). Compare code rows with the count of distinct people. If two rows have the same date, how many dates do they establish?
2. Compare the two-date result with the review flag. Record the number of pending reviews separately from confirmed classifications.
3. Open the independent [cohort explorer](cohort-lab/index.md). Start with reviewed ALS and a day 90 window of plus or minus 14 days. Change only the window to seven days.
4. Save both flow diagrams and baseline tables. Which records left the analysis? Did their baseline scores differ from the scores of those retained?

<details markdown="1">
<summary>Check the synthetic results</summary>

In the SQL exercise, 11 ALS code rows represent six people. Four have codes on different dates. Three of the four have reviewed ALS and one awaits review.

In the separate cohort explorer, 13 of 16 synthetic candidates meet the reviewed ALS rule and 12 of those 13 have a baseline score. With a 14-day window, seven have paired scores. With a seven-day window, five have paired scores. Check A08 and A13. Their follow-up visits are on days 98 and 103. Changing the visit rule changes who contributes to the estimate.

</details>

## Document and teach the decision

- Follow the [case definition lesson](training/phenotype/index.md), [missing follow-up lesson](training/follow-up/index.md) and [multisite data audit](training/site-audit/index.md).
- Complete the [case validation worksheet](worksheets/index.md#worksheet-validation) and [follow-up worksheet](worksheets/index.md#worksheet-followup) with synthetic values.
- Use the [teaching guide](teaching.md) to lead a workshop. For an ATLAS demonstration, start with [Feasibility First](free-rwe-resources/train-the-trainer/feasibility-first/index.md), then open the [Day 3 module](free-rwe-resources/train-the-trainer/modules/day-03-cohorts.md), [exercise](free-rwe-resources/train-the-trainer/exercises/day-03-cohorts.md) and [SQL validation guide](free-rwe-resources/train-the-trainer/common_artifacts/sql-validation-mini-lab.md).
- If the training environment cannot be confirmed as synthetic, use the [synthetic cohort notebook](free-rwe-resources/train-the-trainer/notebooks/Day3-Cohort-Building.ipynb) or the browser labs instead.

## Keep practice results separate

Label every saved table, plot and classroom slide **Synthetic data only**. The exercises illustrate how definitions change counts. They cannot establish ALS prevalence, effectiveness, prognosis or the feasibility of a study using actual source records. For the scope of an actual release, read the [ARC data guide](ga4gh.md) and [OMOP release notes](als-tdi-omop-data-set.md).
