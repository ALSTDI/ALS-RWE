"""Run after mkdocs build. Requires the optional Playwright Python package and Chromium."""
import csv
import io
import os
import wave
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

site = Path(__file__).resolve().parents[1] / 'site'
book = (site / 'ALS-RWE.html').as_uri()
label = 'Synthetic data only'


def exercise(page, base):
    def go(name):
        page.goto(base + name + ('' if base == book + '?page=' else '/'))
        page.wait_for_selector('#nav')

    def click(selector):
        page.locator(selector).click()

    def save(selector):
        with page.expect_download() as event:
            click(selector)
        data = event.value.path().read_bytes()
        assert b'file:///' not in data
        return data

    def rows(selector):
        return list(csv.reader(io.StringIO(save(selector).decode('utf-8-sig'))))

    go('research')
    assert page.locator('#nav a').all_text_contents() == [
        'Home', 'Research & publications', 'Tools & data', 'ALS/MND ecosystem', 'Training'
    ]
    assert page.inner_text('#nav [aria-current]') == 'Research & publications'
    click('a[href="#publications"]')
    assert page.url.endswith('#publications')
    titles = page.locator('#publications .paper h3').all_text_contents()
    assert titles
    page.fill('#q', titles[0])
    assert page.locator('#results .paper').count() == 1
    assert len(rows('#export')) == 2
    go('select-publications')
    assert page.inner_text('#nav [aria-current]') == 'Research & publications'
    assert page.locator('#results .paper h3').all_text_contents() == titles
    go('tools')
    assert '10.71944/C3NA-9124' in page.inner_text('.mast')
    assert 'Request ARC data access' in page.inner_text('.mast')
    assert page.locator('a[href="https://www.als.net/arc/data-commons/contact-us/"]').count()
    assert 'synthetic' not in page.inner_text('#main').lower()
    go('guid')
    page.select_option('#guid-system', '2')
    assert 'crosswalk' in page.inner_text('#guid-actions')
    for selector in ['#guid-export', '#guid-blank']:
        assert {len(row) for row in rows(selector)} == {7}
    go('cdisc')
    click('[data-cd-set="3"]')
    plan = rows('#cd-plan')
    assert len(plan) == 18 and {len(row) for row in plan} == {15}
    for language in ['SQL', 'R', 'Python', 'SAS']:
        page.select_option('#cd-language', language)
        assert len(save('#cd-download')) > 130
    go('mapping')
    assert page.locator('#geoals-town-hall').is_visible()
    go('training')
    assert label in page.inner_text('.synthetic-note')
    assert 'Methods in practice' in page.inner_text('#study-practice')
    assert not page.locator('a[href*="planner"]').count()
    assert 'Template library' not in page.inner_text('body')
    assert not page.locator('a[href*="worksheets"]').count()
    for width in [320, 1001, 1280]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.locator('.train-mobile' if width < 1001 else '#nav .train-tab').is_visible()
    go('pilot')
    assert label in page.inner_text('.synthetic-note')
    page.get_by_text('Check the counts and percentages', exact=True).click()
    assert '24 percentage points' in page.inner_text('#main')
    go('offline')
    for n in range(4):
        click(f'[data-lesson-plan="{n}"]')
        handout = save('#tc-student')
        assert label.encode() in handout and b'/worksheets/' not in handout
        assert b'Discussion notes' in save('#tc-key')
    if base.startswith('http'):
        assert save('#teach-download') == (site/'ALS-RWE.html').read_bytes()
    go('signal-lab')
    assert label in page.locator('.synthetic-note').inner_text()
    assert not page.locator('input[type="file"]').count()
    assert page.locator('#sg-player').evaluate('el=>el.play().then(()=>el.duration)') == 4
    assert '2.60 s' in page.inner_text('#sg-audio-values')
    click('#sg-gap')
    assert '3.00 s' in page.inner_text('#sg-audio-values')
    click('#sg-clip')
    assert '0.0%' not in page.inner_text('#sg-audio-values')
    assert '75.0%' in page.inner_text('#sg-wear-values')
    click('#sg-off')
    assert '50 s' in page.inner_text('#sg-wear-values')
    click('#sg-reset')
    wav = save('#sg-wav')
    assert label.encode() in wav
    with wave.open(io.BytesIO(wav)) as recording:
        assert (recording.getnframes(), recording.getframerate(), recording.getnchannels()) == (64000, 16000, 1)
    for name, length in [('samples', 64000), ('motion', 1500), ('epochs', 60), ('report', 13)]:
        data = rows('#sg-' + name)
        assert len(data) == length + 1 and all(row[0] == label for row in data[1:])
    for topic, answer in [('audio', 1), ('wear', 2)]:
        click(f'input[name="sg-{topic}-choice"][value="{answer}"]')
        click(f'#sg-{topic}-check')
        assert page.inner_text(f'#sg-{topic}-answer')
    go('scoping-review')
    page.select_option('#rv-topic', '1')
    assert b'speech' in save('#rv-protocol')
    click('.rv-nav a[href="#review-search"]')
    assert b'speech' in save('#rv-strategy')
    click('.rv-nav a[href="#review-screen"]')
    click('[data-merge="R02"]')
    click('[data-rate="seek"]')
    click('[data-rate="include"]')
    assert '1 of 9' in page.inner_text('#rv-progress')
    click('#review-screen details summary')
    click('#rv-key')
    page.wait_for_selector('#rv-chart')
    flow = rows('#rv-flow')
    assert ['Included reports', '5', label] in flow and ['Distinct included studies', '4', label] in flow
    for name in ['chart', 'matrix']:
        assert all(r[-1] == label for r in rows('#rv-' + name)[1:])
    click('.rv-nav a[href="#review-report"]')
    for n in range(5):
        assert len(rows(f'#rv-form-{n}')) == 1
    go('regulatory')
    assert not page.locator('.synthetic-note').count()
    assert len(rows('#rg-results-csv')) == 10
    assert page.locator('.rg h2').first.inner_text() == 'Browse all records'
    assert not page.locator('#rg-compare, [data-rg-pair], #rg-pair-csv').count()
    page.fill('#q', 'tofersen')
    page.select_option('#rg-area', 'United States')
    assert page.locator('.rg-entry').count() == 1
    click('.rg-entry')
    assert 'Qalsody' in page.inner_text('.rg-entry')
    assert page.locator('.rg-body a').first.is_visible()
    assert len(rows('#rg-results-csv')) == 2
    click('#rg-reset')
    assert page.locator('.rg-entry').count() == 9
    page.fill('#q', 'PRO-ACT')
    assert page.locator('.rg-entry').count() == 1
    go('sql-lab')
    page.wait_for_selector('#sl-results table')
    assert page.locator('#sl-results tbody td').all_text_contents() == ['11', '6', '8']
    if base.startswith('file:'):
        assert save('#sl-license') == (site / 'assets/lab/sql-js-license.txt').read_bytes()
    print('Passed', base)


