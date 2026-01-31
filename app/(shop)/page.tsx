import Link from "next/link";
import { getFeaturedItems } from "@/lib/actions/items";
import { auth } from "@/lib/auth/config";
import { getUserPurchasedItemIds } from "@/lib/actions/purchases";
import { Button } from "@/components/ui/Button";
import { ItemGrid } from "@/components/shop/ItemGrid";
import { Badge, getRarityColor } from "@/components/ui/Badge";

export default async function HomePage() {
  const session = await auth();

  const [featuredItems, ownedItemIds] = await Promise.all([
    getFeaturedItems(),
    session?.user?.id
      ? getUserPurchasedItemIds(session.user.id)
      : Promise.resolve([]),
  ]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-purple-950/50 to-zinc-950 py-24 sm:py-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-6xl">
              <span className="text-purple-400">Aethermoor</span> Chronicles
            </h1>
            <p className="mt-6 text-lg leading-8 text-zinc-400 max-w-2xl mx-auto">
              Discover legendary weapons, majestic mounts, and powerful gear for
              your adventures. Every item is a one-time purchase that becomes
              permanently yours.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/shop">
                <Button size="lg">
                  Browse Shop
                </Button>
              </Link>
              {!session && (
                <Link href="/register">
                  <Button variant="outline" size="lg">
                    Create Account
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Rarity Guide */}
      <section className="border-b border-zinc-800 bg-zinc-900/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="text-sm text-zinc-500">Item Rarities:</span>
            <Badge variant="rarity" rarity="common">Common</Badge>
            <Badge variant="rarity" rarity="uncommon">Uncommon</Badge>
            <Badge variant="rarity" rarity="rare">Rare</Badge>
            <Badge variant="rarity" rarity="epic">Epic</Badge>
            <Badge variant="rarity" rarity="legendary">Legendary</Badge>
          </div>
        </div>
      </section>

      {/* Featured Items */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-zinc-100">
                Featured Items
              </h2>
              <p className="mt-1 text-zinc-400">
                Rare and legendary gear for the discerning adventurer
              </p>
            </div>
            <Link href="/shop">
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </div>

          <ItemGrid items={featuredItems} ownedItemIds={ownedItemIds} />
        </div>
      </section>

      {/* Categories Section */}
      <section className="border-t border-zinc-800 bg-zinc-900/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-zinc-100 text-center mb-8">
            Browse by Category
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { name: "Weapons", icon: "⚔️", href: "/shop?category=weapon", desc: "Swords, staffs, bows & more" },
              { name: "Mounts", icon: "🐎", href: "/shop?category=mount", desc: "Steeds, drakes & companions" },
              { name: "Armor", icon: "🛡️", href: "/shop?category=armor", desc: "Protection for battle" },
              { name: "Skins", icon: "✨", href: "/shop?category=skin", desc: "Cosmetics & flair" },
            ].map((category) => (
              <Link
                key={category.name}
                href={category.href}
                className="group rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center transition-all hover:border-purple-500/50 hover:bg-zinc-800"
              >
                <div className="text-4xl mb-3">{category.icon}</div>
                <h3 className="font-semibold text-zinc-100 group-hover:text-purple-400 transition-colors">
                  {category.name}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">{category.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!session && (
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-zinc-800 bg-gradient-to-r from-purple-950/50 to-zinc-900 p-8 text-center sm:p-12">
              <h2 className="text-2xl font-bold text-zinc-100 sm:text-3xl">
                Ready to Begin Your Adventure?
              </h2>
              <p className="mt-4 text-zinc-400 max-w-xl mx-auto">
                Create an account to start building your collection of legendary
                items. Each purchase is unique and can only be made once.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button size="lg">
                    Create Account
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" size="lg">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
