export default function AdminNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-encre px-6 text-center text-blanc">
      <p className="text-[10px] uppercase tracking-[0.25em] text-feu">
        Administration
      </p>

      <p className="font-revolve text-[clamp(4rem,12vw,7rem)] leading-[0.85] tracking-[-0.03em]">
        404
      </p>

      <h1 className="font-revolve text-[clamp(1.2rem,3vw,1.6rem)]">
        Cette page du bureau n’existe pas
      </h1>

      <p className="max-w-sm text-[12px] leading-6 text-mauve-clair/75">
        Repassez par la vue d’ensemble pour retrouver les actualités, les
        menus, les réservations et les contacts.
      </p>
    </div>
  );
}
