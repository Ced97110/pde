# Blends the outer 250 m (and the limit of the photographed sea) of each close photograph into the 3.5 m photograph of the island map,
# so that the square of the close view has no visible edge. Run from the scratch folder of lieu.py, after it.
import json,numpy as np,cv2
from PIL import Image
HERE=__file__.rsplit('/',1)[0];MAP='/home/user/pde/public/map/'
B=json.load(open(HERE+'/../lieux.json'))['emprise'];N,S,W,E=B['nord'],B['sud'],B['ouest'],B['est'];G=512;SPAN=40
first=lambda v:int(min(max(2*np.floor((v-SPAN/2)/2+.5),0),G-SPAN-2))
D=json.load(open('deep.json'));P={p['id']:p for p in json.load(open(HERE+'/../lieux.json'))['lieux']}
size=3072;t=np.minimum(np.arange(size),np.arange(size)[::-1])/(250/2400*size);t=np.clip(t,0,1);t=t*t*(3-2*t);keep=np.minimum.outer(t,t)[...,None]
for i,b in D.items():
  p=P[i];c0=first((p['lon']-W)/(E-W)*G-.5);r0=first((N-p['lat'])/(N-S)*G-.5)
  w=W+(c0+.5)/G*(E-W);e=W+(c0+SPAN+.5)/G*(E-W);n=N-(r0+.5)/G*(N-S);s=N-(r0+SPAN+.5)/G*(N-S)
  around=np.asarray(Image.open(MAP+f'detail-{i}.jpg').convert('RGB'));h=around.shape[0]
  lon=b['west']+(np.arange(size)+.5)/size*(b['east']-b['west']);lat=b['north']-(np.arange(size)+.5)/size*(b['north']-b['south'])
  mx=((lon-w)/(e-w)*h-.5).astype(np.float32);my=((n-lat)/(n-s)*h-.5).astype(np.float32)
  far=cv2.remap(around,np.tile(mx,(size,1)),np.tile(my[:,None],(1,size)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
  rgb=np.load(f'deep_{i}.npy').astype(np.float32)
  nod=cv2.morphologyEx(((rgb.min(2)>=250)|(rgb.max(2)<=4)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((61,61),np.uint8))[...,None]
  # the photographed sea also fades over 250 m where the photographs stop
  nod2=cv2.dilate(nod[...,0],np.ones((9,9),np.uint8));f=np.clip(cv2.distanceTransform(1-nod2,cv2.DIST_L2,3)/(250/2400*size),0,1);f=(f*f*(3-2*f))[...,None]
  k=keep*f;out=np.clip(rgb*k+far*(1-k),0,255).astype(np.uint8)
  Image.fromarray(out).save(MAP+f'place/{i}.jpg',quality=80,optimize=True,progressive=True)
  Image.fromarray(cv2.resize(out,(1536,1536),interpolation=cv2.INTER_AREA)).save(MAP+f'place/{i}-1536.jpg',quality=80,optimize=True,progressive=True);print(i,flush=True)
