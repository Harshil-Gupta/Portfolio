"""Render the reviewed research journal and selected evidence."""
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
        record = entry.get("record")
        evidence = root + entry["source"] if entry.get("source") else research_repo
        action = "Review evidence" if entry.get("source") else "Research on GitHub"
        extra = f'<a href="{root}{escape(record)}">Reproduce the audit &rarr;</a>' if record else ""
        exercise = """<details class="cost-example">
            <summary>Try it: would you report $0 or $33.55?</summary>
            <p>Muse Ember ran during a promotion. The contributor reported paying $0 for inference.
            Pricing the same usage at list rates gave $33.55. For a budget forecast, I would show both
            and say when the promotion ends. A missing usage record is a third case: the cost is unknown.</p>
            <a href="https://github.com/harbor-framework/terminal-bench/pull/2977#issuecomment-7566890777">Read the contributor's calculation &rarr;</a>
          </details>""" if entry.get("exercise") else ""
        articles.append(f"""<article class="entry" id="day-{stamp}">
          <small><time datetime="{stamp}">{label} {day.year}</time> · {count} {'record' if count==1 else 'records'}</small>
          <h3>{escape(entry['title'])}</h3>
          <div class="finding">{escape(entry['finding'])}</div>
          <div class="observations">
            <div><h4>Evidence and limits</h4><p>{escape(entry['limits'])}</p></div>
            <div><h4>Next question</h4><p>{escape(entry['question'])}</p></div>
          </div>
          {exercise}<div class="links"><a href="{escape(evidence)}">{action} &rarr;</a>{extra}</div>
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
    </section>"""


if __name__ == '__main__':
    path, revision = sys.argv[1:]
    if not re.fullmatch('[a-f0-9]{40}', revision):
        raise ValueError('Expected the full source commit SHA')
    days = extract(path)
    for entry in days:
        if entry['source'] not in ('research/terminal-bench-checks.md','research/curriculum-evidence.md'):
            entry.pop('source')
    snapshot = dict(revision=revision, days=days)
    Path('src/journal.json').write_text(json.dumps(snapshot, ensure_ascii=False, indent=2)+'\n',
                                         encoding='utf8', newline='\n')
