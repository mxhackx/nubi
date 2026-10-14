"use client";

import { useState } from "react";
import SpecularButton from "./ui/SpecularButton";
import { CONTACT } from "@/lib/content";
import { CONTACT_PAGE, OBJETS, OBJET_PAR_DEFAUT, messageContact } from "@/lib/contact";
import { lienMail, lienWhatsApp } from "@/lib/reservation";

/* =========================================================
   LE FORMULAIRE DE CONTACT

   Pas de backend : le message se compose ici et part sur WhatsApp,
   par appel ou par e-mail — le contrat déjà pris par /book et
   /privatisation, affiché au lieu d'être caché.

   Une seule règle de validation : savoir qui écrit et comment lui
   répondre. Un téléphone ou une adresse mail suffit, pas les deux.
========================================================= */

const t = CONTACT_PAGE.message;

type Champs = {
  nom: string;
  telephone: string;
  email: string;
  objet: string;
  texte: string;
};

const VIDE: Champs = { nom: "", telephone: "", email: "", objet: OBJET_PAR_DEFAUT, texte: "" };

function champsRequis(champs: Champs) {
  const erreurs: string[] = [];
  if (!champs.nom.trim()) erreurs.push(t.erreurNom);
  if (!champs.telephone.trim() && !champs.email.trim()) erreurs.push(t.erreurCoordonnee);
  if (!champs.texte.trim()) erreurs.push(t.erreurTexte);
  return erreurs;
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="mb-1.5 block text-xs text-ink-soft">{children}</span>
);

export default function ContactForm() {
  const [champs, setChamps] = useState<Champs>(VIDE);
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [pret, setPret] = useState(false);

  const maj = (cle: keyof Champs) => (valeur: string) =>
    setChamps((current) => ({ ...current, [cle]: valeur }));

  const message = messageContact(champs);

  const soumettre = (event: React.FormEvent) => {
    event.preventDefault();
    const problemes = champsRequis(champs);
    setErreurs(problemes);
    if (problemes.length > 0) return;
    setPret(true);
    document.getElementById("relance")?.scrollIntoView({ block: "center" });
  };

  if (pret) {
    return (
      <div
        id="relance"
        className="rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface-raised p-7 shadow-[var(--shadow-card)] sm:p-8"
      >
        <p className="eyebrow">{t.eyebrow}</p>
        <h3 className="mt-3 text-[1.5rem]">{t.succes}</h3>
        <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-soft">{t.succesLede}</p>

        <pre className="mt-6 overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-control)] border border-[var(--color-line)] bg-[var(--color-canvas)] p-4 font-[family-name:var(--font-sans)] text-[0.8125rem] leading-relaxed">
          {message}
        </pre>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <SpecularButton href={lienWhatsApp(message)} size="md">
            {t.whatsapp}
          </SpecularButton>
          <SpecularButton href={`tel:${CONTACT.phoneDial}`} size="md" tone="line">
            {t.appel}
          </SpecularButton>
          <a href={lienMail(message)} className="navlink text-sm font-medium text-ink">
            {t.mail}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setPret(false)}
          className="navlink mt-5 block text-sm"
        >
          {t.relire}
        </button>

        <p className="mt-6 border-t border-[var(--color-line)] pt-4 text-xs leading-relaxed text-ink-soft">
          {t.note}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={soumettre} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <Label>{t.nom}</Label>
          <input
            className="field"
            type="text"
            autoComplete="name"
            value={champs.nom}
            placeholder={t.nomPlaceholder}
            onChange={(event) => maj("nom")(event.target.value)}
          />
        </label>

        <label className="block">
          <Label>{t.objet}</Label>
          <select
            className="field"
            value={champs.objet}
            onChange={(event) => maj("objet")(event.target.value)}
          >
            {OBJETS.map((objet) => (
              <option key={objet} value={objet}>
                {objet}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <Label>{t.telephone}</Label>
          <input
            className="field"
            type="tel"
            autoComplete="tel"
            value={champs.telephone}
            placeholder={t.telephonePlaceholder}
            onChange={(event) => maj("telephone")(event.target.value)}
          />
        </label>

        <label className="block">
          <Label>{t.email}</Label>
          <input
            className="field"
            type="email"
            autoComplete="email"
            value={champs.email}
            placeholder={t.emailPlaceholder}
            onChange={(event) => maj("email")(event.target.value)}
          />
        </label>
      </div>

      <label className="block">
        <Label>{t.texte}</Label>
        <textarea
          className="field min-h-[9rem] resize-y"
          rows={5}
          value={champs.texte}
          placeholder={t.textePlaceholder}
          onChange={(event) => maj("texte")(event.target.value)}
        />
      </label>

      {erreurs.length > 0 && (
        <ul aria-live="polite" className="space-y-1.5 border-t border-[var(--color-wine-soft)] pt-4">
          {erreurs.map((erreur) => (
            <li key={erreur} className="text-sm text-wine">
              {erreur}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-[var(--color-line)] pt-6">
        <SpecularButton type="submit" size="lg">
          {t.submit}
        </SpecularButton>
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="navlink text-sm font-medium text-ink"
        >
          {t.direct}
        </a>
      </div>

      <p className="text-xs leading-relaxed text-ink-soft">{t.note}</p>
    </form>
  );
}
