import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const javascript = await readFile(resolve(root, "dist/index.js"), "utf8");
const stylesheet = await readFile(resolve(root, "dist/index.css"), "utf8");

assert.match(
  javascript,
  /\/\/ src\/assets\/full-cyan-logo-white-text\.svg\nvar full_cyan_logo_white_text_default = ['"]data:image\/svg\+xml/,
  "Built default OpenWDL logo must be inlined so consumer bundlers retain it",
);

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
