"""Render reviewed daily summaries, never the dashboard's embedded file library."""
from datetime import date
from html import escape
from pathlib import Path
import json
import re
import sys

from content import research_repo


def extract(path):
    # Read the data literal without executing JavaScript or storing raw activity logs.
    html = Path(path).read_text(encoding='utf8')
    reports, _ = json.JSONDecoder().raw_decode(html.split('const reports=', 1)[1])
    entries = []
    for name in sorted(reports, reverse=True):
        if name == 'report.md':
            continue
        day = date.fromisoformat(name.removesuffix('.md')).isoformat()
        header, records = reports[name].split('## Daily record', 1)
        title, finding, limits, question = header.split('## ')
        question, source = question.split('Source in project folder — ')
        if not re.fullmatch(r'[A-Za-z0-9_/-]+\.md', source.strip()):
            raise ValueError(source)
        def field(text, heading):
            if not text.startswith(heading+'\n'):
                raise ValueError(heading)
            return text.split('\n', 1)[1].strip()
        entries.append(dict(day=day, title=title.split(' — ',1)[1].strip(),
                            finding=field(finding,'Finding'), limits=field(limits,'Evidence and limits'),
                            question=field(question,'Next question'), source=source.strip(),
                            count=len(re.findall('^### ',records,re.MULTILINE))))
    if not entries:
        raise ValueError('No daily reports found')
    return entries


def dashboard():
    snapshot = json.loads(Path('src/journal.json').read_text(encoding='utf8'))
    root = research_repo+'/blob/'+snapshot['revision']+'/'
    days = snapshot['days']
    controls, articles = [], []
    for entry in days:
        day = date.fromisoformat(entry['day'])
        stamp = day.isoformat()
        label = day.strftime('%d %b')
        count = entry['count']
        controls.append(f'<button type="button" aria-controls="day-{stamp}">{label}</button>')
        articles.append(f"""<article class="entry" id="day-{stamp}">
          <small><time datetime="{stamp}">{label} {day.year}</time> · {count} {'record' if count==1 else 'records'}</small>
          <h3>{escape(entry['title'])}</h3>
          <div class="finding">{escape(entry['finding'])}</div>
          <div class="observations">
            <div><h4>Evidence and limits</h4><p>{escape(entry['limits'])}</p></div>
            <div><h4>Next question</h4><p>{escape(entry['question'])}</p></div>
          </div>
          <div class="links"><a href="{root}{escape(entry['source'])}">Review evidence ↗</a>
          <a href="{root}dashboard/{stamp}.md">Daily record ↗</a></div>
        </article>""")
    return f"""<section id="dashboard" aria-labelledby="journal-heading">
      <div class="journal-head"><h2 id="journal-heading">Research journal</h2>
      <small>{len(days)} days · {sum(d['count'] for d in days)} records</small></div>
      <div class="journal-controls" hidden>
        <div role="group" aria-label="Research days">{''.join(controls)}</div>
        <input type="search" aria-label="Search daily summaries" placeholder="Search summaries">
      </div>
      <p class="results" role="status"></p>
      {''.join(articles)}
      <div class="links archive"><a href="{research_repo}/blob/main/dashboard/report.md">Full report ↗</a>
      <a href="{research_repo}/blob/main/dashboard/index.html">Dashboard on GitHub ↗</a>
      <button type="button" hidden data-offline="https://raw.githubusercontent.com/Harshil-Gupta/frontier-ai-research/{snapshot['revision']}/dashboard/index.html">Download offline dashboard &darr;</button></div>
    </section>"""


if __name__ == '__main__':
    path, revision = sys.argv[1:]
    if not re.fullmatch('[a-f0-9]{40}', revision):
        raise ValueError('Expected the full source commit SHA')
    snapshot = dict(revision=revision, days=extract(path))
    Path('src/journal.json').write_text(json.dumps(snapshot, ensure_ascii=False, indent=2)+'\n',
                                         encoding='utf8', newline='\n')
