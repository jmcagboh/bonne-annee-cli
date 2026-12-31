import { test } from "node:test";
import assert from "node:assert/strict";

import {
  getTimeLeft,
  getTarget,
  getCelebrationYear,
  formatClock,
  formatOnceLine,
  buildCountdownFrame,
} from "../src/countdown.js";
import { renderAscii } from "../src/ascii.js";
import { visibleWidth, wrap, createTheme, stripAnsi } from "../src/ui.js";
import { LANGUAGES, getLanguage, pickGreetings } from "../src/languages.js";
import { JOKES, pickJoke } from "../src/jokes.js";
import { renderCard, buildCardData, formatJoke, CARD_WIDTH } from "../src/card.js";

const theme = createTheme(false);

test("getTimeLeft : calcul exact et état terminé", () => {
  const target = new Date(2027, 0, 1, 0, 0, 0);
  const before = new Date(2026, 11, 31, 23, 59, 59);
  const left = getTimeLeft(target, before);
  assert.equal(left.done, false);
  assert.equal(left.days, 0);
  assert.equal(left.hours, 0);
  assert.equal(left.minutes, 0);
  assert.equal(left.seconds, 1);

  const after = getTimeLeft(target, new Date(2027, 0, 1, 0, 0, 1));
  assert.equal(after.done, true);
  assert.equal(after.seconds, 0);
});

test("getTimeLeft : jours / heures / minutes", () => {
  const target = new Date(2027, 0, 1);
  const now = new Date(2026, 11, 30, 0, 0, 0); // 2 jours avant
  const left = getTimeLeft(target, now);
  assert.equal(left.days, 2);
  assert.equal(left.hours, 0);
  assert.equal(formatClock(left), "00:00:00");
});

test("getCelebrationYear : le 1er janvier on fête l'année en cours", () => {
  assert.equal(getCelebrationYear(new Date(2026, 11, 31, 23)), 2027);
  assert.equal(getCelebrationYear(new Date(2027, 0, 1, 0, 30)), 2027);
  assert.equal(getCelebrationYear(new Date(2027, 0, 2)), 2028);
});

test("getTarget : année forcée ou défaut", () => {
  assert.equal(getTarget(2030, new Date(2026, 6, 1)).getFullYear(), 2030);
  const def = getTarget(undefined, new Date(2026, 11, 31, 12));
  assert.equal(def.getFullYear(), 2027);
  assert.equal(def.getMonth(), 0);
  assert.equal(def.getDate(), 1);
});

test("formatOnceLine : contient l'année et le chrono", () => {
  const t = getTimeLeft(new Date(2027, 0, 1), new Date(2026, 11, 31, 22, 0, 0));
  const line = stripAnsi(formatOnceLine(t, 2027, theme));
  assert.match(line, /2027/);
  assert.match(line, /02:00:00/);
});

test("frame de countdown : largeur maîtrisée et chiffres ASCII", () => {
  const t = { done: false, days: 12, hours: 14, minutes: 23, seconds: 45 };
  const frame = buildCountdownFrame(t, { year: 2027, theme });
  for (const line of frame) {
    assert.ok(visibleWidth(line) <= CARD_WIDTH, `ligne trop large : ${visibleWidth(line)} > ${CARD_WIDTH} : ${line}`);
  }
  const text = frame.join("\n");
  assert.match(text, /2027/);
  assert.match(text, /12 JOURS/);
});

test("ASCII : 5 lignes, glyphes reconnus, largeurs correctes", () => {
  const a = renderAscii("A");
  assert.equal(a.length, 5);
  assert.equal(visibleWidth(a[2]), 5); // ligne pleine de A = "#####"

  const ab = renderAscii("AB");
  assert.equal(ab.length, 5);
  assert.equal(visibleWidth(ab[1]), 11); // 5 + 1 espace + 5 (ligne sans espaces de fin)

  const clock = renderAscii("14:23:05");
  assert.equal(clock.length, 5);
  assert.ok(Math.max(...clock.map(visibleWidth)) <= CARD_WIDTH);

  // Un caractère inconnu ne doit pas faire planter le rendu.
  assert.equal(renderAscii("✦").length, 5);
});

test("visibleWidth : CJK=2, ANSI ignoré, accents=1", () => {
  assert.equal(visibleWidth("あ"), 2);
  assert.equal(visibleWidth("日本"), 4);
  assert.equal(visibleWidth("é"), 1);
  assert.equal(visibleWidth("\x1b[31mABC\x1b[39m"), 3);
});

test("wrap : aucune ligne ne dépasse la largeur", () => {
  const lines = wrap("hello world this is a long sentence", 10);
  for (const l of lines) assert.ok(visibleWidth(l) <= 10);
  assert.ok(lines.length >= 3);
});

