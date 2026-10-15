import Link from "next/link";

/* =========================================================
   LE BOUTON DE LA MAISON

   Deux styles, un seul mouvement, et plus rien de calculé : la matière est
   toute entière dans `.plaque`, `.plaque-pleine` et `.plaque-nue` à la fin de
   `globals.css`. Le composant ne fait que poser les classes — il n'est donc
   « client » nulle part, et aucune page n'embarque de WebGL pour aligner
   deux portées.

     · `pleine`  — le style du pied de page, généralisé : lavis nacré au
       repos, la couleur du lieu sous la main. C'est l'action principale.
     · `nue`     — le second style : le filet seul, sans fond. C'est la
       seconde action d'une portée — voir la carte, nous écrire, appeler.

   `fond="sombre"` n'est pas une troisième finition mais la même paire
   retournée : posée sur une photo ou sur l'encre, la pleine se charge du
   violet dès le repos et la nue prend le crème.

   Les trois tailles reprennent au pixel près l'échelle du bouton qu'elle
   remplace : mêmes graisses, mêmes paddings, même 4 px d'angle.
========================================================= */

const TAILLES = {
  sm: "px-[1.15rem] py-[0.55rem] text-[0.8125rem]",
  md: "px-[1.7rem] py-[0.8rem] text-[0.9375rem]",
  lg: "px-[2.2rem] py-4 text-[1.0625rem]",
} as const;

type Props = {
  children: React.ReactNode;
  /** Une adresse mène à un `<Link>`, son absence à un `<button>`. */
  href?: string;
  type?: "button" | "submit";
  taille?: keyof typeof TAILLES;
  variante?: "pleine" | "nue";
  fond?: "clair" | "sombre";
  /** L'état choisi : date, catégorie, espace déjà retenu. */
  active?: boolean;
  disabled?: boolean;
  className?: string;
};

export default function Bouton({
  children,
  href,
  type = "button",
  taille = "md",
  variante = "pleine",
  fond = "clair",
  active = false,
  disabled = false,
  className = "",
}: Props) {
  const classes = [
    "plaque",
    variante === "nue" ? "plaque-nue" : "plaque-pleine",
    fond === "sombre" ? "plaque-nuit" : "",
    TAILLES[taille],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} data-on={active ? "true" : undefined}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      data-on={active ? "true" : undefined}
    >
      {children}
    </button>
  );
}
