import { markdownDirectives, isCalloutDirective, CALLOUT_DIRECTIVES } from "./index";

/** Minimal mdast-shaped container directive. */
function container(name: string, attributes?: Record<string, string>, children: unknown[] = []) {
  return { type: "containerDirective", name, attributes, children };
}

function run(tree: unknown) {
  markdownDirectives()(tree);
  return tree;
}

describe("markdownDirectives", () => {
  it.each(CALLOUT_DIRECTIVES)("maps the %s directive onto a callout", (name) => {
    const node = container(name);
    run({ type: "root", children: [node] });
    expect(node).toHaveProperty("data.hName", "div");
    expect(node).toHaveProperty("data.hProperties.data-directive", "callout");
    expect(node).toHaveProperty("data.hProperties.data-variant", name);
  });

  it("maps a tab set and its labelled tabs", () => {
    const tab = container("tab", { label: "Linux" });
    const tabs = container("tabs", undefined, [tab]);
    run({ type: "root", children: [tabs] });

    expect(tabs).toHaveProperty("data.hProperties.data-directive", "docs-tabs");
    expect(tab).toHaveProperty("data.hProperties.data-directive", "docs-tab");
    expect(tab).toHaveProperty("data.hProperties.data-label", "Linux");
  });

  it("visits directives nested at any depth", () => {
    const deep = container("tip");
    const tree = {
      type: "root",
      children: [{ type: "blockquote", children: [{ type: "list", children: [deep] }] }],
    };
    run(tree);
    expect(deep).toHaveProperty("data.hProperties.data-variant", "tip");
  });

  it("rejects an unknown container directive rather than dropping it", () => {
    expect(() => run({ type: "root", children: [container("caution")] })).toThrow(
      /Unknown directive: "caution"/,
    );
  });

  it("rejects a tab with no label, so a typo fails the build", () => {
    const tabs = container("tabs", undefined, [container("tab", { label: "" })]);
    expect(() => run({ type: "root", children: [tabs] })).toThrow(/non-empty label/);
  });

  it.each(["leafDirective", "textDirective"])("rejects a %s", (type) => {
    expect(() => run({ type: "root", children: [{ type, name: "note" }] })).toThrow(
      /Unknown directive/,
    );
  });

  it("leaves ordinary nodes untouched", () => {
    const paragraph = { type: "paragraph", children: [{ type: "text", value: "hi" }] };
    run({ type: "root", children: [paragraph] });
    expect(paragraph).not.toHaveProperty("data");
  });

  it("survives a tree with no children arrays", () => {
    expect(() => run({ type: "root" })).not.toThrow();
    expect(() => run(null)).not.toThrow();
  });

  it("narrows callout directive names", () => {
    expect(isCalloutDirective("tip")).toBe(true);
    expect(isCalloutDirective("caution")).toBe(false);
  });
});
