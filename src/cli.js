/**
 * Point d'entrée de la logique CLI :
 * parsing des arguments (zéro dépendance), aide, et dispatch des commandes.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

import { LANGUAGES, getLanguage } from "./languages.js";
import { pickJoke } from "./jokes.js";
import { createTheme, colorAllowed, stripAnsi } from "./ui.js";
import {
  getCelebrationYear,
  getTarget,
  getTimeLeft,
  formatOnceLine,
  runCountdown,
  DEMO_SECONDS,
} from "./countdown.js";
import { renderCard, buildCardData, formatJoke } from "./card.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf8"));
export const VERSION = pkg.version;

const HELP = `
bonne-annee — Générateur de vœux de bonne année pour développeurs

Usage :
  bonne-annee [prénom] [options]

Options :
  -n, --name <prénom>    Personnaliser la carte avec un prénom
  -l, --lang <code>      Langue du vœu principal (ex : fr, en, ja, ar, zh...)
      --list-langs       Lister toutes les langues disponibles
  -a, --all-langs        Afficher tous les vœux du monde dans la carte
  -j, --joke             Afficher uniquement une blague de dev
  -c, --countdown        Lancer le compte à rebours en direct jusqu'à minuit
      --once             Afficher le compte à rebours une seule fois (scripts)
      --demo             Aperçu : compte à rebours de ${DEMO_SECONDS} s puis célébration
  -y, --year <année>     Cibler une année précise (ex : 2028)
      --json             Sortir les données de la carte en JSON
      --out <fichier>    Enregistrer aussi la carte dans un fichier texte
      --no-ascii         Désactiver la bannière ASCII
      --no-color         Désactiver les couleurs (aussi via NO_COLOR=1)
  -h, --help             Afficher cette aide
  -v, --version          Afficher la version

Exemples :
  bonne-annee
  bonne-annee "Léa"
  bonne-annee --name Kenji --lang ja
  bonne-annee --lang ar --all-langs
  bonne-annee --countdown
  bonne-annee --countdown --once
  bonne-annee --joke --lang en
  bonne-annee --json | jq .mainGreeting
  bonne-annee --all-langs --out voeux-2027.txt

Astuce : installe la commande globalement avec \`npm link\` depuis le dossier
du projet, puis lance \`bonne-annee\` depuis n'importe où.
`;

class CliError extends Error {}

const VALUE_FLAGS = {
  n: "name",
  name: "name",
  l: "lang",
  lang: "lang",
  y: "year",
  year: "year",
  out: "out",
};

const BOOLEAN_FLAGS = {
  c: "countdown",
  countdown: "countdown",
  once: "once",
  demo: "demo",
  j: "joke",
  joke: "joke",
  a: "allLangs",
  "all-langs": "allLangs",
  "list-langs": "listLangs",
  json: "json",
  "no-ascii": "noAscii",
  "no-color": "noColor",
  h: "help",
  help: "help",
  v: "version",
  version: "version",
};

/** Parse les arguments du processus (format GNU-like, sans dépendance). */
export function parseArgs(argv) {
  const opts = { _: [] };

  const setValue = (key, value, flagName) => {
    if (value === undefined || value === null || value === "") {
      throw new CliError(`L'option ${flagName} attend une valeur.`);
    }
    opts[key] = value;
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === "--") {
      opts._.push(...argv.slice(i + 1));
      break;
    }

    if (arg.startsWith("--")) {
      const body = arg.slice(2);
      const eq = body.indexOf("=");
      const key = eq === -1 ? body : body.slice(0, eq);
      const inlineValue = eq === -1 ? undefined : body.slice(eq + 1);

      if (VALUE_FLAGS[key]) {
        const value = inlineValue !== undefined ? inlineValue : argv[++i];
        setValue(VALUE_FLAGS[key], value, `--${key}`);
      } else if (BOOLEAN_FLAGS[key]) {
        opts[BOOLEAN_FLAGS[key]] = true;
      } else {
        throw new CliError(`Option inconnue : --${key}`);
      }
      continue;
    }

    if (arg.startsWith("-") && arg !== "-") {
      const key = arg.slice(1);
      if (VALUE_FLAGS[key]) {
        // Supporte -nPrénom et -n Prénom
        const attached = key.length > 1 ? key.slice(1) : undefined;
        const value = attached !== undefined ? attached : argv[++i];
        setValue(VALUE_FLAGS[key], value, `-${key[0]}`);
      } else if (BOOLEAN_FLAGS[key]) {
        opts[BOOLEAN_FLAGS[key]] = true;
      } else {
        throw new CliError(`Option inconnue : -${key}`);
      }
      continue;
    }

    opts._.push(arg);
  }

  // Le premier argument positionnel est le prénom.
  if (!opts.name && opts._.length) {
    opts.name = opts._.join(" ");
  }

  return opts;
}

