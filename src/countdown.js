/**
 * Logique de compte à rebours jusqu'au Nouvel An.
 * Les fonctions de calcul sont pures (testables avec une date fixée),
 * la boucle live gère le rafraîchissement du terminal.
 */
import { renderAscii } from "./ascii.js";
import { visibleWidth, padEndVisible, centerVisible, box } from "./ui.js";

export const DEMO_SECONDS = 8;

/** L'année du Nouvel An qu'on s'apprête à fêter (ou qu'on fête aujourd'hui). */
export function getCelebrationYear(now = new Date()) {
  return now.getMonth() === 0 && now.getDate() === 1
    ? now.getFullYear()
    : now.getFullYear() + 1;
}

/** Date cible : le 1er janvier de l'année de fête, à minuit heure locale. */
export function getDefaultTarget(now = new Date()) {
  return new Date(getCelebrationYear(now), 0, 1, 0, 0, 0, 0);
}

/**
 * @param {number|undefined} year  année forcée via --year
 */
export function getTarget(year, now = new Date()) {
  if (year !== undefined && year !== null) {
    return new Date(Number(year), 0, 1, 0, 0, 0, 0);
  }
  return getDefaultTarget(now);
}

export function getTimeLeft(target, now = new Date()) {
  const ms = target.getTime() - now.getTime();
  if (ms <= 0) {
    return { done: true, totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const total = Math.floor(ms / 1000);
  return {
    done: false,
    totalMs: ms,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function pad2(n) {
  return String(n).padStart(2, "0");
}

export function formatClock(t) {
  return `${pad2(t.hours)}:${pad2(t.minutes)}:${pad2(t.seconds)}`;
}

/** Ligne compacte pour `--once` (scripts, barres d'état...). */
export function formatOnceLine(t, year, theme) {
  const g = theme || { gold: (s) => s, bold: (s) => s, dim: (s) => s };
  if (t.done) {
    return `${g.gold("✦")} ${g.bold(`BONNE ANNÉE ${year} !`)} C'est l'heure !`;
  }
  const days = t.days > 0 ? `${t.days}j ` : "";
  const jMinus = t.days > 0 ? `J-${t.days} · ` : "";
  return (
    `${g.gold("✦")} ${g.bold(String(year))} dans ` +
    `${g.bold(days + formatClock(t))} ` +
    g.dim(`(${jMinus}heure locale)`)
  );
}

/**
 * Construit le cadre du compte à rebours (une chaîne multiligne).
 * `theme` est obligatoire pour le rendu (utiliser createTheme(false) en test).
 */
export function buildCountdownFrame(t, { year, demo = false, theme, width = 52 }) {
  const W = width;
  const lines = [];

  lines.push(centerVisible(theme.gold(theme.bold(`✦ BONNE ANNÉE ${year} ✦`)), W));
  lines.push("");

  if (t.days > 0) {
    const label = `${t.days} JOUR${t.days > 1 ? "S" : ""}`;
    lines.push(centerVisible(theme.orange(theme.bold(label)), W));
  } else {
    lines.push(centerVisible(theme.pink(theme.bold("DERNIER JOUR DE L'ANNÉE")), W));
  }
  lines.push("");

  // Gros chiffres ASCII HH:MM:SS, bloc centré dans la largeur.
  const rawClock = renderAscii(formatClock(t));
  const blockW = Math.max(...rawClock.map(visibleWidth));
  const clock = theme.gradient(rawClock.map((r) => padEndVisible(r, blockW)));
  for (const row of clock) lines.push(centerVisible(row, W));

  lines.push("");
  lines.push(centerVisible(theme.dim("heures : minutes : secondes · heure locale"), W));

  if (demo) {
    lines.push(centerVisible(theme.pink("DÉMO — simulation de quelques secondes"), W));
  } else {
    lines.push(centerVisible(theme.dim(`Objectif : 1er janvier ${year} · 00:00`), W));
  }

  return lines;
}

/**
 * Lance le compte à rebours en direct dans le terminal.
 * Résout avec { celebrated: true } quand la cible est atteinte.
 */
export function runCountdown({ target, year, demo = false, theme, out = process.stdout }) {
  return new Promise((resolve) => {
    let timer = null;
    let frames = 0;
    let lastLineCount = 0;
    let lastKey = "";

    const write = (chunk) => out.write(chunk);

    const paint = (frameText) => {
      const frameLines = frameText.split("\n");
      if (frames > 0) write(`\x1b[${lastLineCount}A`);
      write(frameLines.map((l) => "\x1b[2K" + l).join("\n") + "\n");
      lastLineCount = frameLines.length;
      frames += 1;
    };

    const restoreCursor = () => {
      try {
        write("\x1b[?25h");
      } catch {
        /* le flux est peut-être déjà fermé */
      }
    };

    const onSigint = () => {
      if (timer) clearTimeout(timer);
      restoreCursor();
      write("\n\nCompte à rebours interrompu. Bonne année quand même ! ✦\n");
      process.exit(0);
    };
    // Filet de sécurité : ne jamais laisser le curseur invisible.
    process.on("exit", restoreCursor);
    process.on("SIGINT", onSigint);

    write("\x1b[?25l"); // cache le curseur

    const tick = () => {
      const t = getTimeLeft(target);
      if (t.done) {
        if (timer) clearTimeout(timer);
        restoreCursor();
        process.removeListener("SIGINT", onSigint);
        write("\n");
        resolve({ celebrated: true });
        return;
      }
      // Ne redessine que lorsque la valeur affichée change (chaque seconde).
      const key = `${t.days}:${t.hours}:${t.minutes}:${t.seconds}`;
      if (key !== lastKey) {
        lastKey = key;
        const content = buildCountdownFrame(t, { year, demo, theme });
        paint(box(content, { width: 52, title: theme.bold("compte à rebours"), theme }));
      }
      timer = setTimeout(tick, 200);
    };

    tick();
  });
}
