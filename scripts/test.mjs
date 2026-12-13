import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const out = ".audit/tests";
mkdirSync(out, { recursive: true });
const compiled = spawnSync(
  process.execPath,
  [
    "node_modules/typescript/bin/tsc",
    "--target",
    "ES2022",
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--outDir",
    out,
    "--esModuleInterop",
    "--resolveJsonModule",
    "--skipLibCheck",
    "--strict",
    "--types",
    "node",
    "src/game/gameLogic.test.ts",
    "src/unit/numeralSession.test.ts",
    "src/unit/subjectCompletion.ts",
    "src/expedition/progress.test.ts",
  ],
  { stdio: "inherit" },
);
if (compiled.status !== 0) process.exit(compiled.status ?? 1);
writeFileSync(out + "/package.json", '{"type":"commonjs"}');
const run = spawnSync(
  process.execPath,
  ["--test", out + "/src/game/gameLogic.test.js", out + "/src/unit/numeralSession.test.js", out + "/src/expedition/progress.test.js"],
  { stdio: "inherit" },
);
process.exit(run.status ?? 1);
