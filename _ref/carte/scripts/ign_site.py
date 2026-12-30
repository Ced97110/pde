# Writes the pictures of the map from the IGN aerial photographs: the whole archipelago in quarters,
# and one detailed patch of 40 relief cells (about 7 km) around each place. Run from a scratch folder, after ign.py.
# usage: ign_site.py water.npy (water mask of the Sentinel composite, 255 = water)
import sys,json,subprocess,numpy as np,cv2
from PIL import Image
HERE=__file__.rsplit('/',1)[0];OUT='/home/user/pde/public/map/'
E=json.load(open(HERE+'/../lieux.json'));B=E['emprise'];N,S,W,Ea=B['nord'],B['sud'],B['ouest'],B['est'];G=512;SPAN=40
DEEP=np.array([14,52,74],np.float32)
water=np.load(sys.argv[1])
def sea(rgb,wm,metres):
  # Outside the photographs (large pure white or black areas) the sea is one flat colour; the photographed sea fades into it over 1.5 km.
  nodata=((rgb.min(2)>=250)|(rgb.max(2)<=4)).astype(np.uint8)
  nodata=cv2.dilate(cv2.morphologyEx(nodata,cv2.MORPH_OPEN,np.ones((41,41),np.uint8)),np.ones((5,5),np.uint8))
  far=np.clip(cv2.distanceTransform(1-nodata,cv2.DIST_L2,3)*metres/1500,0,1);far=far*far*(3-2*far)
  w=cv2.GaussianBlur((wm>127).astype(np.float32),(0,0),2)
  t=np.maximum(far,1-w)*(1-nodata)   # share of the photograph kept
  return np.clip(rgb*t[...,None]+DEEP*(1-t[...,None]),0,255).astype(np.uint8)
base=np.load('base.npy');base=sea(base,cv2.resize(water,(8192,8192),interpolation=cv2.INTER_LINEAR),11.2)
save=lambda a,name,q=82:Image.fromarray(a).save(OUT+name,quality=q,optimize=True,progressive=True)
half=cv2.resize(base,(4096,4096),interpolation=cv2.INTER_AREA)
for r in (0,1):
  for c in (0,1):
    save(base[r*4096:(r+1)*4096,c*4096:(c+1)*4096],f'satellite-8192-{r}{c}.jpg');save(half[r*2048:(r+1)*2048,c*2048:(c+1)*2048],f'satellite-4096-{r}{c}.jpg')
save(cv2.resize(half,(2048,2048),interpolation=cv2.INTER_AREA),'satellite-2048.jpg')
Image.fromarray(cv2.resize(half,(1400,1400),interpolation=cv2.INTER_AREA)).save('apercu.jpg',quality=85)
start=lambda v:int(min(max(2*np.floor((v-SPAN/2)/2+.5),0),G-SPAN-2))
for p in E['lieux']:
  if p['id'] in ('saint_francois','basse_terre','marie_galante','saintes'): continue
  c0=start((p['lon']-W)/(Ea-W)*G-.5);r0=start((N-p['lat'])/(N-S)*G-.5)
  w=W+(c0+.5)/G*(Ea-W);e=W+(c0+SPAN+.5)/G*(Ea-W);n=N-(r0+.5)/G*(N-S);s=N-(r0+SPAN+.5)/G*(N-S)
  subprocess.run(['python3',HERE+'/ign.py','16',str(n),str(s),str(w),str(e),'2048',f"d_{p['id']}.npy"],check=True,stdout=subprocess.DEVNULL)
  x0,x1,y0,y1=[int(round(v)) for v in ((w-W)/(Ea-W)*4096,(e-W)/(Ea-W)*4096,(N-n)/(N-S)*4096,(N-s)/(N-S)*4096)]
  save(sea(np.load(f"d_{p['id']}.npy"),cv2.resize(water[y0:y1,x0:x1],(2048,2048),interpolation=cv2.INTER_LINEAR),3.5),f"detail-{p['id']}.jpg",80);print(p['id'],r0,c0,flush=True)
