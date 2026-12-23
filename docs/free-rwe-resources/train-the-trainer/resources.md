# Resources 

> A comprehensive library for trainers, analysts, and learners in the **OHDSI Train-the-Trainer** program.

---

## Companion tools

Free browser tools that go with the sessions, including the Analytic Use Case Generator and Network Study Paint By Numbers, are listed on the [Companion Tools](tools.md) page.

---

## Core OHDSI Resources

> Key official sites and references maintained by the global OHDSI community.

- **[Join the Journey](https://www.ohdsi.org/join-the-journey/)** – overview of OHDSI’s mission and collaboration model  
- **[Athena Vocabulary Browser](https://athena.ohdsi.org/search-terms/start)** – explore OMOP vocabularies and concepts  
- **[OMOP Common Data Model](https://ohdsi.github.io/CommonDataModel/index.html)** – full documentation and specifications  
- **[OMOP CDM FAQ](https://ohdsi.github.io/CommonDataModel/faq.html)** – answers to common questions  
- **[The Book of OHDSI](https://ohdsi.github.io/TheBookOfOhdsi/)** – foundational text on OHDSI methods and tools  
- **[Atlas Demo Environment](https://atlas-demo.ohdsi.org/)** – interactive OHDSI Atlas demo instance  
- **[OHDSI Software Tools](https://ohdsi.org/software-tools/)** – overview of Atlas, Achilles, DataQualityDashboard, and more  
- **[MIMIC-IV Demo Data (OMOP CDM)](https://physionet.org/content/mimic-iv-demo-omop/0.9/1_omop_data_csv/)** – example dataset mapped to OMOP CDM  

---

## Learning & Training

> Educational materials, tutorials, and recorded sessions to deepen OMOP/OHDSI knowledge.

### [Introduction to OMOP: Your Frequently Asked Questions Answered](https://ilearn.tuftsctsi.org/product?catalog=D1RS_2025_18)
> **Taught by:** *Danielle Boyce (ALS TDI)* and *Pavel Goriacko (Montefiore)*  
> Hosted on the **Tufts CTSI iLEARN** platform.

**Overview**
- A practical, accessible introduction to the **OMOP Common Data Model**, vocabulary concepts, and the OHDSI ecosystem.  
- Designed to address common questions from analysts, clinicians, and data engineers new to OMOP.  
- Ideal for onboarding new OHDSI collaborators and supplementing the **Day 1 curriculum**.

**Enroll:** [Click here to join the course →](https://ilearn.tuftsctsi.org/product?catalog=D1RS_2025_18)

---
### [EHDEN Academy — All Courses](https://academy.ehden.eu/course/index.php?categoryid=all)
> **EHDEN Academy** offers free, self-paced training from the European Health Data & Evidence Network on topics essential to the OMOP and OHDSI communities.

**Highlights**
- *OMOP Common Data Model & Standardized Vocabularies*  
- *ETL Design, Data Quality, and Governance*  
- *Observational Health Data Science, RWE, and OHDSI Tooling*  

**Use in this program**
- Great supplemental material for **Days 1 and 2** (CDM & Vocabularies)  
- Deep dives for **ETL and Data Quality** sessions later in the curriculum  

**Access:** [academy.ehden.eu → All Courses](https://academy.ehden.eu/course/index.php?categoryid=all)

---

### [ELIXIR-EXCELERATE Train-the-Trainer Repository](https://github.com/TrainTheTrainer/ELIXIR-EXCELERATE-TtT)

> A foundational **Train-the-Trainer** resource developed as part of the **ELIXIR / EXCELERATE** project.  
> This GitHub repository includes slides, materials, and guidance on training frameworks and community building across data networks.

**Highlights**
- Training program structure and facilitator guidance  
- Teaching methods and train-the-trainer resources from the original initiative  
- Served as an early model for open-network skill-building programs like the OHDSI Train-the-Trainer series

**Access:** [github.com/TrainTheTrainer/ELIXIR-EXCELERATE-TtT →](https://github.com/TrainTheTrainer/ELIXIR-EXCELERATE-TtT)


---

### [OHDSI YouTube Channel](https://www.youtube.com/@OHDSI)
> The official **OHDSI YouTube Channel** hosts tutorials, community calls, symposium sessions, and lightning talks.

**Highlights**
- Community calls and global symposium presentations  
- Deep dives into the OMOP CDM, Atlas, HADES, and data quality tools  
- Great for visual learners and staying up to date with OHDSI developments  

**Access:** [youtube.com/@OHDSI →](https://www.youtube.com/@OHDSI)

---

## Technical & GitHub Resources

> Tools, repositories, and documentation for developers and data engineers.

- **[OHDSI on GitHub](https://github.com/OHDSI)** – official OHDSI codebase, pipelines, and utilities  
- **[Common Data Model Specs](https://github.com/OHDSI/CommonDataModel)** – CDM structure and SQL DDLs  
- **[White Rabbit / Rabbit in a Hat](https://github.com/OHDSI/WhiteRabbit)** – tools for data profiling and ETL design  
- **[Usagi](https://github.com/OHDSI/Usagi)** – vocabulary mapping and concept alignment  
- **[Data Quality Dashboard (DQD)](https://github.com/OHDSI/DataQualityDashboard)** – automated data quality assessment for OMOP CDM  
- **[HADES R Packages](https://ohdsi.github.io/Hades/)** – collection of OHDSI R libraries for analytics  
- **[GitHub Learning Guide](https://docs.github.com/en/get-started/quickstart/hello-world)** – learn GitHub basics for version control and collaboration  

---

## ALS and motor neuron disease resources

| Teaching question | Resource | Suggested exercise |
|---|---|---|
| Who is represented? | [ALS Research Collaborative data guide](../../ga4gh.md) and [CDC National ALS Registry surveys](https://www.cdc.gov/als/hcp/aboutalsregistryresearchapplicationinfo/episurveydatarequest.html) | Compare recruitment and the denominator for one survey item. |
| What can we measure? | [NINDS ALS Common Data Elements](https://www.commondataelements.ninds.nih.gov/amyotrophic%20lateral%20sclerosis) and [LOINC ALSFRS-R panel](https://loinc.org/82954-9/panel) | Separate the panel, item scores and total. Identify the date and reporter for each assessment. |
| How did the record reach OMOP? | [Registry Forge](https://alstdi.github.io/RegistryForgeALS/) and [ARC release documentation](../../als-tdi-omop-data-set.md) | Use a synthetic record to trace a code to its source. Compare the example with what the ARC release contains. |
| Can the same measure be used across cohorts? | [ALS data harmonization study](https://doi.org/10.1080/21678421.2026.2738533) and [PRO-ACT trial data inventory](https://ncri1.partners.org/ProACT/Data/Index/) | Check whether instrument versions, study entry and visit schedules permit comparison. |
| Which survey outcomes are available? | [ALS Focus](https://www.als.org/research/als-focus/information-researchers) | Identify a documented ALS Focus survey outcome and check whether the planned extract can measure it. |

Keep internal access instructions in an approved local workspace. Public training examples should use synthetic data.

---

## Train-the-Trainer downloads

The full list of decks for every session, including Module 0 and Days 1 to 3, is on the [Slide Decks and Kits](slides.md) page.

The files below are retained teaching examples. Check the latest module and [HADES setup guide](https://ohdsi.github.io/Hades/rSetup.html) for revisions to code, setup and demo assumptions before teaching. The slide decks use plain black-and-white slides on standard PowerPoint layouts, so you can apply your own theme or branding from the Design tab.

### Feasibility First
- [Instructor deck with notes (PPTX)](training/feasibility-first/kit/Feasibility-Instructor-Deck-with-Notes.pptx), headline-only slides with the script in the notes.
- [Slide-by-slide script](training/feasibility-first/kit/Feasibility-Slide-Script.md), with updated prompts for checking observed counts.
- [Kahoot quiz (CSV)](training/feasibility-first/kit/Kahoot-Quiz.csv), on the feasibility workflow.
- [Kit README](training/feasibility-first/kit/README.md), steps for building the demo cohort in ATLAS. Module pages start at [Feasibility First](feasibility-first/index.md).

### Slide template
- [Plain template (PPTX)](templates/Plain-Template.pptx), the black-and-white template the decks are built on; use it as the starting point for a new deck.
- [ALS TDI presentation template (PPTX)](templates/ALS-TDI-Template.pptx), for decks that need ALS TDI branding.

### Sample notebooks (Colab ready, synthetic data, no credentials)
- Day 1, OMOP CDM and vocabularies: [download](notebooks/Day1-OMOP-CDM-and-Vocabularies.ipynb)
- Day 2, concept sets and data quality: [download](notebooks/Day2-Concept-Sets-and-Data-Quality.ipynb)
- Day 3, cohort building: [download](notebooks/Day3-Cohort-Building.ipynb)
- Day 5, treatment pathways: [download](notebooks/Day5-Treatment-Pathways.ipynb)
- Day 6, patient-level prediction: [download](notebooks/Day6-Patient-Level-Prediction.ipynb)

### Day 3, cohort definitions
- [Cohort Definitions tutorial (DOCX)](training/day-03-cohort-definitions/tutorial/Cohort-Definitions-Basics-and-Atlas.docx)

### Day 5, treatment pathways kit
- [Lead instructor deck: Cohort Pathways in ATLAS](training/day-05-treatment-pathways/kit/ATLAS-Treatment-Pathways-Training.pptx)
- [Worked example deck (ALS medications), with notes](training/day-05-treatment-pathways/kit/Instructor-Deck-with-Notes.pptx)
- [Participant workbook](training/day-05-treatment-pathways/kit/Participant-Workbook.pptx)
- [Kahoot quiz (CSV)](training/day-05-treatment-pathways/kit/Kahoot-Quiz.csv)
- [ALS medication concept sets](training/day-05-treatment-pathways/kit/ALS-Medication-Concept-Sets.pptx) and [ALS pathway interpretation guide](training/day-05-treatment-pathways/kit/ALS-Pathway-Interpretation-Guide.pptx). Older diabetes examples in the kit are supplemental.

### Day 6, Part 2: patient-level prediction kit
- [Instructor deck](training/day-06-hades/kit/Instructor-Deck.pptx)
- [Participant workbook](training/day-06-hades/kit/Participant-Workbook.pptx)
- [Kahoot quiz (CSV)](training/day-06-hades/kit/Kahoot-Quiz.csv)
- The full kit is in `training/day-06-hades/kit/`.

### Day 6, Part 1: cohort diagnostics and feature extraction
- [Instructor deck with notes](training/day-06-hades/kit/Part-1-Instructor-Deck-with-Notes.pptx)
- [Slide-by-slide script](training/day-06-hades/kit/Part-1-Slide-Script.md)

