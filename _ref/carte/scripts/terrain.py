# Relief, light and sea floor of the 3D map, from the IGN RGE ALTI (data.geopf.fr, Licence Ouverte).
# Run from a scratch folder: python3 terrain.py   (needs numpy, opencv, Pillow)
#   public/map/relief-1024.bin.gz : uint16 metres, 1024 x 1024, row 0 north, gzipped (same layout as relief.bin)
#   public/map/terrain-4096.jpg   : R, G = ground normal (x and z), B = open-sky share. About 22 m per pixel.
#   public/map/terrain.jpg        : the same at 2048, for phones
#   public/map/coast.png          : R = land, G = depth of the sea floor, B = distance from the sea to the coast (0..3 km)
#   public/map/shade.jpg          : how high the ground stands towards the morning sun (tangent of the angle, 0..1.2)
#   public/map/shade-dusk.jpg     : the same towards the setting sun
#   public/map/terrain-4096.webp and shore-4096.webp : see step 5
# The RGE ALTI holds the sea floor measured by lidar (Litto3D) in a band around the coasts, down to about 40 m.
# Further out, and where a square is missing (most of the Grand Cul-de-Sac Marin), the depth is an estimate
# drawn from the distance to the coast, fitted on the measured band.
import os, io, gzip, ssl, time, urllib.request, concurrent.futures as cf
import numpy as np, cv2
from PIL import Image

OUT = os.environ.get('OUT', '/home/user/pde/public/map/')     # OUT=/some/folder/ to try without touching the site
N, S, W, E = 16.595, 15.765, -61.84, -60.98
WIDTH, DEPTH = (E - W) * 106800, (N - S) * 111200   # metres, as in scene.ts
EXAGGERATION = 2
SUN_AZIMUTH = 100       # degrees from north: where the sun stands at 8 in the morning, middle of its yearly swing
DUSK_AZIMUTH = 270      # the setting sun, due west (it sets between 245 and 295 over the year)
DEEPEST = 40.0          # metres: the depth written as 255
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
T, G = 4, 1024

def square(rc):
    r, c = rc
    path = f't_{r}_{c}.npy'
    if os.path.exists(path): return r, c, np.load(path)
    n, s = N - (N - S) * r / T, N - (N - S) * (r + 1) / T
    w, e = W + (E - W) * c / T, W + (E - W) * (c + 1) / T
    url = ('https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES'
           f'&STYLES=&CRS=EPSG:4326&BBOX={s},{w},{n},{e}&WIDTH={G}&HEIGHT={G}&FORMAT=image/geotiff')
    for attempt in range(4):
        try:
            a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=120, context=CTX).read())), dtype=np.float32)
            break
        except Exception:
            time.sleep(3 * (attempt + 1))
    np.save(path, a)
    return r, c, a

M = np.zeros((T * G, T * G), np.float32)
with cf.ThreadPoolExecutor(4) as ex:
    for r, c, a in ex.map(square, [(r, c) for r in range(T) for c in range(T)]):
        M[r * G:(r + 1) * G, c * G:(c + 1) * G] = a
known = M > -100                      # the rest is "no data": open sea, or a missing square
land = np.where(known, np.maximum(M, 0), 0)
size = M.shape[0]

# 1. Relief for wide screens: the mean of 4 x 4 fine cells.
relief = np.clip(np.round(land.reshape(1024, 4, 1024, 4).mean((1, 3))), 0, 65535).astype('<u2')
open(OUT + 'relief-1024.bin.gz', 'wb').write(gzip.compress(relief.tobytes(), 9, mtime=0))
print('highest fine cell', M.max(), 'highest relief cell', relief.max())

# 2. Slopes and open sky.
dx, dz = WIDTH / size, DEPTH / size
high = land * EXAGGERATION
nx = -np.gradient(high, dx, axis=1); nz = -np.gradient(high, dz, axis=0)
length = np.sqrt(nx * nx + nz * nz + 1)
# Open sky: compare each point with the mean height around it, at four widths. Valleys and gullies get darker.
occlusion = np.zeros_like(land)
for sigma, weight in ((2, .25), (6, .3), (18, .25), (56, .2)):
    around = cv2.GaussianBlur(high, (0, 0), sigma)
    occlusion += weight * np.clip((around - high) / (sigma * dx * .45), 0, 1)
sky = np.clip(1 - occlusion * 1.15, .3, 1)
data = np.round(np.dstack([nx / length * 127.5 + 127.5, nz / length * 127.5 + 127.5, sky * 255])).astype(np.uint8)
Image.fromarray(data).save(OUT + 'terrain-4096.jpg', quality=84, subsampling=0, optimize=True)
Image.fromarray(cv2.resize(data, (2048, 2048), interpolation=cv2.INTER_AREA)).save(OUT + 'terrain.jpg', quality=86, subsampling=0, optimize=True)

