"""Genera assets/js/datos.js a partir de tools/reels.tsv (vistas leídas de Instagram) y de las listas de abajo.
Uso: python3 tools/datos.py"""
import csv
import datetime
import json
import pathlib
import subprocess

RAIZ = pathlib.Path(__file__).resolve().parent.parent
MEDIDO = "2026-12-17"
A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"


def fecha(codigo):  # fecha de publicación a partir del código del reel
    n = 0
    for ch in codigo:
        n = n * 64 + A.index(ch)
    ms = (n >> 23) + 1314220021721
    return datetime.datetime.fromtimestamp(ms / 1000, datetime.UTC).date().isoformat()


CUENTAS = {
    "hermetikproject": {"nombre": "Hermetik", "tipo": "Marca de ropa"},
    "xtra2upv": {"nombre": "Xtra2 UPV", "tipo": "Equipo de aeronáutica de la UPV"},
}

# Qué reels de cada cuenta son míos (los demás no cuentan en los resultados)
XTRA2_MIOS = {"DYQB9OQNEZ_"}  # tráiler de LINCE (los unboxings son stories)

# Escaparate: (cuenta, código, título, forma v/h). El archivo es assets/video/<cuenta sin _>_<código>.mp4
DESTACADOS = json.loads((RAIZ / "tools/destacados.json").read_text())


def mio(cuenta, codigo):  # solo cuentan las cuentas de CUENTAS (LOW KOST quedó fuera el 2026-12-17)
    if cuenta not in CUENTAS:
        return False
    if cuenta == "xtra2upv":
        return codigo in XTRA2_MIOS
    return True


filas = list(csv.DictReader(open(RAIZ / "tools/reels.tsv"), delimiter="\t"))
todos = [{"cuenta": f["cuenta"], "codigo": f["codigo"], "vistas": int(f["vistas"]), "fecha": fecha(f["codigo"])}
         for f in filas if mio(f["cuenta"], f["codigo"])]
# los destacados pueden ser de fuera de CUENTAS (el ejemplo de motion graphics de punto8)
vistas = {f["codigo"]: {"vistas": int(f["vistas"]), "fecha": fecha(f["codigo"])} for f in filas}
destacados = []
for d in DESTACADOS:
    archivo = d["cuenta"].lstrip("_") + "_" + d["codigo"]
    r = vistas[d["codigo"]]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                str(RAIZ / f"assets/video/{archivo}.mp4")], capture_output=True, text=True).stdout)
    destacados.append({**d, "vistas": r["vistas"], "fecha": r["fecha"], "duracion": round(dur, 1),
                       "video": f"assets/video/{archivo}.mp4", "poster": f"assets/poster/{archivo}.jpg"})

# Cifras globales de todo mi trabajo (también lo que no está en esta página): estimación propia, no medida
GLOBAL = {"vistas": 1_500_000, "reels": 200}

datos = {"medido": MEDIDO, "cuentas": CUENTAS, "global": GLOBAL, "destacados": destacados, "todos": todos}
(RAIZ / "assets/js/datos.js").write_text(
    "// Generado por tools/datos.py: no editar a mano\nwindow.DATOS = "
    + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n")
for c in CUENTAS:
    v = [r["vistas"] for r in todos if r["cuenta"] == c]
    print(c, len(v), sum(v), max(v))
print("total", len(todos), sum(r["vistas"] for r in todos))
