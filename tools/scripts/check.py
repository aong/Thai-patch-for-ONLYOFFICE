import json,sys,re,collections,glob
W=sys.argv[1]
items=json.load(open(f'{W}/strings.json'))
PH=re.compile(r'%\d+|%[sd]|\{\{?[\w.]*\}?\}|<[^>]*>|&[a-z#0-9]+;|\$\d+|\\n|\n|\[\w+\]')
def ph(s): return collections.Counter(PH.findall(s))
files=sys.argv[2:] or sorted(glob.glob(f'{W}/out/t*.json'))
bad=0
for f in files:
    d=json.load(open(f))
    b=f.split('/')[-1].replace('t','b').replace('.json','.txt')
    ids=[int(l.split('\t')[0]) for l in open(f'{W}/batches/{b}')]
    miss=[i for i in ids if str(i) not in d]
    if miss: print(f,'MISSING',miss);bad+=1
    for k,v in d.items():
        if k in ("4123",): continue
        e=items[int(k)]
        if ph(e)!=ph(v): print(f,k,'PH',repr(e),'=>',repr(v));bad+=1
print('ok' if not bad else f'{bad} issues', len(files),'files')
