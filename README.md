# 🎆 bonne-annee-cli

> Le générateur de vœux de bonne année pour les développeurs :
> une carte terminal avec bannière ASCII, **62 langues**, humour de dev
> et **compte à rebours en direct** jusqu'à minuit.

Zéro dépendance. Node.js ≥ 18. Fonctionne sur Windows, macOS et Linux.

```text
╭─ bonne-annee · v1.0.0 ───────────────────────────────╮
│            ####   ###  #   # #   # #####             │
│            #   # #   # ##  # ##  # #                 │
│            ####  #   # # # # # # # ####              │
│            #   # #   # #  ## #  ## #                 │
│            ####   ###  #   # #   # #####             │
│                                                      │
│              #   #   # #   # ##### #####             │
│             # #  ##  # ##  # #     #                 │
│            ##### # # # # # # ####  ####              │
│            #   # #  ## #  ## #     #                 │
│            #   # #   # #   # ##### #####             │
│                                                      │
│                ###   ###   ###  #####                │
│               #   # #   # #   #     #                │
│                  #  # # #    #     #                 │
│                 #   #   #   #     #                  │
│               #####  ###  #####   #                  │
│                                                      │
│                    Bonne année !                     │
│                       Français                       │
│     ✦ Pour Toi et tous ceux qui te sont chers ✦      │
│                                                      │
│ ▸ AUTOUR DU MONDE  — 6 autres langues                │
│                                                      │
│   HR   Sretna Nova godina!   Croate                  │
│   NL   Gelukkig Nieuwjaar!   Néerlandais             │
│   JA   明けましておめでとうございます！   Japonais   │
│   BG   Честита Нова година!   Bulgare                │
│   BN   শুভ নববর্ষ!   Bengali                           │
│   KA   გილოცავთ ახალ წელს!   Géorgien                │
│                                                      │
│ $ fortune --dev                                      │
│   « Que 2027 soit aussi fluide qu'un `git merge`     │
│     sans conflit un vendredi après-midi. »           │
│                                                      │
│ ▸ COMPTE À REBOURS                                   │
│                                                      │
│   Temps restant : 00:00:30                           │
│   Objectif : 1er janvier 2027 · 00:00, heure locale  │
│                                                      │
│   bonne-annee --countdown · --list-langs · --help    │
╰──────────────────────────────────────────────────────╯
```

La carte complète avec les 62 langues est dans
[`examples/carte-2027.txt`](examples/carte-2027.txt).

---

## ✨ Fonctionnalités

- **Carte de vœux ASCII** avec dégradé de couleurs truecolor (désactivable).
- **62 langues** : français, anglais, japonais, chinois, coréen, arabe, hindi,
  swahili, basque, gallois… avec translittération pour les écritures non latines.
- **Compte à rebours en direct** avec gros chiffres ASCII `HH:MM:SS`,
  ou en une ligne pour les scripts (`--once`).
- **Blagues de dev** en français et en anglais (`--joke`).
- **Personnalisation** : prénom, langue du vœu principal, année cible.
- **Export** : carte texte dans un fichier (`--out`) ou données JSON (`--json`).
- **Respect du terminal** : `NO_COLOR`, `FORCE_COLOR`, détection TTY,
  largeur Unicode correcte (CJK, accents, marques combinantes).
- **Testé** : 17 tests avec le runner natif de Node (`node --test`).

## 🚀 Installation

