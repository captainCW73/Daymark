import { build } from "esbuild";

for (const [entry, outfile] of [["src/extension/content.ts", "dist/assets/content.js"], ["src/extension/beacon.ts", "dist/assets/beacon.js"]]) {
  await build({ entryPoints: [entry], outfile, bundle: true, format: "iife", platform: "browser", target: "chrome120", minify: true, sourcemap: false });
}
