import { render, screen, within } from "@testing-library/react";
import { Footer } from "./Footer";
import { Default as footerStory } from "./Footer.stories";

// The default logo renders both theme candidates behind one accessible name,
// so sizing and artwork are asserted on the inner images.
function expectThemedLockup(logo: HTMLElement, height: string) {
  const [dark, light] = Array.from(logo.querySelectorAll("img"));
  expect(dark).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-white-text.svg"));
  expect(light).toHaveAttribute("src", expect.stringContaining("full-cyan-logo-black-text.svg"));
  expect(dark).toHaveAttribute("height", height);
  expect(light).toHaveAttribute("height", height);
}

describe("Footer", () => {
  it("renders the full OpenWDL logo by default", () => {
    render(<Footer />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expectThemedLockup(logo, "28");
  });

  it("allows consumers to suppress the default logo", () => {
    render(<Footer logo={null} />);

    expect(screen.queryByRole("link", { name: "OpenWDL home" })).not.toBeInTheDocument();
  });

  it("uses the served full brand logo in the canonical story", () => {
    render(<Footer {...footerStory.args} />);

    const logo = screen.getByRole("img", { name: "OpenWDL" });
    expectThemedLockup(logo, "28");
  });

  it("renders the canonical OpenWDL community footer", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);

    expect(screen.getByText("Build workflows in the open.")).toBeInTheDocument();
    expect(screen.getByText(
      "An open standard for human-readable and writable workflow descriptions.",
    )).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /join slack/i }))
      .toHaveAttribute("href", expect.stringContaining("join.slack.com"));
    expect(screen.getByRole("link", { name: /follow on github/i }))
      .toHaveAttribute("href", "https://github.com/openwdl");
    expect(screen.getByRole("link", { name: /specification/i }))
      .toHaveAttribute("href", "https://github.com/openwdl/wdl");
    expect(screen.getByRole("link", { name: "Slack" }))
      .toHaveAttribute("href", expect.stringContaining("join.slack.com"));
    expect(screen.getByText(`© ${new Date().getFullYear()} The OpenWDL Developers.`))
      .toBeInTheDocument();
  });

  it("renders the three canonical footer columns in order", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    const nav = screen.getByRole("navigation", { name: "Footer navigation" });
    const columns = within(nav).getAllByRole("list");

    const headingOf = (list: HTMLElement) =>
      document.getElementById(list.getAttribute("aria-labelledby") ?? "")?.textContent;
    expect(columns.map(headingOf)).toEqual(["Explore", "Repositories", "Contact"]);

    const labelsIn = (heading: string) => {
      const list = columns.find((l) => headingOf(l) === heading) as HTMLElement;
      return within(list).getAllByRole("link").map((a) => a.textContent);
    };
    expect(labelsIn("Explore")).toEqual(["Home", "Documentation", "Blog", "Brand"]);
    expect(labelsIn("Repositories")).toEqual(["Specification", "Governance", "Brand"]);
    expect(labelsIn("Contact")).toEqual(["Slack"]);
  });

  it("puts the Brand site under Explore without an external arrow", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    const nav = screen.getByRole("navigation", { name: "Footer navigation" });

    const lists = within(nav).getAllByRole("list");
    const explore = lists[0];
    const exploreLinks = within(explore).getAllByRole("link");
    expect(exploreLinks.map((link) => link.textContent)).toEqual([
      "Home",
      "Documentation",
      "Blog",
      "Brand",
    ]);
    expect(exploreLinks.every((link) => link.querySelector("svg") === null)).toBe(true);
    expect(within(explore).getByRole("link", { name: "Brand" }))
      .toHaveAttribute("href", "https://brand.openwdl.org");
    const repositories = lists[1];
    expect(within(repositories).getByRole("link", { name: "Specification" }).querySelector("svg"))
      .toBeInTheDocument();

    for (const list of within(nav).getAllByRole("list")) {
      expect(list.getAttribute("aria-labelledby")).toBeTruthy();
      expect(document.getElementById(list.getAttribute("aria-labelledby") as string))
        .toBeInTheDocument();
    }
  });

  it("no longer advertises removed destinations", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    const nav = screen.getByRole("navigation", { name: "Footer navigation" });
    expect(within(nav).queryByRole("link", { name: "Get started" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "Brand assets" })).toBeNull();
    expect(within(nav).queryByRole("link", { name: "hello@openwdl.org" })).toBeNull();
  });

  it("renders consumer-specific legal content", () => {
    render(<Footer logo={<span>OpenWDL</span>} legal="Site-specific license" />);
    expect(screen.getByText("Site-specific license")).toBeInTheDocument();
  });

  it("forwards native footer attributes", () => {
    render(<Footer logo={<span>OpenWDL</span>} aria-label="Site footer" />);
    expect(screen.getByRole("contentinfo")).toHaveAttribute("aria-label", "Site footer");
  });
});
