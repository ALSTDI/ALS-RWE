"""Build a portable edition directly from the rendered site and its linked files.

The normal HTML template controls script order. No second copy of the course or
third-party bundler is required. Only use local assets in the offline renderer.
"""
import base64
import html
import json
import mimetypes
import re
from pathlib import Path
from urllib.parse import urlsplit, unquote

HERE = Path(__file__).resolve().parent


def on_post_build(config):
    site = Path(config['site_dir']).resolve()
    entry = (site / 'index.html').read_text(encoding='utf-8')
    pages = {}
    assets = {}

    def encode(path):
        if not path.is_relative_to(site) or not path.is_file():
            raise ValueError(f'Missing local resource for the offline edition: {path}')
        mime = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
        return mime, base64.b64encode(path.read_bytes()).decode('ascii')

    def register(path):
        path = path.resolve()
        if path not in assets:
            assets[path] = encode(path)
        return path.relative_to(site).as_posix()

    def resolve(m):
        attr, target = m.groups()
        if target.startswith(('#', 'data:', 'mailto:')):
            return m[0]
        u = urlsplit(html.unescape(target))
        if u.scheme or u.netloc:
            if attr == 'src':
                raise ValueError('Unbundled page asset: ' + target)
            return m[0]
        path = (page.parent / unquote(u.path)).resolve()
        if not path.is_relative_to(site):
            raise ValueError('Offline link outside site: ' + target)
        if path.is_dir() or path.name == 'index.html':
            if path.is_file():
                path = path.parent
            if not (path / 'index.html').is_file():
                raise ValueError('Unknown offline route: ' + target)
            slug = path.relative_to(site).as_posix()
            url = '?page=' + (slug if slug != '.' else '')
            if u.query:
                url += '&' + u.query
            if u.fragment:
                url += '#' + u.fragment
            return 'href="' + html.escape(url) + '"'
        key = register(path)
        attachment = ' download="' + html.escape(path.name) + '"' if attr == 'href' and not assets[path][0].startswith('image/') else ''
        return attr + '="book:' + html.escape(key) + '"' + attachment

    for page in sorted(site.rglob('index.html')):
        route = page.parent.relative_to(site).as_posix()
        source = page.read_text(encoding='utf-8')
        body = re.search(r'<article id="source">(.*?)</article>\s*</main>', source, re.S)[1]
        body = re.sub(r'<img [^>]*src="https://colab\.research\.google\.com/assets/colab-badge\.svg"[^>]*>', 'Open in Colab (online)', body)
        pages[route if route != '.' else ''] = re.sub(r'\b(src|href)="([^"]+)"', resolve, body)
    # Maps and logos are inserted by the interactive application.
    register(site/'assets/lab/sql-js-license.txt')
    register(site/'assets/ALSTDI-logo-stacked-color.png')
    for folder in ['geospatial','risk-factors']:
        for file in sorted((site/'assets'/folder).iterdir()):
            if file.suffix in {'.png','.jpg'}:
                register(file)

    css, scripts = [], []
    for name in re.findall(r'<link rel="stylesheet" href="([^"?]+)', entry):
        path = site/name
        def style_asset(m):
            mime, content = encode((path.parent / m[1]).resolve())
            return 'url(data:'+mime+';base64,'+content+')'
        css.append(re.sub(r'url\(([^)]+)\)', style_asset, path.read_text(encoding='utf-8')))
    for name in re.findall(r'<script src="([^"?]+)', entry):
        scripts.append((site/name).read_text(encoding='utf-8'))
    if not scripts or 'window.HUB=' not in scripts[0] or 'boot();' not in scripts[-1]:
        raise ValueError('Check the offline script order')
    prologue = entry.split('<link rel="canonical"')[0]
    prologue = prologue.replace('<head>', '''<head>
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; img-src data: blob:; media-src data: blob:; font-src data:; object-src 'none'; base-uri 'none'; worker-src blob:; form-action 'none'">
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">''')
    # Embedded payloads are read on demand. Only the open page's assets are decoded.
    prologue += '<style>' + '\n'.join(css) + '''</style></head><body>
<a class="skip" href="#main">Skip to content</a>
<div id="book-strip"><div class="wrap"><strong>Offline edition</strong><a href="?page=offline">Teaching plans</a><a href="?page=site-map">Directory</a><span>External sources require internet access.</span></div></div>
<header id="head"></header>
<main id="main" tabindex="-1"><article id="source"></article></main>
<noscript>Open the downloaded HTML file in a browser with JavaScript enabled.</noscript>
<footer id="foot"></footer><dialog id="searchBox" aria-label="Search the site"></dialog>
'''
    def script(s, attr=''):
        return '<script'+attr+'>'+re.sub(r'</script', lambda m: '<\\/'+m[0][2:], s, flags=re.I)+'</script>\n'

    with (site/'ALS-RWE.html').open('w', encoding='utf-8', newline='\n') as f:
        f.write(prologue)
        for path, (mime, payload) in assets.items():
            key = html.escape(path.relative_to(site).as_posix())
            f.write(script(payload, f' type="application/octet-stream" id="file:{key}" data-mime="{mime}"'))
        f.write(script(json.dumps(pages, ensure_ascii=False).replace('<',r'\u003c'), ' type="application/json" id="book-pages"'))
        f.write(script((site/'assets/lab/sql-wasm-inline.js').read_text(encoding='utf-8'), ' type="text/plain" id="book-sql"'))
        f.write(script(scripts[0]))
        f.write(script((HERE/'offline.js').read_text(encoding='utf-8')))
        f.write(script((site/'assets/lab/lab.js').read_text(encoding='utf-8')))
        for s in scripts[1:]:
            f.write(script(s))
        f.write('</body></html>\n')
