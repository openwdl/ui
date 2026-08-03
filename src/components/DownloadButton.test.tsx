import { render, screen } from "@testing-library/react";
import { DownloadButton } from "./DownloadButton";

describe("DownloadButton", () => {
  it("renders a download anchor with href and filename", () => {
    const { container } = render(
      <DownloadButton href="/logo.svg" filename="logo.svg">SVG</DownloadButton>,
    );
    const link = screen.getByRole("link", { name: "SVG" });
    expect(link).toHaveAttribute("href", "/logo.svg");
    expect(link).toHaveAttribute("download", "logo.svg");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("only adds hover lift when explicitly requested", () => {
    const { rerender } = render(
      <DownloadButton href="/logo.svg" filename="logo.svg">Default</DownloadButton>,
    );
    const link = screen.getByRole("link");

    expect(link.className.split(" ").some((name) => name.includes("lift"))).toBe(false);

    rerender(
      <DownloadButton href="/logo.svg" filename="logo.svg" liftOnHover>
        Raised
      </DownloadButton>,
    );
    expect(link.className.split(" ").some((name) => name.includes("lift"))).toBe(true);
  });
});
