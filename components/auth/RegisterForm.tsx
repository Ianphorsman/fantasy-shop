"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/actions/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import Link from "next/link";

const characterClasses = [
  {
    id: "warrior",
    name: "Warrior",
    icon: "⚔️",
    description: "Master of melee combat and heavy armor",
    color: "border-red-500 bg-red-500/10",
  },
  {
    id: "mage",
    name: "Mage",
    icon: "🔮",
    description: "Wielder of arcane magic and elemental power",
    color: "border-blue-500 bg-blue-500/10",
  },
  {
    id: "ranger",
    name: "Ranger",
    icon: "🏹",
    description: "Expert marksman and nature companion",
    color: "border-green-500 bg-green-500/10",
  },
  {
    id: "rogue",
    name: "Rogue",
    icon: "🗡️",
    description: "Silent assassin and master of shadows",
    color: "border-purple-500 bg-purple-500/10",
  },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState<string>("warrior");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await registerUser(formData);

      if (result.success) {
        router.push("/login?registered=true");
      } else {
        setError(result.error || "Registration failed");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <Input
        id="name"
        name="name"
        type="text"
        label="Character Name"
        placeholder="Your character name"
        required
        autoComplete="name"
      />

      <Input
        id="email"
        name="email"
        type="email"
        label="Email"
        placeholder="adventurer@aethermoor.com"
        required
        autoComplete="email"
      />

      <Input
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="••••••••"
        required
        autoComplete="new-password"
        minLength={6}
      />

      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-3">
          Choose Your Class
        </label>
        <input type="hidden" name="characterClass" value={selectedClass} />
        <div className="grid grid-cols-2 gap-3">
          {characterClasses.map((charClass) => (
            <button
              key={charClass.id}
              type="button"
              onClick={() => setSelectedClass(charClass.id)}
              className={cn(
                "relative rounded-lg border-2 p-3 text-left transition-all",
                selectedClass === charClass.id
                  ? charClass.color
                  : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-600"
              )}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{charClass.icon}</span>
                <span className="font-medium text-zinc-100">
                  {charClass.name}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">{charClass.description}</p>
              {selectedClass === charClass.id && (
                <div className="absolute top-2 right-2 text-xs">✓</div>
              )}
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Creating account..." : "Create Account"}
      </Button>

      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="text-purple-400 hover:text-purple-300">
          Sign in
        </Link>
      </p>
    </form>
  );
}
