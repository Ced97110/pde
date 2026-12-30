import math,glob,numpy as np,json
from PIL import Image
def load(z):
  fs=[tuple(map(int,f[:-4].split('_'))) for f in glob.glob(f"{z}_*.png")]
  xs=sorted({f[1] for f in fs});ys=sorted({f[2] for f in fs})
  A=np.zeros((len(ys)*256,len(xs)*256),np.float32)
  for _,x,y in fs:
    p=np.asarray(Image.open(f"{z}_{x}_{y}.png").convert('RGB')).astype(np.float32)
    A[(y-ys[0])*256:(y-ys[0]+1)*256,(x-xs[0])*256:(x-xs[0]+1)*256]=p[...,0]*256+p[...,1]+p[...,2]/256-32768
  P=np.pad(A,1,mode='edge');H,W=A.shape
  A=np.median(np.stack([P[i:i+H,j:j+W] for i in range(3) for j in range(3)]),0)
  return z,xs[0],ys[0],A
D=[load(11),load(9)]
def elev(lat,lon):
  out=np.full(lat.shape,np.nan,np.float32)
  for z,x0,y0,A in D:
    n=2**z*256
    px=(lon+180)/360*n-x0*256;py=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n-y0*256
    ok=np.isnan(out)&(px>=0)&(py>=0)&(px<A.shape[1]-1)&(py<A.shape[0]-1)
    ix=px[ok].astype(int);iy=py[ok].astype(int);fx=px[ok]-ix;fy=py[ok]-iy
    out[ok]=A[iy,ix]*(1-fx)*(1-fy)+A[iy,ix+1]*fx*(1-fy)+A[iy+1,ix]*(1-fx)*fy+A[iy+1,ix+1]*fx*fy
  return np.nan_to_num(out)
R=6371000.;K=0.13;Re=R/(1-K)
def dest(lat,lon,az,d):
  la=np.radians(lat);lo=np.radians(lon);a=np.radians(az);q=d/R
  l2=np.arcsin(np.sin(la)*np.cos(q)+np.cos(la)*np.sin(q)*np.cos(a))
  return np.degrees(l2),np.degrees(lo+np.arctan2(np.sin(a)*np.sin(q)*np.cos(la),np.cos(q)-np.sin(la)*np.sin(l2)))
def skyline(lat,lon,h0,az,dmin=1500,dmax=150000):
  d=np.concatenate([np.arange(dmin,20000,40.),np.arange(20000,dmax,90.)])
  AZ,DD=np.meshgrid(az,d,indexing='ij');la,lo=dest(lat,lon,AZ,DD)
  h=elev(la,lo);h=np.where(h<1,-1e4,h)
  ang=np.degrees(np.arctan2(h-h0-DD**2/(2*Re),DD));i=ang.argmax(1)
  r=np.arange(len(az));return ang[r,i],DD[r,i],h[r,i]
if __name__=="__main__":
  V=(16.2238,-61.3848)
  # côte : altitude autour du point de vue
  for dl in (0.002,0.001,0,-0.001,-0.002,-0.003):
    print(round(V[0]+dl,4),[int(x) for x in elev(np.full(7,V[0]+dl),V[1]+np.linspace(-0.006,0.006,7))])
  az=np.arange(0,360,0.05);a,d,h=skyline(*V,2.0,az)
  a=np.maximum(a,-math.degrees(math.sqrt(2*2.0/Re)))
  np.save('sky.npy',np.c_[az,a,d,h])
  for A0 in range(90,300,6):
    s=slice(int(A0/0.05),int((A0+6)/0.05));j=a[s].argmax()
    print(A0,'%.2f° à %d km, alt %d'%(a[s][j],d[s][j]/1000,h[s][j]))
