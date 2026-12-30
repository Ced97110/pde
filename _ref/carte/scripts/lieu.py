# The close view of each place: fine relief (IGN RGE ALTI), aerial photograph at about 0.8 m (IGN BD ORTHO)
# and the named features of OpenStreetMap inside a 2.4 km square. Run from a scratch folder holding land.parquet and water.parquet.
import json,math,os,subprocess,sys,numpy as np,urllib.request,ssl,rasterio,io,cv2
import pyarrow.parquet as pq,shapely
from PIL import Image
HERE=__file__.rsplit('/',1)[0];OUT='/home/user/pde/public/map/place/';os.makedirs(OUT,exist_ok=True)
E=json.load(open(HERE+'/../lieux.json'));KM=2.4;G=513
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
named=[]
for f in ('land.parquet','water.parquet'):
  t=pq.read_table(f).to_pylist()
  for r in t:
    n=(r.get('names') or {}).get('primary')
    if n:
      g=shapely.from_wkb(r['geometry']);c=g.representative_point() if g.geom_type!='Point' else g
      named.append((n,r.get('subtype'),r.get('class'),c.y,c.x,(r.get('sources') or [{}])[0].get('record_id')))
res={}
for p in E['lieux']:
  if p['id'] in ('saint_francois','basse_terre','marie_galante','saintes'): continue
  lat,lon=p['lat'],p['lon'];dlat=KM/2/110.6;dlon=KM/2/(111.3*math.cos(math.radians(lat)))
  n,s,w,e=lat+dlat,lat-dlat,lon-dlon,lon+dlon
  u=f"https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&CRS=EPSG:4326&BBOX={s},{w},{n},{e}&WIDTH={G}&HEIGHT={G}&FORMAT=image/geotiff"
  with rasterio.open(io.BytesIO(urllib.request.urlopen(u,timeout=60,context=ctx).read())) as src: a=src.read(1)
  sea=a<-100;a=np.where(sea,0,np.maximum(a,0))
  # altitude in decimetres, row 0 north
  np.round(a*10).astype('<u2').tofile(OUT+p['id']+'.bin')
  subprocess.run(['python3',HERE+'/ign.py','18',str(n),str(s),str(w),str(e),'3072',f"deep_{p['id']}.npy"],check=True,stdout=subprocess.DEVNULL)
  rgb=np.load(f"deep_{p['id']}.npy")
  # where the photograph is missing (large white or black areas at sea), a flat sea colour
  nod=cv2.morphologyEx(((rgb.min(2)>=250)|(rgb.max(2)<=4)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((61,61),np.uint8));rgb[nod>0]=(14,60,86)
  Image.fromarray(rgb).save(OUT+p['id']+'.jpg',quality=80,optimize=True,progressive=True)
  Image.fromarray(cv2.resize(rgb,(1536,1536),interpolation=cv2.INTER_AREA)).save(OUT+p['id']+'-1536.jpg',quality=80,optimize=True,progressive=True)
  feats=[dict(name=x[0],kind=x[2] or x[1],latitude=round(x[3],5),longitude=round(x[4],5),osm=x[5]) for x in named if s<x[3]<n and w<x[4]<e]
  res[p['id']]=dict(north=n,south=s,west=w,east=e,top=float(a.max()),sea=float(sea.mean()),features=feats)
  print(p['id'],'max %.0f m'%a.max(),'mer %.0f%%'%(sea.mean()*100),[(f['name'],f['kind']) for f in feats],flush=True)
json.dump(res,open('deep.json','w'),ensure_ascii=False,indent=1)
