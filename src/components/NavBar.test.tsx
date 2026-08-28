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
    expect(screen.getByRole("link", { name: "OpenWDL home" }))
      .toHaveAttribute("href", "https://openwdl.org/");
    const navigation = screen.getByRole("navigation", { name: "Primary navigation" });
    const destinationLabels = within(navigation)
      .getAllByRole("link")
      .slice(0, 2)
      .map((link) => link.textContent);

    expect(destinationLabels).toEqual([
      "Documentation",
      "Blog",
    ]);
    expect(within(navigation).queryByRole("link", { name: "About" }))
      .not.toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "Community" }))
      .not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "Documentation" }))
      .toHaveAttribute("href", "https://openwdl.org/docs/");
    expect(within(navigation).getByRole("link", { name: "Blog" }))
      .toHaveAttribute("href", "https://openwdl.org/blog/");
    expect(within(navigation).queryByRole("link", { name: "Brand" }))
      .not.toBeInTheDocument();
    expect(within(navigation).queryByRole("link", { name: "Modules" }))
      .not.toBeInTheDocument();
    expect(within(navigation).getByRole("link", { name: "OpenWDL on GitHub" }))
      .toHaveAttribute("href", "https://github.com/openwdl");
    expect(within(navigation).getByText("OpenWDL on GitHub")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" }))
      .toHaveAttribute("href", "https://openwdl.org/docs/start/your-first-workflow/");
  });

  it("marks the active canonical destination", () => {
    render(<NavBar logo={<span>OpenWDL</span>} active="docs" />);
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.queryByRole("link", { name: "Modules" })).not.toBeInTheDocument();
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

  it("opens the mobile menu and closes it after selecting a link", () => {
    render(<NavBar logo={<span>OpenWDL</span>} />);
    const button = screen.getByRole("button", { name: "Open navigation" });

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    const docs = screen.getByRole("link", { name: "Documentation" });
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
