import { render } from "@testing-library/react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/Card";

describe("Card", () => {
  describe("snapshots", () => {
    it("renders basic card", () => {
      const { container } = render(<Card>Card content</Card>);
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders card with custom className", () => {
      const { container } = render(
        <Card className="custom-class">Card content</Card>
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it("renders complete card structure", () => {
      const { container } = render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description text</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Main content goes here</p>
          </CardContent>
          <CardFooter>
            <button>Action</button>
          </CardFooter>
        </Card>
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

describe("CardHeader", () => {
  it("renders with correct classes", () => {
    const { container } = render(<CardHeader>Header</CardHeader>);
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe("CardTitle", () => {
  it("renders as h3 with correct classes", () => {
    const { container } = render(<CardTitle>Title</CardTitle>);
    expect(container.firstChild).toMatchSnapshot();
    expect(container.querySelector("h3")).toBeInTheDocument();
  });
});

describe("CardDescription", () => {
  it("renders with correct classes", () => {
    const { container } = render(
      <CardDescription>Description</CardDescription>
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe("CardContent", () => {
  it("renders with correct classes", () => {
    const { container } = render(<CardContent>Content</CardContent>);
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe("CardFooter", () => {
  it("renders with correct classes", () => {
    const { container } = render(<CardFooter>Footer</CardFooter>);
    expect(container.firstChild).toMatchSnapshot();
  });
});
