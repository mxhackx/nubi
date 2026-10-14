import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-8 px-5 text-center">
      <Logo size="md" withBaseline={false} />
      <div>
        <p className="eyebrow">Erreur 404</p>
        <h1 className="mt-4 text-[clamp(2.2rem,6vw,3.2rem)]">Cette page n’existe pas.</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          La soirée, elle, continue à Togbin, sur la Route des Pêches.
        </p>
      </div>
      <Link href="/" className="navlink text-sm font-medium text-ink">
        Retour à l’accueil
      </Link>
    </main>
  );
}
