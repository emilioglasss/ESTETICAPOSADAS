import { cp, copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderPage } from "../src/render.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, "dist");

export async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await writeFile(join(dist, "index.html"), renderPage(), "utf8");
  await copyFile(join(root, "src", "styles", "global.css"), join(dist, "styles.css"));
  await copyFile(join(root, "src", "main.js"), join(dist, "main.js"));
  await cp(join(root, "public"), dist, { recursive: true });
  console.log(`Built Estancia Tecka Lodge site to ${dist}`);
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  await build();
}
