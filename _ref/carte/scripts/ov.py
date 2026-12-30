import os,sys,re,urllib.request,concurrent.futures as cf,fsspec,pyarrow.parquet as pq,pyarrow as pa,pyarrow.compute as pc
B="https://overturemaps-us-west-2.s3.amazonaws.com"
REL="2026-12-16.0"
BOX=(-61.85,-60.98,15.80,16.55)
def keys(prefix):
    x=urllib.request.urlopen(f"{B}/?list-type=2&prefix={prefix}").read().decode()
    return [(k,int(s)) for k,s in re.findall(r"<Key>(.*?)</Key>.*?<Size>(\d+)</Size>",x)]
fs=fsspec.filesystem("http",client_kwargs={"trust_env":True})
def one(a,cols):
    k,size=a
    f=fs.open(f"{B}/{k}",size=size,block_size=1<<16,cache_type="bytes")
    pf=pq.ParquetFile(f);md=pf.metadata
    idx={md.schema.column(i).path:i for i in range(md.num_columns)}
    rg=[]
    for r in range(md.num_row_groups):
        g=md.row_group(r);s=lambda n:g.column(idx["bbox."+n]).statistics
        if s("xmin").min<=BOX[1] and s("xmax").max>=BOX[0] and s("ymin").min<=BOX[3] and s("ymax").max>=BOX[2]: rg.append(r)
    if not rg: return None
    t=pf.read_row_groups(rg,columns=cols)
    b=t["bbox"].combine_chunks()
    m=pc.and_(pc.and_(pc.less_equal(b.field("xmin"),BOX[1]),pc.greater_equal(b.field("xmax"),BOX[0])),pc.and_(pc.less_equal(b.field("ymin"),BOX[3]),pc.greater_equal(b.field("ymax"),BOX[2])))
    print(k[-70:],len(rg),int(pc.sum(m).as_py() or 0),flush=True)
    return t.filter(m)
def get(theme,typ,cols,out):
    ks=keys(f"release/{REL}/theme={theme}/type={typ}/")
    print(len(ks),"files",flush=True)
    with cf.ThreadPoolExecutor(12) as ex: ts=[t for t in ex.map(lambda a:one(a,cols),ks) if t is not None]
    t=pa.concat_tables(ts);pq.write_table(t,out);print(out,t.num_rows)
a=sys.argv[1]
if a=="seg": get("transportation","segment",["id","geometry","bbox","subtype","class","names","routes","access_restrictions"],"seg.parquet")
if a=="places": get("places","place",["id","geometry","bbox","names","categories","confidence","sources","addresses"],"places.parquet")
if a=="base":
    get("divisions","division",["id","geometry","bbox","names","subtype","sources"],"div.parquet")
    get("base","land",["id","geometry","bbox","names","subtype","class","sources"],"land.parquet")
    get("base","water",["id","geometry","bbox","names","subtype","class","sources"],"water.parquet")
if a=="addr":
    BOX=(-61.392,-61.375,16.215,16.232)
    try: get("addresses","address",["id","geometry","bbox","number","street","postcode","sources"],"addr.parquet")
    except Exception as e: print(e)
if a=="bld":
    BOX=(-61.3870,-61.3820,16.2222,16.2250)
    get("buildings","building",["id","geometry","bbox","names","class","sources"],"bld.parquet")
