import math
def pentalfa(r=1):
    tips=[(r*math.cos(math.radians(90+72*k)), -r*math.sin(math.radians(90+72*k))) for k in range(5)]
    ri=r*math.cos(math.radians(72))/math.cos(math.radians(36))
    cr=[(ri*math.cos(math.radians(270+72*k)), -ri*math.sin(math.radians(270+72*k))) for k in range(5)]
    return tips+cr
def need(pts):
    worst=min(max(abs(a[0]-b[0]),abs(a[1]-b[1])) for i,a in enumerate(pts) for b in pts[i+1:])
    return 80/worst
p=pentalfa()
print("min r, square boxes, upright:", need(p))
print("min r, euclid 80:", 80/min(math.dist(a,b) for i,a in enumerate(p) for b in p[i+1:]))
print("rot  r_sq  boxH  boxW")
for rot in range(0,72,4):
    c,s_=math.cos(math.radians(rot)),math.sin(math.radians(rot))
    pr=[(x*c-y*s_, x*s_+y*c) for x,y in p]
    r=need(pr); xs=[q[0] for q in pr]; ys=[q[1] for q in pr]
    print(rot, round(r), round((max(ys)-min(ys))*r+80), round((max(xs)-min(xs))*r+80))
# circular targets at 960x470: r from height
r=(470-80-16)/1.809; print("circle r at 470:", r, "closest", 0.449*r)
r=(600-80-16)/1.902; print("portrait r at width 600:", r, "closest", 0.449*r)
