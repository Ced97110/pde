# The AVIF copies of the pictures every visitor of the map downloads (lib/map3d/scene.ts, `light`). To run again from the
# root of the project after any change of these JPEG files: python3 _ref/carte/scripts/alleger.py   (Pillow 11.3 or later)
# 4:4:4, since the colours of terrain.jpg are measures: halving them would blur the slopes.
from PIL import Image
for name in ('terrain', 'shade-dusk', 'satellite-2048'):
    Image.open(f'public/map/{name}.jpg').convert('RGB').save(f'public/map/{name}.avif', quality=65, subsampling='4:4:4', speed=4)
