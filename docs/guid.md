# GUIDs and record linkage in ALS/MND research

How many distinct people contribute to an ALS registry, a clinic study and a biobank? Adding the three enrollment counts can count someone more than once. A **globally unique identifier (GUID)** can help an authorized team recognize overlap when the sources use a compatible identifier system.

**Start with the purpose.** A count of overlap may be enough to plan a study. Connecting functional scores to specimens requires additional permission, a reliable person match and a separate way to identify each collection. This reference collects no personal information and generates no identifiers.

## Plan a linkage review

Choose the research purpose, sources and available identifiers. The planner prepares questions for the study team. It makes no matches or access decisions. Keep personal information and identifier values out of planning documents.

<div id="guid-plan"></div>

## Which identifier does the file contain?

Ask the data steward who issued each code, what it identifies, where it is valid and whether it persists across releases. Two fields labeled `GUID` can come from different services.

| Identifier | What it identifies | What to check |
|---|---|---|
| Local study ID | An enrollment or person within a particular source | Retain the site and study with the ID. Check how repeat enrollment and duplicate records are handled. |
| [NeuroGUID](https://www.data4cures.org/neuroguid) | A person across participating research projects in the NeuroBANK system | Confirm that both projects use this system and that their stewards can perform the proposed linkage. |
| [NeuroSTAmP](https://www.data4cures.org/neurostamp) | A person within a particular application or study | Several NeuroSTAmPs can map to one NeuroGUID. Ask the authorized linkage team to resolve relationships across applications. Comparing the codes directly may miss the same person. |
| [NINDS centralized GUID](https://pdbp.ninds.nih.gov/ninds-centralized-guid-server) | A person within the participating NIH programs described by NINDS | Confirm program coverage. Access to a match and access to study data have separate approval processes. Never assume compatibility with NeuroGUID. |
| Visit, recording or specimen ID | An event or object associated with a person | Use the visit log, session manifest or sample inventory to resolve the event. A person can have many of each. |

## How ALS studies use these codes

The [ALS/MND Natural History Study Data Repository](https://clinicaltrials.gov/study/NCT05966038) describes assigning a NeuroGUID and a study-specific NeuroSTAmP. The study uses these identifiers to connect clinical information with images, specimens and other authorized study records. Its data sharing plan describes a separate committee review and agreement for access.

The [ALL ALS consortium design](https://pmc.ncbi.nlm.nih.gov/articles/PMC12248240/) describes its data coordinating center acting as an **honest broker**. In this arrangement, the broker can resolve links between sources without distributing the underlying NeuroGUID to each analyst. This allows the study to connect clinical, digital and biological data while limiting who handles the shared identifier.

For the ALS Research Collaborative (ARC), confirm the available keys, coverage and permitted links with the steward of the [specific release](ga4gh.md). The arrangements above describe other studies.

## Choose the least data needed

<details markdown="1">
<summary>Estimate overlap between an ALS registry and a clinical trial</summary>

Ask whether an authorized broker can return aggregate counts. Define the time period and count distinct people in each source first. Report the confirmed overlap and how many people could not be assessed. Subtracting confirmed overlap alone can leave duplicates among the unresolved records. Document whether overlap could affect an external control group.

</details>

<details markdown="1">
<summary>Link a functional assessment to a blood sample</summary>

Resolve the person first. Then trace the blood draw through the specimen, aliquot and assay records. Compare collection time with the ALSFRS-R assessment date. Specify the allowable window and a rule for ties before analysis. Check whether date shifting preserves intervals across the two sources. An assay report date may fall well after the draw.

</details>

<details markdown="1">
<summary>Align speech and wearable measurements with clinic visits</summary>

Confirm that the permission covers the requested material, including any raw audio. A derived feature table may suffice. Retain session, task, recording attempt, device assignment period and time zone. A device may be reassigned. A shared device serial number alone cannot establish identity.

</details>

## Agree on roles before matching

1. **Investigators and data stewards** document the research purpose, populations, source releases, linkage fields, recipients and outputs. Review consent terms, institutional review board determinations, repository rules and data use agreements for each source. Resolve conflicts before proceeding.
2. **The authorized linkage team** maintains a restricted crosswalk, the mapping between source IDs and project keys. Record the method, version, date, uncertain matches and corrections. Keep the crosswalk separate from analysis files.
3. **Analysts** use project keys and the approved fields. Check whether one person maps to multiple records when only one is expected. Refer conflicts to the linkage team. Avoid guessing identity from a rare variant, location or disease history.
4. **Privacy and release reviewers** reassess identification risk after linking. A rare variant combined with clinic, dates and geography may reveal more than either source alone. Define output review, retention, withdrawal handling and the process for refreshing or retiring the crosswalk.

Coding alone does not settle whether a linked file can be shared. Consult the [NIH record linkage checklist](https://www.nichd.nih.gov/sites/default/files/inline-files/Record_Linkage_Implementation_Checklist.pdf), [US guidance on coded information and biospecimens](https://www.hhs.gov/ohrp/coded-private-information-or-biospecimens-used-research.html) and [NIH privacy considerations](https://grants.nih.gov/grants/guide/notice-files/not-od-22-213.html) with the responsible institutional teams.

## Report coverage and errors separately

Count people from a defined starting cohort. Keep those outside the permission scope separate. Among those eligible for linkage, distinguish missing or unusable identifiers, unresolved candidates, no candidate and accepted matches. A missing link cannot establish that someone had no outside care.

| Question | Measure |
|---|---|
| How much of the eligible cohort linked? | People with an accepted link divided by all people eligible for linkage, including those with missing identifiers. |
| How much of the starting cohort contributed to the analysis? | People with a usable linked outcome divided by the original cohort. Explain subsequent exclusions such as missing follow-up. |
| How often were accepted links correct? | In a representative, independently verified sample, divide correct accepted links by all reviewed accepted links. |
| How often were true links missed? | With an independent reference covering linked and unlinked records, divide missed true links by all known true links in the evaluation set. |

A false link can assign a specimen to the wrong person. A missed link can split one person’s history across studies. Compare coverage across sites, enrollment periods and permitted subgroups. If no independent reference exists, state which errors remain unmeasured. See [Assessing data linkage quality in cohort studies](https://pubmed.ncbi.nlm.nih.gov/32429765/).

For related practice, use the [linkage lesson](training/linkage/index.md), [record linkage worksheet](worksheets/index.md#worksheet-linkage) and [guide to ALS data sources](data-guide.md). Use synthetic data only in the training materials.
