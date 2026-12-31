/**
 * Primitives d'affichage terminal :
 * - thème de couleurs (truecolor, désactivable, compatible NO_COLOR)
 * - mesure de largeur visible (CJK, accents, marques combinantes, ANSI)
 * - habillage de texte, centrage, boîte arrondie
 * - dégradé de couleurs pour l'ASCII art
 */

const ANSI_RE = /\x1b\[[0-9;]*m/gu;

/** Largeur d'un point de code dans un terminal (approximation Unicode East Asian Width). */
function codePointWidth(cp) {
  const ch = String.fromCodePoint(cp);
  // Marques non espacées (Mn) et enveloppantes (Me) : largeur 0.
  // Les marques espacées (Mc, ex. voyelle hindi ा) occupent 1 cellule.
  if (/\p{Mn}/u.test(ch) || /\p{Me}/u.test(ch)) return 0;
  if (/\p{Cf}/u.test(ch)) return 0;

  // Large / Fullwidth / emoji (plages principales)
  if (
    (cp >= 0x1100 && cp <= 0x115f) ||
    (cp >= 0x231a && cp <= 0x231b) ||
    (cp >= 0x2329 && cp <= 0x232a) ||
    (cp >= 0x23e9 && cp <= 0x23ec) ||
    cp === 0x23f0 || cp === 0x23f3 ||
    (cp >= 0x25fd && cp <= 0x25fe) ||
    (cp >= 0x2614 && cp <= 0x2615) ||
    (cp >= 0x2648 && cp <= 0x2653) ||
    cp === 0x267f || cp === 0x2693 || cp === 0x26a1 ||
    (cp >= 0x26aa && cp <= 0x26ab) ||
    (cp >= 0x26bd && cp <= 0x26be) ||
    (cp >= 0x26c4 && cp <= 0x26c5) ||
    cp === 0x26ce || cp === 0x26d4 || cp === 0x26ea ||
    (cp >= 0x26f2 && cp <= 0x26f3) ||
    cp === 0x26f5 || cp === 0x26fa || cp === 0x26fd ||
    cp === 0x2705 || (cp >= 0x270a && cp <= 0x270b) ||
    cp === 0x2728 || cp === 0x274c || cp === 0x274e ||
    (cp >= 0x2753 && cp <= 0x2755) || cp === 0x2757 ||
    (cp >= 0x2795 && cp <= 0x2797) || cp === 0x27b0 || cp === 0x27bf ||
    (cp >= 0x2b1b && cp <= 0x2b1c) || cp === 0x2b50 || cp === 0x2b55 ||
    (cp >= 0x2e80 && cp <= 0x303e) ||
    (cp >= 0x3041 && cp <= 0x33ff) ||
    (cp >= 0x3400 && cp <= 0x4dbf) ||
    (cp >= 0x4e00 && cp <= 0x9fff) ||
    (cp >= 0xa000 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe30 && cp <= 0xfe4f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x1f000 && cp <= 0x1faff) ||
    (cp >= 0x20000 && cp <= 0x3fffd)
  ) {
    return 2;
  }
  return 1;
}

/** Largeur visible d'une chaîne (les codes ANSI ne comptent pas). */
export function visibleWidth(str) {
  const clean = String(str).replace(ANSI_RE, "");
  let width = 0;
  for (const ch of clean) {
    width += codePointWidth(ch.codePointAt(0));
  }
  return width;
}

export function stripAnsi(str) {
  return String(str).replace(ANSI_RE, "");
}

/** Coupe `text` en lignes de `maxWidth` colonnes (casse les mots trop longs). */
export function wrap(text, maxWidth) {
  const out = [];
  for (const rawLine of String(text).split("\n")) {
    const words = rawLine.split(" ");
    let line = "";
    for (const word of words) {
      const candidate = line ? line + " " + word : word;
      if (visibleWidth(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      if (visibleWidth(word) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (visibleWidth(chunk + ch) > maxWidth) {
            out.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        line = chunk;
      } else {
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

export function padEndVisible(str, width) {
  const missing = Math.max(0, width - visibleWidth(str));
  return str + " ".repeat(missing);
}

export function centerVisible(str, width) {
  const w = visibleWidth(str);
  const total = Math.max(0, width - w);
  const left = Math.floor(total / 2);
  return " ".repeat(left) + str + " ".repeat(total - left);
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t);
}

/** Interpole une couleur sur une liste de stops hex. Retourne une fn (0..1) => code ANSI fg. */
function gradientColor(stops) {
  const rgbStops = stops.map(hexToRgb);
  return (t) => {
    const x = Math.min(1, Math.max(0, t));
    const scaled = x * (rgbStops.length - 1);
    const i = Math.min(rgbStops.length - 2, Math.floor(scaled));
    const f = scaled - i;
    const a = rgbStops[i];
    const b = rgbStops[i + 1];
    const r = lerp(a.r, b.r, f);
    const g = lerp(a.g, b.g, f);
    const bl = lerp(a.b, b.b, f);
    return `\x1b[38;2;${r};${g};${bl}m`;
  };
}

const GRADIENT_STOPS = ["#FFE066", "#FF9F1C", "#FF4D6D", "#C77DFF", "#4CC9F0"];

/**
 * Applique un dégradé horizontal à des lignes ASCII.
 * Le dégradé est calculé sur la largeur max du bloc.
 */
export function paintGradient(lines, enabled) {
  if (!enabled) return lines;
  const colorAt = gradientColor(GRADIENT_STOPS);
  const width = Math.max(...lines.map(visibleWidth));
  return lines.map((line) => {
    let out = "";
    let x = 0;
    for (const ch of line) {
      if (ch === " ") {
        out += ch;
      } else {
        out += colorAt(width <= 1 ? 0 : x / (width - 1)) + ch + "\x1b[39m";
      }
      x += codePointWidth(ch.codePointAt(0));
    }
    return out;
  });
}

/**
 * Crée le thème de couleurs. Si `enabled` est faux, toutes les fonctions
 * renvoient le texte brut (et le dégradé est désactivé).
 */
export function createTheme(enabled) {
  const code = (open, close) => (s) => (enabled ? `\x1b[${open}m${s}\x1b[${close}m` : String(s));
  const fg = (r, g, b) => (s) =>
    enabled ? `\x1b[38;2;${r};${g};${b}m${s}\x1b[39m` : String(s);

  return {
    enabled,
    bold: code("1", "22"),
    dim: code("2", "22"),
    italic: code("3", "23"),
    underline: code("4", "24"),
    gold: fg(255, 209, 102),
    orange: fg(255, 159, 28),
    pink: fg(255, 77, 109),
    purple: fg(199, 125, 255),
    blue: fg(76, 201, 240),
    green: fg(128, 237, 153),
    gray: fg(139, 148, 158),
    border: fg(110, 118, 129),
    gradient: (lines) => paintGradient(lines, enabled),
  };
}

/**
 * Encadre des lignes dans une boîte arrondie.
 * `width` est la largeur de la zone de contenu (les lignes doivent y tenir).
 */
export function box(lines, { width = 52, title = "", theme } = {}) {
  const t = theme || createTheme(false);
  const inner = width;

  let top;
  if (title) {
    // ╭─ Titre ───────────╮  (largeur totale : inner + 4)
    const titleW = visibleWidth(title);
    const dashes = Math.max(0, inner - titleW - 1);
    top =
      t.border("╭") +
      t.border("─") +
      " " +
      title +
      " " +
      t.border("─".repeat(dashes)) +
      t.border("╮");
  } else {
    top = t.border("╭") + t.border("─".repeat(inner + 2)) + t.border("╮");
  }

  const rows = lines.map((line) => {
    const padded = padEndVisible(line, inner);
    return t.border("│") + " " + padded + " " + t.border("│");
  });

  const bottom = t.border("╰") + t.border("─".repeat(inner + 2)) + t.border("╯");
  return [top, ...rows, bottom].join("\n");
}

/**
 * Détecte si la couleur doit être activée.
 * Priorité : --no-color > FORCE_COLOR > NO_COLOR > détection TTY.
 * (FORCE_COLOR l'emporte sur NO_COLOR, comme chez la plupart des outils.)
 */
export function colorAllowed({ noColor = false, env = process.env, isTTY = process.stdout.isTTY } = {}) {
  if (noColor) return false;
  if (env.FORCE_COLOR && env.FORCE_COLOR !== "0") return true;
  if (env.NO_COLOR && env.NO_COLOR !== "0") return false;
  return Boolean(isTTY);
}
