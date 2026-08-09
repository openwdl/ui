import { type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { tokens } from "./tokens";

type TypeToken = (typeof tokens.type)[keyof typeof tokens.type];
type Density = (typeof tokens.grid.density)[keyof typeof tokens.grid.density];
type ThemeName = keyof typeof tokens.semantic;

const mono = { fontFamily: tokens.font.mono, fontSize: 12 } as const;
const hairline = "1px solid var(--border)";

/** Wraps one group of tokens under a heading. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ display: "grid", gap: 12 }}>
      <h3 style={{ margin: 0, color: "var(--text)" }}>{title}</h3>
      {children}
    </section>
  );
}

/** Renders a labeled color chip for a single token value. */
function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, ...mono }}>
      <span style={{ width: 28, height: 28, borderRadius: tokens.radius.sm, background: value, border: hairline }} />
      <code>{name}</code>
      <span style={{ color: "var(--text-muted)" }}>{value}</span>
    </div>
  );
}

/** Renders one named scale (teal or gray) as a column of swatches. */
function Scale({ title, scale }: { title: string; scale: Record<string, string> }) {
  return (
    <div>
      <h3 style={{ color: "var(--text)" }}>{title}</h3>
      <div style={{ display: "grid", gap: 6 }}>
        {Object.entries(scale).map(([k, v]) => <Swatch key={k} name={k} value={v} />)}
      </div>
    </div>
  );
}

/**
 * Renders the twelve semantic roles for one theme, painted from
 * `tokens.semantic` so both themes show at once regardless of the toolbar.
 */
function SemanticPanel({ theme }: { theme: ThemeName }) {
  const roles = tokens.semantic[theme];
  return (
    <div
      data-theme={theme}
      style={{
        flex: 1, display: "grid", gap: 6, padding: 16,
        background: roles.bg, color: roles.text,
        border: `1px solid ${roles.chromeBorder}`, borderRadius: tokens.radius.md,
      }}
    >
      <strong style={{ ...mono, textTransform: "uppercase", letterSpacing: 1 }}>{theme}</strong>
      {Object.entries(roles).map(([role, value]) => (
        <div key={role} style={{ display: "flex", alignItems: "center", gap: 8, ...mono }}>
          <span style={{ width: 24, height: 24, borderRadius: tokens.radius.control, background: value, border: `1px solid ${roles.border}` }} />
          <code style={{ minWidth: 130 }}>{role}</code>
          <span style={{ color: roles.textMuted }}>{value}</span>
        </div>
      ))}
    </div>
  );
}

/** Renders one type-scale entry as a live specimen beside its metrics. */
function TypeSpecimen({ token }: { token: TypeToken }) {
  return (
    <div style={{ display: "grid", gap: 4, paddingBottom: 12, borderBottom: hairline }}>
      <span style={{ ...mono, color: "var(--text-muted)" }}>
        {token.name} — {token.font} {token.weightLabel} {token.weight} · {token.size}px / {token.lineHeight} · {token.letterSpacing}px
      </span>
      <span
        style={{
          fontFamily: token.font === "Public Sans" ? tokens.font.sans : tokens.font.mono,
          fontWeight: token.weight,
          fontSize: token.size,
          lineHeight: token.lineHeight,
          letterSpacing: token.letterSpacing,
          color: "var(--text)",
        }}
      >
        Workflow Description Language
      </span>
    </div>
  );
}

/** Renders a square patch of the dot-grid texture at one density. */
function DotGrid({ id, density }: { id: string; density: Density }) {
  return (
    <div style={{ display: "grid", gap: 6, ...mono }}>
      <span
        style={{
          width: 132, height: 132, borderRadius: tokens.radius.md, border: hairline,
          backgroundColor: "var(--surface)",
          backgroundImage: `radial-gradient(var(--dot-color) ${density.radius}px, transparent ${density.radius}px)`,
          backgroundSize: `${density.gap}px ${density.gap}px`,
        }}
      />
      <code>{id} — {density.name}</code>
      <span style={{ color: "var(--text-muted)" }}>r{density.radius} · gap {density.gap}px</span>
    </div>
  );
}

/** Foundations showcase: every group in the `tokens` object, rendered live. */
function Foundations() {
  return (
    <div style={{ display: "grid", gap: 40, padding: 24, background: "var(--bg)", color: "var(--text)" }}>
      <div style={{ display: "flex", gap: 48 }}>
        <Scale title="Teal" scale={tokens.color.teal} />
        <Scale title="Gray" scale={tokens.color.gray} />
      </div>

      <Section title="Semantic roles">
        <div style={{ display: "flex", gap: 16 }}>
          <SemanticPanel theme="dark" />
          <SemanticPanel theme="light" />
        </div>
      </Section>

      <Section title="Type scale">
        <div style={{ display: "grid", gap: 12 }}>
          {Object.entries(tokens.type).map(([id, token]) => <TypeSpecimen key={id} token={token} />)}
        </div>
      </Section>

      <Section title="Radii">
        <div style={{ display: "flex", gap: 24 }}>
          {Object.entries(tokens.radius).map(([id, value]) => (
            <div key={id} style={{ display: "grid", gap: 6, ...mono }}>
              <span style={{ width: 84, height: 60, borderRadius: value, background: "var(--surface)", border: hairline }} />
              <code>{id}</code>
              <span style={{ color: "var(--text-muted)" }}>{value}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Motion">
        <div style={{ display: "grid", gap: 6 }}>
          {Object.entries(tokens.motion).map(([id, value]) => (
            <div key={id} style={{ display: "flex", gap: 8, ...mono }}>
              <code style={{ minWidth: 190 }}>{id}</code>
              <span style={{ color: "var(--text-muted)" }}>{value}</span>
            </div>
          ))}
        </div>
        <span
          style={{
            width: 200, padding: 12, textAlign: "center", ...mono,
            background: "var(--surface)", border: hairline, borderRadius: tokens.radius.control,
            transition: `translate ${tokens.motion.controlDuration} ${tokens.motion.controlEase} ${tokens.motion.controlDelay}`,
          }}
        >
          hover-lift target
        </span>
      </Section>

      <Section title="Layout & z-index">
        <div style={{ display: "grid", gap: 6 }}>
          {Object.entries({ ...tokens.layout, ...tokens.zIndex }).map(([id, value]) => (
            <div key={id} style={{ display: "flex", gap: 8, ...mono }}>
              <code style={{ minWidth: 190 }}>{id}</code>
              <span style={{ color: "var(--text-muted)" }}>{value}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Dot grid — cell ${tokens.grid.cell}px`}>
        <div style={{ display: "flex", gap: 24 }}>
          {Object.entries(tokens.grid.density).map(([id, density]) => <DotGrid key={id} id={id} density={density} />)}
        </div>
      </Section>
    </div>
  );
}

const meta: Meta<typeof Foundations> = {
  title: "Foundations/Tokens",
  component: Foundations,
};
export default meta;

type Story = StoryObj<typeof Foundations>;

/** The full foundations reference. */
export const All: Story = {};
