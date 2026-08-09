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

  it("renders the four canonical footer columns in order", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    const nav = screen.getByRole("navigation", { name: "Footer navigation" });
    const columns = within(nav).getAllByRole("list");

    const headingOf = (list: HTMLElement) =>
      document.getElementById(list.getAttribute("aria-labelledby") ?? "")?.textContent;
    expect(columns.map(headingOf)).toEqual(["Explore", "Repositories", "Other", "Contact"]);

    const labelsIn = (heading: string) => {
      const list = columns.find((l) => headingOf(l) === heading) as HTMLElement;
      return within(list).getAllByRole("link").map((a) => a.textContent);
    };
    expect(labelsIn("Explore")).toEqual(["Home", "Docs", "Blog", "Community"]);
    expect(labelsIn("Repositories")).toEqual(["Specification", "Governance", "Brand"]);
    expect(labelsIn("Other")).toEqual(["Brand"]);
    expect(labelsIn("Contact")).toEqual(["Slack"]);
  });

  it("distinguishes the two Brand links by their owning column", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    const nav = screen.getByRole("navigation", { name: "Footer navigation" });

    // Two links legitimately share the label "Brand" — the GitHub repository
    // and the brand site. Each list is named after its heading so assistive
    // technology can still tell them apart.
    const hrefs = within(nav).getAllByRole("link", { name: "Brand" })
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual([
      "https://github.com/openwdl/brand",
      "https://brand.openwdl.org",
    ]);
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
