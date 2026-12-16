def L(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    c=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
def cr(a,b):
    la,lb=sorted([L(a),L(b)],reverse=True); return (la+0.05)/(lb+0.05)
P=dict(grass='#BFE0A0',trail='#7A4A1E',bud='#E0457B',budline='#3A0F22',petal='#FFFFFF',ink='#3A0F22',
 center='#F2B705',red='#D3212C',black='#1B1B1B',wilt='#8A8170',btn='#FFF4D6',btnline='#4A2F12',
 reset='#46523F',sun='#FFC21A',sunline='#6B3A12',card='#EAF5D9')
pairs=[('trail','grass'),('bud','trail'),('bud','grass'),('budline','trail'),('petal','trail'),('ink','petal'),('ink','trail'),
('red','grass'),('red','trail'),('black','red'),('black','trail'),('wilt','trail'),('wilt','grass'),('btnline','grass'),('btnline','btn'),
('reset','grass'),('sun','card'),('sunline','card'),('sunline','grass'),('btnline','card'),('trail','card'),('bud','card')]
for a,b in pairs: print(f"{a:8} on {b:6} {cr(P[a],P[b]):.2f}")
print('---')
P.update(sand='#F6EBC8', bud='#C8235F', wilt='#7D7466', hand='#FFFFFF', handline='#2B1B0E')
for a,b in [('sand','trail'),('sand','grass'),('bud','sand'),('red','sand'),('black','sand'),('wilt','sand'),('trail','sand'),('ink','sand'),('petal','sand'),('handline','sand'),('handline','grass'),('bud','card'),('red','grass')]:
    print(f"{a:8} on {b:6} {cr(P[a],P[b]):.2f}")
