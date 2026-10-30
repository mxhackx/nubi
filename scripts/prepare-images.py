#!/usr/bin/env python3
"""
Prépare les visuels NUBI pour le web.

Les originaux de public/ pèsent jusqu'à 6 Mo en 4284x5712 et portent des noms
contenant espaces, accents et emojis — donc des URLs cassées. Ce script copie
une version optimisée (WebP, nom ASCII) vers public/images/, sans jamais toucher
aux originaux.

Dépendance: Pillow (pip install Pillow)

Usage: python3 scripts/prepare-images.py
"""

import os
import sys
import unicodedata

from PIL import Image, ImageOps

PUBLIC = os.path.join(os.path.dirname(__file__), "..", "public")
OUT = os.path.join(PUBLIC, "images")

# Cible "carte": les visuels produit verticaux 1080x1920 du menu.
CARD = (810, 1440)
# Cible "photo": les photos d'ambiance, plus jamais pleines résolution.
PHOTO_MAX = 1800
# Cible "hero": le cadre pleine largeur d'une page. Un hero est rogné par
# `object-cover` dans un cadre de 92 `vh` : quand le rendu est borné à 1800,
# le navigateur AGRANDIT l'image pour remplir la hauteur, et le cadre monte
# en douceur. 2 600 px côté long, c'est la largeur du viseur (1 440) fois le
# facteur de rognage mesuré (1,25), soit une descente — jamais une montée.
HERO_MAX = 2600

QUALITY = 82

