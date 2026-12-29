"""Metadata for the public portfolio and its case studies."""
from html import escape
import content as c

credentials = [
    ('AWS Certified Cloud Practitioner',
     'https://www.credly.com/badges/db88c158-ec79-4d13-94cf-ca748a3a5f08/public_url'),
    ('AWS Certified Developer – Associate',
     'https://www.credly.com/badges/259f9235-78ae-4eed-b213-bf4d2bc485e9'),
]

summaries = {
    'index.html': ('Harshil Gupta | AI Engineer at Salesforce & AI Researcher',
        'Harshil Gupta builds AI agents at Salesforce. Explore his work on incident investigation, agent evaluation and reinforcement learning environments.'),
    'aura/index.html': ('AURA – AI Incident Investigation at Salesforce | Harshil Gupta',
        'How Harshil Gupta built the infrastructure graph and evaluation checks for AURA, a Salesforce incident investigation system that reduced on-call time by 43%.'),
    'research/index.html': ('AI Agent Research & Evaluation Journal | Harshil Gupta',
        'Read Harshil Gupta’s independent research on verifiable rewards, agent repair and negative transfer. Browse daily findings, limitations and source documents.'),
    'prove-it/index.html': ('Prove It – Solana Price Claim Verification | Harshil Gupta',
        'See how Prove It checks crypto price claims against CoinGecko market data and finalized Solana swaps, with a public receipt for each investigation.'),
    'hisaab-ai/index.html': ('Hisaab AI – Voice Agent for Business Operations | Harshil Gupta',
        'Follow a spoken order through human approval, ledger updates and payment reconciliation in Hisaab AI. See what the 298 mock evaluation cases cover.'),
    'antara/index.html': ('Antara – Music Guessing Game & Daily Puzzle | Harshil Gupta',
        'Play Antara’s daily music puzzle or start a game with friends. See how Harshil Gupta designed a mobile game around three audio clues and one guess.'),
}


def credentials_html():
    return ''.join(f'<a href="{url}"><span>{escape(name)}</span>'
                   '<span>View on Credly ↗</span></a>' for name,url in credentials)


def structured_data(base, url, title, description, image):
    person = {'@type':'Person','@id':base+'#harshil-gupta','name':'Harshil Gupta',
              'url':base,'jobTitle':'AI Engineer',
              'worksFor':{'@type':'Organization','name':'Salesforce','url':'https://www.salesforce.com/'},
              'alumniOf':{'@type':'CollegeOrUniversity','name':'Netaji Subhas University of Technology'},
              'sameAs':[link for name,link in c.profiles if name!='Résumé'],
              'knowsAbout':['AI agents','Agent evaluation','Reinforcement learning','Distributed systems']}
    author = {'@id':person['@id']}
    site = {'@type':'WebSite','@id':base+'#website','name':'Harshil Gupta','url':base,'publisher':author}
    page = {'@id':url+'#page','url':url,'name':title,'description':description,'inLanguage':'en',
            'isPartOf':{'@id':site['@id']},'image':image}
    if url == base:
        person['hasCredential'] = [
            {'@type':'EducationalOccupationalCredential','name':name,'url':link,
             'credentialCategory':'Professional certification',
             'recognizedBy':{'@type':'Organization','name':'Amazon Web Services'}}
            for name,link in credentials]
        page.update({'@type':'ProfilePage','mainEntity':author})
    else:
        path=url.removeprefix(base)
        hierarchy=[('Harshil Gupta',base)]
        if path.startswith('research/') and path!='research/':
            hierarchy.append(('Research',base+'research/'))
        hierarchy.append((title.split(' | ')[0],url))
        page['breadcrumb']={'@type':'BreadcrumbList','itemListElement':[
            {'@type':'ListItem','position':i,'name':name,'item':link}
            for i,(name,link) in enumerate(hierarchy,1)]}
        page.update({'@type':'CollectionPage' if path=='research/' else 'WebPage','author':author})
        if path!='research/':
            page['mainEntity']={'@type':'Article','author':author,'headline':title.split(' | ')[0],
                                'description':description,'image':image,'mainEntityOfPage':url}
    return {'@context':'https://schema.org','@graph':[site, person, page]}
