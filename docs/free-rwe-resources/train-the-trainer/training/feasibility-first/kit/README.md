# Feasibility First instructor kit

> **Synthetic data only**
> Use only a confirmed synthetic source such as SynPUF for cohort discovery, rehearsal and classroom demonstrations. Never upload patient records or connect to a clinical database. Label all displayed counts and screenshots as synthetic. They do not represent ARC or ALS TDI study results. Published studies and source documentation are separate references.

Materials for the "Is My Question Feasible?" exemplar module, built on the [ALS use case](../../../als-use-case.md).

## Contents

| File | What it is |
|:--|:--|
| `Feasibility-Instructor-Deck-with-Notes.pptx` | Headline-only slides for the 30-minute session, with the presenter script in the speaker notes. Plain black-and-white slides on standard layouts. |
| `Feasibility-Slide-Script.md` | Updated guidance for checking the synthetic demo counts. |
| `Kahoot-Quiz.csv` | A Kahoot quiz on the feasibility workflow. Kahoot's spreadsheet import uses its own template, so paste these columns into that template before importing. |

## Building the ATLAS demo cohort (do this once, before class)

This kit does not ship an importable cohort file. The concept IDs for motor neuron disease, riluzole, and the ALSFRS-R should be picked in the ATLAS vocabulary search, so that they match the vocabulary version on the instance you use.

1. Open the [ATLAS demo](https://atlas-demo.ohdsi.org) and verify that the selected source is synthetic. If a synthetic source cannot be confirmed, use the [Day 3 synthetic notebook](../../../notebooks/Day3-Cohort-Building.ipynb) to teach cohort logic instead. Its inclusion criteria differ from this demonstration.
2. Go to **Concept Sets** and build the sets below, using descendants for motor neuron disease and riluzole:
    - **Motor neuron disease:** search `motor neuron disease` and add the SNOMED Condition concept (SNOMED code 37340000). Amyotrophic lateral sclerosis (concept_id 373182) is one of its descendants.
    - **Riluzole:** search `riluzole` and add the RxNorm ingredient.
    - **ALSFRS-R:** search `ALSFRS-R` and add the LOINC total score (code 82953-1), keeping item-level codes separate. If the demo vocabulary does not list them, note that and show them in [Athena](https://athena.ohdsi.org/) during the session.
3. Go to **Cohort Definitions → New Cohort** and define:
    - **Entry event:** a drug exposure from the Riluzole set, limited to the earliest event per person.
    - **Inclusion rule 1:** at least 1 condition occurrence from the Motor neuron disease set, any time before and up to the index date.
    - **Inclusion rule 2:** at least 1 ALSFRS-R record between 1 and 365 days after the index date. Use an observation or a measurement criterion to match the domain of the concepts you added.
4. Give the cohort a name (for example, "Feasibility Demo: riluzole, motor neuron disease, ALSFRS-R") and **Save**.
5. Open the **Generation** tab and **Generate** against the verified synthetic source only.

What to look for, and to write down with the date:

- The count after the entry event.
- The count after the motor neuron disease rule.
- The count after the ALSFRS-R rule. Keep the initial eligible cohort as the denominator. A follow-up score rule is an availability check. A total requires the correct code and a numeric result in range.

If the entry count is zero, follow-up availability is unknown. Try a separate diagnosis-only cohort. Check the source, vocabulary, mapping, timing and demonstration permissions before interpreting any empty result.

## Discussion after the demonstration

Ask how the result might change if a fictional clinic stored scores only in notes. Compare the structured and narrative examples in the [Day 2 synthetic notebook](../../../notebooks/Day2-Concept-Sets-and-Data-Quality.ipynb). Keep clinical research planning separate from these training exercises.
