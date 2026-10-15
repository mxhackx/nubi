import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";

/* =========================================================
   PHOTO ET TEXTE, EN FACE
   Le même face-à-face que les sections de /about : une colonne
   de texte, une photo 4/3 en vis-à-vis, et un lien qui tend vers la
   page suivante. `envers` inverse l'ordre pour que deux sections
   consécutives ne se ressemblent pas.
========================================================= */

export default function PhotoSplit({
  eyebrow,
  title,
  lede,
  paragraphs = [],
  image,
  alt,
  position,
  link,
  display = false,
  envers = false,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  paragraphs?: string[];
  image: string;
  alt: string;
  position?: string;
  link?: { label: string; href: string };
  display?: boolean;
  envers?: boolean;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
      {/* La colonne de texte se centre en portrait, comme les rangs de tête ;
          la photo reprenant sa colonne à lg, l'alignement revient à gauche. */}
      <div className={`text-center lg:text-left ${envers ? "lg:order-2" : ""}`}>
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <Reveal delay={70}>
          <h2
            className={`mt-5 text-[clamp(1.9rem,4.4vw,2.9rem)] ${display ? "face-display" : ""}`}
          >
            {title}
          </h2>
        </Reveal>
        <Reveal delay={130}>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-ink-soft lg:mx-0">
            {lede}
          </p>
        </Reveal>

        {paragraphs.length > 0 && (
          <div className="mx-auto mt-5 max-w-lg space-y-4 text-left leading-relaxed text-ink-soft lg:mx-0">
            {paragraphs.map((paragraphe, index) => (
              <Reveal key={paragraphe} delay={170 + index * 60}>
                <p>{paragraphe}</p>
              </Reveal>
            ))}
          </div>
        )}

        {link && (
          <Reveal delay={240}>
            <Link href={link.href} className="navlink mt-7 inline-block text-sm font-medium text-ink">
              {link.label}
            </Link>
          </Reveal>
        )}
      </div>

      <Reveal delay={120} className={envers ? "lg:order-1" : ""}>
        {/* Le cadre nu : le rayon de la maison, aucun filet ni aucune ombre.
            La page voisine est faite de photos qui vont d'un bord à l'autre ;
            une carte flottante y reprendrait le vieux geste. */}
        <div className="argent relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-photo)]">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="(max-width: 1023px) 87vw, 42vw"
            style={position ? { objectPosition: position } : undefined}
            className="object-cover"
          />
        </div>
      </Reveal>
    </div>
  );
}
