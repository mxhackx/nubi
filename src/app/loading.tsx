import Image from "next/image";

export default function Loading() {
  return (
    <main className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center">
        {/* Logo */}
        <div className="relative flex h-24 w-24 items-center justify-center">
          {/* Outer ring */}
          <div className="absolute inset-0 animate-spin rounded-full border border-neutral-200 border-t-neutral-950" />

          {/* Logo */}
          <div className="relative flex h-16 w-16 items-center justify-center">
            <Image
              src="/logo.png"
              alt="Restaurant Logo"
              width={64}
              height={64}
              priority
              className="h-16 w-16 object-contain"
            />
          </div>
        </div>

        {/* Brand */}
        <div className="mt-8 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-neutral-400">
            Restaurant
          </p>

          <div className="mt-3 flex items-center justify-center gap-2">
            <span className="h-px w-6 bg-neutral-200" />
            <span className="text-xs tracking-[0.2em] text-neutral-500">
              EXPERIENCE
            </span>
            <span className="h-px w-6 bg-neutral-200" />
          </div>
        </div>

        {/* Loading indicator */}
        <div className="mt-10 flex items-center gap-2">
          <span className="h-1 w-1 animate-pulse rounded-full bg-neutral-950 [animation-delay:0ms]" />
          <span className="h-1 w-1 animate-pulse rounded-full bg-neutral-950 [animation-delay:200ms]" />
          <span className="h-1 w-1 animate-pulse rounded-full bg-neutral-950 [animation-delay:400ms]" />
        </div>
      </div>
    </main>
  );
}
