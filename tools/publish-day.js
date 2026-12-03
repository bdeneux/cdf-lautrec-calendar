#!/usr/bin/env node
/* Publishes one day: copies its content from the private upcoming-days file
   into content.js, along with its images, video or special animation.
   Usage: node tools/publish-day.js <private-dir> <day>
   The private directory holds upcoming-days.js, img/, videos/ and animations/. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const [privateDir, dayArg] = process.argv.slice(2);
const day = Number(dayArg);
if (!privateDir || !day) { console.error("Usage: node tools/publish-day.js <private-dir> <day>"); process.exit(2); }
const repoRoot = path.resolve(__dirname, "..");

function load(file, key) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox);
  return sandbox.window[key];
}
const upcoming = load(path.join(privateDir, "upcoming-days.js"), "UPCOMING_DAYS") || {};
const contentFile = path.join(repoRoot, "content.js");
const published = load(contentFile, "CALENDAR");

if (published.days && published.days[day]) { console.log(`Day ${day} is already published, nothing to do.`); process.exit(0); }
const entry = upcoming[day];
if (!entry) { console.error(`NO content for day ${day} in upcoming-days.js`); process.exit(3); }

function copyMedia(relPath, privateSubdir) {
  const src = path.join(privateDir, privateSubdir, path.basename(relPath));
  const dst = path.join(repoRoot, relPath);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  console.log(`Copied ${relPath}`);
}
// Media referenced under assets/ are copied from the private folder
if (entry.image && entry.image.startsWith("assets/img/days/")) copyMedia(entry.image, "img");
if (entry.video && /^assets\//.test(entry.video)) copyMedia(entry.video, "videos");

// Special animation: copy its JS/CSS and register them in index.html
if (entry.animation) {
  const name = entry.animation;
  const indexFile = path.join(repoRoot, "index.html");
  let html = fs.readFileSync(indexFile, "utf8");
  for (const [ext, targetDir, marker, line] of [
    ["js", "assets/js/animations", "        // ⇣ ANIMATIONS JS ⇣", `        "assets/js/animations/${name}.js",`],
    ["css", "assets/css/animations", "  <!-- ⇣ ANIMATIONS CSS ⇣ -->", `  <link rel="stylesheet" href="assets/css/animations/${name}.css">`],
  ]) {
    const src = path.join(privateDir, "animations", `${name}.${ext}`);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.join(repoRoot, targetDir), { recursive: true });
    fs.copyFileSync(src, path.join(repoRoot, targetDir, `${name}.${ext}`));
    if (!html.includes(line.trim())) html = html.replace(marker, marker + "\n" + line);
    console.log(`Copied animation ${targetDir}/${name}.${ext}`);
  }
  fs.writeFileSync(indexFile, html);
}

// Append the day to content.js, right before the end of the `days` block
let text = fs.readFileSync(contentFile, "utf8");
const end = text.lastIndexOf("  },\n};");
if (end < 0) { console.error("Could not find the end of the days block in content.js"); process.exit(4); }
const block = "    " + day + ": " + JSON.stringify(entry, null, 2).replace(/\n/g, "\n    ") + ",\n";
text = text.slice(0, end) + block + text.slice(end);
fs.writeFileSync(contentFile, text);
load(contentFile, "CALENDAR"); // make sure the file is still valid
console.log(`Day ${day} added to content.js: ${entry.title}`);
