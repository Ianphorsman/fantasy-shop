import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getRarityBorderColor } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { QuickBuyButton } from "./QuickBuyButton";
import type { Item } from "@/lib/db/schema";

interface ItemCardProps {
  item: Item;
  userGold?: number | null;
}

const categoryIcons: Record<string, string> = {
  weapon: "⚔️",
  mount: "🐎",
  armor: "🛡️",
  skin: "✨",
};

export function ItemCard({ item, userGold }: ItemCardProps) {
  const canAfford = userGold !== null && userGold !== undefined && userGold >= item.price;

  return (
    <Link href={`/shop/${item.id}`}>
      <Card
        className={cn(
          "group h-full transition-all duration-200 hover:scale-[1.02] hover:border-zinc-600",
          getRarityBorderColor(item.rarity)
        )}
      >
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{categoryIcons[item.category]}</span>
              <CardTitle className="text-lg group-hover:text-purple-400 transition-colors">
                {item.name}
              </CardTitle>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge variant="rarity" rarity={item.rarity}>
              {item.rarity}
            </Badge>
            <Badge variant="category">{item.category}</Badge>
            {item.classRestriction && (
              <Badge
                variant="class"
                characterClass={item.classRestriction}
              >
                {item.classRestriction}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-zinc-400 line-clamp-2">{item.description}</p>
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <div className="flex items-center gap-1">
            <span className="text-yellow-500">🪙</span>
            <span className="text-xl font-bold text-zinc-100">
              {item.price.toLocaleString()}
            </span>
          </div>
          <QuickBuyButton
            itemId={item.id}
            price={item.price}
            canAfford={canAfford}
          />
        </CardFooter>
      </Card>
    </Link>
  );
}
