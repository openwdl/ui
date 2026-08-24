import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/markdown/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  treeshake: true,
  external: ["react", "react-dom", "shiki"],
  loader: { ".css": "local-css", ".svg": "dataurl" },
});
