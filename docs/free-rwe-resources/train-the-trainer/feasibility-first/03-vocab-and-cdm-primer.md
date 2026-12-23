# Vocabulary and CDM Essentials

*Segment 3 · 14–18 minutes*

You do not need to master the OMOP CDM to assess feasibility. You need enough of the vocabulary model to answer two questions: does a standard concept exist for the thing I care about, and is it actually present in the data. This page gives you that much, oriented toward feasibility. For the full treatment, see [Day 1 · OMOP CDM](../modules/day-01-omop-cdm.md) and [Day 2 · Vocabulary & Data Quality](../modules/day-02-vocab-dqd.md).

## The CDM in one paragraph

OMOP defines a common structure for records from sources such as EHRs and claims. Local teams transform patient information into `PERSON`, source-specific observation spans into `OBSERVATION_PERIOD`, and clinical events into domain tables. A common structure makes cohort definitions easier to reuse. Verify the installed vocabulary, source coverage and local mappings at each site.

## Concepts, standard and non-standard

Every clinical idea in OMOP is a **concept** with a numeric `concept_id`. The critical distinction for feasibility is standard versus non-standard.

- A **standard concept** is the one canonical representation OMOP uses for a clinical idea. Conditions are standardized to SNOMED CT, drugs to RxNorm and its extension, measurements largely to LOINC. When you build a cohort, you build it from standard concepts.
- A **non-standard (source) concept** is a code from the original source, such as an ICD-10-CM diagnosis or an NDC drug code. These are mapped to standard concepts through the vocabulary's "Maps to" relationships during ETL.

For feasibility, the consequence is this: your source might record ALS as an ICD-10-CM code (G12.21), but you query for the SNOMED standard concept. If the ETL mapped ICD-10 to SNOMED correctly, your query finds those people. If a code was left unmapped, those records are invisible to a standard-concept query even though the information is sitting in the source. That is why "what is the unmapped rate?" is a steward question, not a technicality.

## Domains decide where to look

A concept belongs to a **domain**, and the domain tells you which table holds its records. Check it before you count:

| Idea | Domain | Table |
|:--|:--|:--|
| Motor neuron disease, ALS | Condition | `CONDITION_OCCURRENCE` |
| Riluzole, edaravone | Drug | `DRUG_EXPOSURE` |
| Serum creatinine | Measurement | `MEASUREMENT` |
| ALSFRS-R scores | Observation or Measurement | depends on how the site mapped them, and often not structured at all |

If you look for a drug in the condition table you will find nothing and wrongly conclude the data is missing. Always confirm the domain first.

## Concept sets and hierarchies

You rarely want a single concept. "Motor neuron disease" has more specific descendants, including ALS. OMOP vocabularies are hierarchical, so you can select a parent concept and include its descendants in one move. A **concept set** is a named, reusable bundle of concepts plus rules like "include descendants" or "exclude" a branch. You will build concept sets in ATLAS for motor neuron disease, riluzole, and the ALSFRS-R, and reuse them across every cohort.

## The three checks this primer enables

When you open ATLAS in the next section, you are looking for exactly three things:

1. **Existence.** Search returns a standard concept for your idea, in the expected domain.
2. **Standard status.** The concept is marked standard, so a cohort query will use it directly.
3. **Presence and count.** The concept has a nonzero record count in this data source, and enough of it to matter.

!!! note "Keep two ideas apart and most confusion disappears"
    **Existence** depends on the vocabulary release and installed content. **Presence and count** depend on the source and its transformation. A concept can exist in the vocabulary and appear zero times in your data.

## Terms you will hear, briefly

- **Phenotype** — the definition that identifies people with a condition or characteristic from CDM data. A cohort definition is an executable phenotype.
- **Cohort** — the set of people who meet a phenotype's entry and qualifying rules over specified time.
- **Achilles** — a tool that profiles a data source: counts by domain, concept, age, and so on.
- **Vocabulary version** — the dated release of the OMOP vocabularies loaded in your instance. Two instances on different versions can map the same source code differently.
