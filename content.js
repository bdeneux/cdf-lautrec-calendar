/* =====================================================================
   ADVENT CALENDAR — LAUTREC EN FÊTE
   ---------------------------------------------------------------------
   Settings, FAQ and published days. This is the only file to edit for
   content; the rest of the site does not need to change.

   Quick rules:
   - Every text goes between double quotes "…". Inside a text, write \"
     for a double quote (or use French quotes « »).
   - Keep the trailing comma after each line / block.
   - Line break in a text: \n  (two \n = new paragraph).
   - Bold: **like this**.
   - Images go in assets/img/ (jpg, png, webp, svg).
   - Lines starting with // are comments.
   Texts shown to visitors stay in French.
   ===================================================================== */

window.CALENDAR = {

  settings: {
    year: 2026,

    // First day of the calendar: 10 December (confirmed on 02/12).
    // Still configurable. Days run from here to lastDay.
    firstDay: 10,
    lastDay: 24,

    // Design option: "night" (fir-green background)
    //             or "day"   (logo yellow background)
    style: "day",

    // How a day opens: "scratch" (scratch-off ticket)
    //               or "door"    (the tile swings open like a door)
    reveal: "door", // chosen on 09/12 (scratch was used before)

    // String lights at the top: "chase" (chosen on 07/12: groups
    // light up in turn), "soft" (slow twinkle), "sparkle" or "steady"
    lights: "chase",

    // Time zone used to decide which day it is.
    timeZone: "Europe/Paris",

    // Preview mode: add ?preview to the URL to simulate a date
    // (e.g. index.html?preview&date=2026-12-18). Off on the live site.
    previewEnabled: false,

    // Social links shown in the footer.
    socials: [
      { name: "Instagram", url: "https://www.instagram.com/comite_lautrec/" },
      { name: "Facebook", url: "https://www.facebook.com/comitedesfeteslautrec" },
    ],
  },

  /* -------------------------------------------------------------------
     FAQ (shown below the calendar). Add, remove or reorder freely.
     {first} and {last} are replaced by the first and last day.
     ------------------------------------------------------------------- */
  faq: [
    {
      question: "Pourquoi un calendrier de l'avent ?",
      answer: "Du {first} au {last} décembre, une case s'ouvre chaque jour : nos annonces, les infos de nos prochaines fêtes, et aussi des souvenirs en photos et en vidéos.\n\nOuvrez, découvrez, partagez !",
    },
    {
      question: "Pourquoi ça démarre le {first} ?",
      answer: "Bah… parce qu'on s'y est pris un peu tard pour le préparer ^^\n\nMais promis, il y a de quoi faire jusqu'au {last} !",
    },
    {
      question: "J'ai raté un jour, c'est grave ?",
      answer: "Pas du tout : les cases des jours passés restent ouvertes, vous pouvez les ouvrir quand vous voulez.",
    },
    {
      question: "Comment ne rien rater ?",
      answer: "Chaque jour, on publie le lien de la case du jour sur Instagram et Facebook. Suivez-nous !",
    },
  ],

  /* -------------------------------------------------------------------
     DAYS (one block per day, keyed by the day of December)
     Fields (all optional except title):
       category : "announcement", "memory" or "contest" (internal note, not shown)
       title    : heading of the day
       text     : body text
       image    : image path, e.g. "assets/img/cases/poster.jpg"
       caption  : short line under the image
       video    : YouTube video id (what follows v= in the URL)
                  or a video file: "assets/videos/teaser.mp4"
       link     : { label: "Réserver", url: "https://…" }
       animation: "name" → a special animation replaces the scratch card
                  (its files are added on that day).
     Upcoming days are NOT in this repository: they are kept elsewhere
     and each one is added here at midnight on its day.
     ------------------------------------------------------------------- */
  days: {
    // Published days are appended below, one per day, at midnight.
    // ⇣ AUTOMATIC PUBLISHING ⇣
    10: {
      "category": "announcement",
      "title": "Festaïres… à vos agendas !",
      "text": "Pour ouvrir comme il se doit la première case de notre calendrier de l’avent nous commençons par LA révélation la plus importante… la date de notre fête 2027 !\n\nAlors réservez votre week end qui s’annonce festif, convivial et très carré !",
      "image": "assets/img/days/affiche-fete-2027.jpg",
      "caption": "Lautrec en fête 2027 : du 27 au 30 mai."
    },
    11: {
      "category": "memory",
      "title": "Souvenir Mai 2024",
      "text": "Quelle fête cette année-là… vous y étiez ??\nUn mélange musical entre Sangria Grat’8 et Goulamas’K pour une soirée de folie !",
      "image": "assets/img/days/souvenir-mai-2024.jpg"
    },
    12: {
      "category": "contest",
      "title": "JEU CONCOURS 🎁",
      "text": "Gagnez votre bandana aux couleurs du comité pour être dans le thème de la prochaine fête !\nPour cela rien de plus simple : likez notre post du 12 décembre sur Instagram et Facebook et identifiez un.e ami.e en commentaire !!\nLe tirage au sort des 5 gagnants aura lieu à la fin du mois.",
      "image": "assets/img/days/jeu-bandana.jpg"
    },
    13: {
      "category": "announcement",
      "title": "A Lautrec, on aime les produits locaux !",
      "text": "C’est pourquoi la bandas 100% tarnaise Gen’s Band est de retour pour animer la fête.\nPréparez-vous, ils sont nombreux !!",
      "image": "assets/img/days/gens-band.jpg"
    },
    14: {
      "category": "memory",
      "title": "Souvenir Mai 2024",
      "text": "Ce qu’on aime au comité ? Le défi et les records !\nLa réussite d’une fête, on la calcule en nombre de fûts de bière vendus… alors à votre avis, en 2024, notre nouveau record de fûts était de combien ?? 53 - 120 - 149 - 156 ??\nPetit indice… on n’aime pas quand ça tombe rond.",
      "image": "assets/img/days/souvenir-record-futs.jpg"
    },
    15: {
      "category": "announcement",
      "title": "Ça roule à Lautrec !",
      "text": "Nos courses de caisse vous ont séduits durant ces 4 éditions de Lautrec en fête ! Entre virages, pentes, déguisements et chutes, vous nous avez fait vivre de multiples émotions.\nCette année, place à la nouveauté… restez à l’affût pour découvrir ce qu’on vous prépare 🤫",
      "video": "assets/videos/courses-caisse.mp4"
    },
    16: {
      "category": "announcement",
      "title": "Vous connaissez Disney ?",
      "text": "C’est bien, mais en rock c’est encore mieux !!\nCe groupe promet un show festif, explosif et intergénérationnel, et c’est à Lautrec que ça se passera. Rendez-vous en mai prochain ! 🎉\nHakuna Matata !",
      "image": "assets/img/days/cartoon.jpg"
    },
    17: {
      "category": "memory",
      "title": "Souvenir Marché de Noël 2024",
      "text": "Parce que comme au rugby, tout part de l’équipe, depuis 5 ans maintenant nous donnons tout avec Les Aillets de Lautrec pour vous faire profiter à fond du marché de Noël de Lautrec !\nLe père Noël est notre capitaine !",
      "image": "assets/img/days/souvenir-marche-noel-2024.jpg"
    },
    18: {
      "category": "announcement",
      "title": "Qui l’aurait cru ?",
      "text": "Eh oui, Ronan est un super DJ, mais il est avant tout Lautrécois ! Il a grandi, comme beaucoup d’entre nous, au milieu de cette fête qui nous tient tant à cœur. Et il sera de retour sur la scène de Lautrec en 2027.\nEt vous alors, depuis quand venez-vous à la fête de Lautrec ?",
      "image": "assets/img/days/ronan-gendey.jpg"
    },
    19: {
      "category": "announcement",
      "title": "C’est le jour J ! 🎄",
      "text": "Le marché de Noël ouvre ses portes. Rendez-vous à partir de 14 h pour plonger dans la magie de Noël ✨✨",
      "image": "assets/img/days/programme-marche-noel.jpg"
    },
    21: {
      "category": "memory",
      "title": "Marché pluvieux, marché heureux !",
      "text": "Merci à tous d’être venus partager un bout de Noël avec nous, on vous souhaite de joyeuses fêtes !!\nEt surtout restez connectés, on vous prépare encore de belles surprises 😉",
      "image": "assets/img/days/merci-marche-noel.jpg"
    },
    20: {
      "category": "announcement",
      "title": "Oups !",
      "text": "Le lutin a fait la fête trop tard, cette case est restée fermée 😅"
    },
    23: {
      "category": "contest",
      "title": "Au départ c’était juste une blague…",
      "text": "Et puis finalement, comme on l’a déjà dit, on aime les défis, alors oui, vous ne rêvez pas : nous organisons le premier tournoi de boules carrées de Lautrec !!\nPlus d’informations vous seront données plus tard, mais en attendant :\n\n⚠️ INSCRIPTION À GAGNER ⚠️\n\nLes apprentis pères Noël que nous sommes offrent 1 inscription pour une équipe participante !\nL’idée vous plaît ? Likez notre post du 23 décembre sur Instagram et Facebook et identifiez un.e ami.e en commentaire pour former votre équipe !\nLe tirage au sort de l’équipe gagnant son inscription aura lieu à la fin du mois.",
      "image": "assets/img/days/concours-boule-carree.jpg",
      "animation": "square-boule"
    },
    22: {
      "category": "announcement",
      "title": "Oups !",
      "text": "Le lutin a fait la fête trop tard, cette case est restée fermée 😅"
    },
    24: {
      "category": "contest",
      "title": "Vous ne rêvez pas !",
      "text": "Le comité des fêtes de Lautrec est très heureux d’offrir 1 place pour le samedi du festival Pause Guitare !\nCe que nous aimons plus que tout, c’est vous faire plaisir, et cette année on vous gâte. Alors, qui sera là en mai prochain ??\nPour participer au tirage au sort, likez et commentez notre post du 24 décembre sur Instagram et Facebook !",
      "image": "assets/img/days/pause-guitare.jpg"
    },
  },
};
