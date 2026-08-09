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
      .slice(0, 3)
      .map((link) => link.textContent);

    expect(destinationLabels).toEqual([
      "Docs",
      "Blog",
      "Community",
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
    expect(within(navigation).queryByRole("link", { name: "Modules" }))
      .not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "OpenWDL on GitHub" }))
      .toHaveAttribute("href", "https://github.com/openwdl");
    expect(within(navigation).getByText("OpenWDL on GitHub")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" }))
      .toHaveAttribute("href", "/get-started/");
  });

  it("keeps every primary destination internal to the deployment base", () => {
    render(<NavBar logo={<span>OpenWDL</span>} baseHref="/brand/" />);
    const navigation = screen.getByRole("navigation", { name: "Primary navigation" });

    // No primary destination points off-site any more; the only external link
    // left in the nav is the GitHub utility.
    const offBase = within(navigation)
      .getAllByRole("link")
      .filter((link) => !/^\/brand\//.test(link.getAttribute("href") ?? ""))
      .map((link) => link.getAttribute("href"));
    expect(offBase).toEqual(["https://github.com/openwdl"]);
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
    expect(screen.queryByRole("link", { name: "Modules" }))
      .not.toBeInTheDocument();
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
    expect(screen.queryByRole("link", { name: "Modules" })).not.toBeInTheDocument();
  });

  it("marks Community as the active canonical destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="community" />);

    expect(screen.getByRole("link", { name: "Community" }))
      .toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Docs" }))
      .not.toHaveAttribute("aria-current");
  });

  it("marks exactly one destination current at a time", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="blog" />);
    const navigation = screen.getByRole("navigation", { name: "Primary navigation" });
    const current = within(navigation)
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page")
      .map((link) => link.textContent);
    expect(current).toEqual(["Blog"]);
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
