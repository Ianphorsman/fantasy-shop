"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";

const categories = [
  { value: "all", label: "All Items", icon: "📦" },
  { value: "weapon", label: "Weapons", icon: "⚔️" },
  { value: "mount", label: "Mounts", icon: "🐎" },
  { value: "armor", label: "Armor", icon: "🛡️" },
  { value: "skin", label: "Skins", icon: "✨" },
];

const rarities = [
  { value: "all", label: "All Rarities" },
  { value: "common", label: "Common" },
  { value: "uncommon", label: "Uncommon" },
  { value: "rare", label: "Rare" },
  { value: "epic", label: "Epic" },
  { value: "legendary", label: "Legendary" },
];

export function CategoryFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category") || "all";
  const currentRarity = searchParams.get("rarity") || "all";

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/shop?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-zinc-400 mb-3">Category</h3>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.value}
              variant={currentCategory === category.value ? "primary" : "outline"}
              size="sm"
              onClick={() => updateFilter("category", category.value)}
            >
              <span className="mr-1.5">{category.icon}</span>
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-zinc-400 mb-3">Rarity</h3>
        <div className="flex flex-wrap gap-2">
          {rarities.map((rarity) => (
            <Button
              key={rarity.value}
              variant={currentRarity === rarity.value ? "primary" : "outline"}
              size="sm"
              onClick={() => updateFilter("rarity", rarity.value)}
            >
              {rarity.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
