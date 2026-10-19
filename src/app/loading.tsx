import { Grain, Monogramme } from "./(app)/components/nubi-ui";

/* --- L'attente ---

   La page du serveur n'est pas encore arrivée ; le visiteur, lui, est déjà
   devant la porte. Plutôt qu'une roue qui tourne ou un logo qui pulse, le
   nom du lieu reste écrit dans le noir et une lumière le balaie, en boucle.

   Aucun script ici, aucune couleur posée à la main : le ghost et la lumière
   partagent exactement la même écriture, et c'est `globals.css` qui tient la
   bande de jour. Le nom garde donc la température du site — et la page se
   remet à zéro dès que le contenu arrive, sans état à effacer. */

export default function LoadingPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-9 overflow-hidden bg-noir text-ivoire">
      <Grain />

      {/* Le sceau d'abord, le nom ensuite : c'est l'ordre de l'ouverture, et
          l'attente du serveur est une ouverture avortée plutôt qu'une autre.
          À 48 px, l'anneau se trace à ~1 px ; il reste donc monté, et le
          monogramme hérite de l'ivoire du `main` sans se teindre lui-même. */}
      <Monogramme className="h-12 w-12 text-ivoire/60" />

      <div className="relative">
        {/* Le nom éteint : le repère où la lumière vient se poser. */}
        <span className="font-revolve block select-none text-[clamp(3.4rem,11vw,8rem)] leading-[0.86] tracking-[0.1em] text-ivoire/20">
          NUBI
        </span>

        {/* Le même nom, allumé par la bande qui traverse. */}
        <span
          aria-hidden="true"
          className="nubi-eclaire font-revolve pointer-events-none absolute inset-0 block select-none text-[clamp(3.4rem,11vw,8rem)] leading-[0.86] tracking-[0.1em]"
        >
          NUBI
        </span>
      </div>

      <span className="nubi-attente" aria-hidden="true" />

      <p className="text-[10px] font-medium uppercase tracking-[0.32em] text-ivoire/60">
        Chargement
      </p>
    </main>
  );
}
