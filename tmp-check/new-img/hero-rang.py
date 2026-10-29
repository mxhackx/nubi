#!/usr/bin/env python3
"""Profil de luminance par rangée du cadre que rend `PageHero` pour une photo.

`PageHero` pose l'image en `object-cover`, centrée à 50 % / 50 %, dans un cadre
de `92vh`. Le hero de /carte ne porte pas le bandeau (il n'est pas dans la
table de `chrome.ts`), donc son cadre est exactement 92 % de la hauteur du
viseur : 828 px à 1440 x 900, 776 px à 390 x 844.

Le script découpe le rang de la photo comme le navigateur le voit, puis rend la
moyenne et la médiane de luminance par bande de 5 % de hauteur. C'est ce profil
qui dit où une écriture ivoire peut se poser sans qu'on assombrisse le cadre.
"""
import sys
from pathlib import Path

from PIL import Image

IVOIRE = (0xF6, 0xF2, 0xE9)
CADRES = {"pc": (1440, 900), "390": (390, 844)}


def rec(src, w, vh):
    """Le crop `object-cover` d'un cadre de `vh` = 92 % de la hauteur du viseur."""
    h = round(vh * 0.92)
    sw, sh = src.size
    scale = max(w / sw, h / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = src.resize((nw, nh), Image.LANCZOS)
    ox = (nw - w) // 2
    oy = (nh - h) // 2
    return im.crop((ox, oy, ox + w, oy + h)), h


def rel(px):
    def ch(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(px[0]) + 0.7152 * ch(px[1]) + 0.0722 * ch(px[2])


def lum(px):
    return 255 * (0.2126 * px[0] + 0.7152 * px[1] + 0.0722 * px[2]) / 255


def ratio(a, b):
    la, lb = rel(a), rel(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def main(paths):
    for p in paths:
        src = Image.open(p).convert("RGB")
        print(f"\n=== {Path(p).name} ({src.width}x{src.height}) ===")
        for ck, (w, vh) in CADRES.items():
            crop, h = rec(src, w, vh)
            print(f"-- cadre {ck} : {w} x {h} px (92vh) --")
            print(f"{'bande':>12}{'y0':>6}{'y1':>6}{'moy':>8}{'p95':>8}{'C ivoire':>10}")
            for i in range(20):
                y0, y1 = int(h * i / 20), int(h * (i + 1) / 20)
                band = crop.crop((0, y0, w, y1))
                px = list(band.getdata())
                ls = sorted(lum(q) for q in px)
                n = len(ls)
                mean = sum(ls) / n
                p95 = ls[int(n * 0.95)]
                med = ls[n // 2]
                # le pixel médian en luminance, retrouvé parmi les pixels
                med_px = next(q for q in px if abs(lum(q) - med) < 0.5)
                print(
                    f"{i * 5:>6}-{(i + 1) * 5:>4}%{y0:>6}{y1:>6}"
                    f"{mean:>8.1f}{p95:>8.1f}{ratio(IVOIRE, med_px):>10.2f}"
                )
            crop.save(f"/home/ares/nubi/tmp-check/new-img/cadre-{ck}-{Path(p).stem}.jpg", quality=88)


if __name__ == "__main__":
    main(sys.argv[1:])
