// Drizzle migration history is out of sync with the real schema (see
// docs/database.md): the journal skips 0004 and 0009 and only 0000 has a
// snapshot. `drizzle-kit migrate` would skip columns/tables, and
// `drizzle-kit generate` would emit SQL that recreates existing tables.
// Block both unless someone explicitly opts in after reconciling history.
import { spawnSync } from "node:child_process";

const command = process.argv[2];
if (!command) {
  console.error("Usage: node scripts/guard-drizzle-kit.mjs <drizzle-kit command>");
  process.exit(1);
}

if (process.env.ALLOW_DRIZZLE_KIT !== "1") {
  console.error(
    [
      `Refusing to run "drizzle-kit ${command}": migration history is not reconciled.`,
      "Use `npm run db:ensure` then `npm run db:verify` to update a database schema.",
      "See docs/database.md. Set ALLOW_DRIZZLE_KIT=1 only once history has been rebuilt.",
    ].join("\n"),
  );
  process.exit(1);
}

const result = spawnSync("npx", ["drizzle-kit", ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(result.status ?? 1);
