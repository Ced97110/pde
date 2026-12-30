# Finer relief and two small data pictures for the 3D map, from the Terrarium tiles at zoom 12.
# Run from a scratch folder: python3 terrain.py   (needs numpy, opencv, Pillow)
#   public/map/relief-1024.bin.gz : uint16 metres, 1024 x 1024, row 0 north, gzipped (same layout as relief.bin)
#   public/map/terrain.jpg        : R, G = ground normal (x and z), B = open-sky share (ambient occlusion)
#   public/map/coast.png          : R = land, B = distance from the sea to the coast (0..3 km), G unused
# The tiles hold no usable sea floor here, so no depth is taken from them.
import os, math, gzip, ssl, urllib.request, concurrent.futures as cf
import numpy as np, cv2
from PIL import Image

OUT = '/home/user/pde/public/map/'
Z, N, S, W, E = 12, 16.595, 15.765, -61.84, -60.98
WIDTH, DEPTH = (E - W) * 106800, (N - S) * 111200   # metres, as in scene.ts
EXAGGERATION = 2
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
n = 2 ** Z * 256
px = lambda lon: (lon + 180) / 360 * n
py = lambda lat: (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n
x0, x1 = int(px(W) // 256), int(px(E) // 256)
y0, y1 = int(py(N) // 256), int(py(S) // 256)
os.makedirs('tiles', exist_ok=True)

def tile(xy):
    x, y = xy
    path = f'tiles/{Z}_{x}_{y}.png'
    if not os.path.exists(path):
        url = f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png'
        data = urllib.request.urlopen(url, timeout=60, context=CTX).read()
        open(path, 'wb').write(data)
    p = np.asarray(Image.open(path).convert('RGB'), dtype=np.float64)
    return x, y, p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768

M = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
with cf.ThreadPoolExecutor(12) as ex:
    for x, y, a in ex.map(tile, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
        M[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a

def grid(size, over):
    """Heights on a regular lat/lon grid, each cell the mean of over x over samples."""
    k = (np.arange(size * over) + .5) / (size * over)
    mx = (px(W + k * (E - W)) - x0 * 256 - .5).astype(np.float32)
    my = (py(N - k * (N - S)) - y0 * 256 - .5).astype(np.float32)
    H = cv2.remap(M, np.tile(mx, (size * over, 1)), np.tile(my[:, None], (1, size * over)), cv2.INTER_LINEAR)
    return H.reshape(size, over, size, over).mean((1, 3))

# 1. Relief for wide screens.
G = grid(1024, 2)
relief = np.clip(np.round(G), 0, 65535).astype('<u2')
open(OUT + 'relief-1024.bin.gz', 'wb').write(gzip.compress(relief.tobytes(), 9, mtime=0))
row = int((N - 16.0446) / (N - S) * 1024); col = int((-61.6645 - W) / (E - W) * 1024)
print('max', relief.max(), 'near the summit', relief[row - 6:row + 7, col - 6:col + 7].max())

# 2. Slopes and open sky, 2048 x 2048 (45 m per pixel).
H = grid(2048, 1)
land = np.maximum(H, 0)
dx, dz = WIDTH / 2048, DEPTH / 2048
high = land * EXAGGERATION
nx = -np.gradient(high, dx, axis=1); nz = -np.gradient(high, dz, axis=0)
length = np.sqrt(nx * nx + nz * nz + 1)
# Open sky: compare each point with the mean height around it, at three widths. Valleys get darker.
occlusion = np.zeros_like(land)
for sigma, weight in ((3, .4), (9, .35), (28, .25)):
    around = cv2.GaussianBlur(high, (0, 0), sigma)
    occlusion += weight * np.clip((around - high) / (sigma * dx * .45), 0, 1)
sky = np.clip(1 - occlusion * 1.1, .35, 1)
data = np.dstack([nx / length * 127.5 + 127.5, nz / length * 127.5 + 127.5, sky * 255])
Image.fromarray(np.round(data).astype(np.uint8)).save(OUT + 'terrain.jpg', quality=86, subsampling=0, optimize=True)

# 3. Land, depth and coast distance. The coast comes from the photographs where the ground is at sea level.
photo = np.zeros((4096, 4096, 3), np.uint8)
for r in (0, 1):
    for c in (0, 1):
        photo[r * 2048:(r + 1) * 2048, c * 2048:(c + 1) * 2048] = np.asarray(Image.open(f'{OUT}satellite-4096-{r}{c}.jpg').convert('RGB'))
photo = cv2.resize(photo, (2048, 2048), interpolation=cv2.INTER_AREA).astype(np.int16)
flat = np.abs(photo - np.array([14, 52, 74], np.int16)).sum(2) < 22
blue = (photo[..., 2] - photo[..., 0] > 12) | flat
# On steep shores the 90 m heights spill onto the water: clearly blue pixels stay sea a little higher up.
water = blue & ((H < 1.5) | ((H < 15) & (photo[..., 2] - photo[..., 0] > 30)))
dry = (~water).astype(np.uint8)
# Keep only pieces that hold real ground; haze and foam far from any ground are sea.
count, labels = cv2.connectedComponents(dry)
solid = np.zeros(count, bool); solid[np.unique(labels[(H > 2) & (dry == 1)])] = True
near = cv2.dilate((H > .5).astype(np.uint8), np.ones((9, 9), np.uint8))
dry = (solid[labels] & (dry == 1) & ((near == 1) | ~blue)).astype(np.uint8)
dry = cv2.morphologyEx(dry, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
distance = np.clip(cv2.distanceTransform(1 - dry, cv2.DIST_L2, 5) * dx / 3000, 0, 1)
coast = np.dstack([cv2.GaussianBlur(dry.astype(np.float32), (0, 0), .7) * 255,
                   np.zeros_like(distance), distance * 255])
Image.fromarray(np.round(coast).astype(np.uint8)).save(OUT + 'coast.png', optimize=True)
for name in ('relief-1024.bin.gz', 'terrain.jpg', 'coast.png'):
    print(name, os.path.getsize(OUT + name))