# nom du fichier dans public/ -> slug de sortie
#   "fichier": (slug, "photo")                      un visuel entier
#   "fichier": (slug, "photo", (l, t, r, b))        un recadrage, en fractions
#   "fichier": [(slug, ...), (slug, ...)]           plusieurs visuels
# "card" rend le format produit 810x1440, "photo" borne la plus grande côté à
# 1800 px. Un chemin qui porte son dossier (`new_img/…`) est lu où il est.
ASSETS = {
    # --- Cocktails (cartes signature) ---
    "Aperol Spritz.png": ("cocktail-aperol-spritz", "card"),
    "BOURBON SOUR VANILLE.png": ("cocktail-bourbon-sour-vanille", "card"),
    "DRAGON KISS.png": ("cocktail-dragon-kiss", "card"),
    "Fresh up.png": ("cocktail-fresh-up", "card"),
    "Long Island Ice tea.png": ("cocktail-long-island-ice-tea", "card"),
    "MOJITO KIWI.png": ("cocktail-mojito-kiwi", "card"),
    "MOJITO MYRTILLE.png": ("cocktail-mojito-myrtille", "card"),
    "MOJITO PASSION.png": ("cocktail-mojito-passion", "card"),
    "MOJITO PITAYA.png": ("cocktail-mojito-pitaya", "card"),
    "Margarita.png": ("cocktail-margarita", "card"),
    "Nubi Vibes.png": ("cocktail-nubi-vibes", "card"),
    "PASSION ROYALE.png": ("cocktail-passion-royale", "card"),
    "Passion Spritz.png": ("cocktail-passion-spritz", "card"),
    "Pornstar Martini_.png": ("cocktail-pornstar-martini", "card"),
    "STRAWBERRY SUNSET.png": ("cocktail-strawberry-sunset", "card"),
    "St-Germain Spritz.png": ("cocktail-st-germain-spritz", "card"),
    "Tentation.png": ("cocktail-tentation", "card"),
    # --- Plats (cartes signature) ---
    "CALAMARS À L’AIL ET AU PERSIL.png": ("plat-calamars-ail-persil", "card"),
    "Neems Poulets.png": ("plat-neems-poulets", "card"),
    "PIZZA REINE.png": ("plat-pizza-reine", "card"),
    "POISSON BRAISÉ.png": ("plat-poisson-braise", "card"),
    # --- Plats (fonds sombres, sans nom d'origine) ---
    "1.png": ("plat-pizza-garnie", "card"),
    "2.png": ("plat-poulet-grille-sauces", "card"),
    "3.png": ("plat-bowl-riz-poke", "card"),
    "4.png": ("plat-bowl-legumes", "card"),
    "5.png": ("plat-burger-frites", "card"),
    "6.png": ("plat-ailes-poulet", "card"),
    "7.png": ("plat-fruits-mer-deux-sauces", "card"),
    "8.png": ("plat-brochettes-sauces", "card"),
    # --- Bar et nuit ---
    "IMG_8227.jpg": ("bar-neon-violet", "photo"),
    "IMG_8228.jpg": ("bar-neon-enseigne", "photo"),
    "IMG_8229.jpg": ("bar-neon-comptoir", "photo"),
    "IMG_6322.JPG (1).jpeg": ("salle-lumiere-bleue", "photo"),
    "Copie de IMG_2793.JPG": ("bar-lecture-menu-neon", "photo"),
    "Copie de IMG_2794.JPG": ("bar-cocktails-neon", "photo"),
    "Copie de IMG_2796.JPG": ("bar-comptoir-service", "photo"),
    "Copie de IMG_2801.JPG": ("bar-ambiance-rosees", "photo"),
    "Copie de IMG_2753.jpg": ("bar-cocktails-en-main", "photo"),
    "Copie de IMG_1096.JPG.jpeg": ("bar-cocktail-rose", "photo"),
    "Copie de IMG_8493.JPG.jpeg": ("soiree-robe-noire-bar", "photo"),
    "Copie de IMG_8497.JPG.jpeg": ("soiree-bar-neon-2", "photo"),
    "Copie de IMG_8498.JPG.jpeg": ("soiree-bar-neon-3", "photo"),
    "Copie de IMG_8499.JPG.jpeg": ("soiree-bar-neon-4", "photo"),
    "Copie de IMG_8505.JPG.jpeg": ("soiree-bar-neon-5", "photo"),
    "Copie de IMG_8507.JPG.jpeg": ("soiree-bar-neon-6", "photo"),
    "Copie de IMG_9876.JPG.jpeg": ("soiree-terrasse-bar", "photo"),
    "Copie de IMG_9884.JPG.jpeg": ("soiree-cocktail-terrasse", "photo"),
    "Copie de IMG_6081.jpg": ("soiree-bar-hote", "photo"),
    "Copie de IMG_6082.jpg": ("soiree-bar-hote-2", "photo"),
    "Copie de IMG_6317 (1).jpg": ("entree-file-de-nuit", "photo"),
    "Copie de IMG_3810.jpg": ("cocktail-rouge-neon-bar", "photo"),
    "Copy of MCB FEED IG POSTS MCB (1).png": ("cocktail-rose-fleur-bar", "photo"),
    "IMG_6322.JPG.jpeg": ("salle-neon-escaliers", "photo"),
    # --- Façade et extérieur ---
    "IMG_3777.jpg": ("facade-nuit-1", "photo"),
    "Copie de IMG_3777.jpg": ("facade-nuit-large", "photo"),
    "IMG_3778.jpg": ("facade-nuit-2", "photo"),
    "IMG_3779.jpg": ("facade-nuit-3", "photo"),
    "IMG_3780.jpg": ("facade-nuit-4", "photo"),
    "IMG_3781.jpg": ("facade-nuit-5", "photo"),
    "IMG_3813.jpg": ("nubi-exterieur-soiree", "photo"),
    "IMG_3814.jpg": ("nubi-entree-soiree", "photo"),
    "IMG_3815.jpg": ("nubi-facade-plein-pied", "photo"),
    "IMG_8230.jpg": ("nubi-nuit-illumine-1", "photo"),
    "IMG_8231.jpg": ("nubi-nuit-illumine-2", "photo"),
    "IMG_8232.jpg": [
        ("nubi-nuit-illumine-3", "photo"),
        # Le fronton de `/privatisation` depuis le 2026-10-30 : la façade de
        # nuit, presque noire, tient le chrome et l'écriture du haut sans
        # voile. Rendu en `hero` pour que le cadre de 92 `vh` descende au lieu
        # de monter (2 600 px sur le plus grand côté, voir HERO_MAX).
        ("privatisation-hero", "hero"),
    ],
    # --- Terrasse de jour ---
    "IMG_9598.jpg": ("terrasse-facade-jour", "photo"),
    "IMG_9599.jpg": ("terrasse-vue-jour", "photo"),
    "IMG_9600.jpg": ("terrasse-cabanes-blanches", "photo"),
    "IMG_9601.jpg": ("terrasse-chaises-coloriees", "photo"),
    "IMG_9602.jpg": ("terrasse-salon-noir", "photo"),
    "IMG_9603.jpg": ("terrasse-canapes-tresses", "photo"),
    "IMG_9604.jpg": ("terrasse-vue-mer", "photo"),
    "IMG_9605.jpg": ("terrasse-tables-orange", "photo"),
    "IMG_9606.jpg": ("terrasse-cabanes-alignees", "photo"),
    "IMG_9607.jpg": ("terrasse-transats", "photo"),
    "IMG_9608.jpg": ("terrasse-lounge", "photo"),
    "IMG_9609.jpg": ("terrasse-mobilier-blanc", "photo"),
    "Copie de IMG_9608.jpg": ("terrasse-vegetation-lounge", "photo"),
    # --- Cuisine et partage ---
    "Copie de IMG_6084.jpg": ("plateau-fruits-mer-partage", "photo"),
    "🍕 + ⚽ = Weekend parfait chez NUBI !Venez profiter de nos pizzas sur la terrasse et vivez la CAN.jpg": (
        "terrasse-pizza-weekend",
        "photo",
    ),
    "🍕 + ⚽ = Weekend parfait chez NUBI !Venez profiter de nos pizzas sur la terrasse et vivez la CAN (1).jpg": (
        "terrasse-pizza-weekend-2",
        "photo",
    ),
    "🍕 + ⚽ = Weekend parfait chez NUBI !Venez profiter de nos pizzas sur la terrasse et vivez la CAN (2).jpg": (
        "terrasse-pizza-weekend-3",
        "photo",
    ),
    # --- Événements privés ---
    "Copie de IMG_3154.JPG (1).jpeg": ("evenement-table-fleurs", "photo"),
    "Copie de IMG_3155.JPG (1).jpeg": ("evenement-decor-fleurs", "photo"),
    "Copie de IMG_3158.JPG (1).jpeg": ("evenement-grande-table", "photo"),
    "The girls, the vibes, the moments ✨Throwback to our Pre-Opening night at Nubi. @agency.mcb (1).jpg": (
        "pre-ouverture-tapis-rouge",
        "photo",
    ),
    "The girls, the vibes, the moments ✨Throwback to our Pre-Opening night at Nubi. @agency.mcb (2).jpg": (
        "pre-ouverture-pose-2",
        "photo",
    ),
    "The girls, the vibes, the moments ✨Throwback to our Pre-Opening night at Nubi. @agency.mcb.jpg": (
        "pre-ouverture-pose-3",
        "photo",
    ),
    "The girls, the vibes, the moments ✨Throwback to our Pre-Opening night at Nubi. @agency.mcb (3).jpg": (
        "pre-ouverture-terrasse-2",
        "photo",
    ),
    "The girls, the vibes, the moments ✨Throwback to our Pre-Opening night at Nubi. @agency.mcb (4).jpg": (
        "pre-ouverture-terrasse-3",
        "photo",
    ),
    # --- Dépôt du 2026-10-28 (`public/new_img/`) ---
    #
    # Trente fichiers sont arrivés, vingt-huit photos distinctes après deux
    # retraits mesurés : `IMG_9630.jpg` n'est pas une photographie mais une
    # planche-contact des autres, et `IMG_6319`/`IMG_6320` ont la même empreinte
    # MD5. Le dépôt reste entier sur disque — rien n'est supprimé —, la registry
    # ne retient qu'un plan par rafale : 6317 évince 6318, 7468 évince
    # 7469/7471/7472, 7475 évince 7474/7477, 7485 évince 7482. Trois plans
    # évincés comme ambiance gardent un recadrage rendu : 7473 (le verre
    # rouge) et 9625 (la tablée du milieu). Aucun des deux n'est appelé par la
    # carte depuis le 2026-10-28 — voir la loi plus bas. 7493 (le verre bleu)
    # n'a plus de fenêtre que 7499 ne donne mieux : le verre y est posé.
    "new_img/IMG_6311 (1).jpg": ("nuit-facade-danseurs", "photo"),
    "new_img/IMG_6312 (1).jpg": ("nuit-terrasse-tables", "photo"),
    "new_img/IMG_6313 (1).jpg": ("nuit-ecran-geant", "photo"),
    "new_img/IMG_6314 (1).jpg": ("nuit-terrasse-haute", "photo"),
    "new_img/IMG_6315 (1).jpg": ("nuit-piste-foule", "photo"),
    "new_img/IMG_6317 (1).jpg": ("nuit-duo-sur-piste", "photo"),
    "new_img/IMG_6319 (1).jpg": ("nuit-couples-face-facade", "photo"),
    "new_img/IMG_7466.jpg": ("table-robe-noire-face", "photo"),
    "new_img/IMG_7468.jpg": ("table-robe-noire-cocktail", "photo"),
    "new_img/IMG_7475.jpg": ("table-couple-eclate", "photo"),
    "new_img/IMG_7485.jpg": ("table-homme-cocktail-bleu", "photo"),
    "new_img/IMG_9626.jpg": [
        ("table-partage-trois-ages", "photo"),
        ("plat-neems-photo", "photo", (0.54, 0.75, 0.76, 0.97)),
    ],
    "new_img/IMG_9628.jpg": ("table-toasts-pergola", "photo"),
    # --- Le fond du hero de « La carte » (ordre du 2026-10-28) ---
    #
    # La tablée est rendue dans sa partie HAUTE, jusqu'à 55 % de sa hauteur :
    # le cadre de `PageHero` fait 92 `vh` et l'écriture s'y installe en haut.
    # Mesuré sur le fichier tel quel, le marbre clair monte dès 46 % du cadre à
    # 1 440 et dès 39 % à 390 — l'écriture ivoire y tombait dessus et il aurait
    # fallu la voiler d'un noir plat sur les trois quarts du cadre, ce que la
    # loi « ne pas assombrir les images » refuse. Rogner la source au lieu de
    # la peindre rend le même service sans toucher aux valeurs de la photo :
    # la table ne commence plus qu'à 78 % du cadre (68 % à 390), le noir de la
    # salle tient tout le bloc d'écriture, et les deux verres, les fourchettes
    # qui se croisent et le bord de la table restent au cadre.
    "new_img/IMG_7037.JPG": ("table-partage-nuit", "hero", (0.0, 0.0, 1.0, 0.55)),
    # Le troisième cadre de la galerie d'accueil (ordre du 2026-10-30) : la
    # photographie fournie remplace le comptoir néon dans l'album de la nuit.
    "new_img/IMG_7039.JPG": ("nuit-lumiere-rouge", "photo"),
    # --- Le fond du hero de l'inscription (ordre du 2026-10-30) ---
    #
    # « prend cette photo », fournie telle quelle : deux convives à une table de
    # la terrasse, la nuit, les fourchettes levées. Le fichier est rendu entier,
    # sans recadrage : le ciel noir du tiers haut tient l'écriture du fronton,
    # et la nappe claire du bas reste à sa valeur vraie — c'est le cadre de la
    # page, et non la photographie, qui se rogne (`object-cover`).
    "new_img/IMG_6582.JPG": ("nuit-table-convives", "hero"),
    # --- Les plats et les verres lus dans une tablée ---
    #
    # Six recadrages, déclarés en fractions du cadre redressé. Le fichier
    # d'origine n'est jamais retouché : `crop` se rejoue à chaque exécution, donc
    # un cadrage se corrige ici et se rend partout.
    #
    # Tous ces cadres se conforment au gabarit de la carte : /carte rend chaque
    # visuel dans un `aspect-[3/4]` en `object-cover`, donc un recadrage large
    # perdrait son assiette au centre du cadre. Les sources sont déjà en 3/4 :
    # une fraction de largeur égale à la fraction de hauteur rend un 3/4 exact,
    # et le plat entier se voit sans être rogné.
    #
    # LOI DU 2026-10-28 (« ne met pas de photos avec des gens qui bouffent dans
    # la carte ») : un visuel de carte montre l'assiette ou le verre, jamais la
    # tablée. Trois fenêtres ont donc été descendues sous le corps qui tenait
    # l'objet, et `IMG_7499` — l'homme au verre bleu — rend aujourd'hui le verre
    # POSE sur la table, à gauche du plateau. Trois autres recadrages n'ont pas
    # de fenêtre sans personne : l'assiette de neems et le verre de passion
    # royale sont tenus ou bordés de près, et le hurricane rouge est saisi à
    # pleine main sur les cinq plans de la série. Leurs rendus restent sur
    # disque — rien n'est effacé —, mais `src/lib/nubi/menu.ts` ne les appelle
    # plus : ces trois lignes de la carte reprennent leur carte imprimée, qui
    # photographie le même produit sur fond noir.
    "new_img/IMG_7499.jpg": [
        ("plat-burger-photo", "photo", (0.50, 0.68, 0.80, 0.98)),
        ("cocktail-curacao-bleu", "photo", (0.16, 0.60, 0.46, 0.90)),
    ],
    "new_img/IMG_7473.jpg": (
        "cocktail-strawberry-sunset-photo",
        "photo",
        (0.155, 0.42, 0.465, 0.73),
    ),
    "new_img/IMG_9625.jpg": [
        (
            "plat-fruits-mer-pommes-fondantes-photo",
            "photo",
            (0.13, 0.80, 0.33, 1.0),
        ),
        ("cocktail-passion-royale-photo", "photo", (0.4, 0.6, 0.61, 0.81)),
    ],
}


