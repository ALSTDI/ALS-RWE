"""Use MkDocs' native URLs, including existing workshop links. Generate the course and search data at build time."""
from pathlib import Path
import csv, json, re, html
from mkdocs.structure.files import File

HERE = Path(__file__).resolve().parent
DATA = {}
pages = {
    "research": ("Research & publications", "Explore ALS TDI research projects, journal articles, preprints, posters and presentations."),
    "training": ("ALS real world evidence training", "Self-paced training, worked examples and instructor resources for ALS research."),
    "tools": ("Tools & data", "Request ARC study access, cite the ARC data set and explore ALS TDI data dictionaries, release notes and research tools."),
    "ecosystem": ("ALS/MND ecosystem", "Explore registries, research networks, data platforms and standards for motor neuron disease."),
    "glossary": ("Glossary & FAQs", "Definitions and practical questions about ALS, data and study design."),
    "sql-lab": ("ALS SQL lab", "Explore fictional records using SQLite in your browser."),
    "file-lab": ("File & field lab", "Inspect fictional ALS study files, trace each field to its source and check what a research team can use. FHIR, C-CDA, OMOP, CDISC, speech and genomics."),
    "cohort-lab": ("Cohort explorer", "How do eligibility rules change who appears in an ALS study?"),
    "case-lab": ("Clinical notes lab", "Practice finding dated, patient-specific evidence in synthetic notes."),
    "planner": ("Study planner", "Build an ALS study outline, cost estimate and review checklist."),
    "readiness": ("STARDUSTT readiness check", "Work through nine decisions with an ALS research team."),
    "worksheets": ("Template library", "Adaptable study worksheets, facilitator plans and documentation for ALS research."),
    "signal-lab": ("Audio & wearable lab", "Explore synthetic audio waveforms and wrist accelerometer samples. Check clipping, missing data, nonwear and the limits of comparisons in ALS research."),
    "scoping-review": ("ALS/MND scoping review toolkit", "Plan a protocol, build a search, screen synthetic reports and map ALS study evidence."),
    "regulatory": ("ALS regulatory precedents", "Compare public regulatory decisions, study designs and evidence for ALS. Review the original sources and consider the limits of each comparison."),
    "offline": ("Offline teaching edition", "Download the ALS real world evidence hub in one HTML file with lessons, labs, teaching plans, slide decks and templates."),
    "site-map": ("Site directory", "Find resources by topic, task or learning path.")
}

def on_files(files, config):
    DATA.clear()
    for name in ('lessons', 'papers', 'ecosystem', 'glossary', 'faq', 'journeys', 'milestones'):
        DATA[name] = json.loads((HERE / (name+'.json')).read_text(encoding='utf-8'))
    DATA['ecosystem'].extend(json.loads((HERE/'directory.json').read_text(encoding='utf-8')))
    docs = Path(config['docs_dir'])
    for name, source in [('survey','datadictionary'),('cdm','BasicOMOPdd'),('gis','env-health-tools')]:
        with (docs / 'assets' / (source+'.csv')).open(encoding='utf-8-sig') as f:
            DATA[name] = list(csv.reader(f))[1:]
    DATA['index'] = {}
    for name in ('lessons','ecosystem'):
        ids = [item['id'] for item in DATA[name]]
        if not all(re.fullmatch('[a-z0-9-]+', slug) for slug in ids) or len(set(ids)) != len(ids):
            raise ValueError('Invalid or duplicate IDs in '+ name)
    if any(not (0 <= x['correct'] < len(x['options'])) for x in DATA['lessons']):
        raise ValueError('Invalid lesson answer index')
    if {q['lesson'] for q in DATA['faq']} - {s['id'] for s in DATA['lessons']}:
        raise ValueError('FAQ references an unknown lesson')
    if {k for x in DATA['ecosystem'] for k in x['related']} - {s['id'] for s in DATA['ecosystem']}:
        raise ValueError('Unknown related resource')
    entries = DATA['ecosystem']
    keys = {r['id'] for r in entries}
    if any(not r['topics'] or not r['name'] or not re.fullmatch(r'https://[^\s]+', r['url']) for r in entries):
        raise ValueError('Missing topics, name or HTTPS source in the directory')
    if len({j[0] for j in DATA['journeys']}) != len(DATA['journeys']):
        raise ValueError('Study guide IDs must be unique')
    planning = (docs/'assets/hub/planning.js').read_text(encoding='utf-8')
    for slug, _, _, resources, _, lesson, tool, _, worksheet in DATA['journeys']:
        if (set(resources.split())-keys or lesson not in {x['id'] for x in DATA['lessons']}
                or (tool not in pages and not (docs / (tool+'.md')).is_file())
                or "['"+worksheet+"'," not in planning):
            raise ValueError('Unknown study guide reference in '+slug)
    for year, _, _, _, rid, source in DATA['milestones']:
        if rid not in keys or not source.startswith('https://') or not isinstance(year,int):
            raise ValueError('Check milestone source or resource '+rid)
    for name, n in [('survey',3),('cdm',3),('gis',6)]:
        if any(len(r) != n for r in DATA[name]):
            raise ValueError('Check the field count in '+name)
    for slug,(name,descr) in pages.items():
        files.append(File.generated(config, slug+'/index.md', content=f'# {name}\n\n{descr}\n'))
    for item in DATA['lessons']:
        text = '# '+item['title']+'\n\n'+item['intro']+'\n\n'
        for s in item['sections']:
            text += '## '+s['heading']+'\n\n'+s['body']+'\n\n'
        text += '## Practice\n\n'+item['exercise']+'\n\n'+item['solution']
        files.append(File.generated(config, 'training/'+item['id']+'/index.md', content=text))
    return files

