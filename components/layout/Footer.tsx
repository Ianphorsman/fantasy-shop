export function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚔️</span>
            <span className="font-semibold text-zinc-300">
              Aethermoor Chronicles
            </span>
          </div>
          <p className="text-sm text-zinc-500">
            &copy; {new Date().getFullYear()} Aethermoor Chronicles. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
