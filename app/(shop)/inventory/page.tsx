import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import { getUserPurchases } from "@/lib/actions/purchases";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, getRarityBorderColor } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import Link from "next/link";

const categoryIcons: Record<string, string> = {
  weapon: "⚔️",
  mount: "🐎",
  armor: "🛡️",
  skin: "✨",
};

export default async function InventoryPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const purchases = await getUserPurchases(session.user.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100">Your Inventory</h1>
        <p className="mt-2 text-zinc-400">
          All the legendary items you&apos;ve collected on your journey
        </p>
      </div>

      {purchases.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-xl font-semibold text-zinc-200 mb-2">
              Your inventory is empty
            </h2>
            <p className="text-zinc-400 mb-6">
              Start your collection by purchasing items from the shop
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center rounded-lg bg-purple-600 px-6 py-3 font-medium text-white hover:bg-purple-700 transition-colors"
            >
              Browse Shop
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-zinc-400">
              {purchases.length} item{purchases.length !== 1 ? "s" : ""} in your
              collection
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {purchases.map(({ purchase, item }) => (
              <Link key={purchase.id} href={`/shop/${item.id}`}>
                <Card
                  className={cn(
                    "h-full transition-all duration-200 hover:scale-[1.02] hover:border-zinc-600",
                    getRarityBorderColor(item.rarity)
                  )}
                >
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {categoryIcons[item.category]}
                      </span>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="rarity" rarity={item.rarity}>
                        {item.rarity}
                      </Badge>
                      <Badge variant="category">{item.category}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-zinc-400 line-clamp-2 mb-4">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>
                        Purchased:{" "}
                        {new Date(purchase.purchasedAt).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-yellow-500">🪙</span>
                        {purchase.pricePaid.toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
