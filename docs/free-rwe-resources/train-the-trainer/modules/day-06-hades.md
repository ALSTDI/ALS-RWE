# :material-code-braces: Day 6, Part 1 · HADES: Cohort Diagnostics and Feature Extraction (Optional)

!!! info "Day 6 is taught as separate sessions"
    Part 1 (this page) covers the HADES environment, CohortDiagnostics, and FeatureExtraction. [Part 2](day-06-prediction.md) covers patient-level prediction. Each part is its own half-day session, and Part 2 reuses the connection and the cohort table set up here.

!!! abstract "Objectives"
    By the end of Day 6 you will be able to:

    1. Describe the HADES package ecosystem and explain how individual packages relate to each other.
    2. Set up a HADES environment with DatabaseConnector and a connection profile.
    3. Run CohortDiagnostics on a generated cohort and read the output.
    4. Run FeatureExtraction to build a baseline characterization table.
    5. Name the packages used for estimation (CohortMethod) and prediction (PatientLevelPrediction) and say where Part 2 continues.

---

## What HADES is

HADES (Health Analytics Data-to-Evidence Suite) is a collection of open-source R packages maintained by OHDSI that covers the full observational study pipeline — from data characterization and cohort validation through population-level effect estimation and patient-level prediction. For multi-site studies, review differences in data capture and vocabulary coverage before comparing outputs.

The key packages and their roles:

| Package | What it does |
|:--|:--|
| **DatabaseConnector** | Connects R to supported databases (Postgres, Snowflake, SQL Server, Databricks, BigQuery, etc.) |
| **CohortGenerator** | Creates cohort tables from cohort definition JSON exported from ATLAS |
| **CohortDiagnostics** | Audits cohort quality: concept set coverage, incidence rates, time series, and visit context |
| **FeatureExtraction** | Builds covariate tables (demographics, conditions, drugs, measurements) from a cohort |
| **CohortMethod** | Population-level effect estimation with the new-user cohort design |
| **SelfControlledCaseSeries** | Population-level safety estimation using within-person exposure variation |
| **PatientLevelPrediction** | Machine learning-based patient-level prediction models |
| **EvidenceSynthesis** | Combines estimates from several databases (meta-analysis across data partners) |
| **Achilles** | CDM characterization and data quality summary (Ares viewer) |
| **DataQualityDashboard** | The DQD covered in Day 2 — also part of HADES |

