import { cn } from "@/lib/utils/cn";
import { HTMLAttributes, forwardRef } from "react";

type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
type CharacterClass = "warrior" | "mage" | "ranger" | "rogue";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "rarity" | "owned" | "category" | "class";
  rarity?: Rarity;
  characterClass?: CharacterClass;
}

const rarityColors: Record<Rarity, string> = {
  common: "bg-gray-500/20 text-gray-400 border-gray-500/50",
  uncommon: "bg-green-500/20 text-green-400 border-green-500/50",
  rare: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  epic: "bg-purple-500/20 text-purple-400 border-purple-500/50",
  legendary: "bg-orange-500/20 text-orange-400 border-orange-500/50",
};

const classColors: Record<CharacterClass, string> = {
  warrior: "bg-red-500/20 text-red-400 border-red-500/50",
  mage: "bg-blue-500/20 text-blue-400 border-blue-500/50",
  ranger: "bg-green-500/20 text-green-400 border-green-500/50",
  rogue: "bg-purple-500/20 text-purple-400 border-purple-500/50",
};

const classIcons: Record<CharacterClass, string> = {
  warrior: "⚔️",
  mage: "🔮",
  ranger: "🏹",
  rogue: "🗡️",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", rarity, characterClass, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide",
          {
            "bg-zinc-800 text-zinc-300 border-zinc-700": variant === "default",
            "bg-emerald-500/20 text-emerald-400 border-emerald-500/50": variant === "owned",
            "bg-zinc-700/50 text-zinc-400 border-zinc-600/50": variant === "category",
          },
          variant === "rarity" && rarity && rarityColors[rarity],
          variant === "class" && characterClass && classColors[characterClass],
          className
        )}
        {...props}
      >
        {variant === "class" && characterClass && (
          <span className="text-sm">{classIcons[characterClass]}</span>
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";

export function getRarityColor(rarity: Rarity): string {
  const colors: Record<Rarity, string> = {
    common: "text-gray-400",
    uncommon: "text-green-400",
    rare: "text-blue-400",
    epic: "text-purple-400",
    legendary: "text-orange-400",
  };
  return colors[rarity];
}

export function getRarityBorderColor(rarity: Rarity): string {
  const colors: Record<Rarity, string> = {
    common: "border-gray-500/50",
    uncommon: "border-green-500/50",
    rare: "border-blue-500/50",
    epic: "border-purple-500/50",
    legendary: "border-orange-500/50",
  };
  return colors[rarity];
}

export function getClassIcon(characterClass: CharacterClass): string {
  return classIcons[characterClass];
}
