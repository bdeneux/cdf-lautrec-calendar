# Contexte du projet · Calendrier de l'avent « Lautrec en fête »

Ce fichier rassemble tout ce qu'il faut savoir pour travailler sur ce site
(pour les bénévoles comme pour un assistant de code). Langues : les **textes visibles
du site** et les échanges sont en **français** ; le **code** (noms de
fichiers, variables, classes CSS, commentaires) et les **messages de
commit** sont en **anglais**, au format
[Conventional Commits](https://www.conventionalcommits.org/fr/)
(`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`…), demande de Benjamin
du 03/12/2026.

## Le comité

- **Lautrec en fête**, comité des fêtes de Lautrec (Tarn, Occitanie).
- Devise (occitan) : *« Un país de festaïres »* · *« Dempuèi 1971 »*.
- Seule identité visuelle : le logo 2024 (`assets/img/logo-2024.png`,
  version web `assets/img/logo-480.png`). Il montre un blason jaune bordé
  de vert, le moulin, la porte fortifiée, la croix occitane rouge, des
  fanions colorés, des fûts de bière et des confettis.

## Le projet

Un petit site « calendrier de l'avent » pour faire les annonces du comité
auprès du public :

- Une case par jour en décembre. **Début le 10 décembre** (confirmé par
  Benjamin le 02/12/2026), toujours réglable dans `content.js`
  (`firstDay`). Fin le 24.
- Chaque jour, le comité publie sur ses réseaux un lien vers la case du
  jour (`https://lautrecenfete.bananapps.fr/#jour-15`). Le visiteur
  **ouvre** (ou **gratte**) la case et découvre l'annonce : texte, photo,
  vidéo, lien. Les cases peuvent aussi dévoiler des **souvenirs** (photos,
  vidéos des fêtes passées) : c'est expliqué dans la FAQ sous le
  calendrier (`faq` dans `content.js`). Chaque case peut avoir une catégorie
  (`announcement`, `memory`, `contest`), simple note interne : elle
  n'est plus affichée (retirée le 07/12/2026 à la demande de Benjamin,
  l'étiquette dévoilait la case trop tôt et n'était pas esthétique).
- Les cases des **jours passés** restent ouvrables, les **jours futurs**
  sont verrouillés (cadenas + message « Patience ! »).
- **Mobile d'abord** : la majorité du public arrive depuis Facebook /
  Instagram sur téléphone.
- Ambiance : **Noël, mais version fête de village** : guirlandes, bière,
  bar, musique, neige et flocons, style dessiné à la main comme le logo.

## Design

Couleurs (tirées du logo) :

| Rôle | Couleur |
|---|---|
| Jaune du blason | `#FFDD00` |
| Vert foncé (bordure, titres) | `#0B7A3E` |
| Vert prairie | `#4DB52E` |
| Rouge croix occitane | `#C8102E` |
| Fanions : corail, pêche, canard, turquoise | `#F07A5A` `#F4A06B` `#2C6E6A` `#7EC8C8` |
| Trait d'encre (contours dessinés) | `#1f2418` |

Polices (Google Fonts) : **Lilita One** (titres, proche du lettrage du
logo), **Nunito** (texte), **Pacifico** (devise, avec parcimonie).

Deux pistes proposées dans `content.js` → `style`. **Retenue : `day`**
(fond jaune) depuis le 01/12/2026 ; `night` reste disponible :

- **`night`** « Nuit de fête » : fond vert sapin, guirlande lumineuse,
  neige qui tombe, cases colorées comme des petites portes en papier.
- **`day`** « Jour de fête » : fond jaune du logo, mêmes éléments, plus
  lumineux et plus proche du blason.

Deux façons d'ouvrir une case, réglage `reveal`. **Retenue :
`door`** (choix de Benjamin le 09/12/2026, `scratch` avant) :

- **`scratch`** : une fenêtre s'ouvre avec un ticket doré à gratter au
  doigt ; au-delà de 50 % gratté, tout se dévoile (bouton « Tout dévoiler »
  pour ceux qui ne veulent pas gratter).
- **`door`** : la case pivote comme une porte puis l'annonce s'affiche.

