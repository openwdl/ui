import { render, screen, within } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { NavBar } from "./NavBar";
import { Default as navBarStory } from "./NavBar.stories";

// The default logo renders both theme candidates behind one accessible name,
// so sizing and artwork are asserted on the inner images.
function expectThemedLockup(logo: HTMLElement, height: string) {
  const [dark, light] = Array.from(logo.querySelectorAll("img"));
  expect(dark).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-white-text.svg"));
  expect(light).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-black-text.svg"));
  expect(dark).toHaveAttribute("height", height);
  expect(light).toHaveAttribute("height", height);
}

describe("NavBar", () => {
  it("renders the full OpenWDL logo by default", () => {
    render(<NavBar />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expectThemedLockup(logo, "24");
  });

  it("allows consumers to suppress the default logo", () => {
    render(<NavBar logo={null} />);

    expect(screen.queryByRole("link", { name: "OpenWDL home" })).not.toBeInTheDocument();
  });

  it("uses the brand full logo in the canonical story", () => {
    render(<NavBar {...navBarStory.args} />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expectThemedLockup(logo, "24");
  });

  it("renders every canonical OpenWDL destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} />);
    const navigation = screen.getByRole("navigation", { name: "Primary navigation" });
    const destinationLabels = within(navigation)
      .getAllByRole("link")
      .slice(0, 4)
      .map((link) => link.textContent);

    expect(destinationLabels).toEqual([
      "Docs",
      "Blog",
      "Community",
      "Modules",
    ]);
    expect(within(navigation).queryByRole("link", { name: "About" }))
      .not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "Community" }))
      .toHaveAttribute("href", "/community/");
    expect(within(navigation).getByRole("link", { name: "Docs" }))
      .toHaveAttribute("href", "/docs/");
    expect(within(navigation).getByRole("link", { name: "Blog" }))
      .toHaveAttribute("href", "/blog/");
    expect(within(navigation).queryByRole("link", { name: "Brand" }))
      .not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "Modules" }))
      .toHaveAttribute("href", "https://registry.openwdl.org");
    expect(within(navigation).getByRole("link", { name: "OpenWDL on GitHub" }))
      .toHaveAttribute("href", "https://github.com/openwdl");
    expect(within(navigation).getByText("OpenWDL on GitHub")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" }))
      .toHaveAttribute("href", "/get-started/");
  });

  it("keeps internal destinations within the deployment base", () => {
    render(<NavBar logo={<span>OpenWDL</span>} baseHref="/brand/" />);

    expect(screen.getByRole("link", { name: "OpenWDL home" }))
      .toHaveAttribute("href", "/brand/");
    expect(screen.queryByRole("link", { name: "About" }))
      .not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Community" }))
      .toHaveAttribute("href", "/brand/community/");
    expect(screen.getByRole("link", { name: "Docs" }))
      .toHaveAttribute("href", "/brand/docs/");
    expect(screen.getByRole("link", { name: "Blog" }))
      .toHaveAttribute("href", "/brand/blog/");
    expect(screen.getByRole("link", { name: "Modules" }))
      .toHaveAttribute("href", "https://registry.openwdl.org");
    expect(screen.queryByRole("link", { name: "Brand" }))
      .not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" }))
      .toHaveAttribute("href", "/brand/get-started/");
    expect(screen.queryByRole("link", { name: "Spec" })).not.toBeInTheDocument();
  });

  it("marks the active canonical destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="docs" />);
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Modules" })).not.toHaveAttribute("aria-current");
  });

  it("marks Community as the active canonical destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="community" />);

    expect(screen.getByRole("link", { name: "Community" }))
      .toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Modules" }))
      .not.toHaveAttribute("aria-current");
  });

  it("does not mark Modules current for an internal active destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="blog" />);
    expect(screen.getByRole("link", { name: "Modules" }))
      .not.toHaveAttribute("aria-current");
  });

  it("labels the logo link as the OpenWDL home, not a generic brand", () => {
    render(<NavBar logo={<span>OpenWDL</span>} />);
    expect(screen.getByRole("link", { name: "OpenWDL home" }))
      .toHaveAttribute("href", "/");
  });

  it("opens the mobile menu and closes it after selecting a link", () => {
    render(<NavBar logo={<span>OpenWDL</span>} />);
    const button = screen.getByRole("button", { name: "Open navigation" });

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    const docs = screen.getByRole("link", { name: "Docs" });
    docs.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(docs);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("forwards native header attributes and its ref", () => {
    const ref = { current: null as HTMLElement | null };
    render(<NavBar ref={ref} logo={<span>OpenWDL</span>} data-testid="navbar" />);
    expect(ref.current).toBe(screen.getByTestId("navbar"));
  });
});
