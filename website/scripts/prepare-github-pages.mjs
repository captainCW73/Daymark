import { copyFile, mkdir, writeFile } from "node:fs/promises";

const output = new URL("../dist/pages/", import.meta.url);
const privacy = new URL("privacy/", output);

await mkdir(privacy, { recursive: true });
await copyFile(new URL("index.html", output), new URL("index.html", privacy));
await writeFile(new URL(".nojekyll", output), "");

console.log("Prepared GitHub Pages build with /privacy/ fallback.");
