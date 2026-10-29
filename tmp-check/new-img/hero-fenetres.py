#!/usr/bin/env python3
"""Fenêtres de cadrage essayées pour le hero de /carte.

Pour chaque fraction (l, t, r, b) appliquée à la source, le script rend le
cadre que `PageHero` montrerait à 1440 x 900 et à 390 x 844 (92 `vh`), puis
dit à quel pourcentage de la hauteur du cadre commence la table claire — la
seule zone où une écriture ivoire n'a pas besoin d'être protégée.
"""
import sys
from pathlib import Path

from PIL import Image

SRC = "/home/ares/nubi/public/new_img/IMG_7037.JPG"
CADRES = {"pc": (1440, 900), "390": (390, 844)}
FENETRES = {
    "entiere": (0.0, 0.0, 1.0, 1.0),
    "haut50": (0.0, 0.0, 1.0, 0.50),
    "haut55": (0.0, 0.0, 1.0, 0.55),
    "haut58": (0.0, 0.0, 1.0, 0.58),
    "haut62": (0.0, 0.0, 1.0, 0.62),
    "haut68": (0.0, 0.0, 1.0, 0.68),
    "haut74": (0.0, 0.0, 1.0, 0.74),
    "bandeau": (0.0, 0.06, 1.0, 0.78),
}


def cover(src, w, h):
    sw, sh = src.size
    scale = max(w / sw, h / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = src.resize((nw, nh), Image.LANCZOS)
    ox, oy = (nw - w) // 2, (nh - h) // 2
    return im.crop((ox, oy, ox + w, oy + h))


def lum(px):
    return 0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]


def main(_=None):
    src = Image.open(SRC).convert("RGB")
    w0, h0 = src.size

    for nom, (l, t, r, b) in FENETRES.items():
        box = (int(l * w0), int(t * h0), int(r * w0), int(b * h0))
        crop = src.crop(box)
        ligne = [f"{nom:<9} {crop.width}x{crop.height} ({crop.width/crop.height:.2f})"]
        for ck, (cw, ch) in CADRES.items():
            h = round(ch * 0.92)
            cadre = cover(crop, cw, h)
            px = list(cadre.getdata())
            # rangée par rangée : la première rangée dont la moyenne passe 110
            saut = None
            for y in range(h):
                row = [cadre.getpixel((x, y)) for x in range(0, cw, 6)]
                m = sum(lum(p) for p in row) / len(row)
                if m > 110:
                    saut = round(100 * y / h)
                    break
            ligne.append(f"{ck}: table dès {saut}%")
            cadre.save(f"/home/ares/nubi/tmp-check/new-img/fenetre-{nom}-{ck}.jpg", quality=88)
        print(" | ".join(ligne))


if __name__ == "__main__":
    main(sys.argv[1:])
