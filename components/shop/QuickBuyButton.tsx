"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { purchaseItem } from "@/lib/actions/purchases";
import { Button } from "@/components/ui/Button";

interface QuickBuyButtonProps {
  itemId: string;
  price: number;
  canAfford: boolean;
}

export function QuickBuyButton({ itemId, price, canAfford }: QuickBuyButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Don't show button for non-logged-in users
  if (!session) {
    return null;
  }

  // Show insufficient gold message
  if (!canAfford) {
    return (
      <span className="text-xs text-red-400">Insufficient gold</span>
    );
  }

  async function handleBuy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    setIsLoading(true);
    setError(null);

    const result = await purchaseItem(itemId);

    if (result.success) {
      router.refresh();
    } else {
      setError(result.error || "Purchase failed");
      // Auto-clear error after 3 seconds
      setTimeout(() => setError(null), 3000);
    }

    setIsLoading(false);
  }

  if (error) {
    return (
      <span className="text-xs text-red-400">{error}</span>
    );
  }

  return (
    <Button
      variant="primary"
      size="sm"
      onClick={handleBuy}
      disabled={isLoading}
    >
      {isLoading ? "..." : "Buy Now"}
    </Button>
  );
}
