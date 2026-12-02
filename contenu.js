/* =====================================================================
   CALENDRIER DE L'AVENT — LAUTREC EN FÊTE
   ---------------------------------------------------------------------
   C'est LE fichier à modifier pour changer les réglages et le contenu
   des cases. Pas besoin de toucher au reste du site.

   Règles simples :
   - Chaque texte se met entre guillemets "…". Pour mettre un guillemet
     dans un texte, écrire \" (ou utiliser les guillemets français « »).
   - Ne pas oublier la virgule à la fin de chaque ligne / bloc.
   - Un saut de ligne dans un texte : \n  (deux \n = nouveau paragraphe).
   - Mettre un mot en gras : **comme ceci**.
   - Les images vont dans le dossier assets/img/ (jpg, png, webp, svg).
   - Les lignes qui commencent par // sont des commentaires (ignorées).
   ===================================================================== */

window.CALENDRIER = {

  reglages: {
    annee: 2026,

    // Premier jour du calendrier : 10 décembre (confirmé le 02/12).
    // Reste modifiable. Les cases vont de ce jour jusqu'au 24.
    premierJour: 10,
    dernierJour: 24,

    // Piste de design : "nuit" (nuit de fête, fond vert sapin)
    //                ou "jour" (jaune du logo, plein soleil d'hiver)
    style: "jour",

    // Façon d'ouvrir une case : "grattage" (on gratte un ticket)
    //                         ou "porte"    (la case s'ouvre comme une porte)
    ouverture: "grattage",

    // Fuseau horaire utilisé pour savoir « quel jour on est ».
    fuseau: "Europe/Paris",

    // Mode aperçu : ajouter ?apercu à l'adresse pour simuler une date
    // (ex. index.html?apercu&date=2026-12-18). Pratique pour vérifier.
    // Passer à false si on ne veut pas que le public puisse l'utiliser.
    apercuAutorise: false,

    // Réseaux sociaux affichés en bas de page.
    reseaux: [
      { nom: "Instagram", url: "https://www.instagram.com/comite_lautrec/" },
      { nom: "Facebook", url: "https://www.facebook.com/comitedesfeteslautrec" },
    ],
  },

  /* -------------------------------------------------------------------
     QUESTIONS FRÉQUENTES (affichées sous le calendrier)
     Ajouter, enlever ou réordonner les blocs librement.
     {debut} et {fin} sont remplacés par le premier et le dernier jour.
     ------------------------------------------------------------------- */
  faq: [
    {
      question: "Pourquoi un calendrier de l'avent ?",
      reponse: "Du {debut} au {fin} décembre, une case s'ouvre chaque jour : nos annonces, les infos de nos prochaines fêtes, et aussi des souvenirs en photos et en vidéos.\n\nGrattez, découvrez, partagez !",
    },
    {
      question: "Pourquoi ça démarre le {debut} ?",
      reponse: "Bah… parce qu'on s'y est pris un peu tard pour le préparer ^^\n\nMais promis, il y a de quoi faire jusqu'au {fin} !",
    },
    {
      question: "J'ai raté un jour, c'est grave ?",
      reponse: "Pas du tout : les cases des jours passés restent ouvertes, vous pouvez les gratter quand vous voulez.",
    },
    {
      question: "Comment ne rien rater ?",
      reponse: "Chaque jour, on publie le lien de la case du jour sur Instagram et Facebook. Suivez-nous !",
    },
  ],

  /* -------------------------------------------------------------------
     CONTENU DES CASES (un bloc par jour, numéroté par le jour de déc.)
     Champs possibles (tous facultatifs sauf titre) :
       categorie: "annonce", "souvenir" ou "jeu" (petite étiquette
                colorée affichée dans la case ouverte)
       titre  : le titre de l'annonce
       texte  : le texte de l'annonce
       image  : chemin d'une image, ex. "assets/img/affiche-bal.jpg"
       legende: petite phrase sous l'image
       video  : identifiant d'une vidéo YouTube (ce qu'il y a après v=)
                ex. pour https://www.youtube.com/watch?v=abc123 → "abc123"
                ou un fichier vidéo : "assets/videos/teaser.mp4"
       lien   : { texte: "Réserver", url: "https://…" }
       animation: "nom" → une animation spéciale remplace le grattage
                (son fichier est ajouté le jour de la case).
     Le contenu des cases à venir n'est PAS dans ce dépôt : il est gardé
     à part et chaque case est ajoutée ici le jour J à minuit.
     ------------------------------------------------------------------- */
  jours: {
    // Les cases publiées s'ajoutent ci-dessous, une par jour, à minuit.
    // ⇣ PUBLICATION AUTOMATIQUE ⇣
  },
};
