"""Lint generated markup, references, sitemap and JSON-LD without network access."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json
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

pages = {f.name:Lint(f) for f in Path('.').glob('*.html')}
urls = [n.text for n in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
assert sorted(urls) == sorted(page.url for page in pages.values())
count = 0
external = set()
for file, page in pages.items():
    for link in page.links:
        if link.scheme:
            assert link.scheme == 'mailto' or (link.scheme == 'https' and link.hostname)
            external.add(link.geturl())
            continue
        target = link.path or file
        assert not link.path.startswith('/') and Path(target).is_file(), (file, link)
        if link.fragment:
            assert link.fragment in pages[target].ids, (file, link)
        count += 1
for font in re.findall(r'url\\((.*?)\\)', Path('css/v2.css').read_text('utf8')):
    assert (Path('css') / font.strip('"')).is_file()
ElementTree.parse('images/loop.svg')
print(f'{len(pages)} pages, {count} internal references checked, {len(external)} absolute URLs parsed')
