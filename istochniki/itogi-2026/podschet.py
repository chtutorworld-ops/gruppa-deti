import json,glob,os,re,collections,datetime
def kid(n):
    n=(n or '').lower()
    if 'радм' in n or 'радом' in n or 'radmir' in n or 'размер' in n: return 'Радмир'
    if 'султ' in n: return 'Султан'
    if 'вова' in n or 'владимир' in n: return 'Вова'
    if 'афин' in n or 'afina' in n: return 'Афина'
    if 'сём' in n or 'сем' in n: return 'Семён'
    return None
K=collections.defaultdict(lambda: collections.defaultdict(int))
hws=collections.defaultdict(set); hours=collections.defaultdict(list); perfect=collections.defaultdict(list)
for f in sorted(glob.glob('/tmp/itogi/data/*.json')):
    hw=os.path.basename(f)[:-5]; d=json.load(open(f))
    for s in d.get('subs',[]):
        k=kid(s.get('name')); 
        if not k: continue
        parts=s.get('parts') or {}
        done=0
        for pk,p in parts.items():
            if not isinstance(p,dict): continue
            done+=1
            a=p.get('ans')
            if isinstance(a,list): K[k]['answers']+=len(a)
            if isinstance(p.get('score'),(int,float)) and p.get('of'):
                K[k]['scored']+=1; K[k]['score']+=p['score']; K[k]['of']+=p['of']
                if p['score']>=p['of']: K[k]['perfect']+=1; perfect[k].append(hw+':'+pk)
            ts=p.get('ts')
            if ts: hours[k].append(ts)
        if done: hws[k].add(hw); K[k]['parts']+=done
    for key in (d.get('aud') or {}):
        pass
for k in K:
    dz=sorted(h for h in hws[k] if h.startswith('dz')); u=sorted(h for h in hws[k] if h.startswith('u'))
    tz=datetime.timezone(datetime.timedelta(hours=3))
    t=[datetime.datetime.fromtimestamp(x/1000,tz) for x in hours[k]]
    late=max(t,key=lambda x:(x.hour-5)%24) if t else None
    days=len(set(x.date() for x in t))
    print(k,dict(K[k]),'DZ',len(dz),dz,'U',len(u),u,'other',sorted(hws[k]-set(dz)-set(u)),'days',days,'latest',late, 'first',min(t) if t else None)
rec=collections.Counter()
for f in glob.glob('/tmp/itogi/data/*.json'):
    d=json.load(open(f)); m={s['sid']:kid(s.get('name')) for s in d.get('subs',[])}
    for sid,items in (d.get('aud') or {}).items():
        if m.get(sid): rec[m[sid]]+=len(items)
print('REC',rec)
out={}
for k in K:
    out[k]={'dz':len([h for h in hws[k] if h.startswith('dz')]),'uroki':len([h for h in hws[k] if h.startswith('u')]),
      'otvety':K[k]['answers'],'bez':K[k]['perfect'],'golos':rec[k],'zadaniy':K[k]['parts'],
      'dni':len(set(datetime.datetime.fromtimestamp(x/1000,datetime.timezone(datetime.timedelta(hours=3))).date() for x in hours[k])),
      'povtor':len([h for h in hws[k] if h.startswith('pv')])}
tot={x:sum(out[k][x] for k in out) for x in ('otvety','bez','golos','zadaniy')}
json.dump({'deti':out,'vse':tot},open('/home/user/gruppa-deti/istochniki/itogi-2026/dannye.json','w'),ensure_ascii=False,indent=1)
print(out,tot)
