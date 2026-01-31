import { render, screen } from "@testing-library/react";
import { ItemGrid } from "@/components/shop/ItemGrid";
import type { Item } from "@/lib/db/schema";

// Mock ItemCard to avoid QuickBuyButton server action dependencies
jest.mock("@/components/shop/ItemCard", () => ({
  ItemCard: ({ item }: { item: Item }) => (
    <div data-testid={`item-card-${item.id}`}>
      <span>{item.name}</span>
    </div>
  ),
}));

const createMockItem = (overrides: Partial<Item> = {}): Item => ({
  id: "item-1",
  name: "Test Item",
  description: "A test item description",
  category: "weapon",
  rarity: "common",
  price: 100,
  imageUrl: null,
  stats: null,
  classRestriction: null,
  seasonalAvailability: null,
  availableUntil: null,
  inStock: true,
  createdAt: new Date("2024-01-01"),
  ...overrides,
});

describe("ItemGrid", () => {
  describe("with items", () => {
    it("should match snapshot with multiple items", () => {
      const items = [
        createMockItem({ id: "item-1", name: "Sword of Fire" }),
        createMockItem({ id: "item-2", name: "Shield of Ice" }),
        createMockItem({ id: "item-3", name: "Helm of Thunder" }),
      ];
      const { container } = render(<ItemGrid items={items} />);
      expect(container).toMatchSnapshot();
    });

    it("should render all items", () => {
      const items = [
        createMockItem({ id: "item-1", name: "Item One" }),
        createMockItem({ id: "item-2", name: "Item Two" }),
        createMockItem({ id: "item-3", name: "Item Three" }),
      ];

      render(<ItemGrid items={items} />);

      expect(screen.getByTestId("item-card-item-1")).toBeInTheDocument();
      expect(screen.getByTestId("item-card-item-2")).toBeInTheDocument();
      expect(screen.getByTestId("item-card-item-3")).toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("should match snapshot when no items", () => {
      const { container } = render(<ItemGrid items={[]} />);
      expect(container).toMatchSnapshot();
    });

    it("should show empty message when no items", () => {
      render(<ItemGrid items={[]} />);
      expect(
        screen.getByText("No items found matching your filters.")
      ).toBeInTheDocument();
    });
  });
});
