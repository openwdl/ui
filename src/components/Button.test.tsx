import { render, screen } from "@testing-library/react";
import { Button } from "./Button";
import styles from "./Button.module.css";

describe("Button", () => {
  it("renders its children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("defaults to type=button", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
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
    const ref = { current: null as HTMLButtonElement | null };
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
});
