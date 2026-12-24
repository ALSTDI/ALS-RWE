# Ventilation records at two ALS clinics

**Can missing records explain why one clinic documents home use of noninvasive ventilation (NIV) more often than another?** Start with the same question at each clinic. Among people with ALS who received a new NIV order, how many have documented home use within 30 days?

**Synthetic data only.** Both clinics and all counts in this exercise are fictional. They do not describe ARC or the performance of any clinic.

## Decide what counts as use

Use the first qualifying order for each person as day zero. Exclude renewals. Count a dated report of actual home use or a device record showing use from day 0 through day 30, inclusive. Keep the event date separate from the date the information was entered.

| Synthetic record | What the record establishes |
|---|---|
| Day 0, clinician orders NIV | A new order starts the observation window. |
| Day 7, supplier confirms delivery | The device arrived. The date of first use remains unknown. |
| Day 20, a note says the device is in nightly use at home | Home use is documented by day 20. The first night remains unknown. |
| Day 30, no follow-up note or device data | Use is unknown unless another source documents it. |

## Compare the clinics

Each clinic contributed 50 distinct people. Nobody appears in both groups. Each person has one status. If use preceded death, count the person in the documented use row.

| Status by day 30 · Synthetic data only | Clinic A | Clinic B | Total |
|---|---:|---:|---:|
| Documented home use | 30 | 18 | 48 |
| Explicit nonuse throughout the window | 4 | 7 | 11 |
| Confirmed death before use | 2 | 3 | 5 |
| No qualifying follow-up evidence | 9 | 12 | 21 |
| Unresolved linkage or timing | 5 | 10 | 15 |
| **All eligible people** | **50** | **50** | **100** |

Calculate the percentage with documented home use at each clinic. Then combine the last two status rows to find how often use is unknown. Keep all eligible people in the denominator for both calculations.

<details markdown="1">
<summary>Check the counts and percentages</summary>

Clinic A documents use for 30 of 50 people (60%). Clinic B documents use for 18 of 50 (36%). That is a difference of **24 percentage points** in documented use.

Clinic A has 14 unknowns (28%) and Clinic B has 22 (44%). Across the two clinics, records establish use for 48 of 100 people and leave 36 with unknown status. Five people died before use. Report those deaths separately from explicit nonuse.

</details>

## Test how much the missing data could change the result

Suppose the documented statuses are correct. For each clinic, calculate a lower bound by assuming nobody with unknown status used NIV and an upper bound by assuming everyone with unknown status did. Keep the five deaths before use in the denominator.

<details markdown="1">
<summary>Compare the bounds</summary>

- **Clinic A** could have between 30 and 44 users out of 50, or 60% to 88%.
- **Clinic B** could have between 18 and 40 users out of 50, or 36% to 80%.

The ranges overlap. For example, if 12 of the 22 people with unknown status at Clinic B used NIV and none of the 14 at Clinic A did, both clinics would have 30 users. The records alone cannot establish which clinic had higher actual use. These bounds describe assumptions about missing observations. They are not confidence intervals.

</details>

## Decide what to check next

Check whether each extract includes the equipment provider’s records. For people with unresolved linkage, compare device identifiers and dates with the order. For missing follow-up, check whether relevant notes were included. Repeat the counts after resolving discrepancies.

Practice with the [clinical notes lab](case-lab/index.md), the [multisite data audit](training/site-audit/index.md) or the [lesson on missing visits](training/follow-up/index.md). Each exercise uses its own synthetic examples.

For background, see the [respiratory measures lesson](training/breathing/index.md) and [published research on measuring NIV use](https://pubmed.ncbi.nlm.nih.gov/34257099/).
