"""Lint generated markup, references, sitemap and JSON-LD without network access."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json
import posixpath
import content as c
import seo
import re

class Lint(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.ids = set()
        self.stack = []
        self.links = []
        text = file.read_text('utf8')
        self.feed(text)
        self.close()
        assert not self.stack, self.stack
        assert text.count('<h1>') == 1, file
        self.url = re.search('<link rel="canonical" href="([^"]+)"', text)[1]
        graph = json.loads(re.search('application/ld\\+json">(.*?)</script>', text)[1])['@graph']
        assert any(node.get('url') == self.url and node.get('isPartOf') for node in graph), file
        self.title = re.search('<title>(.+?)</title>', text)[1]
        self.description = re.search('<meta name="description" content="([^"]+)"', text)[1]

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs
            self.ids.add(attrs['id'])
        if tag == 'img':
            assert {'width','height','alt'} <= attrs.keys()
        if tag not in ('img','input','link','meta','br','hr'):
            self.stack.append(tag)
        for key in ('href','src','action'):
            if key in attrs:
                self.links.append(urlsplit(attrs[key]))

    def handle_endtag(self, tag):
        if tag not in ('img','input','link','meta','br','hr'):
            assert self.stack.pop() == tag, (self.getpos(), tag)

routes = [''] + [p[-2]+'/' for p in c.projects] + ['research/'+t[0]+'/' for t in c.topics]
pages = {r+'index.html':Lint(Path(r+'index.html')) for r in routes}
assert len(pages) == len(routes)
for route in routes:
    assert pages[route+'index.html'].url == pages['index.html'].url+route
journal = json.loads(Path('src/journal.json').read_text('utf8'))
rendered = Path('research/index.html').read_text('utf8')
assert 'data-file=' not in rendered and 'data-offline=' not in rendered
assert 'files' not in journal
assert re.fullmatch('[a-f0-9]{40}', journal['revision'])
days = [entry['day'] for entry in journal['days']]
assert days and days == sorted(set(days), reverse=True)
allowed = {'experiments/transfer-results.md','experiments/handoff-audit/banking.md','experiments/source-choice/results.md','research/terminal-bench-checks.md', 'research/curriculum-evidence.md',
           'research/terminal_cost_provenance.py'}
for entry in journal['days']:
    assert entry['report']
    for title, headers, rows, note in entry['report']:
        assert title and note and all(len(r)==len(headers) for r in rows)
        assert bool(headers)==bool(rows)
    day = entry['day']
    assert 'day-'+day in pages['research/index.html'].ids
    assert rendered.count('aria-controls="day-'+day+'"') == 1
    for field in ['source', 'record']:
        if field in entry:
            assert entry[field] in allowed
            assert c.research_repo+'/blob/'+journal['revision']+'/'+entry[field] in rendered
legacy = {'aura.html':'aura/', **{'research-'+t[0]+'.html':'research/'+t[0]+'/' for t in c.topics}}
for file, target in legacy.items():
    text = Path(file).read_text('utf8')
    assert f'href="{target}"' in text and f'url={target}' in text and 'location.hash' in text
urls = [n.text for n in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
base = pages['index.html'].url
expected = [page.url for page in pages.values()]
for route in ('prove-it-solana/', 'habla/', 'recover/'):
    html = Path(route+'index.html').read_text('utf8')
    assert f'<link rel="canonical" href="{base}{route}"' in html and 'noindex' not in html.lower()
    expected.append(base+route)
assert sorted(urls) == sorted(expected)
assert f'Sitemap: {base}sitemap.xml' in Path('robots.txt').read_text('utf8')
assert len({page.title for page in pages.values()}) == len(pages)
assert len({page.description for page in pages.values()}) == len(pages)
for _, link in seo.credentials:
    assert urlsplit(link) in pages['index.html'].links
count = 0
external = set()
for file, page in pages.items():
    for link in page.links:
        if link.scheme:
            assert link.scheme == 'mailto' or (link.scheme == 'https' and link.hostname)
            external.add(link.geturl())
            continue
        relative = link.path + ('index.html' if link.path.endswith('/') else '')
        target = posixpath.normpath(posixpath.join(posixpath.dirname(file), relative)) if relative else file
        assert not target.startswith('../'), (file,link)
        assert not link.path.startswith('/') and Path(target).is_file(), (file, link)
        if link.fragment:
            assert link.fragment in pages[target].ids, (file, link)
        count += 1
for font in re.findall(r'url\((.*?)\)', Path('css/v2.css').read_text('utf8')):
    assert (Path('css') / font.strip('"')).is_file()
ElementTree.parse('images/loop.svg')
print(f'{len(pages)} pages, {count} internal references checked, {len(external)} absolute URLs parsed')
