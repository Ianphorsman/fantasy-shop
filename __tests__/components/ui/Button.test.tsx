import { render } from "@testing-library/react";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  describe("snapshots", () => {
    it("renders primary variant", () => {
      const { container } = render(<Button>Click me</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders secondary variant", () => {
      const { container } = render(
        <Button variant="secondary">Secondary</Button>
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders outline variant", () => {
      const { container } = render(<Button variant="outline">Outline</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders ghost variant", () => {
      const { container } = render(<Button variant="ghost">Ghost</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders danger variant", () => {
      const { container } = render(<Button variant="danger">Danger</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders small size", () => {
      const { container } = render(<Button size="sm">Small</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders large size", () => {
      const { container } = render(<Button size="lg">Large</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders disabled state", () => {
      const { container } = render(<Button disabled>Disabled</Button>);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe("behavior", () => {
    it("calls onClick when clicked", () => {
      const handleClick = jest.fn();
      const { getByRole } = render(
        <Button onClick={handleClick}>Click me</Button>
      );
      getByRole("button").click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("does not call onClick when disabled", () => {
      const handleClick = jest.fn();
      const { getByRole } = render(
        <Button onClick={handleClick} disabled>
          Click me
        </Button>
      );
      getByRole("button").click();
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("applies custom className", () => {
      const { getByRole } = render(
        <Button className="custom-class">Custom</Button>
      );
      expect(getByRole("button")).toHaveClass("custom-class");
    });
  });
});
