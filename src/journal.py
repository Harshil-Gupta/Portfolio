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


def breakdown(entry):
    blocks = []
    for n, (title, columns, rows, note) in enumerate(entry['report']):
        table = ''
        if columns:
            head = ''.join(f'<th scope="col">{escape(c)}</th>' for c in columns)
            cells = ''.join('<tr><th scope="row">'+escape(r[0])+'</th>'+
                            ''.join('<td>'+escape(x)+'</td>' for x in r[1:])+'</tr>' for r in rows)
            table = f'<div class="scroll-table" role="region" aria-label="{escape(title)}" tabindex="0"><table><thead><tr>{head}</tr></thead><tbody>{cells}</tbody></table></div>'
        opened = ' open' if n == 0 else ''
        blocks.append(f'<details class="study"{opened}><summary>{escape(title)}</summary>{table}<p>{escape(note)}</p></details>')
    return ''.join(blocks)


def dashboard():
    snapshot = json.loads(Path('src/journal.json').read_text(encoding='utf8'))
    root = research_repo+'/blob/'+snapshot['revision']+'/'
    days = snapshot['days']
    controls, articles = [], []
    for entry in days:
        day = date.fromisoformat(entry['day'])
        stamp = day.isoformat()
        label = day.strftime('%d %b')
        count = len(entry['report'])
        controls.append(f'<button type="button" aria-controls="day-{stamp}">{label}</button>')
        record = entry.get("record")
        evidence = root + entry["source"] if entry.get("source") else research_repo
        action = 'Source on GitHub'
        extra = f'<a target="_blank" rel="noopener noreferrer" href="{root}{escape(record)}">Audit code on GitHub &#8599;</a>' if record else ""
        exercise = """<details class="cost-example">
            <summary>Try it: would you report $0 or $33.55?</summary>
            <p>Muse Ember ran during a promotion. The contributor reported paying $0 for inference.
            Pricing the same usage at list rates gave $33.55. For a budget forecast, I would show both
            and say when the promotion ends. A missing usage record is a third case: the cost is unknown.</p>
            <a target="_blank" rel="noopener noreferrer" href="https://github.com/harbor-framework/terminal-bench/pull/2977#issuecomment-7566890777">Read the contributor's calculation &rarr;</a>
          </details>""" if entry.get("exercise") else ""
        articles.append(f"""<article class="entry" id="day-{stamp}">
          <small><time datetime="{stamp}">{label} {day.year}</time> · {count} sections</small>
          <h3>{escape(entry['title'])}</h3>
          <div class="finding">{escape(entry['finding'])}</div>
          <h4 class="breakdown-title">Report breakdown</h4>{breakdown(entry)}
          <div class="observations">
            <div><h4>Evidence and limits</h4><p>{escape(entry['limits'])}</p></div>
            <div><h4>Next question</h4><p>{escape(entry['question'])}</p></div>
          </div>
          {exercise}<div class="links"><a target="_blank" rel="noopener noreferrer" href="{escape(evidence)}">{action} &#8599;</a>{extra}</div>
        </article>""")
    style = """<style>
#dashboard .breakdown-title{margin:2rem 0 .8rem;font-size:.8rem;text-transform:uppercase;letter-spacing:.12em;color:var(--accent)}
#dashboard .study summary{font-size:1.08rem;font-weight:600;line-height:1.4;gap:1rem;cursor:pointer}
#dashboard .study p{font-size:1rem;line-height:1.65;max-width:72ch;margin:1rem 0 0}
#dashboard .scroll-table{overflow:auto;max-width:100%;border:1px solid var(--rule);border-radius:8px}
#dashboard table{border-collapse:collapse;table-layout:auto;width:100%;font-size:.94rem;line-height:1.45;font-variant-numeric:tabular-nums}
#dashboard th,#dashboard td{text-align:left;padding:.72rem .92rem;vertical-align:top}
#dashboard thead{background:var(--ink);color:var(--paper)}
#dashboard tbody th{font-weight:550}
#dashboard tbody tr:nth-child(even){background:color-mix(in srgb,var(--accent) 6%,transparent)}
#dashboard .study:first-of-type tbody tr:last-child{color:var(--accent);font-weight:600}
#dashboard .observations{margin-bottom:1.4rem}
#dashboard .cost-example{margin-top:1.25rem}
#dashboard .links a{font-size:.88rem}
@media(max-width:560px){#dashboard table{font-size:.81rem}#dashboard th,#dashboard td{padding:.6rem .42rem}#dashboard .study summary{font-size:1rem}}
</style>"""
    return style + f"""<section id="dashboard" aria-labelledby="journal-heading">
      <div class="journal-head"><h2 id="journal-heading">Research journal</h2>
      <small>{len(days)} days · {sum(len(d['report']) for d in days)} sections</small></div>
      <div class="journal-controls" hidden>
        <div role="group" aria-label="Research days">{''.join(controls)}</div>
        <input type="search" aria-label="Search daily summaries" placeholder="Search reports">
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
    # Never replace reviewed reports with raw activity logs.
    existing = json.loads(Path('src/journal.json').read_text(encoding='utf8'))
    reports = {e['day']: e for e in existing['days']}
    if any(d['day'] not in reports for d in days):
        raise SystemExit('Add reviewed breakdowns for new dates to src/journal.json first.')
    existing['revision'] = revision
    Path('src/journal.json').write_text(json.dumps(existing, ensure_ascii=False, indent=2)+'\n',
                                        encoding='utf8', newline='\n')