En-tête : logo, « Le comité des fêtes de Lautrec vous présente son »,
titre « Calendrier de l'avent », devise. Sous le calendrier : une FAQ
(« Pourquoi un calendrier de l'avent ? », « Pourquoi ça démarre le 10 ? »
→ parce qu'on s'y est pris un peu tard ^^, etc.). Neige : flocons blancs
identiques sur les deux fonds. Décor du bas : moulin, fût de bière avec
bonnet de Noël, chopes qui trinquent. Pied de page : liens Instagram
(https://www.instagram.com/comite_lautrec/) et Facebook
(https://www.facebook.com/comitedesfeteslautrec), réglage `socials`.

### Contenu des cases : jamais dans ce dépôt à l'avance

Le dépôt est **public**. Pour qu'aucune annonce ne fuite (ni dans les
fichiers, ni dans l'historique git), le contenu des cases à venir, leurs
images et les éventuelles animations spéciales sont gardés **hors du
dépôt**, dans le dossier privé du projet Claude (`calendrier-contenu/`,
avec un fichier `CONTEXTE-PRIVE.md` qui détaille le planning).

Chaque nuit à **minuit (heure de Paris)**, du 10 au 24 décembre (avec un
second passage de sécurité à 7 h, Benjamin poste à 10 h), une tâche
planifiée de Claude publie la case du jour :

```bash
node tools/publish-day.js <private-dir> <day>   # adds the day to content.js
git add -A && git commit -m "feat(content): publish day <day>" && git push origin main
```

GitHub Pages redéploie en une minute environ. Entre minuit et la
publication, la case du jour affiche « Ça arrive ! Revenez dans quelques
minutes ». Les scripts sont rechargés toutes les 5 minutes (`?v=` dans
`index.html`) pour contourner le cache.

Ne jamais committer de texte de case, d'image d'annonce ou d'essai de
contenu avant son jour. Les tests de rendu se font dans l'aperçu Claude.

## Organisation des fichiers

```
index.html            page unique (le calendrier)
content.js            ⇐ RÉGLAGES, FAQ et cases DÉJÀ publiées
tools/publish-day.js  publication d'une case depuis le dossier privé
assets/css/style.css  styles (mobile d'abord, thèmes nuit/jour)
assets/js/app.js      logique : dates, grille, grattage, neige, partage, aperçu
assets/img/           logo et icônes (assets/img/days/ : images des cases publiées)
CNAME                 domaine GitHub Pages : lautrecenfete.bananapps.fr
```

Site 100 % statique, sans compilation ni dépendance : HTML + CSS + JS.
`content.js` est un fichier JavaScript (et non JSON) pour accepter des
commentaires et fonctionner même en ouvrant `index.html` directement.

## Règles de fonctionnement

- La date du jour est calculée dans le fuseau **Europe/Paris** (réglage
  `timeZone`), à minuit une nouvelle case s'ouvre.
- Les cases déjà ouvertes sont mémorisées dans le navigateur du visiteur
  (`localStorage`), pour afficher « Ouverte » et ne pas refaire gratter.
- La dernière case (24) s'élargit pour remplir la fin de la grille quand
  il reste de la place sur la ligne.
- Une case peut avoir `animation: "nom"` : le fichier
  `assets/js/animations/<nom>.js` (et `assets/css/animations/<nom>.css`) est ajouté le jour même et
  remplace le grattage. Sans lui, grattage normal.
- Lien direct vers une case : `#jour-N` (ouvre la case si elle est
  disponible, sinon affiche « Patience »).
- **Mode aperçu** (`index.html?preview&date=2026-12-18`) : barre noire
  pour simuler une date, changer de design ou de mode d'ouverture.
  Désactivé en ligne (`previewEnabled: false`) ; l'aperçu avec le contenu
  à venir est une page privée Claude, pas ce site.

## Lancer en local

```bash
git clone https://github.com/bdeneux/cdf-lautrec-calendar
cd cdf-lautrec-calendar
python3 -m http.server 8000
# puis ouvrir http://localhost:8000/?preview&date=2026-12-18
```

(Ouvrir directement `index.html` dans un navigateur marche aussi.)
Pour tester sur son téléphone : même Wi-Fi, ouvrir
`http://<adresse-IP-de-l-ordinateur>:8000`.

## Publication

- **GitHub Pages** depuis la branche `main` (dossier racine), domaine
  **lautrecenfete.bananapps.fr** (fichier `CNAME` ; chez le registrar,
  enregistrement DNS `CNAME lautrecenfete → bdeneux.github.io`).
- `main` = ce qui est en ligne. Seule la publication planifiée des cases
  y pousse directement ; toute autre modification passe par une branche
  et l'accord de Benjamin.

## Points ouverts

- Contenu réel des cases : fourni au fur et à mesure par Benjamin.
