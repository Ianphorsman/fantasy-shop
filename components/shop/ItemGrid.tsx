import { ItemCard } from "./ItemCard";
import type { Item } from "@/lib/db/schema";

interface ItemGridProps {
  items: Item[];
  ownedItemIds?: string[];
}

export function ItemGrid({ items, ownedItemIds = [] }: ItemGridProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-zinc-400 text-lg">No items found matching your filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          owned={ownedItemIds.includes(item.id)}
        />
      ))}
    </div>
  );
}
