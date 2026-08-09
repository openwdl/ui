import { render, screen, within } from "@testing-library/react";
import { OpenWdlLogo } from "./OpenWdlLogo";

const images = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("img"));

const sources = (container: HTMLElement) =>
  images(container).map((image) => image.getAttribute("src") ?? "");

describe("OpenWdlLogo", () => {
  it("renders both theme candidates behind one accessible name by default", () => {
    const { container } = render(<OpenWdlLogo />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expect(logo.tagName).toBe("SPAN");
    expect(within(logo).queryByRole("img")).toBeNull();

    const [dark, light] = images(container);
    expect(dark).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-white-text.svg"));
    expect(light).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-black-text.svg"));
    expect(images(container)).toHaveLength(2);
  });

  it("hides both candidate images from assistive technology", () => {
    const { container } = render(<OpenWdlLogo />);

    for (const image of images(container)) {
      expect(image).toHaveAttribute("aria-hidden", "true");
      expect(image).toHaveAttribute("alt", "");
    }
  });

  it.each([
    ["teal-white", "full-cyan-logo-white-text.svg", "logo-cyan.svg"],
    ["teal-black", "full-cyan-logo-black-text.svg", "logo-cyan.svg"],
    ["white", "full-logo-white.svg", "logo-white.svg"],
    ["black", "full-logo-black.svg", "logo-black.svg"],
  ] as const)("renders a single %s image for each mark", (variant, full, icon) => {
    const lockup = render(<OpenWdlLogo variant={variant} />);
    expect(sources(lockup.container)).toEqual([expect.stringContaining(full)]);

    const bare = render(<OpenWdlLogo variant={variant} mark="icon" />);
    expect(sources(bare.container)).toEqual([expect.stringContaining(icon)]);
  });

  it("gives every explicit full-lockup variant a distinct asset", () => {
    const { container } = render(
      <>
        <OpenWdlLogo variant="teal-white" />
        <OpenWdlLogo variant="teal-black" />
        <OpenWdlLogo variant="white" />
        <OpenWdlLogo variant="black" />
      </>,
    );

    expect(new Set(sources(container)).size).toBe(4);
  });

  it("collapses to a single image when both themes resolve to the same mark", () => {
    const { container } = render(<OpenWdlLogo mark="icon" />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expect(logo.tagName).toBe("IMG");
    expect(sources(container)).toEqual([expect.stringContaining("logo-cyan.svg")]);
  });

  it("never renders the opaque favicon asset", () => {
    const { container } = render(
      <>
        <OpenWdlLogo />
        <OpenWdlLogo mark="icon" />
        <OpenWdlLogo variant="black" mark="icon" />
      </>,
    );

    expect(sources(container).join(" ")).not.toContain("icon.svg");
  });

  it("uses an alt override as the accessible name in auto mode", () => {
    render(<OpenWdlLogo alt="OpenWDL home" />);

    expect(screen.getByRole("img", { name: "OpenWDL home" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "OpenWDL" })).toBeNull();
  });

  it("uses an alt override as the accessible name in explicit mode", () => {
    render(<OpenWdlLogo variant="white" alt="OpenWDL home" />);

    expect(screen.getByRole("img", { name: "OpenWDL home" })).toBeInTheDocument();
  });

  it("defaults to a height of 24 on every rendered image", () => {
    const auto = render(<OpenWdlLogo />);
    for (const image of images(auto.container)) {
      expect(image).toHaveAttribute("height", "24");
    }

    const explicit = render(<OpenWdlLogo variant="black" />);
    expect(images(explicit.container)[0]).toHaveAttribute("height", "24");
  });

  it("applies a height override to every rendered image", () => {
    const auto = render(<OpenWdlLogo height={40} />);
    for (const image of images(auto.container)) {
      expect(image).toHaveAttribute("height", "40");
    }

    const explicit = render(<OpenWdlLogo variant="black" height={40} />);
    expect(images(explicit.container)[0]).toHaveAttribute("height", "40");
  });

  it("passes className and arbitrary attributes to the auto wrapper", () => {
    render(<OpenWdlLogo className="chrome-logo" data-testid="brand" title="OpenWDL" />);

    const logo = screen.getByTestId("brand");
    expect(logo).toBe(screen.getByRole("img", { name: "OpenWDL" }));
    expect(logo).toHaveClass("chrome-logo");
    expect(logo).toHaveAttribute("title", "OpenWDL");
  });

  it("passes className and arbitrary attributes to the explicit image", () => {
    render(
      <OpenWdlLogo variant="teal-black" className="chrome-logo" data-testid="brand" loading="lazy" />,
    );

    const logo = screen.getByTestId("brand");
    expect(logo.tagName).toBe("IMG");
    expect(logo).toHaveClass("chrome-logo");
    expect(logo).toHaveAttribute("loading", "lazy");
  });
});