# Add the scope label to the static page as well as the interactive application.
def on_page_markdown(markdown, page, **kwargs):
    route = page.url.strip('/')
    teaching = route in {
        'cohort-discovery','training','teaching','case-study','cohort-lab','case-lab',
        'signal-lab','scoping-review','offline','file-lab','sql-lab','readiness','worksheets','planner','pilot','glossary',
        'data-guide','trial-data','free-rwe-resources','stardustt-approach',
    } or route.startswith(('training/', 'free-rwe-resources/train-the-trainer'))
    if teaching:
        scope = {
            'signal-lab': 'The browser generates the sounds and wrist movements. No voice recordings, sensor files or personal data are used.',
            'scoping-review': 'The screening records, decisions and worked map are fictional. Published examples and methods are listed separately.',
            'offline': 'Practice only with invented records. The regulatory decisions and published studies are real sources for discussion.'
        }.get(route, 'Use only invented records for practice. Exercise counts and results do not describe ARC participants or ALS research findings.')
        notice = ('<aside class="synthetic-note" role="note"><strong>Synthetic data only</strong>'
                  f'<span>{scope}</span></aside>')
        markdown = re.sub(r'(?m)^(# .+)$', lambda m: m[0]+'\n\n'+notice+'\n', markdown, count=1)

    if page.file.src_uri == 'tools/index.md':
        return ('# Tools & data\n\n## ALS Research Collaborative (ARC)\n\n'
                '[Request ARC data access](https://www.als.net/arc/data-commons/contact-us/) · '
                '[ARC Data Commons](https://www.als.net/arc/data-commons/) · '
                '[ARC data set DOI 10.71944/C3NA-9124](https://doi.org/10.71944/C3NA-9124)\n\n'
                '[Field lists](../ga4gh.md) · [OMOP release](../als-tdi-omop-data-set.md) · '
                '[GUIDs and linkage](../guid.md) · [CDISC to OMOP](../cdisc.md) · [Regulatory precedents](../regulatory/index.md)')
    if page.file.src_uri == 'research/index.md':
        return markdown + '\n\n[Browse publications and presentations](../select-publications.md) · [Meet the team](../about.md)'
    if page.file.src_uri == 'ecosystem/index.md':
        return markdown + '\n\n## Research directory\n\n' + '\n'.join(
            f"- [{r['name']}]({r['url']}) · {r['category']} · {r['region']}" for r in DATA['ecosystem'])
    if page.file.src_uri == 'select-publications.md':
        return markdown + '\n\n' + '\n\n'.join(
            f"## [{x['title']}]({x['url']})\n\n{x['authors']} · {x['venue']} · {x['kind']} · {x['year']}\n\n{x['summary']}"
            for x in DATA['papers'])
    return markdown

def plain(s):
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split())

def on_page_content(html, page, **kwargs):
    key = page.url.strip('/')
    if key == '.': key = ''
    title = re.search(r'<h1[^>]*>(.*?)</h1>',html,re.S)
    text = plain(re.sub(r'<aside class="synthetic-note".*?</aside>', '', html, flags=re.S))
    DATA['index'][key] = [plain(title[1] if title else page.title or key),text[:4200]]
    return html

def on_post_build(config):
    out = Path(config['site_dir']) / 'assets' / 'hub'
    out.mkdir(parents=True, exist_ok=True)
    DATA['edition'] = '2026-12-23'
    (out / 'data.js').write_text('window.HUB='+json.dumps(DATA,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf-8')

