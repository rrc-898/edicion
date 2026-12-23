"""Cielo de «Cómo trabajo»: pasa un fotograma real de cielo a los azules de la web.
Uso: python3 tools/cielo.py fotograma.png assets/img/cielo.jpg
Fotograma: vuelo de Xtra2 en la Air Cargo Challenge (reel DaS7mputVxM de @xtra2upv, 0:39)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert("RGB"), np.float32) / 255
mx, mn = a.max(2), a.min(2)
lum = a @ np.array([.2126, .7152, .0722], np.float32)
blanco = 1 - (mx - mn) / np.maximum(mx, .01)            # lo gris es nube, lo saturado es cielo
n = np.clip((lum - .30) / .62, 0, 1) * .72 + np.clip((blanco - .45) / .5, 0, 1) * .28
n = n ** 1.15
paradas = [(0, (12, 30, 96)), (.12, (22, 60, 178)), (.32, (34, 84, 214)), (.62, (124, 164, 240)), (1, (250, 250, 247))]
# alisar el cielo liso (el vídeo de Instagram trae bloques) y dejar nítidas las nubes y el avión
def g(x, r):
    """Desenfoque gaussiano en coma flotante (Pillow no lo admite en modo F)."""
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for eje in (0, 1):
        m = [(0, 0), (0, 0)]; m[eje] = (3 * r, 3 * r)
        x = np.apply_along_axis(np.convolve, eje, np.pad(x, m, "edge"), k, "valid")
    return x

liso = g(n, 14)
detalle = np.clip(g(np.abs(n - liso), 6) / .035 - .35, 0, 1)
n = n * detalle + liso * (1 - detalle)
n = n + np.random.default_rng(1).normal(0, .006, n.shape)   # grano fino: evita las bandas del degradado
xs = [p for p, _ in paradas]
o = np.stack([np.interp(n, xs, [c[k] for _, c in paradas]) for k in range(3)], 2)
im = Image.fromarray(o.astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
im.crop((4, 0, im.width - 4, im.height)).save(sys.argv[2], quality=84, progressive=True, optimize=True)