test("langues : données complètes, codes uniques", () => {
  assert.ok(LANGUAGES.length >= 50);
  const codes = new Set();
  for (const l of LANGUAGES) {
    assert.match(l.code, /^[a-z]{2,3}$/);
    assert.ok(l.name.length > 0);
    assert.ok(l.text.length > 0);
    assert.ok(!codes.has(l.code), `code dupliqué : ${l.code}`);
    codes.add(l.code);
  }
  assert.equal(getLanguage("JA").name, "Japonais");
  assert.equal(getLanguage("xx"), undefined);
});

test("pickGreetings : nombre demandé, sans doublon, sans la langue exclue", () => {
  const picked = pickGreetings(5, "fr");
  assert.equal(picked.length, 5);
  assert.ok(new Set(picked.map((l) => l.code)).size === 5);
  assert.ok(!picked.some((l) => l.code === "fr"));
});

test("blagues : catalogue et filtrage", () => {
  assert.ok(JOKES.length >= 20);
  assert.equal(pickJoke("fr").lang, "fr");
  assert.equal(pickJoke("en").lang, "en");
  assert.ok(["fr", "en"].includes(pickJoke("ja").lang));
});

test("carte : rendu complet en texte brut", () => {
  const target = new Date(2027, 0, 1);
  const now = new Date(2026, 11, 31, 20, 0, 0);
  const card = renderCard({
    name: "Léa",
    langCode: "fr",
    theme,
    year: 2027,
    target,
    now,
    version: "1.0.0",
  });
  const plain = stripAnsi(card);
  // La bannière ASCII est composée de `#` (pas du texte littéral BONNE).
  assert.match(plain, /#####/);
  assert.match(plain, /####/);
  assert.match(plain, /2027/);
  assert.match(plain, /Bonne année/);
  assert.match(plain, /Léa/);
  assert.match(plain, /AUTOUR DU MONDE/);
  assert.match(plain, /fortune --dev/);
  assert.match(plain, /COMPTE À REBOURS/);
  // Les noms de langue sont bien résolus (pas d'undefined).
  assert.doesNotMatch(plain, /undefined/);

  // Toutes les lignes du cadre tiennent dans la largeur totale (52 + bordures).
  for (const line of plain.split("\n")) {
    assert.ok(visibleWidth(line) <= CARD_WIDTH + 4, `trop large (${visibleWidth(line)}) : ${line}`);
  }
});

test("carte : aucune ligne ne déborde, pour toutes les langues et toutes les blagues", () => {
  const target = new Date(2027, 0, 1);
  const now = new Date(2026, 11, 31, 20, 0, 0);

  // Toutes les langues, chacune en vœu principal.
  for (const lang of LANGUAGES) {
    const card = stripAnsi(
      renderCard({
        langCode: lang.code,
        asciiArt: false,
        theme,
        year: 2027,
        target,
        now,
      })
    );
    for (const line of card.split("\n")) {
      assert.ok(
        visibleWidth(line) <= CARD_WIDTH + 4,
        `[${lang.code}] ligne trop large (${visibleWidth(line)}) : ${line}`
      );
    }
  }

  // Toutes les blagues.
  for (const joke of JOKES) {
    const lines = formatJoke(joke, theme, CARD_WIDTH);
    for (const line of lines) {
      assert.ok(
        visibleWidth(stripAnsi(line)) <= CARD_WIDTH,
        `blague trop large : ${line}`
      );
    }
  }
});

test("carte : mode célébration après minuit", () => {
  const target = new Date(2027, 0, 1);
  const now = new Date(2027, 0, 1, 0, 0, 5);
  const card = stripAnsi(
    renderCard({ theme, year: 2027, target, now, asciiArt: false })
  );
  assert.match(card, /C'EST AUJOURD'HUI/);
});

test("carte : toutes les langues en mode --all-langs", () => {
  const target = new Date(2027, 0, 1);
  const card = stripAnsi(
    renderCard({
      theme,
      langCode: "fr",
      allLangs: true,
      asciiArt: false,
      year: 2027,
      target,
      now: new Date(2026, 11, 31),
    })
  );
  for (const lang of LANGUAGES) {
    assert.ok(card.includes(lang.text), `vœu manquant : ${lang.code}`);
  }
});

test("JSON : données cohérentes", () => {
  const target = new Date(2027, 0, 1);
  const data = buildCardData({
    langCode: "ja",
    year: 2027,
    target,
    now: new Date(2026, 11, 31, 20),
  });
  assert.equal(data.year, 2027);
  assert.equal(data.mainGreeting.code, "ja");
  assert.equal(data.celebrating, false);
  assert.ok(data.greetings.length === 6);
  assert.ok(data.joke.text.length > 0);
});
