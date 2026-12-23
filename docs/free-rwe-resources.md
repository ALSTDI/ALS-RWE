# Further learning in real world evidence

New to amyotrophic lateral sclerosis (ALS) research? Start with the [ALS training course](training/index.md). It requires no database access. Use these additional resources to explore a method in more depth or prepare a workshop.

Use the [scoping review toolkit](scoping-review/index.md) for literature searches and screening practice. Compare [ALS regulatory decisions](regulatory/index.md), try the [audio and wearable lab](signal-lab/index.md) or [prepare an offline class](offline/index.md).

## Learn the fundamentals

- [Guide to Real World Data for Clinical Research](https://rwd.guide/) by Danielle Boyce and Pavel Goriacko. Start with your question, then check what routinely collected data can answer.
- [Introduction to OMOP](https://ilearn.tuftsctsi.org/product?catalog=D1RS_2025_18), a course by Danielle Boyce and Pavel Goriacko on Tufts CTSI iLEARN.
- [OHDSI, OMOP and FHIR for neurodegenerative disease researchers](https://view.genially.com/6655cfe3a5fcfd00138cc914/interactive-content-ohdsi-omop-and-fhir-for-neurodegenerative-disease-researchers), an interactive overview by Danielle Boyce.
- [FDA overview of real world evidence](https://www.fda.gov/science-research/science-and-research-special-topics/real-world-evidence) for regulatory definitions and guidance.
- [The Book of OHDSI](https://ohdsi.github.io/TheBookOfOhdsi/) for observational study design and methods.

## Try an OMOP scavenger hunt

1. Search [Athena](https://athena.ohdsi.org/) for ALS and motor neuron disease. Compare the vocabulary, source code, standard status and descendants. Which extra diagnoses could enter the broader definition?
2. Find the fields for a measurement and an observation in the [CDM v5.4 guide](https://ohdsi.github.io/CommonDataModel/cdm54.html). Find the ALSFRS-R fields in the [ARC release notes](als-tdi-omop-data-set.md). Distinguish the total from individual items.
3. Use the [SQL lab](sql-lab/index.md) to count people with two complete assessments. Compare that number with the number of qualifying assessments. Document missing follow-up.
4. Open [ATLAS](https://atlas-demo.ohdsi.org/) and follow [Feasibility First](free-rwe-resources/train-the-trainer/feasibility-first/index.md). Check what is available in the demo before drawing conclusions from a zero count.

## Plan an ALS study

- Follow a [90-day feasibility pilot](pilot.md) from the first data request to a decision on the next phase.
- Pick a [study guide](ecosystem/index.md#journeys) to connect an ALS research question to data sources, a lesson and an editable worksheet.
- Use the [template library](worksheets/index.md) to document a grant, file request, analysis or manuscript review.
- Compare a [fictional source file](file-lab/index.md) with its field map and [build Table 1](cohort-lab/index.md) for a separate fictional cohort.

## Work with data

- [ALS data and file guide](data-guide.md), [Registry Forge](https://alstdi.github.io/RegistryForgeALS/) and [ARC dictionaries](ga4gh.md) for tracing source data.
- [OHDSI ETL chapter](https://ohdsi.github.io/TheBookOfOhdsi/ExtractTransformLoad.html), [WhiteRabbit](https://github.com/OHDSI/WhiteRabbit) and [Usagi](https://github.com/OHDSI/Usagi) for profiling and mapping.
- [Data quality chapter](https://ohdsi.github.io/TheBookOfOhdsi/DataQuality.html), [Data Quality Dashboard](https://ohdsi.github.io/DataQualityDashboard/) and [Kahn et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC5051581/) for distinguishing technical checks from validation against independent evidence.
- [OHDSI clinical registries presentation](https://youtu.be/DPatSxFkIpI) and [slides](https://www.ohdsi.org/wp-content/uploads/2022/09/OHDSI-Clinical_Registries.pdf).
- [ALS SQL lab](sql-lab/index.md) and [HADES](https://ohdsi.github.io/Hades/) for analysis.

## Build technical skills

- [SQL](https://swcarpentry.github.io/sql-novice-survey/), [R](https://swcarpentry.github.io/r-novice-inflammation/) and [Python](https://swcarpentry.github.io/python-novice-inflammation/) lessons from Software Carpentry.
- [Jupyter](https://jupyter.org/), [GitHub basics](https://docs.github.com/en/get-started/quickstart/hello-world), [R for Data Science](https://r4ds.hadley.nz/) and the [Python Data Science Handbook](https://jakevdp.github.io/PythonDataScienceHandbook/) for reproducible analysis.
- [DMPTool](https://dmptool.org/) and [NIH data management and sharing](https://sharing.nih.gov/data-management-and-sharing-policy) for planning data stewardship.

## Teach and collaborate

Use the [one-hour workshop](teaching.md), [STARDUSTT framework](stardustt-approach.md), [full training kits](free-rwe-resources/train-the-trainer/slides.md) and [companion tools](free-rwe-resources/train-the-trainer/tools.md). The [OHDSI forums](https://forums.ohdsi.org/), [community calls](https://ohdsi.org/community-calls/) and [EHDEN Academy](https://academy.ehden.eu/) offer additional support.
