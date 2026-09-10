import Link from "next/link";
import { ArrowLeft, Apple, Globe2 } from "lucide-react";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-neutral-50 px-6 py-16 text-neutral-950 md:px-10">
      <div className="mx-auto max-w-md">
        <Link href="/" className="flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-950"><ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil</Link>
        <div className="mt-16 rounded-3xl border border-neutral-200 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">Espace personnel</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-.05em]">Créer votre compte<span className="font-normal italic">.</span></h1>
          <p className="mt-3 text-sm leading-6 text-neutral-500">Enregistrez vos préférences et simplifiez vos prochaines réservations.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2"><button type="button" className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 px-4 py-3 text-sm font-medium transition hover:border-neutral-950"><Globe2 className="h-4 w-4" /> Google</button><button type="button" className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 px-4 py-3 text-sm font-medium transition hover:border-neutral-950"><Apple className="h-4 w-4" /> Apple</button></div>
          <div className="my-7 flex items-center gap-3 text-xs text-neutral-400"><span className="h-px flex-1 bg-neutral-200" /> OU <span className="h-px flex-1 bg-neutral-200" /></div>
          <form className="space-y-4"><label className="block text-sm font-medium">Nom complet<input type="text" required className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:border-neutral-950" placeholder="Camille Roux" /></label><label className="block text-sm font-medium">Email<input type="email" required className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:border-neutral-950" placeholder="vous@example.com" /></label><label className="block text-sm font-medium">Mot de passe<input type="password" required className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:border-neutral-950" placeholder="8 caractères minimum" /></label><button type="submit" className="w-full rounded-full bg-neutral-950 px-5 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800">Créer mon compte</button></form>
          <p className="mt-7 text-center text-sm text-neutral-500">Déjà membre ? <Link href="/login" className="font-semibold text-neutral-950 underline">Se connecter</Link></p>
        </div>
      </div>
    </main>
  );
}
