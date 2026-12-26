"""Compile only the study taxonomy and aggregate inventory, never the private profile."""
from pathlib import Path
import json, re, sys
root=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]).read_text(encoding='utf-8-sig')
inventory={s.strip():int(n) for s,n in re.findall(r'^\| ([^|]+) \| (\d+) \| [\d.]+ \|',source,re.M)}
ids='pol modern geo env eco society gov art sci ir security disaster world ethics o1 o2 csat essay en kn ca interview'.split()
hours=[50,35,45,30,50,25,15,35,25,20,15,8,15,35,105,75,44,12,0,0,66,0]
subjects=[]
for i,block in enumerate(source.split('### ')[1:19]):
    heading,body=block.strip().split('\n',1)
    name,papers=heading.rstrip(')').split(' (')
    body,_,resources=body.partition('. Resources: ')
    body=body.split('. Cross-map')[0].split('. Practice-led')[0].split('. No fabricated')[0]
    modules={}
    for m in body.rstrip('.').split('; '):
        if ': ' not in m: m=('Practice' if i==17 else 'Judgement')+': '+m
        k,v=m.split(': ',1)
        modules[k]=re.split(r', (?![^()]*\))',v)
    subjects.append(dict(name=name,papers=papers.split(' ')[0].split(','),modules=modules,resources=resources or 'Official papers and mentor feedback',classes=inventory[name]))
subjects[4]['modules']['Agriculture']+=['farm storage and transport','technology missions']
subjects[4]['modules']['Industry']+=['ports and roads','airports and railways']
subjects[0]['modules']['Union executive']+=['ministries and departments']
subjects[0]['modules']['Judiciary']+=['dispute resolution institutions']
subjects[13]['modules']['Public administration ethics']+=['private sector dilemmas']
for name,paper,leaves in [
 ('English','B','Comprehension,Precis,Usage and vocabulary,Grammar,Short essay'),
 ('Kannada','A','Comprehension,Precis,Usage and vocabulary,Short essay,Kannada to English,English to Kannada'),
 ('Current affairs','P,M1,M2,M3,M4,O2,E','National issues,International issues,Static syllabus links,Monthly consolidation'),
 ('Personality test','PT','DAF education,Work,Home region,Hobbies,Public service motivation,Balanced discussion,Communication,Mock feedback')]:
    subjects.append(dict(name=name,papers=paper.split(','),modules={name:leaves.split(',')},classes=0,resources='Indian Express' if paper.startswith('P,') else 'Official papers and owned resources'))
assert sum(s['classes'] for s in subjects)==566 and len(subjects)==22
for i,s in enumerate(subjects):
    s.update(id=ids[i],hours=hours[i])
(root/'mission-seed.js').write_text('const missionSeed = '+json.dumps(subjects,ensure_ascii=False,indent=2)+';\nif(typeof module!=="undefined")module.exports=missionSeed;\n',encoding='utf8')
