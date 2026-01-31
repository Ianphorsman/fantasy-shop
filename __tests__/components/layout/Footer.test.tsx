import { render } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";

describe("Footer", () => {
  it("should render a footer element", () => {
    const { container } = render(<Footer />);
    expect(container.querySelector("footer")).toBeInTheDocument();
  });

  it("should render the brand name", () => {
    const { getByText } = render(<Footer />);
    expect(getByText("Aethermoor Chronicles")).toBeInTheDocument();
  });

  it("should include copyright text", () => {
    const { container } = render(<Footer />);
    expect(container.textContent).toMatch(/© \d{4} Aethermoor Chronicles/);
  });
});
