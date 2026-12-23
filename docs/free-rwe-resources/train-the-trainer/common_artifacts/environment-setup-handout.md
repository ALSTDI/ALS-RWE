# Environment Setup Handout

A one-page participant handout to confirm you are ready before Day 1. For the full walkthrough see the [Environment Setup module](../modules/00-environment-walkthrough.md), and track your status with the [Environment Checklist Template](environment-checklist-template.md).

!!! warning "Setup and extraction are site specific"
    There is no single correct environment. Institutions differ in their data warehouse, their SQL client, their security model, and how data are extracted. The examples in this program use Databricks and DBeaver because that is what the reference site uses, but **not everyone uses Databricks.** Your site may use Snowflake, Postgres, BigQuery, SQL Server, Posit Workbench, or another stack. The OMOP CDM and the OHDSI tools (Athena, ATLAS, HADES) follow the same design everywhere, although sites run different versions. Check local mappings, data sources and SQL dialects. Wherever you see Databricks in these materials, substitute your local equivalent.

---

## What you need access to

| Item | What to confirm | Site specific? |
|---|---|---|
| **ATLAS** | You can log in, and create, save, and export a cohort definition (JSON). | URL is local to your site |
| **OMOP CDM database** | You have read access to a training CDM populated exclusively with synthetic records. | Warehouse and schema are local |
| **Athena** | You can browse vocabularies at https://athena.ohdsi.org. | No, shared by everyone |
| **SQL client** | You can connect to the CDM and run `SELECT`. | Your client (Databricks, DBeaver, or other) |
| **Extraction method** | You know how your site pulls cohort data (exported ATLAS SQL or a local pipeline). | Yes, varies widely |
| **R and HADES** (advanced) | The R version named in the [HADES setup guide](https://ohdsi.github.io/Hades/rSetup.html), Java and the required packages. Follow local credential rules for a full GitHub installation. | Local install |
| **Git / GitHub** | You can read the materials and use a separate, authorized training repository for changes. | Repo URL is local |
| **Support contacts** | You know who to ask for data access, ATLAS admin, and IT help. | Yes, always local |

---

## Quick verification (do these before Day 1)

1. Log in to ATLAS and create one throwaway concept set, then delete it.
2. Run `SELECT COUNT(*) FROM person;` against your training CDM in your own SQL client.
3. Open Athena and look up one concept (for example riluzole).
4. Confirm you can reach the program repository on GitHub.
5. Record any blockers in the checklist and send them to your site support contact.

If all five work, you are ready. If extraction at your site does not use Databricks, note your actual tool in the checklist so your trainer can adapt the labs for you.
