import os,re,sys,json,urllib.request,numpy as np,rasterio,time
from rasterio.windows import from_bounds
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_bounds as tfb
from concurrent.futures import ThreadPoolExecutor
os.environ['CURL_CA_BUNDLE']='/root/.ccr/ca-bundle.crt'
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/';BB=(622000,1741000,719000,1838000)
E=json.load(open('/home/user/pde/_ref/carte/lieux.json'))['emprise'];print(E)
def ls(p): return re.findall(r'<Prefix>([^<]*L2A/)</Prefix>',urllib.request.urlopen(B+'?list-type=2&delimiter=/&prefix='+p,timeout=30).read().decode())
def read(a):
  u,win,shape=a
  try:
    with rasterio.open(B+u+'TCI.tif') as s: a=s.read(window=win,out_shape=shape)
    with rasterio.open(B+u+'SCL.tif') as s: c=s.read(1,window=rasterio.windows.Window(win.col_off/2,win.row_off/2,win.width/2,win.height/2),out_shape=shape[1:],resampling=Resampling.nearest)
    return a,c
  except Exception as e: print('raté',u,e);return None
N=4096;out=np.zeros((4,N,N),np.uint8);dt=tfb(E['ouest'],E['sud'],E['est'],E['nord'],N,N) if 'ouest' in E else None
used={}
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif'):
  for t in sys.argv[1:]:
    t0=time.time();sc=[]
    for y,m in [(y,m) for y in (2026,2025,2024) for m in (1,2,3,4,5)]: sc+=ls(f'sentinel-s2-l2a-cogs/20/{t[0]}/{t[1:]}/{y}/{m}/')
    sc=sc[::max(1,len(sc)//46)][:46]
    with rasterio.open(B+sc[0]+'TCI.tif') as s:
      b=s.bounds;l,bo,r,to=max(b.left,BB[0]),max(b.bottom,BB[1]),min(b.right,BB[2]),min(b.top,BB[3])
      win=from_bounds(l,bo,r,to,s.transform);shape=(3,int((to-bo)/20),int((r-l)/20));crs=s.crs
    with ThreadPoolExecutor(6) as ex: A=[a for a in ex.map(read,[(u,win,shape) for u in sc]) if a is not None]
    S=np.stack([a[0] for a in A]);K=np.stack([a[1] for a in A]);del A;C=np.zeros(S.shape[1:],np.uint8);Wf=np.zeros(S.shape[2:],np.uint8)
    for r0 in range(0,S.shape[2],200):
      s=S[:,:,r0:r0+200];kk=K[:,r0:r0+200];valid=(s.max(1)>0);clear=valid&np.isin(kk,(4,5,6,7,11));nc=clear.sum(0)
      use=np.where(nc[None]>0,clear,valid);n=use.sum(0);q=np.where(nc>0,0.22,0.06)
      lum=s.astype(np.uint16).sum(1);lum[~use]=9999;order=np.argsort(lum,0).astype(np.uint8);k=np.minimum((n*q).astype(int),np.maximum(n-1,0))
      pick=np.take_along_axis(order,k[None].astype(np.int64),0)[0].astype(np.int64);c=np.take_along_axis(s,pick[None,None].repeat(3,1),0)[0];c[:,n==0]=0;C[:,r0:r0+200]=c
      Wf[r0:r0+200]=np.where(nc>0,((kk==6)&clear).sum(0)*255//np.maximum(nc,1),255)
    C=np.concatenate([C,Wf[None]]);del K
    used[t]=dict(scenes=[u.split('/')[-2] for u in sc],lus=int(S.shape[0]));del S
    tmp=np.zeros((4,N,N),np.uint8);reproject(C,tmp,src_transform=tfb(l,bo,r,to,shape[2],shape[1]),src_crs=crs,dst_transform=dt,dst_crs='EPSG:4326',resampling=Resampling.bilinear,src_nodata=None)
    m=(out[:3].max(0)==0)&(tmp[:3].max(0)>0);out[:,m]=tmp[:,m];print(t,len(sc),shape,'%.0fs'%(time.time()-t0),flush=True)
np.save("v3_"+'_'.join(sys.argv[1:])+'.npy',out);json.dump(used,open('scenes_'+'_'.join(sys.argv[1:])+'.json','w'))
