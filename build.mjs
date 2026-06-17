import { rolldown } from "rolldown";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const input = fileURLToPath(new URL("./src/entry.js", import.meta.url));
const dependency = fileURLToPath(new URL("./src/dependency.js", import.meta.url));
const outDir = fileURLToPath(new URL("./dist/", import.meta.url));

await rm(outDir, { force: true, recursive: true });

const bundle = await rolldown({
  input,
  preserveEntrySignatures: false,
});

const { output } = await bundle.generate({
  dir: outDir,
  entryFileNames: "entry.js",
  chunkFileNames: "[name].js",
  format: "esm",
  manualChunks(id) {
    if (id === dependency) {
      return "dependency";
    }
  },
});

await mkdir(outDir, { recursive: true });

for (const chunk of output) {
  if (chunk.type === "chunk") {
    await writeFile(new URL(`./dist/${chunk.fileName}`, import.meta.url), chunk.code);
  }
}

console.log(`Wrote ${output.length} output files to dist/`);
