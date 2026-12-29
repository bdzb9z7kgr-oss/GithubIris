"""Đọc noi-dung/*.txt, thêm pinyin, ghi data/bai-hoc.json và data/net/<bài>.json (nét chữ)."""
import json,re,sys,os,glob
from pypinyin import pinyin,Style,load_phrases_dict
D=os.path.dirname(os.path.abspath(__file__))
FIX={}
for l in open(f'{D}/noi-dung/pinyin-sua.txt',encoding='utf8'):
    if l.strip() and l[0]!='#':
        k,v=l.strip().split('=');v=v.split();assert len(k)==len(v),l;FIX[k]=v
KEYS=sorted(FIX,key=len,reverse=True)
load_phrases_dict({k:[[s] for s in v] for k,v in FIX.items()})
han=lambda c:'\u4e00'<=c<='\u9fff'
def syl(t):
    """[[chữ,pinyin],...] từng chữ một"""
    out=[None]*len(t);i=0
    raw=[];
    for m in re.finditer(r'[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+',t):
        s=m.group()
        raw+= [p[0] for p in pinyin(s,style=Style.TONE)] if han(s[0]) else ['']*len(s)
    assert len(raw)==len(t),t
    for i,c in enumerate(t):
        if c=='一': raw[i]='yī'
        elif c=='不' and raw[i]!='bu': raw[i]='bù'
        elif c=='得' and t[i-1:i+1] not in('取得','两得','所得') and t[max(0,i-1):i+2]!='不得不': raw[i]='de'
        elif c=='儿' and t[i-1:i+1]!='女儿' and t[i:i+2]!='儿子': raw[i]='r'
    i=0
    while i<len(t):
        for k in KEYS:
            if t.startswith(k,i):
                raw[i:i+len(k)]=FIX[k];i+=len(k);break
        else:i+=1
    return raw
VOW='aāáǎàeēéěèoōóǒò'
def word(t):
    o=''
    for c,p in zip(t,syl(t)):
        if c=='儿' and p=='r': o+='r';continue
        if not p: o+=' ' if c in ' …' and o[-1:]!=' ' else ''; continue
        o+=("'" if o and o[-1:]!=' ' and p[0] in VOW else '')+p
    return o.strip()
LV=[('1','hsk1'),('2','hsk2'),('3','hsk3'),('4','hsk4'),('5','hsk5'),('6','hsk6'),('7–9','hsk7')]
L=[]
RIENG={('hsk4-15','数'):'shǔ',('hsk4-15','只'):'zhī',('hsk3-1','还'):'huán',('hsk2-1','长'):'cháng',('hsk1-14','过'):'guo',('hsk2-5','要……了'):'yào … le',('hsk2-8','是……的'):'shì … de',('hsk3-9','一边……一边……'):'yībiān … yībiān …'}
def pair(x):
    a,b=x.split('=',1);return a.strip(),b.strip()
for lv,(name,f) in enumerate(LV,1):
    n=0
    for ln in open(f'{D}/noi-dung/{f}.txt',encoding='utf8'):
        ln=ln.rstrip('\n')
        if not ln:continue
        if ln[0]=='@':
            n+=1;z,v=ln[1:].split('|');les=dict(id=f'{f}-{n}',lv=lv,n=n,zh=z,py=syl(z),vi=v,w=[],g=[],d=[]);L.append(les)
        elif ln[:2]=='w:':
            for x in ln[2:].split(';'):
                a,b=pair(x);les['w'].append([a,RIENG.get((les['id'],a)) or word(a),b])
        elif ln[:2]=='g:':
            t,e,*ex=ln[2:].split('|');les['g'].append(dict(t=t,e=e,x=[[a,syl(a),b] for a,b in map(pair,ex)]))
        elif ln[:2]=='d:':
            a,b=pair(ln[4:]);les['d'].append([ln[2],a,syl(a),b])
        else: sys.exit('dòng lạ: '+ln)
os.makedirs(f'{D}/data/net',exist_ok=True)
with open(f'{D}/data/bai-hoc.json','w',encoding='utf8') as o:
    o.write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L)+'\n]\n')
H=sys.argv[1] if len(sys.argv)>1 else None
if H:
    for x in L:
        cs=list(dict.fromkeys(c for w in x['w'] for c in w[0] if han(c)))
        d=[{'c':c,**{k:v for k,v in json.load(open(f'{H}/{c}.json')).items() if k in('strokes','medians')}} for c in cs]
        with open(f"{D}/data/net/{x['id']}.json",'w',encoding='utf8') as o:
            o.write('[\n'+',\n'.join(json.dumps(y,ensure_ascii=False,separators=(',',':')) for y in d)+'\n]\n')
for lv in range(1,8):
    y=[x for x in L if x['lv']==lv];print(LV[lv-1][0],len(y),'bài',len({w[0] for x in y for w in x['w']}),'từ')
seen={}
for x in L:
    for w in x['w']: seen.setdefault(w[0],[]).append(x['id'])
print('trùng',{k:v for k,v in seen.items() if len(v)>1})