The complete package list and documentation live at [ohdsi.github.io/Hades](https://ohdsi.github.io/Hades/).

---

## Setting Up the Environment

!!! warning "Site-specific setup"
    Connection details (server, schema, port, driver) are local to your institution.
    Use your site’s approved connection method. Never put credentials in a script, screenshot, course submission or Git repository. Keep analysis files inside the approved training environment.

### 1. Install HADES packages

Follow the [HADES R setup guide](https://ohdsi.github.io/Hades/rSetup.html) and [installation instructions](https://ohdsi.github.io/Hades/installingHades.html). Use the current target R version and platform-specific dependencies. Full installation from GitHub can hit anonymous download limits. Follow institutional guidance for token storage.

```r
install.packages("remotes")
remotes::install_github("OHDSI/Hades")
```

### 2. Create a connection profile

This example uses a PostgreSQL training database with settings supplied privately by the host environment. For a different system or single sign-on, adapt the [DatabaseConnector profile](https://ohdsi.github.io/DatabaseConnector/reference/createConnectionDetails.html) with your administrator. The driver path points to the directory containing the JDBC driver.

```r
library(DatabaseConnector)
required <- function(key) {
  value <- Sys.getenv(key)
  if (!nzchar(value)) stop("Missing setting: ", key)
  value
}
connectionDetails <- createConnectionDetails(
  dbms = "postgresql",
  server = required("OMOP_SERVER"),
  user = required("OMOP_USER"),
  password = required("OMOP_PASSWORD"),
  port = as.integer(required("OMOP_PORT")),
  pathToDriver = required("OMOP_DRIVER_DIR")
)
```

### 3. Define your schemas

Use a read-only CDM and a separate, private results schema. Ask the facilitator to assign a unique, unused table prefix for each learner. Creating tables can replace existing ones.

```r
cdmDatabaseSchema <- required("OMOP_CDM_SCHEMA")
cohortDatabaseSchema <- required("OMOP_TRAINING_SCHEMA")
cohortTable <- required("OMOP_TRAINING_TABLE")
stopifnot(cdmDatabaseSchema != cohortDatabaseSchema,
          grepl("^[A-Za-z][A-Za-z0-9_]*$", cohortTable))

conn <- connect(connectionDetails)
tryCatch(
  renderTranslateQuerySql(conn, "SELECT COUNT(*) AS n FROM @cdm.person",
                          cdm = cdmDatabaseSchema),
  finally = disconnect(conn)
)
```

---

## Agenda

| Time | Topic |
|:--|:--|
| 9:30 – 9:50 | HADES overview: the packages and how they fit together |
| 9:50 – 10:30 | Environment setup: DatabaseConnector, schemas, driver installation |
| 10:30 – 10:45 | Break |
| 10:45 – 11:45 | Hands-on: CohortGenerator and CohortDiagnostics on a training cohort |
| 11:45 – 12:30 | Hands-on: FeatureExtraction, building a baseline table |
| 12:30 – 1:00 | Reading the output together; recap and preview of Part 2 |

---

## CohortDiagnostics: Auditing a Cohort

Prepare the names and files in [Part B of the exercise](../exercises/day-06-hades-optional.md) before running this block. The example assumes a synthetic training database and a private workspace. For other data, confirm disclosure rules, suppression thresholds and approved storage first.

```r
library(CohortGenerator)
library(CohortDiagnostics)

# Use a dedicated cohort table for this lab. Do not point CohortGenerator at the
# cohort table ATLAS writes to, because createCohortTables() can replace a table.
cohortTableNames <- getCohortTableNames(cohortTable = cohortTable)

cohortDefinitionSet <- getCohortDefinitionSet(
  settingsFileName = "cohorts/CohortsToCreate.csv",
  jsonFolder       = "cohorts/",
  sqlFolder        = "cohorts/",
  cohortFileNameValue = "cohortName"
)

# Generate the cohorts into the dedicated table
createCohortTables(
  connectionDetails    = connectionDetails,
  cohortDatabaseSchema = cohortDatabaseSchema,
  cohortTableNames     = cohortTableNames
)
generateCohortSet(
  connectionDetails    = connectionDetails,
  cdmDatabaseSchema    = cdmDatabaseSchema,
  cohortDatabaseSchema = cohortDatabaseSchema,
  cohortTableNames     = cohortTableNames,
  cohortDefinitionSet  = cohortDefinitionSet
)

executeDiagnostics(
  cohortDefinitionSet       = cohortDefinitionSet,
  exportFolder              = "diagnostics_output",
  databaseId                = "ALS_TRAINING",
  connectionDetails         = connectionDetails,
  cdmDatabaseSchema         = cdmDatabaseSchema,
  cohortDatabaseSchema      = cohortDatabaseSchema,
  cohortTableNames          = cohortTableNames,
  runInclusionStatistics    = TRUE,
  runIncludedSourceConcepts = TRUE,
  runOrphanConcepts         = TRUE,
  runTimeSeries             = TRUE,
  runVisitContext           = TRUE,
  runBreakdownIndexEvents   = TRUE,
  runIncidenceRate          = TRUE,
  minCellCount              = 5
)

# Merge the results and open the viewer
createMergedResultsFile("diagnostics_output", sqliteDbPath = "diagnostics.sqlite")
launchDiagnosticsExplorer(sqliteDbPath = "diagnostics.sqlite", port = 3838,
                          runOverNetwork = FALSE, launch.browser = TRUE)
```

!!! note "Check the function names against your installed version"
    Compare this template with [Generating Cohorts](https://ohdsi.github.io/CohortGenerator/articles/GeneratingCohorts.html) and [Running Cohort Diagnostics](https://ohdsi.github.io/CohortDiagnostics/articles/RunningCohortDiagnostics.html). The example uses names such as `RiluzoleNewUsers.sql` for the source files. Use a fresh output folder and SQLite path for a repeat run. Test the template with your installed versions before teaching.

**Key diagnostics to review:**

- **Included source concepts:** which source codes actually appear in your CDM for this cohort's concept sets. Gaps here mean your concept set may be missing coverage.
- **Orphan concepts:** concepts that are not in your concept set, appear in the data, and look related to the concepts you chose (found by matching concept names and relationships). A long list is a prompt to review whether the concept set is too narrow.
- **Incidence rate time series:** spikes or gaps in when people enter the cohort — often signal coding changes, site-level data issues, or event-driven data collection.
- **Visit context:** proportion of index events in inpatient vs. outpatient vs. ED. Useful for assessing whether your entry event means what you intended clinically.

---

## FeatureExtraction: Building a Covariate Table

```r
library(FeatureExtraction)

covariateSettings <- createDefaultCovariateSettings()

covariateData <- getDbCovariateData(
  connectionDetails        = connectionDetails,
  cdmDatabaseSchema        = cdmDatabaseSchema,
  cohortDatabaseSchema     = cohortDatabaseSchema,
  cohortTable              = cohortTable,
  cohortIds                = c(1),
  covariateSettings        = covariateSettings,
  aggregated               = TRUE     # one summary row per covariate
)

summary(covariateData)
```

With `aggregated = TRUE`, inspect binary features in `covariates` and continuous summaries in `covariatesContinuous`. The [FeatureExtraction guide](https://ohdsi.github.io/FeatureExtraction/articles/UsingFeatureExtraction.html) describes the fields. For models that use individual predictors, generate the appropriate individual-level features in the approved environment.

- **Baseline characterization:** describe the cohort at index (demographics, conditions, drugs, lab values).
- **Propensity score model input:** feed into CohortMethod as predictors.
- **Predictive model features:** feed into PatientLevelPrediction.

---

## Slides & Materials

- :material-presentation: **Instructor deck with notes (headline-only slides):** [Download PPTX](../training/day-06-hades/kit/Part-1-Instructor-Deck-with-Notes.pptx)
- :material-script-text: **Slide-by-slide script:** [Open](../training/day-06-hades/kit/Part-1-Slide-Script.md)
- The code and the lab are on this page and the [Part 1 exercise](../exercises/day-06-hades-optional.md).

- :material-database-settings: **Databricks setup guide (placeholder template, used in both parts):** [Download PPTX](../training/day-06-hades/kit/Databricks-Setup-Placeholder-Guide.pptx)

The prediction slide kit, quiz, and notebook belong to [Part 2](day-06-prediction.md).

---

## Instructor Notes

- **Java and JDBC drivers are frequent setup blockers.** Plan time for troubleshooting before the session. The Databricks setup guide in the kit is a placeholder template: it lists what to ask your site for and has no driver-specific instructions.
- **Prioritize CohortDiagnostics if time is short.** Participants who will never run an estimation or prediction study can still use diagnostics on their own cohorts.
- **Keep the cohort table.** Part 2 reads the target and outcome cohorts from the dedicated cohort table created here, so ask participants not to drop it.
- **CohortMethod is left for self-study.** Point participants who need population-level estimation to Chapter 12 of the Book of OHDSI.

---

## Further Reading

- [HADES Package Documentation](https://ohdsi.github.io/Hades/)
- Book of OHDSI, Chapter 8 (OHDSI Analytics Tools) and Chapter 11 (Characterization, section 11.8 on cohort characterization in R): [ohdsi.github.io/TheBookOfOhdsi](https://ohdsi.github.io/TheBookOfOhdsi/)
- Book of OHDSI, Chapter 12 (Population-Level Estimation): [ohdsi.github.io/TheBookOfOhdsi](https://ohdsi.github.io/TheBookOfOhdsi/)
- [CohortDiagnostics vignette](https://ohdsi.github.io/CohortDiagnostics/)
- [FeatureExtraction vignette](https://ohdsi.github.io/FeatureExtraction/)

---

:material-arrow-left: [Day 5 · Treatment Pathways (Optional)](day-05-pathways.md) &emsp; :material-arrow-right: [Day 6, Part 2 · Patient-Level Prediction (Optional)](day-06-prediction.md)
