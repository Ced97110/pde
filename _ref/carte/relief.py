"""Grille d'altitudes de la Guadeloupe depuis les tuiles Terrarium (zoom 11).
Sorties : relief.png (16 bits ; altitude_m = valeur - 32768) et relief.json. Ligne 0 = nord."""
import os, math, json, urllib.request, concurrent.futures as cf
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
TUILES = os.path.join(ICI, "tuiles")
Z, N, S, W, E, TAILLE, SUR = 11, 16.595, 15.765, -61.84, -60.98, 512, 3
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"

def px(lat, lon):  # pixel global Web Mercator
    n = 2 ** Z * 256
    return (lon + 180) / 360 * n, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n

x0, y0 = (int(v // 256) for v in px(N, W))
x1, y1 = (int(v // 256) for v in px(S, E))
os.makedirs(TUILES, exist_ok=True)

def charge(xy):
    x, y = xy
    f = os.path.join(TUILES, f"{Z}_{x}_{y}.png")
    if not os.path.exists(f):
        urllib.request.urlretrieve(URL.format(Z, x, y), f)
    p = np.asarray(Image.open(f).convert("RGB"), dtype=np.float64)
    return x, y, p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768

A = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
with cf.ThreadPoolExecutor(8) as ex:
    for x, y, a in ex.map(charge, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]):
        A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a

# moyenne de SUR x SUR échantillons bilinéaires par cellule
k = (np.arange(TAILLE * SUR) + 0.5) / (TAILLE * SUR)
LON, LAT = np.meshgrid(W + k * (E - W), N - k * (N - S))
X, Y = px(LAT, LON)
X, Y = X - x0 * 256 - 0.5, Y - y0 * 256 - 0.5
i, j = X.astype(int), Y.astype(int)
fx, fy = X - i, Y - j
H = (A[j, i] * (1 - fx) * (1 - fy) + A[j, i + 1] * fx * (1 - fy)
     + A[j + 1, i] * (1 - fx) * fy + A[j + 1, i + 1] * fx * fy)
G = H.reshape(TAILLE, SUR, TAILLE, SUR).mean((1, 3))
Image.fromarray((np.round(G) + 32768).astype(np.uint16)).save(os.path.join(ICI, "relief.png"))

def pos(r, c, h, w):  # centre de cellule
    return [round(N - (r + 0.5) / h * (N - S), 5), round(W + (c + 0.5) / w * (E - W), 5)]

r, c = np.unravel_index(G.argmax(), G.shape)
rr, rc = np.unravel_index(A.argmax(), A.shape)
n = 2 ** Z * 256
brut_lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y0 * 256 + rr + 0.5) / n))))
brut_lon = (x0 * 256 + rc + 0.5) / n * 360 - 180
meta = {
    "emprise": {"nord": N, "sud": S, "ouest": W, "est": E},
    "largeur": TAILLE, "hauteur": TAILLE, "zoom_tuiles": Z,
    "projection": "grille régulière en latitude/longitude, ligne 0 au nord, valeurs au centre des cellules",
    "pas_m": [round((E - W) / TAILLE * 111320 * math.cos(math.radians((N + S) / 2))), round((N - S) / TAILLE * 110700)],
    "encodage": "PNG 16 bits, altitude_m = valeur - 32768 (bathymétrie négative incluse)",
    "altitude_min_m": int(round(G.min())), "altitude_max_m": int(round(G.max())),
    "point_max_grille": pos(r, c, TAILLE, TAILLE),
    "altitude_max_tuiles_brutes_m": int(round(A.max())),
    "point_max_tuiles_brutes": [round(brut_lat, 5), round(brut_lon, 5)],
    "source": "Terrain Tiles (AWS Open Data), format Terrarium : https://registry.opendata.aws/terrain-tiles/",
}
json.dump(meta, open(os.path.join(ICI, "relief.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps(meta, ensure_ascii=False))
