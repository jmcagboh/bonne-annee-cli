/**
 * Composition de la carte de vœux :
 * bannière ASCII, vœu principal, tour du monde, blague de dev,
 * compte à rebours et pied de page.
 */
import {
  LANGUAGES,
  getLanguage,
  pickGreetings,
  pickRandomLanguage,
} from "./languages.js";
import { JOKES, pickJoke } from "./jokes.js";
import { renderAscii } from "./ascii.js";
import {
  visibleWidth,
  wrap,
  padEndVisible,
  centerVisible,
  box,
  createTheme,
} from "./ui.js";
import { getTimeLeft, formatClock } from "./countdown.js";

export const CARD_WIDTH = 52;

/** Bloc ASCII centré dans la largeur de la carte, avec dégradé. */
function asciiBlock(word, W, theme) {
  const rows = renderAscii(word);
  const blockW = Math.max(...rows.map(visibleWidth));
  const padded = rows.map((r) => padEndVisible(r, blockW));
  const colored = theme.gradient(padded);
  return colored.map((r) => centerVisible(r, W));
}

/** Ligne de vœu pour une langue, avec badge code + nom de langue. */
function greetingLine(lang, W, theme) {
  const langName = lang.name || lang.language || "";
  const badge = theme.bold(theme.orange(lang.code.toUpperCase().padEnd(3)));
  const core = `  ${badge}  ${lang.text}`;
  const withMeta = core + theme.dim(`   ${langName}`);

  if (visibleWidth(withMeta) <= W) return [withMeta];
  if (visibleWidth(core) <= W) return [core];

  // Vœu très long : on le replie avec un retrait aligné.
  const wrapped = wrap(lang.text, W - 9);
  return wrapped.map((seg, i) =>
    i === 0 ? `  ${badge}  ${seg}` : `        ${seg}`
  );
}

/** Blague formatée façon citation de terminal. Retourne un tableau de lignes. */
export function formatJoke(joke, theme, width = 70) {
  const wrapped = wrap(joke.text, width - 6);
  const out = [theme.green("$ fortune --dev")];
  wrapped.forEach((line, i) => {
    const first = i === 0;
    const last = i === wrapped.length - 1;
    let body = line;
    if (first) body = `${theme.gold("«")} ${body}`;
    if (last) body = `${body} ${theme.gold("»")}`;
    const prefix = first ? "  " : "    ";
    out.push(prefix + theme.italic(body));
  });
  return out;
}

/**
 * Prépare toutes les données de la carte (utile pour --json et les tests).
 */
export function buildCardData(options = {}) {
  const {
    name = null,
    langCode = null,
    allLangs = false,
    year,
    target,
    now = new Date(),
    joke = null,
  } = options;

  const main = langCode ? getLanguage(langCode) : pickRandomLanguage();
  const countdown = getTimeLeft(target, now);
  const celebrating = countdown.done;

  let others;
  if (allLangs) {
    others = LANGUAGES.filter((l) => l.code !== main.code);
  } else {
    others = pickGreetings(celebrating ? 10 : 6, main.code);
  }

  const selectedJoke = joke || pickJoke(main.code);

  return {
    app: "bonne-annee-cli",
    version: options.version || null,
    year,
    now: now.toISOString(),
    target: target.toISOString(),
    celebrating,
    countdown,
    name: name || null,
    mainGreeting: {
      code: main.code,
      language: main.name,
      text: main.text,
      ...(main.say ? { say: main.say } : {}),
    },
    greetings: others.map((l) => ({
      code: l.code,
      language: l.name,
      text: l.text,
      ...(l.say ? { say: l.say } : {}),
    })),
    joke: { lang: selectedJoke.lang, text: selectedJoke.text },
    availableLanguages: LANGUAGES.length,
    totalJokes: JOKES.length,
  };
}

/**
 * Construit la carte complète.
 * @param {object} options
 * @param {boolean} [options.boxed=true]  true = cadre arrondi, false = sortie brute
 * @param {boolean} [options.asciiArt=true]
 */
export function renderCard(options = {}) {
  const {
    name = null,
    langCode = null,
    allLangs = false,
    asciiArt = true,
    boxed = true,
    theme = createTheme(false),
    year,
    target,
    now = new Date(),
    version = "",
  } = options;

  const data = buildCardData(options);
  const W = CARD_WIDTH;
  const main = getLanguage(data.mainGreeting.code);
  const countdown = data.countdown;
  const celebrating = data.celebrating;

  const content = [];

  // ── Bannière ──────────────────────────────────────────────
  if (asciiArt) {
    for (const word of ["BONNE", "ANNEE", String(year)]) {
      content.push(...asciiBlock(word, W, theme));
      content.push("");
    }
  } else {
    content.push(centerVisible(theme.gold(theme.bold(`BONNE ANNÉE ${year}`)), W));
    content.push("");
  }

  // ── Vœu principal ─────────────────────────────────────────
  content.push(centerVisible(theme.bold(theme.gold(main.text)), W));
  if (main.say) {
    content.push(centerVisible(theme.dim(theme.italic(main.say)), W));
  }
  content.push(centerVisible(theme.dim(main.name), W));
  if (name) {
    content.push(
      centerVisible(theme.pink(`✦ Pour ${name} et tous ceux qui te sont chers ✦`), W)
    );
  }
  content.push("");

  // ── Autour du monde (le vœu principal est déjà affiché en grand) ──
  content.push(
    theme.bold(theme.blue(`▸ AUTOUR DU MONDE`)) +
      theme.dim(`  — ${data.greetings.length} autre${data.greetings.length > 1 ? "s" : ""} langue${data.greetings.length > 1 ? "s" : ""}`)
  );
  content.push("");
  for (const lang of data.greetings) {
    content.push(...greetingLine(lang, W, theme));
  }
  content.push("");

  // ── Blague de dev ─────────────────────────────────────────
  content.push(...formatJoke(data.joke, theme, W));
  content.push("");

  // ── Compte à rebours ──────────────────────────────────────
  content.push(theme.bold(theme.blue("▸ COMPTE À REBOURS")));
  content.push("");
  if (celebrating) {
    content.push("  " + theme.gold(theme.bold(`✦ C'EST AUJOURD'HUI ! BONNE ANNÉE ${year} ! ✦`)));
    content.push("  " + theme.dim("Le compte à rebours est arrivé à zéro."));
  } else {
    const clock = formatClock(countdown);
    const daysPrefix = countdown.days > 0 ? `${countdown.days} j ` : "";
    const jMinus = countdown.days > 0 ? theme.dim(`  (J-${countdown.days})`) : "";
    content.push(
      "  " + `Temps restant : ${theme.bold(theme.gold(daysPrefix + clock))}` + jMinus
    );
    content.push("  " + theme.dim(`Objectif : 1er janvier ${year} · 00:00, heure locale`));
  }
  content.push("");

  // ── Pied de page ──────────────────────────────────────────
  content.push(
    centerVisible(
      theme.dim("bonne-annee --countdown · --list-langs · --help"),
      W
    )
  );

  if (!boxed) {
    return content.join("\n");
  }

  const title =
    theme.bold(theme.gold("bonne-annee")) +
    theme.dim(version ? ` · v${version}` : "");
  return box(content, { width: W, title, theme });
}
