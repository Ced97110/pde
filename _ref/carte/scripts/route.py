import pyarrow.parquet as pq,math,heapq,collections,json
exec(open('g.py').read())
SPD={"motorway":90,"trunk":75,"primary":55,"secondary":50,"tertiary":40,"unclassified":30,"residential":25,"service":15,"living_street":10}
def dist(a,b):
    return math.hypot((a[1]-b[1])*110700,(a[0]-b[0])*106900)
G=collections.defaultdict(list);W=collections.defaultdict(list);INFO={}
for s in pq.read_table("seg.parquet").to_pylist():
    if s["subtype"]!="road": continue
    c=s["class"];P=[(round(x,7),round(y,7)) for x,y in pts(s["geometry"])]
    fwd=bwd=True;closed=False
    for r in s.get("access_restrictions") or []:
        w=r.get("when") or {}
        if r.get("access_type")=="denied" and r.get("between") is None:
            if set(k for k,v in w.items() if v)=={"heading"}:
                if w["heading"]=="backward": bwd=False
                else: fwd=False
    nm=(s.get("names") or {}).get("primary")
    refs=tuple(sorted({r.get("ref") for r in (s.get("routes") or []) if r.get("ref")}))
    for a,b in zip(P,P[1:]):
        l=dist(a,b);INFO[a,b]=INFO[b,a]=(nm,refs,c)
        if c in SPD:
            t=l/(SPD[c]/3.6)
            if fwd: G[a].append((b,t,l))
            if bwd: G[b].append((a,t,l))
        if c not in("motorway","trunk"):
            W[a].append((b,l/1.25,l));W[b].append((a,l/1.25,l))
def dij(g,src):
    D={src:0};prev={};h=[(0,src)]
    while h:
        d,u=heapq.heappop(h)
        if d>D[u]: continue
        for v,t,l in g.get(u,[]):
            if d+t<D.get(v,1e18): D[v]=d+t;prev[v]=u;heapq.heappush(h,(d+t,v))
    return D,prev
def near(cands,lat,lon): return min(cands,key=lambda p:dist(p,(lon,lat)))
def path(prev,s,t):
    P=[t]
    while P[-1]!=s: P.append(prev[P[-1]])
    return P[::-1]
def simp(P,tol=30):
    if len(P)<3: return P
    a,b=P[0],P[-1]
    ax,ay=a[0]*106900,a[1]*110700;bx,by=b[0]*106900,b[1]*110700
    L=(bx-ax)**2+(by-ay)**2
    def d(p):
        x,y=p[0]*106900,p[1]*110700
        t=max(0,min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L)) if L else 0
        return math.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))
    i=max(range(1,len(P)-1),key=lambda i:d(P[i]))
    if d(P[i])<=tol: return [a,b]
    return simp(P[:i+1],tol)[:-1]+simp(P[i:],tol)
def dense(P,m=500):
    out=[P[0]]
    for a,b in zip(P,P[1:]):
        k=max(1,math.ceil(dist(a,b)/m))
        out+=[(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(1,k+1)]
    return out
import sys;sys.setrecursionlimit(20000)
def route(mode,start,end):
    g=G if mode=="drive" else W
    # plus grande composante atteignable depuis la maison
    s=near(g.keys(),*start);D,prev=dij(g,s)
    if mode=="drive":
        rev=collections.defaultdict(list)
        for u in g:
            for v,t,l in g[u]: rev[v].append((u,t,l))
        ok=set(D)&set(dij(rev,s)[0])
    else: ok=set(D)
    t=near(ok,*end);P=path(prev,s,t)
    km=sum(dist(a,b) for a,b in zip(P,P[1:]))/1000
    roads=[]
    for a,b in zip(P,P[1:]):
        nm,refs,c=INFO[a,b];lab="/".join(refs) if refs else nm
        if lab:
            if roads and roads[-1][0]==lab: roads[-1][1]+=dist(a,b)
            else: roads.append([lab,dist(a,b)])
    agg=[]
    for lab,l in roads:
        if l>800:
            if agg and agg[-1][0]==lab: agg[-1][1]+=l
            else: agg.append([lab,l])
    return {"km":round(km,1),"min_calc":round(D[t]/60),"snap_depart_m":round(dist(s,(start[1],start[0]))),"snap_arrivee_m":round(dist(t,(end[1],end[0]))),
            "voies":[f"{a} ({b/1000:.1f} km)" for a,b in agg],"points":[[round(y,5),round(x,5)] for x,y in dense(simp(P))]}
