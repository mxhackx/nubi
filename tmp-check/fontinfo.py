from fontTools.ttLib import TTFont
import sys

path = sys.argv[1]
f = TTFont(path)
c = f.getBestCmap()
print("fichier :", path)
print("famille :", f["name"].getDebugName(1), "|", f["name"].getDebugName(2))
print("upm :", f["head"].unitsPerEm, "| glyphes :", len(f.getGlyphOrder()))
print("jeu de caracteres :")
print("".join(chr(k) for k in sorted(c)))
print("noms de glyphes :", " ".join(f.getGlyphOrder()))
latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789éèêëàâäçïîôöûùüÉÈÊÀÂÇÏÔÛÙŒœ’'.,;:!?()&·–—°€"
print("manquants (latin utile) :", "".join(ch for ch in latin if ord(ch) not in c) or "aucun")
