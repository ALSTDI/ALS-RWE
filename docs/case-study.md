# One participant, three ways to track function

**A fictional case inspired by the ALS Research Collaborative (ARC).** All scores, recordings and quality rules below were invented for teaching. They describe no actual participant and do not define ARC procedures.

Try the [audio and wearable lab](signal-lab/index.md) to see how clipping and missing samples change a measurement. The synthetic signals there are separate from this case.

At the first two check-ins, Sam reports the same total score on the revised ALS Functional Rating Scale (ALSFRS-R). Yet Sam takes longer to read a familiar passage, and a wrist sensor records less activity. What can the research team say about that month?

## Decide what counts before comparing results

Sam completes the same self-report form at each check-in. A recording and a seven-day movement summary are linked to each scheduled date by study key and session. For this exercise, the team makes three choices.

- **Function.** Use the total only when all 12 applicable items are complete. Retain the separate responses for speech, daily tasks, mobility and breathing. Higher scores indicate more retained function.
- **Speech.** Compare readings of the same passage in the same language with a consistent setup and clear audio. Record words per minute, including pauses. Retain the reason for an unusable recording.
- **Movement.** Use the median active minutes per qualifying day on the same wrist, with the same processing method. Require at least four days with eight or more hours of wear in the preceding seven days, including the assessment date. These thresholds are illustrative.

## Inspect the timeline

The table includes questionable values so you can decide which to keep.

| Study day | ALSFRS-R total | Words per minute | Active minutes per day | Qualifying wear days | Quality note |
|---|---:|---:|---:|---:|---|
| 0 | 41 | 104 | 112 | 6 | All three sources usable |
| 30 | 41 | 95 | 54 | 2 | Sensor charger failed |
| 60 | Incomplete | 88 | 110 | 5 | One respiratory item blank. Audio clipped. |
| 90 | 38 | 86 | 108 | 6 | Original recording setup restored |
| 120 | 37 | Skipped | 105 | 5 | Speech task skipped. Reason unknown. |

**Pause here.** Which two visits can support a comparison across all three sources? What information would you lose by limiting every analysis to those visits?

## Look inside the total

For this exercise, three items contribute to each of four groups. Bulbar function includes speech, saliva management and swallowing. Group sums can conceal further changes within individual items.

| Study day | Bulbar | Fine motor | Gross motor | Respiratory | Total |
|---|---:|---:|---:|---:|---:|
| 0 | 10 | 10 | 10 | 11 | 41 |
| 30 | 9 | 10 | 11 | 11 | 41 |
| 60 | 9 | 10 | 10 | Incomplete | Unavailable |
| 90 | 8 | 9 | 10 | 11 | 38 |
| 120 | 8 | 9 | 9 | 11 | 37 |

From day 0 to day 30, a one-point decrease in the bulbar group and a one-point increase in the gross motor group cancel out. Check the individual speech item before attributing the bulbar change to speech. Reading speed also depends on the task and recording conditions. The low movement estimate on day 30 comes from just two days and fails the wear rule.

## Compare only what the records support

- **Coverage.** Four of five visits have complete forms, three have comparable speech and four meet the wear rule. Only days 0 and 90 have all three. These fractions describe scheduled visits for one person.
- **Paired change.** From day 0 to day 90, function changes by −3 points, reading rate by −18 words per minute and recorded wrist activity by −4 minutes per day. These measures have different units and capture different activities. Their numerical sizes cannot be ranked as measures of severity.
- **Other usable information.** The full form series shows −4 points over 120 days. The day 60 wrist summary remains usable. The missing recording on day 120 cannot be interpreted as loss of speech.
- **Sensitivity check.** Relaxing the wear rule to two days admits day 30 and creates an apparent drop followed by a rebound. Report that dependence on the rule. Look for a pattern of device problems across the study before drawing conclusions.

**Interpretation for a study report.** From day 0 to day 30, the ALSFRS-R total stayed at 41 because two item scores changed in opposite directions. Reading pace slowed. The day 30 movement summary had only two qualifying days, below the four-day threshold. The records cannot establish whether usual activity changed or why the recording was incomplete.

## Extend the exercise to a cohort

Build a table with one row per expected visit. Include the participant key, scheduled day, actual dates, assessment mode, usable days, feature version, quality flags and reasons for missing data. Keep separate counts of eligible people and observed visits. Compare coverage by baseline function and access to equipment. If a model is meant for new participants, keep all recordings from each person together when dividing the data for training and testing.

## Explore the research

- [ALS TDI’s guide to the ALSFRS-R](https://www.als.net/news/what-is-the-alsfrs-r/) and [harmonized administration procedures](https://pubmed.ncbi.nlm.nih.gov/37728307/) explain how researchers collect scores.
- [Vieira et al.](https://pubmed.ncbi.nlm.nih.gov/35396385/) studied voice and movement recordings alongside self-reported function. Their methods differ from the simple teaching measures here.
- [Straczkiewicz et al.](https://pubmed.ncbi.nlm.nih.gov/39707523/) examined wrist movements during daily life. Their [study of brief prescribed tasks](https://pubmed.ncbi.nlm.nih.gov/41572285/) offers another way to think about participant burden.
- Continue with the [ALSFRS-R lesson](training/function/index.md), [digital measures lesson](training/digital/index.md) or [facilitator guide](teaching.md).
