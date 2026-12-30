import math
from shapely.geometry import LineString, Polygon, box, Point
from shapely.ops import unary_union
from shapely import affinity
OUT='/home/user/pde/_ref/logo/'

# ---------- letters drawn here (centre lines buffered into closed outlines), no font ----------
def arc(cx,cy,rx,ry,a0,a1,n=48):
    return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def stroke(pts,s,cap='flat'):
    return LineString(pts).buffer(s/2,cap_style=cap,join_style='mitre',mitre_limit=6,quad_segs=16)
WIDTH={'L':.52,'E':.55,'S':.60,'A':.84,'U':.72,'X':.74,'B':.62}
def glyph(c,H,s):
    w=WIDTH[c]*H; h=s/2
    P=[]
    if c=='L': P=[box(0,0,s,H),box(0,H-s,w,H)]
    elif c=='E': P=[box(0,0,s,H),box(0,0,w,s),box(0,H-s,w,H),box(0,H*.48-h,w*.90,H*.48+h)]
    elif c=='U':
        r=w/2-h; cy=H-h-r
        P=[stroke([(h,-s)]+arc(w/2,cy,r,r,180,0)+[(w-h,-s)],s)]
    elif c=='S':
        rx=w/2-h; ry=(H-s)/4
        top=arc(w/2,h+ry,rx,ry,-20,-270)        # from upper right, over the top, to the waist
        bot=arc(w/2,H-h-ry,rx,ry,-90,160)
        P=[stroke(top+bot[1:],s)]
    elif c=='A':
        # sharp apex, legs cut flat on the baseline
        l=Polygon([(0,H),(w/2-s*.35,0),(w/2+s*.35,0),(w,H),(w-s*1.12,H),(w/2,s*1.75),(s*1.12,H)])
        yb=H*.68
        bar=box(0,yb-h,w,yb+h).intersection(Polygon([(0,H),(w/2,0),(w,H)]))
        P=[l,bar]
    elif c=='X':
        d=s*1.14
        P=[Polygon([(0,0),(d,0),(w,H),(w-d,H)]),Polygon([(w-d,0),(w,0),(d,H),(0,H)])]
    elif c=='B':
        r1=(H*.47)/2; yb=H*.47-h
        r2=(H-yb)/2 - h/2
        w1=w*.93
        top=stroke([(h,h),(w1-h-(yb-h)/2,h)]+arc(w1-h-(yb-h)/2,(h+yb)/2,(yb-h)/2,(yb-h)/2,-90,90)+[(h,yb)],s)
        ry=(H-h-yb)/2
        bot=stroke([(h,yb),(w-h-ry,yb)]+arc(w-h-ry,yb+ry,ry,ry,-90,90)+[(h,H-h)],s)
        P=[box(0,0,s,H),top,bot]
    return unary_union(P).intersection(box(-s,0,w+s,H)), w

# optical pair corrections, in cap heights
KERN={'LE':-.05,'EA':-.06,'AU':-.04,'UX':-.02,'LA':-.1}
def word(t,H,s,track):
    x=0; out=[]
    for i,c in enumerate(t):
        g,w=glyph(c,H,s)
        out.append(affinity.translate(g,x,0))
        x+=w
        if i<len(t)-1:
            pair=t[i:i+2]
            # round sides (S, B bowls) sit a touch closer
            adj=KERN.get(pair,0)-(0.015 if t[i] in 'SB' or t[i+1]=='S' else 0)
            x+=(track+adj)*H
    return unary_union(out), x
def words(line,H,s,track,space=.62):
    parts=line.split(' '); x=0; out=[]
    for p in parts:
        g,w=word(p,H,s,track); out.append(affinity.translate(g,x,0)); x+=w+space*H
    return unary_union(out), x-space*H
def place(g,x,y): return affinity.translate(g,x,y)

# ---------- export ----------
def d_of(g):
    polys=[g] if g.geom_type=='Polygon' else [p for p in g.geoms if p.geom_type=='Polygon']
    d=''
    for p in polys:
        if p.area<1: continue
        for ring in [p.exterior,*p.interiors]:
            c=list(ring.simplify(.15).coords)[:-1]
            d+='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in c)+'Z'
    return d
