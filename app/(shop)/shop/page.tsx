import { Suspense } from "react";
import { getItems } from "@/lib/actions/items";
import { getUserPurchasedItemIds, getUserCharacterClass, getCurrentUserGold } from "@/lib/actions/purchases";
import { ItemGrid } from "@/components/shop/ItemGrid";
import { CategoryFilter } from "@/components/shop/CategoryFilter";
import { auth } from "@/lib/auth/config";

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    rarity?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const session = await auth();

  const [ownedItemIds, userClass, userGold] = await Promise.all([
    session?.user?.id ? getUserPurchasedItemIds(session.user.id) : Promise.resolve([]),
    session?.user?.id ? getUserCharacterClass(session.user.id) : Promise.resolve(null),
    session?.user?.id ? getCurrentUserGold() : Promise.resolve(null),
  ]);

  // Fetch items with filtering for logged-in users
  const items = await getItems({
    category: params.category,
    rarity: params.rarity,
    userClass: userClass,
    excludeItemIds: ownedItemIds.length > 0 ? ownedItemIds : undefined,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Item Shop</h1>
        <p className="mt-2 text-zinc-400">
          Discover powerful weapons, majestic mounts, and legendary gear
        </p>
      </div>

      <div className="mb-8">
        <Suspense fallback={<div className="h-24 animate-pulse bg-zinc-800 rounded-lg" />}>
          <CategoryFilter />
        </Suspense>
      </div>

      <ItemGrid items={items} userGold={userGold} />
    </div>
  );
}