def on_disk():
    """Index des fichiers de public/, récursif, par nom normalisé en NFC.

    Certains fichiers sont stockés en NFD (accents décomposés) alors que la
    registry est en NFC : sans rapprochement, « POISSON BRAISÉ.png » passe pour
    introuvable alors qu'il existe.

    LA DESCENTE EST AJOUTÉE LE 2026-10-28 : les visuels du lieu arrivent
    désormais par dossier (`public/new_img/`), et un dépôt de photos n'est pas
    une raison d'en sortir les fichiers de leur dossier d'origine. L'index
    descend donc d'un niveau. Un nom simple reste résolu n'importe où, comme
    avant ; un nom qui porte déjà son dossier (`new_img/IMG_7499.jpg`) est pris
    tel quel.
    """
    index = {}

    for root, dirs, files in os.walk(PUBLIC):
        dirs[:] = [d for d in dirs if d not in {"images", "videos", "models"}]

        for name in files:
            rel = os.path.relpath(os.path.join(root, name), PUBLIC)
            index.setdefault(unicodedata.normalize("NFC", rel), rel)
            index.setdefault(unicodedata.normalize("NFC", name), rel)

    return index


DISK = on_disk()


def resolve(source_name):
    key = unicodedata.normalize("NFC", source_name)
    rel = DISK.get(key)

    if rel is None and "/" in key:
        rel = key if os.path.exists(os.path.join(PUBLIC, key)) else None

    return None if rel is None else os.path.join(PUBLIC, rel)


