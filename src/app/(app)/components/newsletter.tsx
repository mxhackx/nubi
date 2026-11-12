"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { subscribeNewsletter } from "@/lib/nubi/api";

/* LA LETTRE DU NUBI — 2026-11-10, « rajoute le truc de newsletter dans le
   footer ». Un champ, une porte. Le bloc se pose en tête du pied de page ;
   `nuit` le passe sur le fond sombre de `/club`. */
export function NewsletterForm({
  nuit = false,
  variante = "clair",
}: {
  nuit?: boolean;
  /* `fond` : posé sur un aplat de couleur (le pied de page), champ blanc et
     bouton cerclé de blanc. */
  variante?: "clair" | "fond";
}) {
  const surFond = variante === "fond";
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok">("repos");
  const [erreur, setErreur] = useState("");

  async function envoyer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (etat === "envoi") return;
    setErreur("");
    setEtat("envoi");
    try {
      await subscribeNewsletter(email.trim());
      setEtat("ok");
      setEmail("");
    } catch (reason) {
      setEtat("repos");
      setErreur(
        reason instanceof Error ? reason.message : "Impossible de vous inscrire. Réessayez."
      );
    }
  }

  if (etat === "ok") {
    return (
      <p
        role="status"
        className={`flex items-center gap-3 text-[15px] ${nuit || surFond ? "text-white" : "text-encre"}`}
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center text-white ${surFond ? "border border-white" : "bg-or"}`}>
          <Check className="h-4 w-4" />
        </span>
        Merci, c&apos;est noté : la prochaine lettre arrive dans votre boîte.
      </p>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate className="w-full">
      <label htmlFor="newsletter-email" className="sr-only">
        Votre adresse email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="vous@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          className={`w-full min-w-0 flex-1 border px-4 py-3.5 text-[15px] outline-none transition-colors ${
            surFond
              ? "border-white bg-white text-encre placeholder:text-encre/50 focus:ring-2 focus:ring-white/60"
              : nuit
                ? "border-white/20 bg-white/5 text-white placeholder:text-white/40 focus:border-white/60"
                : "border-encre/20 bg-white text-encre placeholder:text-encre/40 focus:border-[#6b3f27]"
          }`}
        />
        <button
          type="submit"
          disabled={etat === "envoi"}
          className={`group inline-flex items-center justify-center gap-3 whitespace-nowrap px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-60 ${
            surFond
              ? "border border-white bg-transparent text-white transition-colors hover:bg-white hover:text-[#2a0b3f]"
              : "nubi-bouton"
          }`}
        >
          {etat === "envoi" ? "Envoi…" : "S'inscrire"}
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>

      {erreur ? (
        <p role="alert" className={`mt-3 text-[13px] ${surFond ? "text-white" : "text-or"}`}>
          {erreur}
        </p>
      ) : (
        <p className={`mt-3 text-[12px] ${surFond ? "text-white/70" : nuit ? "text-white/50" : "text-encre/50"}`}>
          Les prochains rendez-vous et les nouveautés du lieu, rien d&apos;autre.
        </p>
      )}
    </form>
  );
}
