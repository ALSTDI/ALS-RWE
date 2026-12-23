"""Use MkDocs' native URLs, including existing workshop links. Generate the course and search data at build time."""
from pathlib import Path
import csv, json, re, html
from mkdocs.structure.files import File

HERE = Path(__file__).resolve().parent
DATA = {}
pages = {
    "research": ("Our research", "How ALS TDI studies natural history, health records, biomarkers, geography and daily function."),
    "training": ("ALS real world evidence training", "Self-paced training, worked examples and instructor resources for ALS research."),
    "tools": ("Tools & data", "Request ARC access, explore data dictionaries and practice with synthetic data."),
    "ecosystem": ("ALS/MND ecosystem", "Explore registries, research networks, data platforms and standards for motor neuron disease."),
    "glossary": ("Glossary & FAQs", "Definitions and practical questions about ALS, data and study design."),
    "sql-lab": ("ALS SQL lab", "Explore fictional records using SQLite in your browser."),
    "cohort-lab": ("Cohort explorer", "How do eligibility rules change who appears in an ALS study?"),
    "case-lab": ("Clinical notes lab", "Practice finding dated, patient-specific evidence in synthetic notes."),
    "planner": ("Study planner", "Build an ALS study outline, cost estimate and review checklist."),
    "readiness": ("STARDUSTT readiness check", "Work through nine decisions with an ALS research team."),
    "worksheets": ("Template library", "Adaptable study worksheets, facilitator plans and documentation for ALS research."),
    "site-map": ("Site directory", "Find resources by topic, task or learning path.")
}

def on_files(files, config):
    DATA.clear()
    for name in ('lessons', 'papers', 'ecosystem', 'glossary', 'faq'):
        DATA[name] = json.loads((HERE / (name+'.json')).read_text(encoding='utf-8'))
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

def on_page_markdown(markdown, page, **kwargs):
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
    text = plain(html)
    DATA['index'][key] = [plain(title[1] if title else page.title or key),text[:4200]]
    return html

def on_post_build(config):
    out = Path(config['site_dir']) / 'assets' / 'hub'
    out.mkdir(parents=True, exist_ok=True)
    (out / 'data.js').write_text('window.HUB='+json.dumps(DATA,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n',encoding='utf-8')

