/**
 * Markdown directive support for OpenWDL content.
 *
 * This entry point is deliberately separate from the component entry point and
 * pulls in no dependencies. The tree walk below is written by hand rather than
 * with `unist-util-visit` so the design system never takes on the unified /
 * mdast / remark ecosystem: a consumer importing a button should not resolve a
 * markdown toolchain.
 */

/** Container-directive names that render as a {@link Callout}. */
export const CALLOUT_DIRECTIVES = ["note", "tip", "warning", "danger"] as const;

/** A directive name that maps to a callout variant. */
export type CalloutDirective = (typeof CALLOUT_DIRECTIVES)[number];

/** Narrows an arbitrary string to a known callout directive name. */
export function isCalloutDirective(value: string): value is CalloutDirective {
  return (CALLOUT_DIRECTIVES as readonly string[]).includes(value);
}

/**
 * The subset of an mdast node this plugin reads or writes.
 *
 * Structural rather than imported: it keeps the package dependency-free while
 * staying assignable to what remark actually passes in.
 */
interface DirectiveNode {
  type?: string;
  name?: string;
  attributes?: Record<string, string | null | undefined> | null;
  children?: unknown[];
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
}

/** Depth-first walk over an mdast tree, visiting every node once. */
function walk(node: unknown, visitor: (node: DirectiveNode) => void): void {
  if (typeof node !== "object" || node === null) return;
  const candidate = node as DirectiveNode;
  visitor(candidate);
  const { children } = candidate;
  if (!Array.isArray(children)) return;
  for (const child of children) walk(child, visitor);
}

/**
 * Remark plugin that transforms OpenWDL container directives into plain
 * elements carrying `data-directive`, which a renderer maps onto components:
 *
 * - `:::note` / `:::tip` / `:::warning` / `:::danger` → a callout
 * - `::::tabs` → a tab set
 * - `:::tab{label="…"}` → one tab within it
 *
 * Real elements with data attributes are used instead of custom element names
 * so a renderer needs no additions to `JSX.IntrinsicElements`.
 *
 * Throws on an unknown directive, and on a `tab` missing a non-empty label, so
 * a typo fails the build rather than silently dropping content. Leaf and text
 * directives are rejected for the same reason.
 */
export function markdownDirectives() {
  return (tree: unknown): void => {
    walk(tree, (node) => {
      if (node.type === "containerDirective") {
        const name = node.name ?? "";

        if (isCalloutDirective(name)) {
          node.data = {
            hName: "div",
            hProperties: { "data-directive": "callout", "data-variant": name },
          };
          return;
        }

        if (name === "tabs") {
          node.data = { hName: "div", hProperties: { "data-directive": "docs-tabs" } };
          return;
        }

        if (name === "tab") {
          const label = node.attributes?.["label"] ?? "";
          if (!label) {
            throw new Error(`tab directive requires a non-empty label attribute`);
          }
          node.data = {
            hName: "div",
            hProperties: { "data-directive": "docs-tab", "data-label": label },
          };
          return;
        }

        throw new Error(`Unknown directive: "${name}"`);
      }

      if (node.type === "leafDirective" || node.type === "textDirective") {
        throw new Error(`Unknown directive: "${node.name}"`);
      }
    });
  };
}