def prepare(source_name, slug, kind, crop=None):
    src = resolve(source_name)

    if src is None:
        return None, "MANQUANT"

    with Image.open(src) as image:
        # L'EXIF d'orientation est appliqué avant tout le reste : un JPEG
        # d'iPhone porte ses pixels en paysage et son affichage en portrait.
        # Sans ce redressement, la moitié des visuels du lieu sortent couchés.
        image = ImageOps.exif_transpose(image).convert("RGB")

        # Un recadrage en fractions (gauche, haut, droite, bas) se déclare dans
        # la registry : c'est ainsi qu'un plat lu dans une tablée devient une
        # image de carte, sans jamais retoucher le fichier d'origine.
        if crop:
            w, h = image.size
            l, t, r, b = (int(x * d) for x, d in zip(crop, (w, h, w, h)))
            image = image.crop((l, t, max(r, l + 1), max(b, t + 1)))

        if kind == "card":
            image.thumbnail(CARD, Image.LANCZOS)
        elif kind == "hero":
            image.thumbnail((HERO_MAX, HERO_MAX), Image.LANCZOS)
        else:
            image.thumbnail((PHOTO_MAX, PHOTO_MAX), Image.LANCZOS)

        out = os.path.join(OUT, f"{slug}.webp")
        image.save(out, "WEBP", quality=QUALITY, method=6)

    return out, f"{image.width}x{image.height}"


def rendus(spec):
    """Les visuels qu'un même fichier doit produire.

    La registry est indexée par fichier d'origine, donc un fichier ne peut pas
    y apparaître deux fois. Or une tablée photographiée vaut à la fois comme
    cadre d'album ET comme plat de carte, recadré. Une valeur seule est un
    rendu ; une liste de valeurs est plusieurs rendus du même fichier.
    """
    return [spec] if isinstance(spec[0], str) else spec


def main():
    os.makedirs(OUT, exist_ok=True)

    missing = []
    total_bytes = 0
    rendus_total = 0

    for source_name, spec in ASSETS.items():
        for entry in rendus(spec):
            slug, kind, *rest = entry
            crop = rest[0] if rest else None
            out, info = prepare(source_name, slug, kind, crop)

            if out is None:
                missing.append(source_name)
                continue

            total_bytes += os.path.getsize(out)
            rendus_total += 1
            print(f"{slug}.webp".ljust(38), info)

    print(f"\n{rendus_total} visuels -> {OUT}")
    print(f"poids total: {total_bytes / 1_048_576:.1f} Mo")

    if missing:
        print(f"\nintrouvables ({len(missing)}):")
        for name in missing:
            print("  -", name)
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
