import gzip, json, sys, collections, datetime
path=sys.argv[1]; win=int(sys.argv[2]) if len(sys.argv)>2 else 15
reqs=collections.Counter(); dur=collections.defaultdict(list); err=collections.defaultdict(lambda:[0,0]); t0=None
import re
def ts(s):
    m=re.match(r'(.*T\d\d:\d\d:\d\d)(?:\.(\d+))?([+-]\d\d:\d\d|Z)$',s)
    base=datetime.datetime.fromisoformat(m.group(1)+(m.group(3).replace('Z','+00:00')))
    return base.timestamp()+float('0.'+(m.group(2) or '0'))
for line in gzip.open(path,'rt'):
    o=json.loads(line)
    if o.get('type')!='Point': continue
    m=o['metric']; d=o['data']; tg=d['tags']; t=ts(d['time'])
    if t0 is None: t0=t
    b=int((t-t0)//win)
    if m=='http_reqs': reqs[b]+=1
    elif m=='http_req_duration' and tg.get('endpoint') in ('products_list','products_search'): dur[(b,tg['endpoint'])].append(d['value'])
    elif m=='app_errors' and tg.get('endpoint') in ('order_create','orders_list'): e=err[(b,tg['endpoint'])]; e[0]+=d['value']; e[1]+=1
avg=lambda l: sum(l)/len(l) if l else float('nan')
print(f"| Janela (s) | req/s | GET /products média (ms) | GET /search/products média (ms) | POST /orders erros | GET /orders erros |")
print("|---|---:|---:|---:|---:|---:|")
for b in sorted(reqs):
    pe=err[(b,'order_create')]; ol=err[(b,'orders_list')]
    f=lambda e: f"{e[0]/e[1]*100:.0f}% ({e[0]}/{e[1]})" if e[1] else "-"
    print(f"| {b*win}–{(b+1)*win} | {reqs[b]/win:.1f} | {avg(dur[(b,'products_list')]):.0f} | {avg(dur[(b,'products_search')]):.0f} | {f(pe)} | {f(ol)} |")
