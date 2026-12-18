# rrc™ · edición de reels

Portfolio of my short-form video editing work (Hermetik, Xtra2 UPV, LOW KOST and two lifestyle personal brands): reels, real view counts, workflow and 2027 rates. Plain HTML/CSS/JS, no build step, served by GitHub Pages.

---

Portfolio de edición de reels. HTML, CSS y JS sin paso de compilación.

- `index.html`: portada, trabajo (Hermetik y Xtra2 con el documental), resultados, podrías ser tú (subida real de Hermetik), créditos, conóceme, cómo trabajo, tarifas (con el ejemplo de motion graphics de punto8) y contacto.
- `assets/js/datos.js`: **generado** por `tools/datos.py` a partir de `tools/reels.tsv` (vistas de cada reel, leídas de Instagram) y de `tools/destacados.json` (los reels del escaparate).
- `assets/video`, `assets/poster`: reels recodificados para web (H.264, 720 de ancho en vertical, 1280×720 el tráiler).
- `assets/vendor`: GSAP 3.15 (con ScrollTrigger y SplitText) y Lenis 1.3, copiados de npm.
- `assets/fonts`: Runiga (Brandsemut; licencia en `assets/fonts/licencias/Runiga-LEEME.txt`, gratis solo para uso personal), Anton, Apfel Grotezk y Necto Mono (Collletttivo, OFL). Licencias en `assets/fonts/licencias/`.

## Actualizar las vistas o añadir un reel

1. Edita `tools/reels.tsv` (cuenta, código del reel, vistas). Si el reel va al escaparate, añádelo a `tools/destacados.json`.
2. Pon su vídeo en `assets/video/<cuenta sin _>_<código>.mp4` y su póster en `assets/poster/` (mismo nombre, `.jpg`).
3. Cambia `MEDIDO` en `tools/datos.py` por la fecha de la medición y ejecuta `python3 tools/datos.py`.

## Probar en local

```sh
python3 -m http.server 8899
```

Los vídeos son de los clientes; se muestran como muestra de trabajo.

- Antes de publicar: `tools/version.sh` cambia la versión de los enlaces al CSS y al JS para que el navegador no use la caché antigua.
