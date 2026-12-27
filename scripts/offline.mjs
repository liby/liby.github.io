import { createHash } from "node:crypto";
import { copyFileSync, globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

mkdirSync("dist/404", { recursive: true });
copyFileSync("dist/404.html", "dist/404/index.html");

// Only prefetch text and fonts. Large photographs are cached as readers open them.
const files = globSync(["**/*.html", "_astro/*.{css,js,woff2}"], {
  cwd: "dist",
}).sort();
const worker = readFileSync("scripts/sw.js", "utf8");
const version = createHash("sha256").update(worker);
for (const file of files) version.update(file).update(readFileSync("dist/" + file));
const paths = files.map((file) => "/" + encodeURI(file).replace(/index\.html$/, ""));
writeFileSync(
  "dist/sw.js",
  [
    "const cacheName = 'bryan-blog-" + version.digest("hex").slice(0, 16) + "';",
    "const paths = " + JSON.stringify(paths) + ";",
    worker,
  ].join("\n"),
);
