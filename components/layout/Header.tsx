"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { getCurrentUserGold, getCurrentUserCharacterClass } from "@/lib/actions/purchases";
import type { CharacterClass } from "@/lib/db/schema";

const classIcons: Record<CharacterClass, string> = {
  warrior: "⚔️",
  mage: "🔮",
  ranger: "🏹",
  rogue: "🗡️",
};

const classColors: Record<CharacterClass, string> = {
  warrior: "text-red-400",
  mage: "text-blue-400",
  ranger: "text-green-400",
  rogue: "text-purple-400",
};

export function Header() {
  const { data: session, status } = useSession();
  const [gold, setGold] = useState<number | null>(null);
  const [characterClass, setCharacterClass] = useState<CharacterClass | null>(null);

  useEffect(() => {
    if (session?.user) {
      getCurrentUserGold().then(setGold);
      getCurrentUserCharacterClass().then(setCharacterClass);
    }
  }, [session]);

  // Refresh gold periodically to catch updates after purchases
  useEffect(() => {
    if (!session?.user) return;

    const interval = setInterval(() => {
      getCurrentUserGold().then(setGold);
    }, 5000);

    return () => clearInterval(interval);
  }, [session]);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">⚔️</span>
              <span className="text-xl font-bold text-zinc-100">
                Aethermoor Chronicles
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link
                href="/shop"
                className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Shop
              </Link>
              {session && (
                <>
                  <Link
                    href="/inventory"
                    className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
                  >
                    Inventory
                  </Link>
                  <Link
                    href="/profile"
                    className="text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
                  >
                    Profile
                  </Link>
                </>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {status === "loading" ? (
              <div className="h-9 w-20 animate-pulse rounded-lg bg-zinc-800" />
            ) : session ? (
              <>
                <div className="flex items-center gap-2 rounded-lg bg-zinc-800/50 px-3 py-1.5 border border-zinc-700">
                  <span className="text-yellow-500 text-lg">🪙</span>
                  <span className="font-semibold text-yellow-400">
                    {gold !== null ? gold.toLocaleString() : "..."}
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  {characterClass && (
                    <span
                      className={`text-lg ${classColors[characterClass]}`}
                      title={characterClass.charAt(0).toUpperCase() + characterClass.slice(1)}
                    >
                      {classIcons[characterClass]}
                    </span>
                  )}
                  <span className="text-sm text-zinc-400">
                    {session.user?.name}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
