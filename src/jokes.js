/**
 * Vœux / blagues de développeurs.
 * lang : "fr" ou "en" (le reste du monde est invité à rire aussi).
 */
export const JOKES = [
  { lang: "fr", text: "Puisses-tu corriger plus de bugs que tu n'en créeras en 2027." },
  { lang: "fr", text: "2027 : zéro bug en production. (Cette prédiction n'engage que moi.)" },
  { lang: "fr", text: "Que ton code compile du premier coup et que tes tests passent en CI." },
  { lang: "fr", text: "Que tes merge conflicts soient rares et tes reviews bienveillantes." },
  { lang: "fr", text: "Résolution 2027 : lire les messages d'erreur avant de copier Stack Overflow." },
  { lang: "fr", text: "Un commit par jour éloigne le burnout... à condition de ne pas committer à 3 h du matin." },
  { lang: "fr", text: "Il n'y a pas de bugs, seulement des fonctionnalités non documentées." },
  { lang: "fr", text: "Que le `git push --force` ne soit jamais nécessaire sur la branche principale." },
  { lang: "fr", text: "2026 était en bêta ; 2027 passe en version stable." },
  { lang: "fr", text: "Que tes variables soient bien nommées et tes fonctions plus courtes que ta liste de tâches." },
  { lang: "fr", text: "Pense à renouveler tes certificats SSL... après la fête, pas pendant." },
  { lang: "fr", text: "Que tes dépendances soient à jour et tes breaking changes toujours annoncés." },
  { lang: "fr", text: "La meilleure façon de prédire l'avenir, c'est de le coder." },
  { lang: "fr", text: "Avant de lancer `rm -rf`, vérifie deux fois... et aie une sauvegarde." },
  { lang: "fr", text: "Que ton taux de couverture atteigne 100 % (sans `--no-verify`)." },
  { lang: "fr", text: "Bonne année ! Que tes sprints soient légers et tes démos sans surprise." },
  { lang: "fr", text: "Que ton cache soit invalidé au bon moment, jamais à 3 h du matin." },
  { lang: "fr", text: "while (alive) { manger(); coder(); dormir(); } — la boucle est bouclée." },
  { lang: "fr", text: "console.log('Bonne année 2027 !'); // le seul log qu'on veut voir ce soir" },
  { lang: "fr", text: "if (nouvelAn) { faireLaFete(); } else { /* impossible : le Nouvel An arrive toujours */ }" },
  { lang: "fr", text: "Que 2027 soit aussi fluide qu'un `git merge` sans conflit un vendredi après-midi." },
  { lang: "fr", text: "Cette année, on documente le code avant que le futur soi-même ne maudisse le passé." },

  { lang: "en", text: "May your builds be green, your deploys be boring, and your logs be quiet." },
  { lang: "en", text: "Here's to another year of solving problems you didn't know you had, in ways you don't understand." },
  { lang: "en", text: "2027: may your code be self-documenting and your comments not lie." },
  { lang: "en", text: "Happy New Year! Remember: there is no place like 127.0.0.1." },
  { lang: "en", text: "May your off-by-one errors be caught by tests, not by users." },
  { lang: "en", text: "Cheers to a year with fewer meetings that could have been an email... or a README." },
  { lang: "en", text: "May your dependencies stay updated and your node_modules stay small (we can dream)." },
  { lang: "en", text: "Here's to 2027: the year we finally name things correctly on the first try." },
];

/**
 * Choisit une blague. Si `lang` vaut "fr" ou "en", filtre dans cette langue ;
 * sinon pioche dans tout le catalogue.
 */
export function pickJoke(lang = null) {
  const pool = lang === "fr" || lang === "en" ? JOKES.filter((j) => j.lang === lang) : JOKES;
  const list = pool.length ? pool : JOKES;
  return list[Math.floor(Math.random() * list.length)];
}
