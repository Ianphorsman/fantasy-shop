import { notFound } from "next/navigation";
import Link from "next/link";
import { getItemById } from "@/lib/actions/items";
import { hasUserPurchasedItem, getUserCharacterClass } from "@/lib/actions/purchases";
import { auth } from "@/lib/auth/config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, getRarityColor, getRarityBorderColor } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PurchaseButton } from "@/components/shop/PurchaseButton";
import { cn } from "@/lib/utils/cn";

interface ItemDetailPageProps {
  params: Promise<{
    itemId: string;
  }>;
}

const categoryIcons: Record<string, string> = {
  weapon: "⚔️",
  mount: "🐎",
  armor: "🛡️",
  skin: "✨",
};

export default async function ItemDetailPage({ params }: ItemDetailPageProps) {
  const { itemId } = await params;
  const item = await getItemById(itemId);

  if (!item) {
    notFound();
  }

  const session = await auth();
  const [owned, userClass] = await Promise.all([
    session?.user?.id
      ? hasUserPurchasedItem(session.user.id, item.id)
      : Promise.resolve(false),
    session?.user?.id
      ? getUserCharacterClass(session.user.id)
      : Promise.resolve(null),
  ]);

  const stats = item.stats as Record<string, number> | null;
  const isWrongClass = item.classRestriction && userClass && item.classRestriction !== userClass;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/shop">
        <Button variant="ghost" size="sm" className="mb-6">
          ← Back to Shop
        </Button>
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Item Image/Icon Area */}
        <Card
          className={cn(
            "flex items-center justify-center aspect-square",
            getRarityBorderColor(item.rarity)
          )}
        >
          <div className="text-center">
            <span className="text-9xl">{categoryIcons[item.category]}</span>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Badge variant="rarity" rarity={item.rarity}>
                {item.rarity}
              </Badge>
              <Badge variant="category">{item.category}</Badge>
              {item.classRestriction && (
                <Badge variant="class" characterClass={item.classRestriction}>
                  {item.classRestriction} only
                </Badge>
              )}
            </div>
          </div>
        </Card>

        {/* Item Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1
                className={cn(
                  "text-3xl font-bold",
                  getRarityColor(item.rarity)
                )}
              >
                {item.name}
              </h1>
              {owned && <Badge variant="owned">Owned</Badge>}
            </div>
            <p className="mt-4 text-zinc-400 leading-relaxed">
              {item.description}
            </p>
            {isWrongClass && (
              <div className="mt-4 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
                This item is only available to {item.classRestriction}s. You are a {userClass}.
              </div>
            )}
          </div>

          {/* Stats */}
          {stats && Object.keys(stats).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(stats).map(([stat, value]) => (
                    <div
                      key={stat}
                      className="flex items-center justify-between rounded-lg bg-zinc-800 px-4 py-2"
                    >
                      <span className="text-sm text-zinc-400 capitalize">
                        {stat.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                      <span className="font-semibold text-purple-400">
                        {value >= 0 ? "+" : ""}{value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Price and Purchase */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <span className="text-zinc-400">Price</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl text-yellow-500">🪙</span>
                  <span className="text-3xl font-bold text-zinc-100">
                    {item.price.toLocaleString()}
                  </span>
                </div>
              </div>

              <PurchaseButton
                itemId={item.id}
                itemName={item.name}
                price={item.price}
                owned={owned}
                classRestriction={item.classRestriction}
                userClass={userClass}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