Prérequis : [Node.js](https://nodejs.org/) ≥ 18 (vérifie avec `node --version`).

```bash
# Depuis le dossier du projet
cd bonne-annee-cli

# Installe les commandes `bonne-annee` et `ba` globalement
npm link
```

Ensuite, depuis n'importe quel dossier :

```bash
bonne-annee
ba --countdown
```

### Sans installation

```bash
node bin/bonne-annee.js
npm start            # équivalent
```

### Désinstallation

```bash
npm unlink -g bonne-annee-cli
```

## 📖 Utilisation

### Générer une carte

```bash
bonne-annee                         # carte surprise (langue + blague aléatoires)
bonne-annee "Léa"                   # carte personnalisée avec un prénom
bonne-annee --name Kenji --lang ja  # vœu principal en japonais
bonne-annee --lang ar               # vœu principal en arabe
bonne-annee --all-langs             # les 62 vœux dans la carte
bonne-annee --no-ascii              # sans la bannière ASCII
bonne-annee --out voeux-2027.txt    # enregistre la carte dans un fichier
```

### Compte à rebours

```bash
bonne-annee --countdown             # animation en direct jusqu'à minuit
bonne-annee -c                      # alias court
bonne-annee --countdown --once      # une seule ligne, puis quitte (scripts)
bonne-annee --demo                  # aperçu : 8 s de décompte puis célébration
bonne-annee --year 2028 --countdown # viser une autre année
```

À minuit, le compte à rebours laisse place à la **carte de célébration**
avec une pluie de vœux multilingues.

### Blague de dev

```bash
bonne-annee --joke                   # blague aléatoire (fr/en)
bonne-annee --joke --lang fr         # uniquement en français
bonne-annee -j --lang en             # uniquement en anglais
```

### JSON pour scripts et intégrations

```bash
bonne-annee --json
bonne-annee --json --lang ja | jq .mainGreeting
bonne-annee --countdown --once --json
```

La sortie contient l'année ciblée, la date cible, le décompte, le vœu
principal, les vœux du tour du monde et la blague sélectionnée.

### Liste des langues

```bash
bonne-annee --list-langs
```

## ⚙️ Options

| Option | Description |
| --- | --- |
| `-n, --name <prénom>` | Personnaliser la carte avec un prénom |
| `-l, --lang <code>` | Langue du vœu principal (`fr`, `en`, `ja`, `ar`, `zh`…) |
| `--list-langs` | Lister les 62 langues disponibles |
| `-a, --all-langs` | Afficher tous les vœux dans la carte |
| `-j, --joke` | Afficher uniquement une blague de dev |
| `-c, --countdown` | Lancer le compte à rebours en direct |
| `--once` | Afficher le compte à rebours une seule fois |
| `--demo` | Aperçu rapide (décompte de 8 s puis fête) |
| `-y, --year <année>` | Cibler une année précise (2000–2100) |
| `--json` | Sortie des données en JSON |
| `--out <fichier>` | Enregistrer aussi la carte dans un fichier texte |
| `--no-ascii` | Désactiver la bannière ASCII |
| `--no-color` | Désactiver les couleurs |
| `-h, --help` | Afficher l'aide |
| `-v, --version` | Afficher la version |

Le premier argument positionnel est traité comme un prénom :
`bonne-annee "Jean Dupont"` équivaut à `bonne-annee --name "Jean Dupont"`.

## 🌍 Ajouter une langue

Édite [`src/languages.js`](src/languages.js) et ajoute une entrée :

```js
{
  code: "wo",                       // code langue (2-3 lettres, unique)
  name: "Wolof",                    // nom en français
  text: "Bonne année !",            // vœu dans la langue
  say: "Bonne ané",                 // translittération (optionnel)
},
```

Ajoute aussi des blagues dans [`src/jokes.js`](src/jokes.js) si le cœur t'en dit,
puis lance les tests :

```bash
npm test
```

Les tests vérifient automatiquement l'intégrité des langues (codes uniques,
champs remplis) et qu'aucune ligne de carte ne dépasse de sa boîte.

## 🧪 Tests

```bash
npm test
```

17 tests couvrent le calcul des dates, le compte à rebours, la police ASCII,
la largeur Unicode, l'habillage des textes, l'intégrité des langues et le
rendu des cartes (y compris avec les 62 langues et toutes les blagues).

## 🗂️ Structure du projet

```text
bonne-annee-cli/
├── bin/
│   └── bonne-annee.js          # point d'entrée (shebang)
├── src/
│   ├── cli.js                  # parsing des arguments + dispatch
│   ├── card.js                 # composition de la carte
│   ├── countdown.js            # calculs de temps + animation live
│   ├── languages.js            # les 62 vœux multilingues
│   ├── jokes.js                # les blagues de dev
│   ├── ascii.js                # police ASCII 5×5
│   └── ui.js                   # couleurs, largeur Unicode, boîtes
├── scripts/
│   └── generate-example.mjs    # régénère les exemples avec date fixe
├── examples/
│   ├── carte-exemple.txt
│   └── carte-2027.txt
├── test/
│   └── core.test.js
└── package.json
```

## 💡 Idées pour aller plus loin

- **Partager la carte** :
  `bonne-annee --all-langs --out bonne-annee-2027.txt`, puis envoie le fichier
  ou colle son contenu dans une issue, un e-mail ou un chat.
- **Barre d'état / prompt** : ajoute `bonne-annee --countdown --once`
  à ton prompt ou à un cron pour garder l'œil sur le réveillon.
- **Intégration** : consomme `--json` depuis un script Python, un widget
  ou un bot Discord/Slack.
- **La publier** : crée un dépôt GitHub, pousse le projet, puis
  `npm publish` (en renommant le package si besoin) pour que le monde entier
  puisse lancer `npx bonne-annee-cli`.

## 🖥️ Notes sur le terminal

- Pour un rendu optimal (couleurs truecolor, arabe, hindi, CJK), utilise
  **Windows Terminal**, le terminal VS Code, iTerm2 ou un terminal Linux récent.
- Les couleurs suivent les variables standards `NO_COLOR` et `FORCE_COLOR`
  (`FORCE_COLOR=1 bonne-annee` pour forcer la couleur même redirigé).
- La carte fait 56 colonnes de large ; en dessous de 60 colonnes,
  le cadre disparaît automatiquement pour rester lisible.

## 📄 Licence

MIT — Fais-en ce que tu veux, et bonne année ! 🥂
