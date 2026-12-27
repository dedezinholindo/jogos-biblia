import { readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";

const root = new URL("../", import.meta.url);
const entry = "assets/js/main.js";
const page = new URL("index.html", root);
const modules = new Map();
const start = "  <!-- FILE-MODULE START -->";
const end = "  <!-- FILE-MODULE END -->";

// Keep the original ES module graph. Chromium blocks external file:// modules
// at their opaque origin, but can resolve these embedded data: modules.
async function embed(path) {
  if (modules.has(path)) return;
  const source = await readFile(new URL(path, root), "utf8");
  const dependencies = new Set();
  const rewritten = source.replace(
    /^(import .+ from )"((?:\.\/|\.\.\/)[^"]+)";$/gm,
    (_, declaration, specifier) => {
      const dependency = posix.normalize(posix.join(posix.dirname(path), specifier));
      dependencies.add(dependency);
      return `${declaration}"jb/${dependency}";`;
    },
  );
  modules.set(path, `data:text/javascript;charset=utf-8,${encodeURIComponent(rewritten)}`);
  for (const dependency of dependencies) await embed(dependency);
}

await embed(entry);
const imports = Object.fromEntries([...modules].map(([path, url]) => [`jb/${path}`, url]));
const block = [
  start,
  '  <script type="importmap">',
  JSON.stringify({ imports }, null, 2),
  "  </script>",
  `  <script type="module">import "jb/${entry}";</script>`,
  end,
].join("\n");
const html = await readFile(page, "utf8");
const beginAt = html.indexOf(start);
const endAt = html.indexOf(end, beginAt);
if (beginAt === -1 || endAt === -1) throw new Error("Marcadores de geração ausentes em index.html.");
const generated = html.slice(0, beginAt) + block + html.slice(endAt + end.length);
if (process.argv.includes("--check")) {
  if (generated !== html) throw new Error("index.html desatualizado. Rode tools/build-file-entry.mjs.");
} else {
  await writeFile(page, generated, "utf8");
}
