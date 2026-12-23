# Find and link ALS research data

Can a clinic blood test fill a gap between two research visits? Start by finding out which specimens, people and dates the study can actually link. A matching test name is only the first step.

## Start with the delivery

Ask the data steward for a file inventory, a data dictionary, a release date and the permitted uses. Keep the original delivery unchanged in the approved workspace. Record the source system, site, export batch, file format, time span and what one row represents. Count people, visits, specimens and results separately.

The [ARC Data Commons](https://www.als.net/arc/data-commons/) and a particular OMOP release can cover different parts of the study. Compare the [data dictionary](ga4gh.md) with the [release notes](als-tdi-omop-data-set.md). Request a separate inventory for recordings, notes or molecular files. The examples below describe formats a team might encounter across studies.

| Source | Where to look | First check |
|---|---|---|
| Registry | Survey CSV files, form metadata and repeat-instance keys | Distinguish enrollment from onset and diagnosis. Identify the respondent and scale version. |
| Electronic health record (EHR) | FHIR JSON bundles, C-CDA XML documents, HTML, RTF and PDF attachments | Count participants with usable content by health system. A connected portal can return very little history. |
| Clinical notes | Neurology reports, respiratory therapy notes and scanned attachments | Separate service date, signature date and dates recalled in the text. Check whether scans have readable text. |
| Pharmacy and claims | Orders, dispensing files, paid or reversed transactions and coverage periods | Choose the event that answers the question. A prescription alone cannot establish medication use. |
| Speech and movement | Audio files, accelerometer samples, task logs and derived feature tables | Link the recording to a session. Check language, device, wear time, placement and processing version. |
| Laboratory and molecular data | Specimen manifest, laboratory export, assay files and genetic test reports | Follow the specimen from collection to result. Record units, method, batch and detection limits. |

[Boyce et al.](https://pubmed.ncbi.nlm.nih.gov/42891488/) describe the mix of document formats in participant-directed ARC exports. [Registry Forge](https://alstdi.github.io/RegistryForgeALS/) provides one example of how to organize them for curation.

Use the [GUID and linkage guide](guid.md) to check which identifiers are compatible. For trial transfers, use the [CDISC to OMOP crosswalk](cdisc.md).

## Follow one laboratory result

1. **Resolve the person.** Use the approved crosswalk from each source identifier to the study key. Include the source system in the lookup. Report unresolved and ambiguous links separately. Keep the identity crosswalk outside the analytic files.
2. **Resolve the event.** In [FHIR Observation](https://hl7.org/fhir/R4/observation.html), examine the test code, components, value, unit, specimen, status and clinically relevant time. Check the specimen record for collection time. A report issue date can be later. Reconcile amended results and repeated exports.
3. **Check comparability.** Match person, analyte and specimen. Check assay compatibility and unit conversions before comparing numbers. For example, serum creatinine of 8.1 mg/L equals 0.81 mg/dL. A urine creatinine result requires a separate comparison.
4. **Set the time rule.** For a method comparison, consider a prespecified window around collection. For a baseline predictor, only use information available by baseline. Confirm whether date shifting preserves relative timing across sources.
5. **Account for every candidate.** Retain the source IDs and time difference. Flag ties, unmatched results and records selected more than once. Two nearby samples may represent separate draws. Count duplicates separately from clinically distinct repeats.

In the [ALS SQL lab](sql-lab/index.md), compare exercises 6 and 7. The first join creates 20 candidate pairs. The second keeps all seven registry serum creatinine results and finds four eligible matches. Change the seven-day window to three days. Which match disappears?

## Read clinical text in context

Natural language processing (NLP) can help locate passages for review. First write the precise question. For example, did the participant report current use of noninvasive ventilation (NIV) at home?

| Fictional note excerpt | Annotation |
|---|---|
| “Uses NIV nightly at home.” | Current use by the participant |
| “Discussed NIV. Has not started.” | Discussed, explicitly not yet used |
| “Father used NIV.” | Family history |
| “Used NIV during last admission.” | Past inpatient use. Home use remains unknown. |

Start with a search for candidate terms such as *NIV*, *bilevel* and *noninvasive ventilation*. Inspect nearby sentences, headings, copied text and who experienced the event. Keep the document ID, evidence span, date, assertion and review decision in a protected annotation table.

Review a sample of both hits and misses against a written rubric. Measure how many hits are correct and how many true cases the search finds in an independently reviewed sample. Hold out entire people for testing and examine performance by site. [ConText](https://pubmed.ncbi.nlm.nih.gov/19435614/) illustrates why negation, timing and family references need separate handling. Try the [clinical notes lab](case-lab/index.md) with fictional text.

## Keep molecular data traceable

Use a chain of study person, specimen, aliquot, assay run and result identifiers. The same person can contribute several samples, and the same sample can be tested twice.

- **Genetics.** FASTQ contains sequence reads and quality scores. BAM or CRAM commonly stores alignments. VCF records variant calls. Retain genome build, assay scope, calling method and quality filters. A participant report, a laboratory report and a variant file provide different levels of evidence. Check whether the assay evaluated the *C9orf72* repeat expansion before assigning a negative result. See the [GA4GH file specifications](https://samtools.github.io/hts-specs/) and [ALS genetic testing consensus guidelines](https://pubmed.ncbi.nlm.nih.gov/37691292/).
- **Proteins and metabolites.** Ask for the feature dictionary, specimen type, platform, plate, batch, normalization method and quality flags. Separate below-detection values from missing samples. Before pooling, check whether one site or disease group appears only in a single batch. The [Global Neurodegeneration Proteomics Consortium](https://pubmed.ncbi.nlm.nih.gov/40665048/) provides a cross-cohort example.

## Check the OMOP transformation

Extraction, transformation and loading (ETL) should leave a reproducible path back to each source. Record the common data model and vocabulary versions. For every mapping, document the source field, target table, standard concept, units, exceptions and decision owner.

| Test | Evidence to keep |
|---|---|
| Coverage | Source and target counts by site, year and data type. Explain exclusions, deduplication and one-to-many mappings. |
| Meaning | For a sample, trace original values through the target concept, source value, type and unit. Review frequent unmapped values and any rare terms central to the question. |
| Timing | Check that date formats, relative dates, shifted dates, placeholders and imputed death dates remain distinguishable. |
| Linkage | Count orphan rows, unexpected duplicates and links across people. Verify that joins preserve the intended number of people and events. |
| Research fitness | Reproduce a small cohort by hand. Compare the people included and excluded before and after mapping. |

Use the [OMOP CDM 5.4 specification](https://ohdsi.github.io/CommonDataModel/cdm54.html) to interpret the tables and the [OHDSI Data Quality Dashboard](https://ohdsi.github.io/DataQualityDashboard/) to run structural checks. The [ALS harmonization study](https://pubmed.ncbi.nlm.nih.gov/42847178/) describes how collaborating groups handled gaps in the standard vocabulary.

**Deliverable.** Share a coverage table, a mapping log and a short statement of which analyses the release supports. Keep person-level records in the approved environment.