function validateYear(rawYear) {
  const year = Number(rawYear);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new CliError(`Année invalide : "${rawYear}". Utilise une année entre 2000 et 2100.`);
  }
  return year;
}

function validateLang(code) {
  const lang = getLanguage(code);
  if (!lang) {
    throw new CliError(
      `Code langue inconnu : "${code}". Lance \`bonne-annee --list-langs\` pour voir les codes disponibles.`
    );
  }
  return lang;
}

function printLanguageList(theme) {
  process.stdout.write(
    theme.bold(`\n${LANGUAGES.length} façons de souhaiter la bonne année :\n\n`)
  );
  for (const lang of LANGUAGES) {
    const code = theme.gold(lang.code.padEnd(3));
    const name = theme.dim(lang.name.padEnd(15));
    process.stdout.write(`  ${code} ${name} ${lang.text}\n`);
  }
  process.stdout.write(
    theme.dim(`\nUtilise un code avec --lang, par exemple : bonne-annee --lang ja\n\n`)
  );
}

function printJokeOnly(langCode, theme) {
  const joke = pickJoke(langCode && (langCode === "fr" || langCode === "en") ? langCode : null);
  const lines = formatJoke(joke, theme, 72);
  process.stdout.write("\n" + lines.join("\n") + "\n\n");
}

export async function run(argv) {
  try {
    await dispatch(parseArgs(argv));
  } catch (err) {
    if (err instanceof CliError) {
      process.stderr.write(`\n✖ ${err.message}\n`);
      process.stderr.write(`  Lance \`bonne-annee --help\` pour voir l'aide.\n\n`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

async function dispatch(opts) {
  if (opts.help) {
    process.stdout.write(HELP.trimStart() + "\n");
    return;
  }

  if (opts.version) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }

  const theme = createTheme(colorAllowed({ noColor: opts.noColor }));

  if (opts.listLangs) {
    printLanguageList(theme);
    return;
  }

  if (opts.lang) validateLang(opts.lang);
  const year = opts.year ? validateYear(opts.year) : getCelebrationYear(new Date());

  if (opts.joke) {
    printJokeOnly(opts.lang || null, theme);
    return;
  }

  const now = new Date();
  const target = opts.year ? getTarget(year, now) : getTarget(undefined, now);

  // ── Mode JSON ─────────────────────────────────────────────
  if (opts.json) {
    const data = buildCardData({
      name: opts.name || null,
      langCode: opts.lang || null,
      allLangs: Boolean(opts.allLangs),
      year,
      target,
      now,
      version: VERSION,
    });
    process.stdout.write(JSON.stringify(data, null, 2) + "\n");
    return;
  }

  // ── Mode compte à rebours ─────────────────────────────────
  if (opts.countdown || opts.demo) {
    let countdownTarget = target;
    let demo = false;
    if (opts.demo) {
      demo = true;
      countdownTarget = new Date(Date.now() + DEMO_SECONDS * 1000);
    }

    const wantsLive = !opts.once;
    const canLive = Boolean(process.stdout.isTTY) || process.env.BA_LIVE === "1";

    if (wantsLive && canLive) {
      const result = await runCountdown({
        target: countdownTarget,
        year,
        demo,
        theme,
      });
      if (result.celebrated) {
        // La cible est atteinte : carte de célébration complète.
        const card = renderCard({
          name: opts.name || null,
          langCode: opts.lang || null,
          allLangs: Boolean(opts.allLangs),
          asciiArt: !opts.noAscii,
          boxed: true,
          theme,
          year,
          target: countdownTarget,
          now: new Date(),
          version: VERSION,
        });
        process.stdout.write("\n" + card + "\n");
      }
    } else {
      const t = getTimeLeft(countdownTarget);
      process.stdout.write(formatOnceLine(t, year, theme) + "\n");
      if (opts.demo && !canLive) {
        process.stdout.write(
          theme.dim("(Dans un vrai terminal, --demo lance l'animation complète.)\n")
        );
      }
    }
    return;
  }

  // ── Carte par défaut ──────────────────────────────────────
  const cols = process.stdout.columns || 80;
  const boxed = cols >= 60;

  const card = renderCard({
    name: opts.name || null,
    langCode: opts.lang || null,
    allLangs: Boolean(opts.allLangs),
    asciiArt: !opts.noAscii,
    boxed,
    theme,
    year,
    target,
    now,
    version: VERSION,
  });
  process.stdout.write(card + "\n");

  if (opts.out) {
    const plain = renderCard({
      name: opts.name || null,
      langCode: opts.lang || null,
      allLangs: Boolean(opts.allLangs),
      asciiArt: !opts.noAscii,
      boxed: true,
      theme: createTheme(false),
      year,
      target,
      now,
      version: VERSION,
    });
    const outPath = resolve(opts.out);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, stripAnsi(plain) + "\n", "utf8");
    process.stdout.write(theme.dim(`✓ Carte enregistrée dans : ${outPath}\n`));
  }
}
