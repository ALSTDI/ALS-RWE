# Teach an ALS evidence workshop in 60 minutes

**Workshop question.** Can we use routine records and participant reports to describe a change in function? By the end, each group should be able to defend a denominator, identify one misleading data point and write a conclusion supported by the data.

For teaching without a connection, [download the offline edition](offline/index.md). It includes this session and shorter lesson plans with discussion prompts.

## Prepare the session

Open the [ALS SQL lab](sql-lab/index.md) and [fictional participant case](case-study.md) in separate tabs. Share the prompts in advance. The prepared queries run in the browser, so learners can take part without a database account or prior coding experience.

Form small groups. Invite one person to explain the clinical question, one to inspect the records and one to check the interpretation against the source data. Let people choose a role, respond in writing or use a communication device. Allow time to respond and avoid requiring personal disclosure. A single learner can take the roles in sequence.

Begin by saying “Synthetic data only.” Repeat this label on each worksheet, slide and exported table. Use only the supplied fictional examples. The SQL data set and Sam’s case are independent exercises. Keep the case discussion below the timeline out of view until groups have made their decisions.

## Run the hour

| Minutes | Activity | Prompt for the group |
|---|---|---|
| 0–5 | Set a goal | “Which daily activity does the functional measure capture? Where is that documented?” |
| 5–15 | Count people in SQL exercises 1 and 2 | “Read the number of code rows, distinct people and enrollees. Who changes groups when we require two different dates?” |
| 15–25 | Examine follow-up in exercises 3 and 4 | “Of those with reviewed ALS, how many have two complete scores? What happened to the others?” |
| 25–40 | Read Sam’s timeline and the scoring rules | “Choose usable visits for each source. Which change appears only if you ignore a quality rule?” |
| 40–50 | Evaluate laboratory linkage in exercises 6 and 7 | “Why do 20 candidate pairs become four matches? What changes if you shorten the window to three days?” |
| 50–57 | Write a short result | “State one finding and one uncertainty. Which data definition or quality check would you verify next?” |
| 57–60 | Share an exit ticket | “Name one decision you would change before repeating this analysis with a larger group.” |

**If the lab is unavailable**, read the following facts aloud or distribute them as a handout. Ask learners to decide which counts belong in their result.

- Eight people enrolled. Six have an ALS code. There are eleven ALS-coded records. Four people have codes on two distinct dates. Three of those have reviewed ALS and one awaits review.
- Six people have reviewed ALS. Four have two or more complete scores. One has a complete and an incomplete form. One has no forms.
- Seven registry serum creatinine results have four comparable EHR partners. The selected records differ by one, zero, seven and three days. One result is recorded as 8.1 mg/L.

## Facilitator answer key

**1. The same count can describe different people.** Six people have a code and six have reviewed ALS, but the groups differ. Person 106 has reviewed ALS and no matching code. Person 107 has codes and awaits review. Person 102 has two entries on the same date. The stricter rule retains three reviewed cases and one pending case. Ask why a pending review should stay separate from a negative finding.

**2. Missing forms affect who contributes.** Four of six people with reviewed ALS have enough complete scores for a two-visit comparison. Person 103 lacks a second complete total. Person 106 has no assessment. The observed group may differ from those who could not contribute. Ask how the team would document why visits were missed.

**3. Function has more than one dimension.** Sam’s total stays at 41 through day 30 because two changes offset one another. Only days 0 and 90 meet all three quality rules. The day 30 activity estimate comes from two qualifying days. The day 60 audio is clipped and the form incomplete. Do not assign zero to skipped tasks. Accept a different threshold as a sensitivity analysis if the group clearly states its consequences.

**4. A shared person key can still yield false pairs.** The first query links every result for the same person. The second starts with seven registry serum creatinine results, checks specimen, test, method, units, available value and date, then selects the closest eligible result. Four qualify. Limiting the difference to three days drops person 102’s seven-day match, leaving three. Convert 8.1 mg/L to 0.81 mg/dL before comparing the values.

**5. Example response.** “Four of the six participants with reviewed ALS had at least two complete assessments. We can describe change for those four. We need to learn why the other two lack follow-up before extending the result to everyone.”

## Score the group’s explanation

Give one point for each item demonstrated. Use the score to choose the next discussion.

| Criterion | Evidence for one point |
|---|---|
| Question | Identifies the population, measure and time interval |
| Denominator | Distinguishes people from records and accounts for exclusions |
| Interpretation | Separates an incomplete or low-quality observation from a measured change |
| Reproducibility | States a rule another group could apply and how changing it affects the result |
| Communication | Explains an uncertainty in plain language and asks a useful follow-up question |

For any missed item, ask the group to revise one sentence and share it again. Ask which additional field, if available, would reduce the uncertainty in the result.

## Adapt the workshop

Use the [cohort explorer](cohort-lab/index.md) for an extra discussion of inclusion criteria or the [clinical notes lab](case-lab/index.md) to practice separating current use of a device from a plan to discuss it. For a longer course, pair the [training lessons](training/index.md) with the [slide decks](free-rwe-resources/train-the-trainer/slides.md).

For background, see [ALSFRS-R administration procedures](https://pubmed.ncbi.nlm.nih.gov/37728307/), [an ALS upper-limb monitoring study](https://pubmed.ncbi.nlm.nih.gov/39707523/) and the [FDA guidance on remote data collection](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/digital-health-technologies-remote-data-acquisition-clinical-investigations). The exercise rules and scoring rubric were designed for this session.
