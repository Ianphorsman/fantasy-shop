import { render } from "@testing-library/react";
import { Badge, getRarityColor, getRarityBorderColor } from "@/components/ui/Badge";

describe("Badge", () => {
  describe("snapshots", () => {
    it("renders default variant", () => {
      const { container } = render(<Badge>Default</Badge>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders owned variant", () => {
      const { container } = render(<Badge variant="owned">Owned</Badge>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders category variant", () => {
      const { container } = render(<Badge variant="category">Weapon</Badge>);
      expect(container.firstChild).toMatchSnapshot();
    });

    describe("rarity variants", () => {
      it("renders common rarity", () => {
        const { container } = render(
          <Badge variant="rarity" rarity="common">
            Common
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders uncommon rarity", () => {
        const { container } = render(
          <Badge variant="rarity" rarity="uncommon">
            Uncommon
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders rare rarity", () => {
        const { container } = render(
          <Badge variant="rarity" rarity="rare">
            Rare
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders epic rarity", () => {
        const { container } = render(
          <Badge variant="rarity" rarity="epic">
            Epic
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders legendary rarity", () => {
        const { container } = render(
          <Badge variant="rarity" rarity="legendary">
            Legendary
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });
    });

    describe("class variants", () => {
      it("renders warrior class", () => {
        const { container } = render(
          <Badge variant="class" characterClass="warrior">
            warrior only
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders mage class", () => {
        const { container } = render(
          <Badge variant="class" characterClass="mage">
            mage only
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders ranger class", () => {
        const { container } = render(
          <Badge variant="class" characterClass="ranger">
            ranger only
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });

      it("renders rogue class", () => {
        const { container } = render(
          <Badge variant="class" characterClass="rogue">
            rogue only
          </Badge>
        );
        expect(container.firstChild).toMatchSnapshot();
      });
    });
  });
});

describe("getRarityColor", () => {
  it("returns correct color for each rarity", () => {
    expect(getRarityColor("common")).toBe("text-gray-400");
    expect(getRarityColor("uncommon")).toBe("text-green-400");
    expect(getRarityColor("rare")).toBe("text-blue-400");
    expect(getRarityColor("epic")).toBe("text-purple-400");
    expect(getRarityColor("legendary")).toBe("text-orange-400");
  });
});

describe("getRarityBorderColor", () => {
  it("returns correct border color for each rarity", () => {
    expect(getRarityBorderColor("common")).toBe("border-gray-500/50");
    expect(getRarityBorderColor("uncommon")).toBe("border-green-500/50");
    expect(getRarityBorderColor("rare")).toBe("border-blue-500/50");
    expect(getRarityBorderColor("epic")).toBe("border-purple-500/50");
    expect(getRarityBorderColor("legendary")).toBe("border-orange-500/50");
  });
});
