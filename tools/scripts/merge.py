import json,glob,os,sys
W=sys.argv[1]; OUT=sys.argv[2]
items=json.load(open(f'{W}/strings.json'))
idx={s:i for i,s in enumerate(items)}
tr={}
for f in glob.glob(f'{W}/out/t*.json'): tr.update(json.load(open(f)))
miss=[0]
def t(s):
    i=idx.get(s)
    if i is None: return s
    v=tr.get(str(i))
    if v is None: miss[0]+=1; return s
    return v
def walk(o):
    if isinstance(o,dict): return {k:walk(v) for k,v in o.items()}
    if isinstance(o,str): return t(o)
    return o
def keys(o,p=''):
    if isinstance(o,dict):
        r=set()
        for k,v in o.items(): r|=keys(v,p+'/'+k)
        return r
    return {p}
for f in sorted(glob.glob(f'{W}/en/*.json')):
    name=os.path.basename(f)[:-5]; ed,part=name.rsplit('_',1)
    en=json.load(open(f)); th=walk(en)
    d=f'{OUT}/{ed}/{part}/locale'; os.makedirs(d,exist_ok=True)
    json.dump(th,open(f'{d}/th.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
    back=json.load(open(f'{d}/th.json',encoding='utf-8'))
    assert keys(back)==keys(en), name
    print(name,'ok')
print('fallback-to-English (auto_keep etc):',miss[0])
