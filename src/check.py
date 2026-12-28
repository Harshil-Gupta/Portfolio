"""Lint generated markup, references, sitemap and JSON-LD without network access."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json
import posixpath
import content as c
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
        json.loads(re.search('application/ld\\+json">(.*?)</script>', text)[1])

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
files = journal['files']
assert files and len(files) == len(set(files))
assert all(entry['source'] in files for entry in journal['days'])
assert all('dashboard/'+entry['day']+'.md' in files for entry in journal['days'])
assert 'dashboard/report.md' in files
rendered = Path('research/index.html').read_text('utf8')
assert sorted(re.findall('data-file="([^"]+)"', rendered)) == sorted(files)
days = [entry['day'] for entry in journal['days']]
assert days and days == sorted(set(days), reverse=True)
for day in days:
    assert 'day-'+day in pages['research/index.html'].ids
    assert any(link.path.endswith('/dashboard/'+day+'.md') for link in pages['research/index.html'].links)
assert journal['revision']+'/dashboard/index.html' in Path('research/index.html').read_text('utf8')
legacy = {'aura.html':'aura/', **{'research-'+t[0]+'.html':'research/'+t[0]+'/' for t in c.topics}}
for file, target in legacy.items():
    text = Path(file).read_text('utf8')
    assert f'href="{target}"' in text and f'url={target}' in text and 'location.hash' in text
urls = [n.text for n in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
demo = pages['index.html'].url+'prove-it-solana/'
assert demo in urls and Path('prove-it-solana/index.html').is_file()
habla = pages['index.html'].url+'habla/'
guest = Path('habla/index.html').read_text(encoding='utf8')
assert f'<link rel="canonical" href="{habla}">' in guest and 'noindex' not in guest.lower()
assert sorted(urls) == sorted([page.url for page in pages.values()]+[demo, habla])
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
