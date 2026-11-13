import { formatPrixDuMenu, type PlatDuMenu } from "@/lib/nubi/menu-archive";
import { photoDuPlat } from "@/lib/nubi/menu-photos";

/* Une ligne de la carte : la vignette ronde du plat, son nom et sa
   description, un pointillé, un point et le prix. Elle sert à `/menu` (toute
   la carte) et à `/carte` (les sections avec leur grande image). */

const BRUN = "#8f5530";

function Vignette({ nom }: { nom: string }) {
  const photo = photoDuPlat(nom);
  return (
    <span className="relative block h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full bg-[#f1e7dd] shadow-[0_6px_16px_-8px_rgb(0_0_0/0.45)] sm:h-[76px] sm:w-[76px]">
      {photo ? (
        <img
          src={photo}
          alt=""
          loading="lazy"
          className={
            photo.startsWith("/images/menu/")
              ? "h-full w-full object-cover"
              : "h-full w-full origin-bottom scale-[1.9] object-cover object-bottom"
          }
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-[22%] block"
          style={{
            backgroundColor: `${BRUN}88`,
            WebkitMask: "url(/logo.svg) center / contain no-repeat",
            mask: "url(/logo.svg) center / contain no-repeat",
          }}
        />
      )}
    </span>
  );
}

export function LigneMenu({ plat }: { plat: PlatDuMenu }) {
  const prix = formatPrixDuMenu(plat);
  return (
    <li className="flex break-inside-avoid items-center gap-4 py-4 sm:gap-5">
      <Vignette nom={plat.nom} />

      <div className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-snug text-encre">{plat.nom}</span>
        {plat.desc ? (
          <span className="mt-1 block text-[13px] italic leading-snug text-encre/55">{plat.desc}</span>
        ) : null}
        {plat.note ? (
          <span className="mt-1 block text-[10.5px] uppercase tracking-[0.16em]" style={{ color: BRUN }}>
            {plat.note}
          </span>
        ) : null}
      </div>

      {prix ? (
        <>
          <span
            aria-hidden="true"
            className="hidden w-8 shrink-0 border-t border-dotted border-encre/25 sm:block lg:w-10"
          />
          <span className="flex shrink-0 items-center gap-2.5 text-right">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-encre/70" />
            <span className="text-[15px] font-semibold tabular-nums text-encre">
              {prix}
              <span className="ml-1 text-[9px] font-normal tracking-wide text-encre/40">FCFA</span>
            </span>
          </span>
        </>
      ) : null}
    </li>
  );
}
