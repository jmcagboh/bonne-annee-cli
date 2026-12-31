/**
 * Génère examples/carte-2027.txt avec une date fixe (31/12/2026 23:59:30),
 * pour que l'exemple du dépôt reste reproductible.
 *
 * Usage : npm run example
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderCard } from "../src/card.js";
import { createTheme } from "../src/ui.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

// Date locale figée : il reste 30 secondes avant 2027.
const now = new Date(2026, 11, 31, 23, 59, 30);
const target = new Date(2027, 0, 1, 0, 0, 0, 0);

const common = {
  asciiArt: true,
  boxed: true,
  theme: createTheme(false),
  year: 2027,
  target,
  now,
  version: pkg.version,
};

// Carte complète avec les 62 langues.
const fullCard = renderCard({ ...common, langCode: "fr", allLangs: true });
const fullOut = join(root, "examples", "carte-2027.txt");
mkdirSync(dirname(fullOut), { recursive: true });
writeFileSync(fullOut, fullCard + "\n", "utf8");
console.log(`Exemple généré : ${fullOut}`);

// Carte par défaut (sélection de langues) pour le README.
const sampleCard = renderCard({ ...common, langCode: "fr", name: "Toi" });
const sampleOut = join(root, "examples", "carte-exemple.txt");
writeFileSync(sampleOut, sampleCard + "\n", "utf8");
console.log(`Exemple généré : ${sampleOut}`);
