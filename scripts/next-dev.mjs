import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const nextBin = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

const result = spawnSync("node", [nextBin, "dev"], {
  stdio: "inherit",
  env:
    process.platform === "win32"
      ? { ...process.env, NODE_USE_SYSTEM_CA: "1" }
      : process.env,
});
process.exit(result.status ?? 1);
