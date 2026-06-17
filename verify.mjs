import "./build.mjs";

import { readFile } from "node:fs/promises";

const entryUrl = new URL("./dist/entry.js", import.meta.url);
const entryCode = await readFile(entryUrl, "utf8");
const importLines = entryCode.split("\n").filter((line) => line.startsWith("import "));
const hasBrokenReference = entryCode.includes("sharedValue.EventMatch");

console.log("\nGenerated imports:");
if (importLines.length === 0) {
  console.log("(none)");
} else {
  for (const line of importLines) {
    console.log(line);
  }
}

if (!hasBrokenReference) {
  throw new Error(
    "Rolldown did not emit the known broken reference. This version may already be fixed."
  );
}

try {
  await import(`${entryUrl.href}?cache-bust=${Date.now()}`);
  throw new Error("Expected the generated bundle to throw, but it executed successfully.");
} catch (error) {
  if (
    error instanceof TypeError &&
    error.message.includes("Cannot read properties of undefined") &&
    error.message.includes("EventMatch")
  ) {
    console.log("\nReproduced runtime failure:");
    console.log(error.stack?.split("\n").slice(0, 2).join("\n") ?? error.message);
    process.exit(0);
  }

  throw error;
}
