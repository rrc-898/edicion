# rrc. · edición de reels

Portfolio of my short-form video editing work (Hermetik, LOW KOST, Xtra2 UPV): reels, real view counts, workflow and 2027 rates. Plain HTML/CSS/JS, no build step, served by GitHub Pages.

---

Portfolio de edición de reels. HTML, CSS y JS a mano, sin dependencias.

- `index.html`: portada, trabajo, resultados, cómo trabajo, tarifas y contacto.
- `assets/js/datos.js`: **generado** por `tools/datos.py` a partir de `tools/reels.tsv` (vistas de cada reel, leídas de Instagram) y de la lista `DESTACADOS`.
- `assets/video`, `assets/poster`: reels recodificados para web (H.264, 720p vertical / 1280×720 horizontal, máx. 40 s).

## Actualizar las vistas o añadir un reel

1. Edita `tools/reels.tsv` (cuenta, código del reel, vistas) y, si el reel va al escaparate, añádelo a `DESTACADOS` en `tools/datos.py`.
2. Pon su vídeo en `assets/video/<cuenta>_<código>.mp4` y su póster en `assets/poster/` (mismo nombre, `.jpg`).
3. `python3 tools/datos.py` y cambia `MEDIDO` por la fecha de la medición.

## Probar en local

```sh
python3 -m http.server 8899
```

Los vídeos de los clientes son suyos; se muestran como muestra de trabajo.
