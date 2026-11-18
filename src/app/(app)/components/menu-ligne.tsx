import { formatPrixDuMenu, type PlatDuMenu } from "@/lib/nubi/menu-archive";

export function LigneMenuTexte({ plat }: { plat: PlatDuMenu }) {
  const prix = formatPrixDuMenu(plat);
  return (
    <li className="py-4 first:pt-0">
      <div className="flex items-baseline gap-3">
        <span className="text-[16px] font-semibold leading-snug text-encre md:text-[17px]">{plat.nom}</span>
        {prix ? (
          <>
            <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-encre/30" />
            <span className="shrink-0 text-[15px] font-semibold tabular-nums text-brun-clair">
              {prix}
              <span className="ml-1 text-[9px] font-normal tracking-wide text-encre/40">FCFA</span>
            </span>
          </>
        ) : null}
      </div>
      {plat.desc ? (
        <p className="mt-1 max-w-[46ch] text-[13px] italic leading-snug text-encre/55">{plat.desc}</p>
      ) : null}
      {plat.note ? (
        <p className="mt-1.5 text-[10.5px] uppercase tracking-[0.16em] text-brun-clair">
          {plat.note}
        </p>
      ) : null}
    </li>
  );
}
