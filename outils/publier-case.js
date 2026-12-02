#!/usr/bin/env node
/* Publie la case d'un jour : copie son contenu depuis le fichier privé des
   cases à venir vers contenu.js (et ses images / son animation éventuelle).
   Usage : node outils/publier-case.js <dossier-prive> <jour>
   Le dossier privé contient cases-a-venir.js, img/ et animations/. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const [dossier, jourTxt] = process.argv.slice(2);
const jour = Number(jourTxt);
if (!dossier || !jour) { console.error("Usage : node outils/publier-case.js <dossier-prive> <jour>"); process.exit(2); }
const racine = path.resolve(__dirname, "..");

function charger(fichier, cle) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(fichier, "utf8"), ctx);
  return ctx.window[cle];
}
const aVenir = charger(path.join(dossier, "cases-a-venir.js"), "CASES_A_VENIR") || {};
const fichierContenu = path.join(racine, "contenu.js");
const publie = charger(fichierContenu, "CALENDRIER");

if (publie.jours && publie.jours[jour]) { console.log("Case " + jour + " déjà publiée, rien à faire."); process.exit(0); }
const caseJour = aVenir[jour];
if (!caseJour) { console.error("AUCUN contenu pour le " + jour + " dans cases-a-venir.js"); process.exit(3); }

// Images référencées dans assets/img/cases/ : copiées depuis le dossier privé img/
const image = caseJour.image || "";
if (image.startsWith("assets/img/cases/")) {
  const src = path.join(dossier, "img", path.basename(image));
  const dst = path.join(racine, image);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log("Image copiée : " + image);
}
if (caseJour.video && /^assets\//.test(caseJour.video)) {
  const src = path.join(dossier, "videos", path.basename(caseJour.video));
  const dst = path.join(racine, caseJour.video);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log("Vidéo copiée : " + caseJour.video);
}

// Animation spéciale : fichiers JS/CSS copiés et déclarés dans index.html
if (caseJour.animation) {
  const nom = caseJour.animation;
  const index = path.join(racine, "index.html");
  let html = fs.readFileSync(index, "utf8");
  for (const [ext, dossierCible, marque, ligne] of [
    ["js", "assets/js/animations", "        // ⇣ ANIMATIONS JS ⇣", `        "assets/js/animations/${nom}.js",`],
    ["css", "assets/css/animations", "  <!-- ⇣ ANIMATIONS CSS ⇣ -->", `  <link rel="stylesheet" href="assets/css/animations/${nom}.css">`],
  ]) {
    const src = path.join(dossier, "animations", `${nom}.${ext}`);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.join(racine, dossierCible), { recursive: true });
    fs.copyFileSync(src, path.join(racine, dossierCible, `${nom}.${ext}`));
    if (!html.includes(ligne.trim())) html = html.replace(marque, marque + "\n" + ligne);
    console.log("Animation copiée : " + `${dossierCible}/${nom}.${ext}`);
  }
  fs.writeFileSync(index, html);
}

// Ajout de la case dans contenu.js, juste avant la fin du bloc « jours »
let texte = fs.readFileSync(fichierContenu, "utf8");
const fin = texte.lastIndexOf("  },\n};");
if (fin < 0) { console.error("Fin du bloc jours introuvable dans contenu.js"); process.exit(4); }
const bloc = "    " + jour + ": " + JSON.stringify(caseJour, null, 2).replace(/\n/g, "\n    ") + ",\n";
texte = texte.slice(0, fin) + bloc + texte.slice(fin);
fs.writeFileSync(fichierContenu, texte);
charger(fichierContenu, "CALENDRIER"); // vérifie que le fichier reste valide
console.log("Case du " + jour + " ajoutée à contenu.js : " + caseJour.titre);
