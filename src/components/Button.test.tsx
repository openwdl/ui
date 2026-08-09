import { render, screen } from "@testing-library/react";
import { Button } from "./Button";
import styles from "./Button.module.css";

describe("Button", () => {
  it("renders its children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("defaults to a button element with type=button", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button");
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    screen.getByRole("button").click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("can be disabled", () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("forwards arbitrary props and a ref", () => {
    const ref = { current: null as HTMLButtonElement | HTMLAnchorElement | null };
    render(<Button ref={ref} aria-label="save">Save</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(screen.getByRole("button")).toHaveAttribute("aria-label", "save");
  });

  it("renders decorative leading and trailing icons around its label", () => {
    render(
      <Button
        leadingIcon={<svg data-testid="leading" />}
        trailingIcon={<svg data-testid="trailing" />}
      >
        Continue
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Continue" });
    const leading = screen.getByTestId("leading").closest("span");
    const trailing = screen.getByTestId("trailing").closest("span");
    expect(leading).toHaveClass(styles.icon, styles.leadingIcon);
    expect(trailing).toHaveClass(styles.icon, styles.trailingIcon);
    expect(leading).toHaveAttribute("aria-hidden", "true");
    expect(trailing).toHaveAttribute("aria-hidden", "true");
    expect(button.firstElementChild).toBe(leading);
    expect(button.lastElementChild).toBe(trailing);
  });

  it("only adds hover lift when explicitly requested", () => {
    const { rerender } = render(<Button>Default</Button>);
    const button = screen.getByRole("button");

    expect(button.className.split(" ").some((name) => name.includes("lift"))).toBe(false);

    rerender(<Button liftOnHover>Raised</Button>);
    expect(button.className.split(" ").some((name) => name.includes("lift"))).toBe(true);
    expect(button).not.toHaveAttribute("liftOnHover");
  });

  it("merges className instead of replacing the variant and size classes", () => {
    render(<Button className="mine" variant="secondary" size="lg">Go</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("mine", styles.button, styles.secondary, styles.lg);
  });

  it("applies the danger variant class", () => {
    render(<Button variant="danger">Delete</Button>);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass(styles.danger);
  });

  describe("as an anchor", () => {
    it("renders a link with the given href and no type attribute", () => {
      render(<Button as="a" href="/docs">Read the docs</Button>);
      const link = screen.getByRole("link", { name: "Read the docs" });
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "/docs");
      expect(link).not.toHaveAttribute("type");
    });

    it("is exposed as a link and not as a button", () => {
      render(<Button as="a" href="/x">Go</Button>);
      expect(screen.getByRole("link")).toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("shares the button's variant, size, and icon rendering", () => {
      render(
        <Button
          as="a"
          href="/x"
          variant="danger"
          size="lg"
          className="mine"
          trailingIcon={<svg data-testid="trailing" />}
        >
          Continue
        </Button>,
      );
      const link = screen.getByRole("link", { name: "Continue" });
      expect(link).toHaveClass("mine", styles.button, styles.danger, styles.lg);
      const trailing = screen.getByTestId("trailing").closest("span");
      expect(trailing).toHaveAttribute("aria-hidden", "true");
      expect(link.lastElementChild).toBe(trailing);
    });

    it("does not leak the polymorphic marker prop to the DOM", () => {
      render(<Button as="a" href="/x">Go</Button>);
      expect(screen.getByRole("link")).not.toHaveAttribute("as");
    });

    it("forwards a ref to the anchor element", () => {
      const ref = { current: null as HTMLButtonElement | HTMLAnchorElement | null };
      render(<Button as="a" href="/x" ref={ref}>Go</Button>);
      expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
    });

    it("renders aria-disabled and stays queryable", () => {
      render(<Button as="a" href="/x" aria-disabled="true">Next</Button>);
      const link = screen.getByRole("link", { name: "Next" });
      expect(link).toHaveAttribute("aria-disabled", "true");
      expect(link).toHaveAccessibleName("Next");
    });
  });

  it("renders aria-disabled on the button branch too", () => {
    render(<Button aria-disabled="true">Next</Button>);
    const button = screen.getByRole("button", { name: "Next" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
  });
});
