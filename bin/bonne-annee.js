#!/usr/bin/env node
import { run } from "../src/cli.js";

run(process.argv.slice(2)).catch((err) => {
  process.stderr.write(`\n✖ Erreur inattendue : ${err?.message || err}\n`);
  if (process.env.BA_DEBUG) {
    process.stderr.write(err?.stack + "\n");
  }
  process.exit(1);
});
