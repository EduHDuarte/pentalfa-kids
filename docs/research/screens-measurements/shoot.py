import sys, os, json, math
from playwright.sync_api import sync_playwright
S=sys.argv[1]; only=sys.argv[2] if len(sys.argv)>2 else ''
root=os.path.abspath('specs/3-screens')
VPS=[(960,600),(600,960),(960,470),(600,830)]
S01=['choice','choice-marked','choice-all-marked','mark-appearing','mark-appearing-again','resetting']
S02=['play-empty','play-origin-first','play-origin','play-under-way','play-under-way-1','play-origin-1','placing-1','play-stuck','play-stuck-later','play-stuck-8','moving','moving-1','moving-win','play-celebration','not-here','not-here-origin','hint-move','hint-move-empty','hint-destination','hint-cancel','hint-undo','hint-undo-stuck']+['board-%d'%i for i in range(1,9)]
RM02=['play-stuck-later','moving','play-stuck','hint-move','hint-undo-stuck','play-celebration','not-here']
RM01=['mark-appearing']
jobs=[('S-01-level-choice',s,False) for s in S01]+[('S-02-level',s,False) for s in S02]+[('S-02-level',s,True) for s in RM02]+[('S-01-level-choice',s,True) for s in RM01]
os.makedirs(S+'/shots',exist_ok=True); geoms={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    for w,h in VPS:
        pg=b.new_page(viewport={'width':w,'height':h})
        for f,s,rm in jobs:
            if only and only not in s: continue
            url=f'file://{root}/{f}.html#s={s}'+('&rm=1' if rm else '')
            pg.goto('about:blank'); pg.goto(url); pg.wait_for_timeout(50)
            name=f"{f[:4]}_{s}{'_rm' if rm else ''}_{w}x{h}"
            pg.screenshot(path=f'{S}/shots/{name}.png')
            geoms[name]=pg.evaluate('window.__geom')
        pg.close()
    b.close()
json.dump(geoms,open(S+'/geoms.json','w'))
print(len(geoms),'shots')
