import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const javascript = await readFile(resolve(root, "dist/index.js"), "utf8");
const stylesheet = await readFile(resolve(root, "dist/index.css"), "utf8");

// Every logo asset must survive the build as an inlined data URL. If tsup ever
// emitted them as separate files instead, consumer bundlers would drop them.
for (const asset of ["full-cyan-logo-white-text", "full-cyan-logo-black-text"]) {
  assert.match(
    javascript,
    new RegExp(
      `// src/assets/${asset}\\.svg\\nvar \\w+ = ['"]data:image/svg\\+xml`,
    ),
    `Built OpenWDL logo asset ${asset}.svg must be inlined as a data URL`,
  );
}

const mapping = javascript.match(/var Button_default = \{\s*button: "([^"]+)"/);
assert(mapping, "Built Button CSS module mapping is missing");

const buttonClass = mapping[1];
assert(buttonClass, "Built Button CSS module mapping is empty");
assert.match(
  stylesheet,
  new RegExp(`\\.${buttonClass.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{`),
  `Built stylesheet is missing the mapped Button class ${buttonClass}`,
);
assert.doesNotMatch(
  stylesheet,
  /:global\(/,
  "Built stylesheet contains an untransformed :global() selector",
);

console.log(`Verified Button CSS module mapping: ${buttonClass}`);
