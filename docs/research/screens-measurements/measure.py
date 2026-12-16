import json, math, sys
G=json.load(open(sys.argv[1]))
def rdist(p,r):
    x,y,w,h=r; dx=max(x-p[0],0,p[0]-(x+w)); dy=max(y-p[1],0,p[1]-(y+h)); return math.hypot(dx,dy)
def ov(a,b): return a[0]<b[0]+b[2] and b[0]<a[0]+a[2] and a[1]<b[1]+b[3] and b[1]<a[1]+a[3]
worst={}
for name,g in G.items():
    w,h=map(int,name.rsplit('_',1)[1].split('x')); bad=[]
    if name.startswith('S-02'):
        P=g['points']; cap=g['cap']; ctr=g['controls']
        md=min(math.dist(a,b) for i,a in enumerate(P) for b in P[i+1:])
        if md<80: bad.append(f'points {md:.1f} apart')
        for p in P:
            if p[0]<40 or p[1]<40 or p[0]>w-40 or p[1]>h-40: bad.append(f'80px circle off-screen at {p}')
            for r in ctr:
                d=rdist(p,r)
                if d<cap: bad.append(f'point target (cap {cap}) meets control at {d:.1f}')
        cd=min([rdist(p,r) for p in P for r in ctr] or [999])
        for i,a in enumerate(ctr):
            if a[2]<80 or a[3]<80: bad.append('small control')
            for b in ctr[i+1:]:
                if ov(a,b): bad.append('controls overlap')
        key=name.split('_')[0]+'_'+name.rsplit('_',1)[1]
        worst.setdefault(name.rsplit('_',1)[1],[]).append((md,cd,name))
    else:
        R=g['cards']+[g['reset']]
        for i,a in enumerate(R):
            if a[2]<80 or a[3]<80: bad.append('small')
            for b in R[i+1:]:
                if ov(a,b): bad.append('overlap')
        worst.setdefault('S01 '+name.rsplit('_',1)[1],[]).append((min(r[2] for r in g['cards']),min(r[3] for r in g['cards']),name))
    if bad: print(name, sorted(set(bad))[:4])
for k,v in worst.items():
    if k.startswith('S01'): print(k,'min card w,h',round(min(x[0] for x in v)),round(min(x[1] for x in v)))
    else: m=min(v); c=min(v,key=lambda x:x[1]); print(k,'closest points',round(m[0],1),m[2],'| closest point-control',round(c[1],1),c[2])
