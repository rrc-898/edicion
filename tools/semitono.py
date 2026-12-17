"""Semitono en duotono para las imágenes de la web (como un cartel impreso).

Uso: tools/.venv/bin/python tools/semitono.py entrada.jpg salida.png --tinta "#2149D8" --papel "#E7E5E0" \
        [--celda 7] [--ancho 1400] [--angulo 15] [--contraste 1.25]

Cada celda de la trama es un punto cuyo radio sale de la oscuridad de la imagen; los puntos se pintan con la tinta
sobre el papel. Se supermuestrea x3 para que los bordes salgan limpios.
"""
import argparse
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def semitono(img, tinta, papel, celda=7, ancho=1400, angulo=15, contraste=1.25):
    img = ImageOps.exif_transpose(img).convert("L")
    alto = round(img.height * ancho / img.width)
    img = img.resize((ancho, alto), Image.LANCZOS)
    a = np.asarray(img, dtype=np.float32) / 255
    a = np.clip((a - 0.5) * contraste + 0.5, 0, 1)
    gris = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(celda / 3))
    g = np.asarray(gris, dtype=np.float32) / 255

    s = 3  # supermuestreo
    lienzo = Image.new("L", (ancho * s, alto * s), 0)
    d = ImageDraw.Draw(lienzo)
    th = math.radians(angulo)
    c, sn = math.cos(th), math.sin(th)
    diag = int(math.hypot(ancho, alto)) + celda * 2
    cx, cy = ancho / 2, alto / 2
    for j in range(-diag // celda, diag // celda + 1):
        for i in range(-diag // celda, diag // celda + 1):
            u, v = i * celda, j * celda
            x = cx + u * c - v * sn
            y = cy + u * sn + v * c
            if not (0 <= x < ancho and 0 <= y < alto):
                continue
            oscuro = 1 - g[int(y), int(x)]
            r = celda * 0.72 * math.sqrt(oscuro)
            if r < 0.25:
                continue
            d.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=255)
    mascara = lienzo.resize((ancho, alto), Image.LANCZOS)
    salida = Image.new("RGB", (ancho, alto), hex_rgb(papel))
    salida.paste(Image.new("RGB", (ancho, alto), hex_rgb(tinta)), mask=mascara)
    return salida


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("entrada")
    p.add_argument("salida")
    p.add_argument("--tinta", default="#2149D8")
    p.add_argument("--papel", default="#E7E5E0")
    p.add_argument("--celda", type=int, default=7)
    p.add_argument("--ancho", type=int, default=1400)
    p.add_argument("--angulo", type=float, default=15)
    p.add_argument("--contraste", type=float, default=1.25)
    a = p.parse_args()
    semitono(Image.open(a.entrada), a.tinta, a.papel, a.celda, a.ancho, a.angulo, a.contraste).save(a.salida, optimize=True)
