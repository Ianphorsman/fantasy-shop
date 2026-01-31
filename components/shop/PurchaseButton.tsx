"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { purchaseItem, getCurrentUserGold } from "@/lib/actions/purchases";
import { Button } from "@/components/ui/Button";
import type { CharacterClass } from "@/lib/db/schema";

interface PurchaseButtonProps {
  itemId: string;
  itemName: string;
  price: number;
  owned: boolean;
  classRestriction?: CharacterClass | null;
  userClass?: CharacterClass | null;
}

const classNames: Record<CharacterClass, string> = {
  warrior: "Warriors",
  mage: "Mages",
  ranger: "Rangers",
  rogue: "Rogues",
};

export function PurchaseButton({
  itemId,
  itemName,
  price,
  owned,
  classRestriction,
  userClass,
}: PurchaseButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [userGold, setUserGold] = useState<number | null>(null);

  useEffect(() => {
    if (session?.user) {
      getCurrentUserGold().then(setUserGold);
    }
  }, [session]);

  const canAfford = userGold !== null && userGold >= price;
  const isWrongClass = classRestriction && userClass && classRestriction !== userClass;

  async function handlePurchase() {
    setIsLoading(true);
    setError(null);

    const result = await purchaseItem(itemId);

    if (result.success) {
      setSuccess(true);
      setShowConfirm(false);
      // Update local gold state
      if (userGold !== null) {
        setUserGold(userGold - price);
      }
      router.refresh();
    } else {
      setError(result.error || "Purchase failed");
    }

    setIsLoading(false);
  }

  if (!session) {
    return (
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        onClick={() => router.push("/login")}
      >
        Sign in to Purchase
      </Button>
    );
  }

  if (owned || success) {
    return (
      <Button variant="secondary" size="lg" className="w-full" disabled>
        Owned
      </Button>
    );
  }

  // Show wrong class state
  if (isWrongClass) {
    return (
      <div className="space-y-3">
        <Button variant="secondary" size="lg" className="w-full" disabled>
          Class Restricted
        </Button>
        <p className="text-center text-sm text-amber-400">
          Only {classNames[classRestriction]} can purchase this item
        </p>
      </div>
    );
  }

  if (showConfirm) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4">
          <p className="text-zinc-300 mb-2">
            Confirm purchase of <strong>{itemName}</strong>?
          </p>
          <p className="text-sm text-zinc-400">
            This will cost{" "}
            <span className="text-yellow-500 font-semibold">
              🪙 {price.toLocaleString()}
            </span>
          </p>
          {userGold !== null && (
            <p className="text-sm text-zinc-500 mt-2">
              Your balance: 🪙 {userGold.toLocaleString()} → 🪙{" "}
              {(userGold - price).toLocaleString()}
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => {
              setShowConfirm(false);
              setError(null);
            }}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={handlePurchase}
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Confirm Purchase"}
          </Button>
        </div>
      </div>
    );
  }

  // Show cannot afford state
  if (!canAfford && userGold !== null) {
    return (
      <div className="space-y-3">
        <Button variant="secondary" size="lg" className="w-full" disabled>
          🪙 {price.toLocaleString()} - Cannot Afford
        </Button>
        <p className="text-center text-sm text-red-400">
          You need {(price - userGold).toLocaleString()} more gold
        </p>
      </div>
    );
  }

  return (
    <Button
      variant="primary"
      size="lg"
      className="w-full"
      onClick={() => setShowConfirm(true)}
      disabled={userGold === null}
    >
      {userGold === null ? "Loading..." : `Purchase for 🪙 ${price.toLocaleString()}`}
    </Button>
  );
}
