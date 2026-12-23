# ALS TDI Real World Evidence

[Visit the research hub](https://alstdi.github.io/ALS-RWE/) · [Training](https://alstdi.github.io/ALS-RWE/training/) · [Tools and data](https://alstdi.github.io/ALS-RWE/tools/) · [ALS/MND ecosystem](https://alstdi.github.io/ALS-RWE/ecosystem/) · [Publications](https://alstdi.github.io/ALS-RWE/select-publications/)

The ALS Therapy Development Institute provides these materials for research and education. The training labs use fictional records. Never add participant data, credentials or restricted source files to the repository.

## Build locally

Use Python 3.11 and a virtual environment. Run these commands from the repository root.

```shell
python -m pip install "mkdocs==1.6.1" "mkdocs-material==9.8.3"
python -m mkdocs build --strict
python -m mkdocs serve
```

Open the local address printed by MkDocs. Test with a web server so that the browser can load the SQL worker. The existing GitHub Actions workflow builds main and publishes the generated site to gh-pages.

## Edit content

Write for researchers, educators and people new to real world evidence. Use “real world evidence” and “real world data” without a hyphen. Keep the original spelling in URLs and file paths. Describe participant reports and preferences only when supported by the source. Leave recruitment and direct participant outreach to the team responsible for those activities.

- **Training** lives in `hub/lessons.json`. Keep published lesson IDs stable because URLs and browser progress use those IDs. Each knowledge check uses a zero-based correct answer index. Update `hub/faq.json` and `hub/glossary.json` for changes to terminology.
- **Publications** live in `hub/papers.json`. Put the two featured works first. Recheck title, year, type, summary, author and URL when a manuscript becomes a journal article. The plain HTML fallback is generated from the same list.
- **Ecosystem** entries live in `hub/ecosystem.json`. Related IDs indicate a topic connection only. The nine interactive views in `tools.js` load from BoyceLab after a user selects a view. Review draft status and resource access instructions before each update.
- **ARC and OMOP** release notes and workshop resources live in `docs/`. Match updates to an authorized release manifest. Check population definitions, periods, units and vocabulary versions separately. The two dictionary CSVs describe fields only. They do not establish access or coverage in a particular delivery.
- **Instructor materials** remain under `docs/free-rwe-resources/train-the-trainer/`. Check deck and notebook setup instructions against current OHDSI documentation before teaching. The root training audit is a historical record.
- **Site structure** is in `hub/build.py` and `overrides/main.html`. MkDocs creates physical page paths and the shared search index. Styles, search, views and teaching tools are in `docs/assets/hub/`. Local licenses accompany the fonts and the SQLite runtime in `docs/assets/lab/`.

## Before publishing

Run a strict build. Check the home navigation on a phone and desktop, site search, question feedback, instructor downloads, filters, CSV exports, example calculations, SQL results and links to external providers. The planner does not retain entries. Training completion uses local storage in the visitor’s browser. Use the ALS TDI contacts and citation on the [about page](https://alstdi.github.io/ALS-RWE/about/).
