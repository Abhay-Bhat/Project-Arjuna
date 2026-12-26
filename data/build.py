"""Compile the supplied v1 curriculum. Retain persisted topic keys when editing the catalog."""
from pathlib import Path
import re,json,hashlib,datetime
root=Path(__file__).resolve().parents[1]
source=(root/'docs/PRODUCT_REQUIREMENTS.md').read_text(encoding="utf-8-sig")
def section(n):
    return source.split(f'# SECTION {n} ')[1].split(f'# SECTION {n+1} ')[0]
def items(s):
    return re.findall(r'^(?:- |\d+\. )(.+?)\.?$',s,re.M)
def write(name,data):
    (root/(name+'.js')).write_text('const '+name+' = '+json.dumps(data,indent=2,ensure_ascii=False)+';\n',encoding='utf8')
names="Linux|Networking|Git|Bash|Python|Groovy & Jenkins|GitHub Actions|Docker|Kubernetes|OpenShift|Helm & Kustomize|AWS|Terraform|Ansible|Observability|GitOps|DevSecOps|SRE|System design|Multi-cloud|Platform engineering|AIOps".split('|')
logos="linux network git bash python jenkins githubactions docker kubernetes redhat helm amazonwebservices terraform ansible prometheus argocd vault grafana architecture clouds platform ai".split()
months=[1,2,1,2,3,5,5,4,6,6,6,7,8,12,11,11,0,11,9,9,0,0]
domains=[]
for i,part in enumerate(section(7).split('## DOMAIN ')[1:]):
    meta,*modules=part.strip().split('### ')
    domain=dict(id=i+1,name=names[i],logo=logos[i],priority=re.search('Priority: (P.)',meta)[1],month=months[i],modules=[])
    for block in modules:
        heading,body=block.split('\n',1)
        if ':' in heading:key,title=heading.split(': ',1)
        else:key,title=('BSH' if i==3 else 'PY')+'-SCRIPTS',heading
        body=body.split('Certification mapping:')[0].split('AWS lab safety:')[0]
        commands=[v.strip() for line in re.findall(r'Commands:\s*([^\n]+)',body) for v in line.rstrip('.').split(',')]
        topics=items(body) or [body.strip().split('\n')[0]]
        values=[]
        for text in topics:
            tid=key+'-'+hashlib.sha256(text.encode()).hexdigest()[:10]
            values.append(dict(id=tid,title=text,minutes=30 if "assessment" in title.lower() or "scripts" in title else 15,
                objective="Demonstrate "+text+" in a personal lab and explain how to check the result."))
        domain["modules"].append(dict(id=key,title=title,commands=commands,topics=values))
    domains.append(domain)
write('curriculum',domains)
labs=[]
for number,title in re.findall(r'^(LAB-\d+): (.*)',section(9),re.M):
    n=int(number[-3:])
    domain=next(d for last,d in [(5,1),(10,2),(11,4),(15,5),(17,3),(19,6),(20,7),(24,8),(34,9),(37,12),(40,13)] if n<=last)
    labs.append(dict(id=number,title=title,domain=domain))
annual=[]
for i,part in enumerate(section(8).split('## ')[1:]):
    title=part.splitlines()[0].split(' — ')[1]
    hours=int(re.search(r'Allocation: (\d+)',part)[1])
    steps=re.split('Week [0-9]:',part)[1:] or [part]
    groups=[items(step) for step in steps]
    dates=[]
    for day in range(1,32):
        try:d=datetime.date(2027,i+1,day)
        except ValueError:break
        if d.weekday() in [0,2,4,5]:dates.append(str(d))
    annual.append(dict(title=title,hours=hours,groups=groups,studyDays=dates,domain=[1,2,5,8,6,9,12,13,19,9,15,5][i]))
write("syllabus",dict(annual=annual,labs=labs))
codes="cka ckad cks clf saa cloudops dev professional tf vault rhcsa rhce ex280 actions foundations pca cgoa kcna kcsa finops azure gcp".split()
refs={m['id'] for d in domains for m in d['modules']}|{l['id'] for l in labs}
matrix=[]
for cert,part in zip(codes,section(13).split('## ')[1:],strict=True):
    for title,bullets in re.findall(r'^([^\n]+):\n+((?:- [^\n]+\n)+)',part,re.M):
        links=[]
        for line in items(bullets):
            for code,start,stop in re.findall(r'([A-Z0-9]+)-(\d+)(?: to [A-Z0-9]+-(\d+))?',line):
                links.extend(f'{code}-{i:0{len(start)}}' for i in range(int(start),int(stop or start)+1))
        missing=set(links)-refs
        if missing:print("Review",title,missing)
        matrix.append(dict(cert=cert,title=title,links=sorted(set(links)&refs),notes=items(bullets)))
write('alignment',matrix)
print(len(domains),len(refs),len(matrix),sum(m['hours'] for m in annual))
