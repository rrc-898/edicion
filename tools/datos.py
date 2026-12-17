"""Genera assets/js/datos.js a partir de tools/reels.tsv (vistas leídas de Instagram)
y de la lista de reels destacados de abajo. Uso: python3 tools/datos.py"""
import csv, datetime, json, pathlib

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
    "hermetikproject": {"nombre": "Hermetik", "tipo": "Marca de ropa", "color": "tinta"},
    "_lowkost": {"nombre": "LOW KOST", "tipo": "Grupo de música", "color": "rojo"},
    "xtra2upv": {"nombre": "Xtra2 UPV", "tipo": "Equipo de aeronáutica de la UPV", "color": "cielo"},
}

# Reels que se muestran en el escaparate (archivo en assets/video y assets/poster)
DESTACADOS = [
    ("hermetikproject", "DExfzjetgu6", "Genesis Collection, cápsula FW24", "v"),
    ("hermetikproject", "DFa9pP2Nyu0", "The big apple", "v"),
    ("hermetikproject", "DFF4ZDlNM1p", "Street vibes, sudadera con cremallera", "v"),
    ("hermetikproject", "DEk1hlENAfB", "Unboxing: a little bit of color", "v"),
    ("hermetikproject", "DGd9udgtKjJ", "El outfit completo", "v"),
    ("_lowkost", "DfknzmIMkfb", "Estreno de «Jugà fosca»", "v"),
    ("_lowkost", "DgGMijsCP0i", "Estreno de «L’últim carrer»", "v"),
    ("_lowkost", "DeZ3Pd7CV6y", "«Castanyà» con Arre AK", "v"),
    ("_lowkost", "DePjCh6CB20", "«Castanyà», videoclip (fragmento)", "h"),
    ("_lowkost", "DeH4oXQCRhu", "«Castanyà», adelanto", "h"),
    ("xtra2upv", "DYQB9OQNEZ_", "Presentación del avión LINCE", "h"),
    ("xtra2upv", "Dam3cFoNLHg", "Air Cargo Challenge, día 3: la final (fragmento)", "h"),
    ("xtra2upv", "DQLxL8eDboy", "El equipo en València Digital Summit 2025 (fragmento)", "h"),
    ("xtra2upv", "DaS7mputVxM", "Air Cargo Challenge, día 2: primeros vuelos (fragmento)", "h"),
]

filas = list(csv.DictReader(open(RAIZ / "tools/reels.tsv"), delimiter="\t"))
todos = [{"cuenta": f["cuenta"], "codigo": f["codigo"], "vistas": int(f["vistas"]),
          "fecha": fecha(f["codigo"])} for f in filas]
vistas = {r["codigo"]: r for r in todos}
destacados = []
for cuenta, codigo, titulo, forma in DESTACADOS:
    archivo = cuenta.lstrip("_") + "_" + codigo
    destacados.append({"cuenta": cuenta, "codigo": codigo, "titulo": titulo, "forma": forma,
                       "vistas": vistas[codigo]["vistas"], "fecha": vistas[codigo]["fecha"],
                       "video": f"assets/video/{archivo}.mp4", "poster": f"assets/poster/{archivo}.jpg"})

datos = {"medido": MEDIDO, "cuentas": CUENTAS, "destacados": destacados, "todos": todos}
(RAIZ / "assets/js/datos.js").write_text(
    "// Generado por tools/datos.py: no editar a mano\nwindow.DATOS = "
    + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n")
for c in CUENTAS:
    v = [r["vistas"] for r in todos if r["cuenta"] == c]
    print(c, len(v), sum(v), max(v))
print("total", len(todos), sum(r["vistas"] for r in todos))
