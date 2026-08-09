import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { Disclosure } from "./Disclosure";

describe("Disclosure", () => {
  it("exposes the trigger as a button named by its label", () => {
    render(
      <Disclosure controlsId="panel" label="On this page">
        Contents
      </Disclosure>,
    );

    expect(screen.getByRole("button", { name: "On this page" })).toBeInTheDocument();
  });

  it("points aria-controls at the supplied controlsId", () => {
    render(
      <Disclosure controlsId="chapter-nav" label="Chapters">
        Contents
      </Disclosure>,
    );

    expect(screen.getByRole("button", { name: "Chapters" })).toHaveAttribute(
      "aria-controls",
      "chapter-nav",
    );
  });

  it("renders children inside the region referenced by aria-controls", () => {
    render(
      <Disclosure controlsId="panel" label="Chapters" open onToggle={() => {}}>
        <a href="#intro">Introduction</a>
      </Disclosure>,
    );

    const trigger = screen.getByRole("button", { name: "Chapters" });
    const panel = document.getElementById(trigger.getAttribute("aria-controls")!);

    expect(panel).toContainElement(screen.getByRole("link", { name: "Introduction" }));
  });

  it("toggles aria-expanded and the panel when uncontrolled", () => {
    render(
      <Disclosure controlsId="panel" label="Chapters">
        Introduction
      </Disclosure>,
    );

    const trigger = screen.getByRole("button", { name: "Chapters" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Introduction")).not.toBeVisible();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Introduction")).toBeVisible();

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Introduction")).not.toBeVisible();
  });

  it("does not self-toggle when controlled, and reports the request instead", () => {
    const onToggle = vi.fn();
    render(
      <Disclosure controlsId="panel" label="Chapters" open={false} onToggle={onToggle}>
        Introduction
      </Disclosure>,
    );

    const trigger = screen.getByRole("button", { name: "Chapters" });
    fireEvent.click(trigger);

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Introduction")).not.toBeVisible();
  });

  it("reflects the controlled open state supplied by the parent", () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Disclosure
          controlsId="panel"
          label="Chapters"
          open={open}
          onToggle={() => setOpen((value) => !value)}
        >
          Introduction
        </Disclosure>
      );
    }
    render(<Controlled />);

    const trigger = screen.getByRole("button", { name: "Chapters" });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Introduction")).toBeVisible();
  });

  it("renders only the trigger when no children are supplied", () => {
    render(<Disclosure controlsId="external-region" label="Chapters" />);

    expect(screen.getByRole("button", { name: "Chapters" })).toHaveAttribute(
      "aria-controls",
      "external-region",
    );
    expect(document.getElementById("external-region")).toBeNull();
  });

  it("merges a custom className and forwards native attributes to the root", () => {
    const { container } = render(
      <Disclosure controlsId="panel" label="Chapters" className="mobileControls" data-testid="root">
        Introduction
      </Disclosure>,
    );

    const root = screen.getByTestId("root");
    expect(root).toBe(container.firstChild);
    expect(root.className).toContain("mobileControls");
    expect(root.className.split(" ").length).toBeGreaterThan(1);
  });
});
