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

from PIL import Image

PUBLIC = os.path.join(os.path.dirname(__file__), "..", "public")
OUT = os.path.join(PUBLIC, "images")

# Cible "carte": les visuels produit verticaux 1080x1920 du menu.
CARD = (810, 1440)
# Cible "photo": les photos d'ambiance, plus jamais pleines résolution.
PHOTO_MAX = 1800

QUALITY = 82

# nom du fichier dans public/ -> slug de sortie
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
    "IMG_8232.jpg": ("nubi-nuit-illumine-3", "photo"),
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
}


def on_disk():
    """Index des fichiers de public/ par nom normalisé en NFC.

    Certains fichiers sont stockés en NFD (accents décomposés) alors que la
    registry est en NFC : sans rapprochement, « POISSON BRAISÉ.png » passe pour
    introuvable alors qu'il existe.
    """
    index = {}
    for name in os.listdir(PUBLIC):
        index.setdefault(unicodedata.normalize("NFC", name), name)
    return index


DISK = on_disk()


def resolve(source_name):
    real = DISK.get(unicodedata.normalize("NFC", source_name))
    return None if real is None else os.path.join(PUBLIC, real)


def prepare(source_name, slug, kind):
    src = resolve(source_name)

    if src is None:
        return None, "MANQUANT"

    with Image.open(src) as image:
        image = image.convert("RGB")

        if kind == "card":
            image.thumbnail(CARD, Image.LANCZOS)
        else:
            image.thumbnail((PHOTO_MAX, PHOTO_MAX), Image.LANCZOS)

        out = os.path.join(OUT, f"{slug}.webp")
        image.save(out, "WEBP", quality=QUALITY, method=6)

    return out, f"{image.width}x{image.height}"


def main():
    os.makedirs(OUT, exist_ok=True)

    missing = []
    total_bytes = 0

    for source_name, (slug, kind) in ASSETS.items():
        out, info = prepare(source_name, slug, kind)

        if out is None:
            missing.append(source_name)
            continue

        total_bytes += os.path.getsize(out)
        print(f"{slug}.webp".ljust(38), info)

    print(f"\n{len(ASSETS) - len(missing)} visuels -> {OUT}")
    print(f"poids total: {total_bytes / 1_048_576:.1f} Mo")

    if missing:
        print(f"\nintrouvables ({len(missing)}):")
        for name in missing:
            print("  -", name)
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
