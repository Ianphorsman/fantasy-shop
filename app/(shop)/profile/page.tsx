import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import { getCurrentUserGold, getCurrentUserCharacterClass } from "@/lib/actions/purchases";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { CharacterClass } from "@/lib/db/schema";

const classIcons: Record<CharacterClass, string> = {
  warrior: "⚔️",
  mage: "🔮",
  ranger: "🏹",
  rogue: "🗡️",
};

const classDescriptions: Record<CharacterClass, string> = {
  warrior: "Masters of melee combat, warriors excel with heavy armor and powerful weapons. They stand at the front lines, protecting allies and crushing foes.",
  mage: "Wielders of arcane power, mages harness the elements to devastating effect. Their magical abilities make them formidable spellcasters.",
  ranger: "Expert marksmen and trackers, rangers are deadly at range. They commune with nature and strike swiftly from the shadows.",
  rogue: "Silent and deadly, rogues specialize in stealth and precision strikes. They excel at finding weaknesses and exploiting them.",
};

const classColors: Record<CharacterClass, string> = {
  warrior: "text-red-400",
  mage: "text-blue-400",
  ranger: "text-green-400",
  rogue: "text-purple-400",
};

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [gold, characterClass] = await Promise.all([
    getCurrentUserGold(),
    getCurrentUserCharacterClass(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Your Profile</h1>
        <p className="mt-2 text-zinc-400">
          View your adventurer details
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-yellow-500 text-2xl">🪙</span>
              Gold Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-yellow-400">
              {gold !== null ? gold.toLocaleString() : "0"}
            </p>
            <p className="text-sm text-zinc-400 mt-2">
              Use gold to purchase items from the shop
            </p>
          </CardContent>
        </Card>

        {characterClass && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className={`text-2xl ${classColors[characterClass]}`}>
                  {classIcons[characterClass]}
                </span>
                Character Class
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold capitalize ${classColors[characterClass]}`}>
                {characterClass}
              </p>
              <p className="text-sm text-zinc-400 mt-4">
                {classDescriptions[characterClass]}
              </p>
              <p className="text-xs text-zinc-500 mt-4">
                Your class determines which class-restricted items you can purchase.
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-2xl">👤</span>
              Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-zinc-500">Name</span>
                <p className="text-zinc-200">{session.user.name}</p>
              </div>
              <div>
                <span className="text-sm text-zinc-500">Email</span>
                <p className="text-zinc-200">{session.user.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
