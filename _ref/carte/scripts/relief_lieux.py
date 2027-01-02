# Fine relief around the places of the map, from the IGN RGE ALTI (data.geopf.fr, Licence Ouverte).
# Run from a scratch folder (the downloads are kept there): python3 relief_lieux.py
#   public/map/relief-<id>.bin.gz : 513 x 513 points over the square of a place, row 0 north, gzipped:
#       int16 altitudes in decimetres (sea floor below zero), each row stored as differences from the point to its west,
#       then 513 x 513 bytes of open sky (255 = open), as the blue of terrain.jpg.
#   content/mapRelief.ts          : which square serves which places, in cells of the 512 grid.
# A square is the 40 cells (7.2 km) of the fine picture of a place (ign_site.py). Two places whose squares overlap
# share one relief, cut to the part both pictures cover.
import os, io, re, gzip, json, ssl, time, urllib.request
import numpy as np, cv2
from PIL import Image

ROOT = '/home/user/pde/'
N, S, W, E, G, SPAN = 16.595, 15.765, -61.84, -60.98, 512, 40
POINTS = 513
EXAGGERATION = 2
CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
LAYER = 'ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES'

source = open(ROOT + 'content/map.ts').read()
places = [(m[1], float(m[2]), float(m[3])) for m in re.finditer(r'"id":"(\w+)".{0,200}?"latitude":([\d.\-]+),"longitude":([\d.\-]+)', source)]
start = lambda v: int(min(max(2 * np.floor((v - SPAN / 2) / 2 + .5), 0), G - SPAN - 2))
squares = {id: (start((N - lat) / (N - S) * G - .5), start((lon - W) / (E - W) * G - .5)) for id, lat, lon in places}

def fetch(id):
    # 7 m per point: the square of the place, plus two points on each side.
    path = id + '.npy'
    if os.path.exists(path): return np.load(path)
    r0, c0 = squares[id]
    w, e = W + (c0 + .5) / G * (E - W), W + (c0 + SPAN + .5) / G * (E - W)
    n, s = N - (r0 + .5) / G * (N - S), N - (r0 + SPAN + .5) / G * (N - S)
    px, py = (e - w) / 1024, (n - s) / 1024
    url = (f'https://data.geopf.fr/wms-r?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS={LAYER}&STYLES=&CRS=EPSG:4326'
           f'&BBOX={s - 2 * py},{w - 2 * px},{n + 2 * py},{e + 2 * px}&WIDTH=1028&HEIGHT=1028&FORMAT=image/geotiff')
    for attempt in range(6):
        try:
            a = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=180, context=CTX).read())), dtype=np.float32)
            np.save(path, a)
            return a
        except Exception as problem:
            print('again', id, problem, flush=True)
            time.sleep(5 * (attempt + 1))
    raise SystemExit('no relief for ' + id)

# Places whose squares overlap go together; the shared square is what all their pictures cover.
groups = []
for id, _, _ in places:
    r0, c0 = squares[id]
    for group in groups:
        if any(abs(r0 - squares[other][0]) < SPAN and abs(c0 - squares[other][1]) < SPAN for other in group):
            group.append(id)
            break
    else:
        groups.append([id])

coast = np.asarray(Image.open(ROOT + 'public/map/coast.webp'), dtype=np.float32)
guess = (coast[..., 1] / 255) ** 2 * 40          # the depth the whole map shows, in metres
size = coast.shape[0]

entries = []
for group in groups:
    top = max(squares[id][0] for id in group); bottom = min(squares[id][0] for id in group) + SPAN
    left = max(squares[id][1] for id in group); right = min(squares[id][1] for id in group) + SPAN
    first = group[0]
    a = fetch(first)
    r0, c0 = squares[first]
    # Where each point of the shared square falls: in points of the download, and in the pictures of the whole map.
    k = np.arange(POINTS, dtype=np.float32) / (POINTS - 1)
    cells_x, cells_y = left + k * (right - left), top + k * (bottom - top)           # in cells, counted from the first cell centre
    fx, fy = np.meshgrid((cells_x - c0) / SPAN * 1024 + 1.5, (cells_y - r0) / SPAN * 1024 + 1.5)
    mx, my = np.meshgrid((cells_x + .5) / G * size - .5, (cells_y + .5) / G * size - .5)
    known = a > -100
    # Unknown points are open sea, or a missing square of the survey: they take the depth of the whole map.
    fill = -cv2.remap(guess, cv2.resize(mx, (1028, 1028)), cv2.resize(my, (1028, 1028)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    # (resize of the regular grids gives the position of every downloaded point closely enough for a filling)
    # Near the end of the survey the measured sea floor gives way to that depth over 500 m, so that no line shows.
    step_m = (E - W) * SPAN / G * 106800 / 1024
    trust = np.minimum(cv2.distanceTransform(known.astype(np.uint8), cv2.DIST_L2, 5), 1e4) * step_m / 500
    trust = np.clip(trust, 0, 1)
    trust = np.where(a > .15, 1, trust)
    filled = np.where(known, trust * a + (1 - trust) * fill, fill)
    # Each point is the mean of the 14 m around it.
    height = cv2.remap(cv2.blur(filled, (2, 2), anchor=(0, 0)), fx - .5, fy - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    # Open sky, as in terrain.py: each point against the mean height around it, at the same four widths in metres.
    metre = (right - left) / G * (E - W) * 106800 / (POINTS - 1)
    high = np.maximum(height, 0) * EXAGGERATION
    occlusion = np.zeros_like(high)
    for sigma, weight in ((45, .25), (135, .3), (400, .25), (1250, .2)):
        around = cv2.GaussianBlur(high, (0, 0), sigma / metre, borderType=cv2.BORDER_REFLECT)
        occlusion += weight * np.clip((around - high) / (sigma * .45), 0, 1)
    sky = np.round(np.clip(1 - occlusion * 1.15, .3, 1) * 255).astype(np.uint8)
    # Above 20 m the half metre is enough, and the file is lighter.
    tenths = np.where(height > 20, np.round(height * 2) * 5, np.round(height * 10))
    tenths = np.clip(tenths, -32768, 32767).astype('<i2')
    steps = tenths.copy()
    steps[:, 1:] = tenths[:, 1:] - tenths[:, :-1]
    name = f'relief-{first}.bin.gz'
    open(ROOT + 'public/map/' + name, 'wb').write(gzip.compress(steps.tobytes() + sky.tobytes(), 9, mtime=0))
    entries.append({'id': first, 'places': group, 'row': top, 'column': left, 'rows': bottom - top, 'columns': right - left})
    print(name, os.path.getsize(ROOT + 'public/map/' + name), 'highest %.1f m' % (tenths.max() / 10), 'lowest %.1f m' % (tenths.min() / 10),
          'unknown %.0f %%' % (100 * (1 - known.mean())), '%.1f m per point' % metre, flush=True)
    np.save(f'built-{first}.npy', height)

open(ROOT + 'content/mapRelief.ts', 'w').write(
    '// Written by _ref/carte/scripts/relief_lieux.py: the fine relief around the places, in cells of MAP_GRID.\n'
    '// `row` and `column` are the first cell; the square runs from the centre of that cell over `rows` and `columns` cells.\n'
    'export interface ReliefSquare {\n  id: string;\n  places: string[];\n  row: number;\n  column: number;\n  rows: number;\n  columns: number;\n}\n'
    f'export const RELIEF_POINTS = {POINTS};\n'
    'export const reliefSquares: ReliefSquare[] = ' + json.dumps(entries) + ';\n')
