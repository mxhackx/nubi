#!/usr/bin/env python3
"""Mesure des deux bandes du fronton de l'accueil pour une photo donnée.

Le fronton rend l'image en `object-cover` dans un cadre 1440 x 900 (PC) et
390 x 756 (portable). Deux bandes comptent :
  · la bande de lecture, 35 -> 70 % de la hauteur : le mot NUBI et l'accroche ;
  · la bande de console, 78 -> 96 % : les portes et la console du pied.

Pour chacune : la moyenne brute de luminance (la loi d'acceptation la veut sous
~171/255) et le contraste de l'ivoire de la marque (#f6f2e9) contre la médiane
de la bande — le cas le plus fréquent sous l'écriture, pas le pire pixel.
"""
import sys
from pathlib import Path
from PIL import Image

IVOIRE = (0xF6, 0xF2, 0xE9)
CADRES = {"pc": (1440, 900), "390": (390, 756)}
BANDES = {"mot": (0.35, 0.70), "cons": (0.78, 0.96)}


def rec(src, w, h):
    """Le crop `object-cover` : on centre à 54 % / 46 % sous 768 px, au centre au-dessus."""
    sw, sh = src.size
    scale = max(w / sw, h / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = src.resize((nw, nh), Image.LANCZOS)
    ox = (nw - w) * (0.54 if w < 768 else 0.5)
    oy = (nh - h) * (0.46 if w < 768 else 0.5)
    return im.crop((int(ox), int(oy), int(ox) + w, int(oy) + h))


def lum(px):
    r, g, b = (c / 255 for c in px[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def rel(px):
    """Luminance relative WCAG (gamma corrigé)."""
    def ch(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = px[:3]
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def ratio(a, b):
    la, lb = rel(a), rel(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def stats(im):
    """La moyenne brute de la bande, et le pixel le plus proche de la médiane.

    C'est ce pixel-là qui sert de fond au calcul du contraste : la médiane de
    luminance seule ne dit rien de la teinte, et l'ivoire se mesure contre une
    couleur, pas contre un nombre.
    """
    px = list(im.getdata())
    ls = sorted((lum(p), p) for p in px)
    n = len(ls)
    return ls[n // 2][1], 255 * sum(v for v, _ in ls) / n


def main(paths):
    print(f"{'slug':<34}" + "".join(
        f"{k:>12}" for k in
        [f"{c} moy {b}" for c in CADRES for b in BANDES]
    ) + f"{'C mot 390':>12}{'C cons 390':>12}{'C mot PC':>11}")
    for p in paths:
        src = Image.open(p).convert("RGB")
        slug = Path(p).stem
        row = []
        cells = {}
        for ck, (cw, ch) in CADRES.items():
            crop = rec(src, cw, ch)
            for bk, (y0, y1) in BANDES.items():
                band = crop.crop((0, int(ch * y0), cw, int(ch * y1)))
                med, mean = stats(band)
                cells[(ck, bk)] = (med, mean)
                row.append(f"{mean:>12.1f}")
        c = [f"{ratio(IVOIRE, cells[k][0]):>12.2f}" for k in
             (("390", "mot"), ("390", "cons"), ("pc", "mot"))]
        print(f"{slug:<34}" + "".join(row) + "".join(c))


if __name__ == "__main__":
    main(sys.argv[1:])