# 3. Cast shadows: for each point, the steepest line of sight to the ground that stands between it and the sun.
half = cv2.resize(high, (2048, 2048), interpolation=cv2.INTER_AREA)
cell = WIDTH / 2048
for name, sunAzimuth in (('shade.jpg', SUN_AZIMUTH), ('shade-dusk.jpg', DUSK_AZIMUTH)):
    azimuth = np.radians(sunAzimuth)
    step = np.array([np.sin(azimuth), -np.cos(azimuth)])          # one cell towards the sun: x east, y south
    tangent = np.zeros_like(half)
    reach = 1.0
    while reach * cell < 14000:
        shift = np.float32([[1, 0, -step[0] * reach], [0, 1, -step[1] * reach]])
        there = cv2.warpAffine(half, shift, (2048, 2048), flags=cv2.INTER_LINEAR, borderValue=0)
        tangent = np.maximum(tangent, (there - half) / (reach * cell))
        reach += max(1.0, reach * .06)
    shade = cv2.GaussianBlur(np.clip(tangent / 1.2, 0, 1), (0, 0), .8)
    Image.fromarray(np.round(shade * 255).astype(np.uint8)).save(OUT + name, quality=88, optimize=True)

# 4. Land, sea floor and distance to the coast, 2048 x 2048.
height = cv2.resize(np.where(known, M, np.nan), (2048, 2048), interpolation=cv2.INTER_AREA)      # nan where any cell is unknown
measured = ~np.isnan(height)
dry = (measured & (height > .15)).astype(np.uint8)
dry = cv2.morphologyEx(dry, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
metres = cv2.distanceTransform(1 - dry, cv2.DIST_L2, 5) * cell
distance = np.clip(metres / 3000, 0, 1)
wet = measured & (dry == 0)
depth = np.where(wet, np.clip(-height, .2, 60), 0)
# The usual depth at each distance from the coast, read on the measured band, then carried on to the open sea.
edges = np.arange(0, 1600, 100)
usual = [np.median(depth[wet & (metres >= a) & (metres < a + 100)]) for a in edges]
usual = np.maximum.accumulate(np.array(usual))
print('usual depth every 100 m from the coast:', np.round(usual, 1))
guess = np.interp(metres, np.concatenate([edges + 50, [4000]]), np.concatenate([usual, [60]]))
# Inside the measured band the measure counts; it gives way to the estimate over 500 m before the band ends.
inside = cv2.distanceTransform(wet.astype(np.uint8), cv2.DIST_L2, 5) * cell
unknownSea = ((dry == 0) & ~measured).astype(np.uint8)
toUnknown = cv2.distanceTransform(1 - unknownSea, cv2.DIST_L2, 5) * cell
trust = np.where(wet, np.clip(toUnknown / 500, 0, 1), 0)
floor = cv2.GaussianBlur((trust * depth + (1 - trust) * guess).astype(np.float32), (0, 0), .8)
print('sea measured: %.1f %% of the sea of the map' % (100 * wet.sum() / (dry == 0).sum()))
coast = np.dstack([cv2.GaussianBlur(dry.astype(np.float32), (0, 0), .7) * 255,
                   np.sqrt(np.clip(floor / DEEPEST, 0, 1)) * 255,
                   distance * 255])
Image.fromarray(np.round(coast).astype(np.uint8)).save(OUT + 'coast.png', optimize=True)
# 5. For sharp screens, loaded after the first picture: the slopes and the shore at 22 m.
#   public/map/terrain-4096.webp : as terrain-4096.jpg, lighter
#   public/map/shore-4096.webp   : the land (255) and the sea (0), with the edge of coast.png's red at twice its fineness
Image.fromarray(data).save(OUT + 'terrain-4096.webp', quality=82, method=6)
fine_dry = (known & (M > .15)).astype(np.uint8)
fine_dry = cv2.morphologyEx(fine_dry, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
np.save('dry-4096.npy', fine_dry)
Image.fromarray(np.round(cv2.GaussianBlur(fine_dry.astype(np.float32), (0, 0), .7) * 255).astype(np.uint8)).save(OUT + 'shore-4096.webp', lossless=True, method=6)
for name in ('terrain-4096.webp', 'shore-4096.webp', 'relief-1024.bin.gz', 'terrain-4096.jpg', 'terrain.jpg', 'shade.jpg', 'shade-dusk.jpg', 'coast.png'):
    print(name, os.path.getsize(OUT + name))
