import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

await mkdir(dist, { recursive: true });
await copyFile(path.join(root, "src", "styles.css"), path.join(dist, "styles.css"));

// Preserve the Next.js App Router client boundary. esbuild drops module
// directives while bundling, so it is re-added after the build.
for (const file of ["index.js", "index.cjs"]) {
  const target = path.join(dist, file);
  const contents = await readFile(target, "utf8");
  if (!contents.startsWith('"use client"')) {
    await writeFile(target, `"use client";\n${contents}`);
  }
}

console.log("dist: styles.css copied and \"use client\" directives added");