def check_book(page):
    assert not (site / 'worksheets').exists()
    assert not (site / 'planner').exists()
    contents = (site / 'ALS-RWE.html').read_text(encoding='utf-8')
    for retired in ('Template library', '#worksheet-', 'Grant methods draft', 'Data use agreement amendment checklist',
                    'Study planner', 'pl-budget', 'ALS-budget-and-timeline.csv', 'grants.gov/search-grants', 'funding-mnda'):
        assert retired not in contents, retired
    errors = []
    page.set_default_timeout(8000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url[:120]) if r.url.startswith(('https:', 'http:')) else None)
    page.goto(book)
    assert page.locator('#book-strip').is_visible()
    page.click('#main a[href="?page="]')
    page.wait_for_selector('.hero')
    page.click('.search')
    page.fill('#searchQ', 'audio & wearable')
    page.click('#suggest a[href="?page=signal-lab"]')
    page.wait_for_selector('#sg-player')
    exercise(page, book + '?page=')
    files = sorted(site.rglob('index.html'))
    for path in files:
        slug = path.parent.relative_to(site).as_posix()
        page.goto(book + '?page=' + ('' if slug == '.' else slug))
        assert page.locator('h1').count() == 1, slug
        assert page.locator('#nav').is_visible(), slug
        assert page.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)'), slug
        for link in page.locator('a[href]').evaluate_all('nodes=>nodes.map(n=>n.href)'):
            if link.startswith('file:'):
                assert urlsplit(link).path == urlsplit(book).path, (slug,link)
        for w in [320, 1280]:
            page.set_viewport_size({'width': w, 'height': 820})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), (slug,w)
    page.goto(book + '?page=free-rwe-resources/train-the-trainer/slides')
    with page.expect_download() as event:
        page.locator('#guide a[download$=".pptx"]').first.click()
    assert event.value.path().read_bytes().startswith(b'PK')
    assert not errors, errors
    print('Offline routes checked without network access', len(files))


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        if os.getenv('SITE_URL'):
            exercise(browser.new_page(), os.environ['SITE_URL'].rstrip('/') + '/')
        check_book(browser.new_page(offline=True))
        browser.close()
