import { render, screen } from "@testing-library/react";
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
    expect(screen.getByRole("link", { name: "hello@openwdl.org" }))
      .toHaveAttribute("href", "mailto:hello@openwdl.org");
    expect(screen.getByText(`© ${new Date().getFullYear()} The OpenWDL Developers.`))
      .toBeInTheDocument();
  });

  it("renders the canonical Explore footer links", () => {
    render(<Footer logo={<span>OpenWDL</span>} />);
    expect(screen.getByRole("link", { name: "Community" }))
      .toHaveAttribute("href", "https://openwdl.org/community/");
    expect(screen.getByRole("link", { name: "Docs" }))
      .toHaveAttribute("href", "https://openwdl.org/docs/");
    expect(screen.getByRole("link", { name: "Get started" }))
      .toHaveAttribute("href", "https://openwdl.org/get-started/");
    expect(screen.getByRole("link", { name: "Brand assets" }))
      .toHaveAttribute("href", "https://openwdl.org/brand/");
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