def svg(name,vb,layers,label='Les Eaux Bleues'):
    body=''.join(f'\n  <path fill="{col}" d="{d_of(g)}"/>' for g,col in layers)
    open(OUT+name,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{label}">\n  <title>{label}</title>{body}\n</svg>\n')

INK='#062A2C'; NIGHT='#0B3A3D'; WHITE='#FFFFFF'; MINT='#8AD6D1'

# ================= 1 : the reef and the still lagoon =================
def mark1(R):
    disc=Point(R,R).buffer(R,quad_segs=64)
    k=R/200
    # rough open sea (two swell lines), the reef (one straight white line), then dead flat water
    def swell(y0,h=17,n=80):
        return [((-20+440*i/n)*k, (y0-h*math.cos(2*math.pi*((-20+440*i/n)-200)/128))*k) for i in range(n*1+1)]
    w1=swell(92); w2=[(x,y+22*k) for x,y in w1]
    reef=190*k
    top=Polygon([(-20,-200*k)]+w1+[(w1[-1][0],-200*k)])
    mid=Polygon(w2+[(w2[-1][0],reef),(w2[0][0],reef)])
    sea=unary_union([top,mid]).intersection(disc)
    flat=(reef/k+22)*k
    def still(y0,sag,n=80):     # smooth arc of the beach
        return [(-20+(2*R+40)*i/n, y0+sag*math.sin(math.pi*i/n)) for i in range(n+1)]
    beach=still(292*k,34*k)
    lagoon=Polygon([(-20,flat),(2*R+20,flat)]+beach[::-1]).intersection(disc)
    sand=Polygon([(x,y+18*k) for x,y in beach]+[(2*R+20,3*R),(-20,3*R)]).intersection(disc)
    return sea,lagoon,sand
def concept1():
    R=200; H=104; s=21; gapL=40
    sea,lag,sand=mark1(R)
    tx=2*R+66; y0=(400-(3*H+2*gapL))/2
    lines=[]; wmax=0
    for i,t in enumerate(['LES','EAUX','BLEUES']):
        g,w=word(t,H,s,.23); wmax=max(wmax,w); lines.append(place(g,tx,y0+i*(H+gapL)))
    txt=unary_union(lines); W=tx+wmax
    vb=f'-20 -20 {W+40:.0f} 440'
    for suf,c in (('',('#0B567A','#14A3A8','#E9D3A6',INK)),('-dark',('#3C9BCB',MINT,'#E9D3A6',WHITE))):
        svg(f'concept-1{suf}.svg',vb,[(sea,c[0]),(lag,c[1]),(sand,c[2]),(txt,c[3])])
    svg('concept-1-mark.svg','-8 -8 416 416',[(sea,'#0B567A'),(lag,'#14A3A8'),(sand,'#E9D3A6')])
    svg('concept-1-mark-dark.svg','-8 -8 416 416',[(sea,'#3C9BCB'),(lag,MINT),(sand,'#E9D3A6')])

def concept1_small():
    R=200
    disc=Point(R,R).buffer(R,quad_segs=64)
    n=120
    w=[(-20+440*i/n, 118-30*math.cos(2*math.pi*(-20+440*i/n-200)/190)) for i in range(n+1)]
    line=LineString(w).buffer(19,cap_style='flat',quad_segs=16)
    reef=box(-20,212,420,250)
    top=box(-20,-20,420,231).difference(line).difference(reef).intersection(disc)
    low=box(-20,250,420,420).intersection(disc)
    for suf,c in (('',('#0B567A','#14A3A8')),('-dark',('#3C9BCB',MINT))):
        svg(f'concept-1-favicon{suf}.svg','0 0 400 400',[(top,c[0]),(low,c[1])])
concept1_small()

# ================= 2 : the waterline (letters half in clear water) =================
def waterline(x0,x1,y,amp,n=240,waves=3):
    return [(x0+(x1-x0)*i/n, y+amp*math.sin(2*math.pi*waves*i/n)) for i in range(n+1)]
def split(letters,x0,x1,y,bottom,shift,amp,gap):
    wl=waterline(x0,x1,y,amp)
    water=Polygon(wl+[(x1,bottom),(x0,bottom)])
    above=letters.difference(Polygon([(a,b-gap) for a,b in wl]+[(x1+400,bottom+400),(x0-400,bottom+400)]))
    below=affinity.translate(letters,shift,0).intersection(water)
    def clean(g): return unary_union([p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.area>150])
    below=clean(below)
    return water.difference(below), clean(above), below
def concept2():
    H=188; s=25
    def line(t,y,track=.21,H=H,s=s):
        g,w=word(t,H,s,track); return place(g,500-w/2,y),w
    a,_=line('LES',90); b,_=line('EAUX',348); c,wc=line('BLEUES',606,.19)
    water,above,below=split(c,0,1000,606+H*.66,985,14,7,0)
    top=unary_union([a,b,above])
    print('concept2 BLEUES width',wc)
    for suf,(ink,wat,under) in (('',(INK,'#0E8C96',WHITE)),('-dark',(WHITE,MINT,NIGHT))):
        svg(f'concept-2{suf}.svg','-15 0 1030 1030',[(top,ink),(water,wat),(below,under)])
    # small mark: one B standing in the water
    g,w=glyph('B',600,112)
    g=place(g,500-w/2-22,190)
    water,above,below=split(g,0,1000,600,1000,62,20,0)
    for suf,(ink,wat,under) in (('',(INK,'#0E8C96',WHITE)),('-dark',(WHITE,MINT,NIGHT))):
        svg(f'concept-2-mark{suf}.svg','0 0 1000 1000',[(above,ink),(water,wat),(below,under)])

# ================= 3 : the evening mirror (Basse-Terre ridge in the lagoon) =================
def mark3():
    base=350
    ridge=[(40,base),(130,318),(190,290),(232,300),(318,222),(372,246),(430,168),(462,150),(486,166),(508,146),(540,152),(622,244),(668,228),(742,292),(806,280),(880,322),(960,base)]
    mount=Polygon(ridge)
    sun=Point(700,226).buffer(122,quad_segs=48).intersection(box(0,0,1000,base)).difference(mount.buffer(20,join_style='mitre'))
    refl=affinity.scale(mount,1,-.92,origin=(0,base))
    sunr=affinity.scale(Point(700,226).buffer(122,quad_segs=48),1,-.92,origin=(0,base))
    bars=[]; sbars=[]
    y=base+16
    for i,(th,gp) in enumerate([(46,18),(38,22),(30,26),(24,0)]):
        band=box(-100,y,1100,y+th)
        ym=y+th/2
        cut=refl.intersection(LineString([(-100,ym),(1100,ym)]))
        segs=[cut] if cut.geom_type=='LineString' else list(cut.geoms)
        xs=[c[0] for q in segs if not q.is_empty for c in q.coords]
        if xs:
            xa,xb=min(xs),max(xs)
            pad=[0,18,40,66][i]
            bars.append((i,box(xa-pad*.2,y,xb+pad*.2,y+th)))
        y+=th+gp
    return mount,sun,bars
def concept3():
    mount,sun,bars=mark3()
    H=124; s=24
    l1,w1=words('LES EAUX',H,s,.21,.55); l2,w2=word('BLEUES',H,s,.27)
    txt=unary_union([place(l1,500-w1/2,668),place(l2,500-w2/2,842)])
    print('concept3 widths',w1,w2)
    blues=['#0B567A','#10788F','#14A3A8','#5CC5C3']
    bluesd=['#3C9BCB','#4FB6C4',MINT,'#B5E6E2']
    for suf,mc,bl,ink in (('','#0B3A55',blues,INK),('-dark','#B5E6E2',bluesd,WHITE)):
        art=[(mount,mc),(sun,'#F28C5B')]+[(unary_union([b for j,b in bars if j==i]),bl[i]) for i in range(4)]
        dy=40
        svg(f'concept-3{suf}.svg','0 0 1000 1000',[(place(g,0,dy),c) for g,c in art]+[(txt,ink)])
        top=min(g.bounds[1] for g,_ in art); bot=max(g.bounds[3] for g,_ in art)
        cy=(top+bot)/2
        svg(f'concept-3-mark{suf}.svg',f'30 {cy-470:.0f} 940 940',art)
concept1(); concept2(); concept3()
