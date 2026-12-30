# Aerial photographs of the IGN (BD ORTHO, Licence Ouverte) for a lat/lon box, from the public WMTS tiles.
# usage: ign.py zoom north south west east size out.npy   -> RGB array of size x size on a regular lat/lon grid
import sys,math,io,os,numpy as np,urllib.request,ssl,cv2
from concurrent.futures import ThreadPoolExecutor
z=int(sys.argv[1]);N,S,W,E=map(float,sys.argv[2:6]);size=int(sys.argv[6]);n=2**z
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
fx=lambda lon:(lon+180)/360*n
fy=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
x0,x1,y0,y1=int(fx(W)),int(fx(E)),int(fy(N)),int(fy(S))
os.makedirs(f't{z}',exist_ok=True)
def get(a):
  x,y=a;p=f't{z}/{x}_{y}.jpg'
  if not os.path.exists(p):
    u=f'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'
    for k in range(3):
      try: open(p,'wb').write(urllib.request.urlopen(u,timeout=30,context=ctx).read());break
      except Exception as e: err=e
    else: print('raté',x,y,err);return None
  return x,y,cv2.imread(p)
M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),np.uint8)
with ThreadPoolExecutor(16) as ex:
  for r in ex.map(get,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):
    if r and r[2] is not None: M[(r[1]-y0)*256:(r[1]-y0+1)*256,(r[0]-x0)*256:(r[0]-x0+1)*256]=r[2]
# Web Mercator mosaic -> regular lat/lon grid (pixel centres)
lon=W+(np.arange(size)+.5)/size*(E-W);lat=N-(np.arange(size)+.5)/size*(N-S)
mx=((lon+180)/360*n-x0)*256-.5;my=((1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-y0)*256-.5
out=cv2.remap(M,np.tile(mx.astype(np.float32),(size,1)),np.tile(my.astype(np.float32)[:,None],(1,size)),cv2.INTER_AREA if M.shape[0]>size*1.5 else cv2.INTER_LINEAR)
np.save(sys.argv[7],out[...,::-1]);print(M.shape,'->',out.shape)
