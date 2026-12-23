# ATLAS Feasibility Walkthrough

*Segment 4 · 18–26 minutes. This page is both the follow-along guide and the live-demo script.*

Use the [public ATLAS demo](https://atlas-demo.ohdsi.org/) for synthetic examples only. Check the available sources, permissions and browser access before class. If generation is unavailable, walk through a saved definition or use the [synthetic cohort notebook](../notebooks/Day3-Cohort-Building.ipynb).

## What you are working with

When available, choose SynPUF, a synthetic Medicare claims source. A claims extract can include diagnoses and billed services while omitting the numerical result of a functional assessment. Record the synthetic counts, including zeros, and the source and date. Label every export “Synthetic data only.”

!!! tip "Practice before class"
    Use the [instructor kit](../training/feasibility-first/kit/README.md) to prepare the cohort. Save the definition and compare the entry, diagnosis and outcome counts separately.

## Step 1 — Confirm the concepts exist (Search)

Open **Search** in the left menu and type `amyotrophic lateral sclerosis`.

- A standard concept appears (SNOMED, domain **Condition**).
- Read the record count columns for this source. An unavailable or suppressed count is different from a confirmed zero.
- Open the hierarchy and find the parent **Motor neuron disease**. That broader concept, with its descendants, is the one the cohort will use.

Now search `riluzole`. The RxNorm ingredient is standard and belongs to the **Drug** domain. Read its record counts.

Now search `ALSFRS-R`. Check the LOINC total (82953-1) separately from items and the panel. If the installed release lacks a code, compare with [Athena](https://athena.ohdsi.org/). Search counts can reflect an earlier characterization run. Record which counts you can confirm.

## Step 2 — Build concept sets

Go to **Concept Sets → New Concept Set**. Build and name three:

- **Motor neuron disease:** add the parent concept and check Descendants.
- **Riluzole:** add the RxNorm ingredient and check Descendants.
- **ALSFRS-R:** use the LOINC total score concept (82953-1). Keep item concepts in a separate set.

For each, use the **Included Concepts** tab to see what the expression resolves to, and the **Included Source Codes** tab to check what you are capturing.

## Step 3 — Define the cohort

Go to **Cohort Definitions** and open the cohort you built before class, or build it step by step so the group sees each requirement narrow the count:

1. **Entry event:** the first riluzole drug exposure.
2. **Inclusion rule 1:** a motor neuron disease diagnosis on or before the index date.
3. **Follow-up check:** save the cohort with the first two criteria as the denominator. In a copy, require at least one ALSFRS-R total in days 1 to 365 after entry. Check the concept’s assigned domain, numeric value and range. Use a separate query for item records or nonstandard mappings.

## Step 4 — Generate and read the counts

Open **Generation** and generate the definitions against the same training source. Review attrition and count distinct people at each step.

- How many have a first recorded riluzole exposure?
- How many also have a documented MND diagnosis by entry?
- Of those, how many have a follow-up total? Express the fraction only if the denominator is positive.

If no one meets the entry criteria, this exercise cannot establish whether the outcome is missing. Try a diagnosis-only cohort to study coverage separately. Requiring a future score changes who is selected. Retain the original denominator to describe missing follow-up.

## Step 5 — Work out which kind of empty it is

When a cohort comes back empty, several causes look the same on screen and call for different next steps:

- **A concept problem.** The codes are in the source and were left unmapped, so a query on standard concepts misses them. Ask your steward about mapping.
- **A population problem.** The people are not in this source, or are too few. Take the question to a source that has them.
- **A data capture problem.** The people are there and the information exists, but it was never recorded as structured data. This is the ALSFRS-R at many sites. The next step is to find out where the scores are kept (often clinic notes) and what it would take to extract them.

- **A logic or timing problem.** Verify the index date, date filters, observation requirements and domain. Compare counts before and after applying the window.

Use the [ALS use case](../als-use-case.md) to count structured totals in a synthetic training database. For the text exercise, use fictional notes.

## Step 6 — Take the definition with you

The public ATLAS demo cannot run your study, and the definition you built there can be used elsewhere:

- **Export the cohort definition** (JSON) for reuse in an ATLAS training environment with synthetic records only.
- Use the exported JSON and SQL with the **HADES R packages** (for example CohortGenerator), after checking the package version, SQL dialect, permissions and source conventions. The Book of OHDSI (chapter 8) describes designing an analysis in a public ATLAS and running the exported code where the data are.

## What you showed in this walkthrough

- You can confirm concept existence and standard status from Search.
- You can tell concept existence from concept presence by reading counts.
- You can build a cohort and see each requirement narrow it.
- You can tell a concept problem, a population problem, and a data capture problem apart, and act differently on each.

Next, explore [network feasibility](05-network-feasibility.md) as a planning exercise. To see which OHDSI tool answers each feasibility check, see the [checks-to-tools appendix](08-checks-to-tools.md).
