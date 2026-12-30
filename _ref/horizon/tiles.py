import math,urllib.request,os,concurrent.futures as cf
def t(lat,lon,z):
  n=2**z;return int((lon+180)/360*n),int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)
jobs=[]
for z,(la0,la1,lo0,lo1) in ((11,(15.80,16.56,-61.85,-60.95)),(9,(14.3,17.2,-62.4,-60.4))):
  x0,y0=t(la1,lo0,z);x1,y1=t(la0,lo1,z)
  jobs+=[(z,x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
def g(j):
  z,x,y=j;f=f"{z}_{x}_{y}.png"
  if not os.path.exists(f): urllib.request.urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",f)
  return f
with cf.ThreadPoolExecutor(8) as ex: r=list(ex.map(g,jobs))
print(len(r),"tuiles")
