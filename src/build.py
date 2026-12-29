"""Regenerate the static site. Run from the repository root."""
import json
import math
import sys
from html import escape
from pathlib import Path
from string import Template
import content as c
import seo
from journal import dashboard

custom = '--domain' in sys.argv or (Path('CNAME').is_file() and Path('CNAME').read_text().strip() == 'harshilgupta.si')
base = 'https://harshilgupta.si/' if custom else 'https://harshil-gupta.github.io/Portfolio/'
urls = []

def source(name):
    return Path('src', name+'.html').read_text('utf-8-sig')

def save(name, text):
    Path(name).parent.mkdir(parents=True, exist_ok=True)
    Path(name).write_text(text.rstrip()+'\n', encoding='utf8', newline='\n')

def links(items):
    return ''.join(f'<a href="{escape(url)}">{label} ↗</a>' for label,url in items)

def page(file, title, description, body, legacy=None):
    home = file == 'index.html'
    url = base+file.removesuffix('index.html')
    root = '/'.join(['..']*file.count('/')) or '.'
    urls.append(url)
    image = base+'images/'+('aura-talk-thumbnail.jpg' if file=='aura/index.html' else 'portfolio-social.jpg')
    title,description=seo.summaries.get(file,(title,description))
    schema=seo.structured_data(base,url,title,description,image)
    image_alt='Salesforce AIOps talk at KubeCon' if file=='aura/index.html' else 'Harshil Gupta, AI engineer and independent researcher'
    save(file, Template(source('layout')).substitute(title=escape(title),description=escape(description),
        url=url,image_alt=image_alt,kind='website' if home or file=='research/index.html' else 'article',
        image=image, schema=json.dumps(schema),
        root=root,home='' if home else root+'/',style='' if home else 'reading',body=body))
    if legacy:
        target = file.removesuffix('index.html')
        save(legacy, f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{escape(title)}</title>
<link rel="canonical" href="{url}">
<script>location.replace("{target}" + location.search + location.hash)</script>
<noscript><meta http-equiv="refresh" content="0;url={target}"></noscript></head>
<body><a href="{target}">{escape(title)}</a></body></html>''')

def knot():
    # Each strand follows the same closed path with a rotating offset.
    sin,cos,tau = math.sin,math.cos,math.tau
    for k in range(90):
        phase = tau*k/90
        points = []
        for i in range(36):
            t = tau*i/36
            r = 69+23*cos(phase+3*t)
            x = 300+r*(sin(t)+1.72*sin(2*t))+22*sin(phase-2*t)
            y = 308+r*(cos(t)-1.72*cos(2*t))+22*cos(phase-2*t)
            points.append(complex(x,y)*complex(cos(.27),sin(.27))+complex(91,-69))
        def pair(p):
            return f'{p.real:.1f} {p.imag:.1f}'
        path = 'M'+pair(points[0])
        for i,p in enumerate(points):
            q = points[(i+1)%36]
            if i == 0:
                path += 'C'+pair(p+(q-points[i-1])/6)+' '
            else:
                path += 'S'
            path += pair(q-(points[(i+2)%36]-p)/6)+' '+pair(q)
        yield f'<path opacity="{.39+.27*sin(phase):.2f}" d="{path}Z"/>'

def visual(key):
    if key=='aura':
        return '<a href="https://www.youtube.com/watch?v=k4b3m1pFbUM"><img src="images/aura-talk-thumbnail.jpg" width="1280" height="720" loading="lazy" alt="Salesforce team talk on AIOps at KubeCon"></a>'
    if key=='music':
        screens = ''.join(f'<img loading="lazy" width="720" height="1280" src="{c.antara}assets/screens/{name}.png" alt="{alt}">' for name,alt in [('home','Antara daily challenge'),('game','Song choices after an audio clue')])
        return f'<div class="phones">{screens}</div><figcaption>Antara · Daily puzzle</figcaption>'
    if key=='transfer':
        art=''.join(f'<path d="M40 {225+i*2} C190 {40+i*4} 255 {290-i*3} 480 {45+i*5}"/>' for i in range(38))
        label='Practice → Transfer'
    elif key=='proof':
        art=''.join(f'<ellipse cx="{x}" cy="150" rx="103" ry="{r}" transform="rotate({a} {x} 150)"/>' for x,a in [(194,-40),(326,40)] for r in range(23,98,4))
        label='On-chain record + Market evidence'
    elif key=='voice':
        art=''.join(f'<path stroke-width="3" d="M{x} {150-h}v{2*h}"/>' for x in range(40,481,6)
            for h in [5+abs(95*math.sin(x/48)*math.cos(x/16)*math.sin(x/5))])
        label='Speak → Approve → Reconcile'
    else:
        raise ValueError(key)
    return f'<svg viewBox="0 0 520 320" aria-hidden="true"><g>{art}</g></svg><figcaption>{label}</figcaption>'

def research_link():
    return links([('Research on GitHub',c.research_repo)])

def topic_index(prefix):
    return ''.join(f'<details><summary><small>{n:02}</small>{title}</summary>'
                   f'<p>{question}</p><a href="{prefix}{slug}/">Read research plan →</a></details>'
                   for n,(slug,title,question,*_) in enumerate(c.topics,1))

def project(n, item):
    title,status,question,role,tools,key,route,actions=item
    path = route+'/'
    label = 'Research index' if route=='research' else 'Case study'
    if route=='aura':
        page(path+'index.html','AURA | Harshil Gupta',question,source('aura'),legacy='aura.html')
    else:
        if route=='research':
            detail = (dashboard()+'<h2>Research questions</h2>'+topic_index('')+
                      '<div class="links">'+links([('Experiment register',c.research_repo+'/blob/main/experiments/README.md'),('Google Scholar',c.scholar)])+'</div>')
        else:
            detail = source(route)
        intro = '' if route=='research' else f'<p>{role}</p>\n        <p class="stack">{tools}</p>'
        page(path+'index.html',title+' | Harshil Gupta',question,f"""
        <article><a href="../#projects">← Selected work</a>
        <p class="kicker">{n:02} / {status}</p><h1>{title}</h1>
        <p class="headline">{question}</p>{intro}<div class="links">{links(actions)}</div>
        {detail}</article>""")
    return f"""<article class="project {key}">
    <div><small>{n:02} &nbsp; / &nbsp; {status}</small>
    <h3><a href="{path}">{title} <span aria-hidden="true">↗</span></a></h3>
    <p class="lead">{question}</p><p>{role}</p><p class="stack">{tools}</p>
    <div class="links">{links([(label,path),*actions])}</div></div>
    <figure>{visual(key)}</figure></article>"""

def topic(n, item):
    slug,title,question,method,example,limits=item
    label, path = c.research_sources[slug]
    page('research/'+slug+'/index.html',title+' | Harshil Gupta',question,f"""
    <article><a href="../">← Research laboratory</a>
    <p class="kicker">Research plan {n:02} / Proposed</p><h1>{title}</h1>
    <p class="headline">{question}</p><h2>Proposed method and baseline</h2><p>{method}</p>
    <h2>Worked example</h2><small>Illustrative numbers only</small><p>{example}</p>
    <h2>Related public research</h2><p>The calculation above uses synthetic counts. The linked work explores the same question separately.</p>
    {links([(label,c.research_repo+'/blob/main/'+path)])}
    <h2>Limitations and open questions</h2><p>{limits}</p>
    <div class="links">{links([('Google Scholar',c.scholar),('All topics','../')])}{research_link()}</div></article>""",
    legacy='research-'+slug+'.html')


def job(item):
    date,name,role,text=item
    anchor = ' id="natwest"' if name=='NatWest Group' else ''
    return f'<article class="job"{anchor}><small>{date}</small><div><h3>{name}</h3><strong>{role}</strong><p>{text}</p></div></article>'

nodes = [('Planning','Plan · Investigate a spike in checkout latency.'),
         ('Tools','Tools · Compare release traces with database timings.'),
         ('Verification','Verify · Slow traces match the new release. Database evidence is incomplete.'),
         ('Feedback','Feedback · Flag the missing evidence for engineer review.')]
save('images/loop.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none" stroke="#55e7ed" stroke-width=".88">'+''.join(knot())+'</svg>')
body = Template(source('home')).substitute(
    download='https://drive.google.com/uc?export=download&amp;id='+c.resume.split('/')[-2],
    count=f'{len(c.projects):02}',fallback=''.join(f'<li>{trace}</li>' for _,trace in nodes),
    nodes=''.join(f'<button type="button" data-trace="{trace}" aria-pressed="{str(i==0).lower()}">{name}</button>' for i,(name,trace) in enumerate(nodes)),
    projects=''.join(project(i,p) for i,p in enumerate(c.projects,1)),
    topics=topic_index('research/'), research_link=research_link(),
    jobs=''.join(map(job,c.jobs)),
    skills=''.join(f'<details><summary>{name}</summary><p>{text}</p></details>' for name,text in c.skills),
    code=links([('Legacy Vault',c.github+'/consolidated-platform'),('EcoEquity',c.github+'/EcoEquity')]),
    games=links([('Midnight · Lost &amp; Found','https://www.roblox.com/games/120857196982614/Midnight-Lost-Found'),('Shaadi Shift','https://www.roblox.com/games/82749769294199/Shaadi-Shift-Indian-Wedding-Game')]),
    paper=links([('EEG-based emotion recognition',c.github+'/EmotionRecognition/blob/main/Springer%20Journal%20Paper.pdf'),('Google Scholar',c.scholar)]),
    credentials=seo.credentials_html(), profiles=links(c.profiles), form=source('form'))
page('index.html','Harshil Gupta | AI Engineer & Independent Researcher','AI agents at Salesforce and independent research on evaluation, reinforcement learning environments and verifiable rewards.',body)
for i,t in enumerate(c.topics,1):
    topic(i,t)
urls.extend([base+'prove-it-solana/',base+'habla/',base+'recover/'])
save('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: '+base+'sitemap.xml')
save('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
     ''.join(f'  <url><loc>{url}</loc></url>\n' for url in urls)+'</urlset>')
