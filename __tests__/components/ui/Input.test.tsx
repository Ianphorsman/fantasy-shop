import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/Input";

describe("Input", () => {
  describe("snapshots", () => {
    it("renders basic input", () => {
      const { container } = render(<Input />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders with label", () => {
      const { container } = render(<Input label="Email" id="email" />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders with error", () => {
      const { container } = render(
        <Input label="Email" id="email" error="Invalid email" />
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders with placeholder", () => {
      const { container } = render(<Input placeholder="Enter your email" />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe("behavior", () => {
    it("displays label when provided", () => {
      render(<Input label="Username" id="username" />);
      expect(screen.getByLabelText("Username")).toBeInTheDocument();
    });

    it("displays error message when provided", () => {
      render(<Input error="This field is required" />);
      expect(screen.getByText("This field is required")).toBeInTheDocument();
    });

    it("applies error styling when error is present", () => {
      const { container } = render(<Input error="Error" />);
      const input = container.querySelector("input");
      expect(input).toHaveClass("border-red-500");
    });

    it("accepts user input", async () => {
      const user = userEvent.setup();
      render(<Input placeholder="Type here" />);
      const input = screen.getByPlaceholderText("Type here");
      await user.type(input, "Hello");
      expect(input).toHaveValue("Hello");
    });

    it("applies custom className", () => {
      const { container } = render(<Input className="custom-class" />);
      const input = container.querySelector("input");
      expect(input).toHaveClass("custom-class");
    });

    it("forwards additional props", () => {
      render(<Input type="password" data-testid="password-input" />);
      const input = screen.getByTestId("password-input");
      expect(input).toHaveAttribute("type", "password");
    });
  });
});
