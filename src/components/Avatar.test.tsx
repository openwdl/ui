import { fireEvent, render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup } from "./Avatar";

const PORTRAIT = "https://example.test/venkat.jpg";

describe("Avatar", () => {
  it("renders the portrait when a src is given, labelled with the name", () => {
    render(<Avatar name="Venkat Malladi" src={PORTRAIT} />);
    const img = screen.getByRole("img", { name: "Venkat Malladi" });

    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", PORTRAIT);
    expect(img).toHaveAttribute("alt", "Venkat Malladi");
  });

  it("renders initials when no src is given", () => {
    render(<Avatar name="Venkat Malladi" />);

    expect(screen.getByText("VM")).toBeInTheDocument();
    expect(screen.queryByAltText("Venkat Malladi")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Venkat Malladi" }).tagName).toBe("SPAN");
  });

  it("falls back to initials when the portrait fails to load", () => {
    render(<Avatar name="Venkat Malladi" src={PORTRAIT} />);
    fireEvent.error(screen.getByRole("img", { name: "Venkat Malladi" }));

    expect(screen.queryByAltText("Venkat Malladi")).not.toBeInTheDocument();
    expect(screen.getByText("VM")).toBeInTheDocument();
  });

  it("exposes the same accessible name in the portrait and initials states", () => {
    const { rerender } = render(<Avatar name="Venkat Malladi" src={PORTRAIT} />);
    expect(screen.getByRole("img", { name: "Venkat Malladi" })).toBeInTheDocument();

    rerender(<Avatar name="Venkat Malladi" />);
    expect(screen.getByRole("img", { name: "Venkat Malladi" })).toBeInTheDocument();
  });

  it("hides the initials text itself from the accessibility tree", () => {
    render(<Avatar name="Venkat Malladi" />);
    expect(screen.getByText("VM")).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    ["Cher", "C"],
    ["Venkat Malladi", "VM"],
    ["Jane Q. Public", "JP"],
    ["Maria de los Santos Cruz", "MC"],
    ["  Padded   Name  ", "PN"],
    ["Ann-Marie", "A"],
    ["Ann-Marie Sørensen", "AS"],
    ["Fiona O'Malley", "FO"],
  ])("derives the initials of %j as %j", (name, initials) => {
    const { container } = render(<Avatar name={name} />);
    expect(container.querySelector("[aria-hidden=true]")).toHaveTextContent(initials);
  });

  it("derives no initials from a blank name", () => {
    const { container } = render(<Avatar name="   " />);
    expect(container.querySelector("[aria-hidden=true]")).toBeEmptyDOMElement();
  });

  it("drives the diameter through the --avatar-size custom property", () => {
    const { container, rerender } = render(<Avatar name="Venkat Malladi" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--avatar-size")).toBe("48px");

    rerender(<Avatar name="Venkat Malladi" size={82} />);
    expect(root.style.getPropertyValue("--avatar-size")).toBe("82px");
  });

  it("sizes the portrait element to match", () => {
    render(<Avatar name="Venkat Malladi" src={PORTRAIT} size={66} />);
    const img = screen.getByRole("img", { name: "Venkat Malladi" });

    expect(img).toHaveAttribute("width", "66");
    expect(img).toHaveAttribute("height", "66");
  });

  it("toggles the accent ring class", () => {
    const { container, rerender } = render(<Avatar name="Venkat Malladi" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toContain("ring");

    rerender(<Avatar name="Venkat Malladi" ring />);
    expect(root.className).toContain("ring");
  });

  it("keeps caller-supplied class names and inline styles", () => {
    const { container } = render(
      <Avatar name="Venkat Malladi" className="custom" style={{ opacity: 0.5 }} />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root.className).toContain("custom");
    expect(root.style.opacity).toBe("0.5");
    expect(root.style.getPropertyValue("--avatar-size")).toBe("48px");
  });
});

describe("AvatarGroup", () => {
  it("renders its avatars and applies the default overlap", () => {
    const { container } = render(
      <AvatarGroup>
        <Avatar name="Venkat Malladi" />
        <Avatar name="Jane Public" />
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
      </AvatarGroup>,
    );
    const group = container.firstElementChild as HTMLElement;

    expect(screen.getAllByRole("img")).toHaveLength(4);
    expect(group.style.getPropertyValue("--avatar-overlap")).toBe("14px");
  });

  it("drives a custom overlap through the custom property", () => {
    const { container } = render(
      <AvatarGroup overlap={24}>
        <Avatar name="Ada Lovelace" />
      </AvatarGroup>,
    );

    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--avatar-overlap"))
      .toBe("24px");
  });
});
