// Envoie dist/main.js sur un serveur Screeps.
// Usage : node scripts/upload.mjs [cible]   (cible = clé de screeps.json, "main" par défaut)
import { readFile } from "node:fs/promises";

const target = process.argv[2] ?? "main";

let config;
try {
  config = JSON.parse(await readFile("screeps.json", "utf8"))[target];
} catch {
  console.error("screeps.json introuvable ou invalide : copie screeps.example.json et renseigne ton token.");
  process.exit(1);
}
if (!config) {
  console.error(`Cible "${target}" absente de screeps.json.`);
  process.exit(1);
}

const code = await readFile("dist/main.js", "utf8");
const url = `${config.protocol}://${config.hostname}:${String(config.port)}${config.path.replace(/\/$/, "")}/api/user/code`;

const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8", "X-Token": config.token },
  body: JSON.stringify({ branch: config.branch, modules: { main: code } }),
});

const body = await response.text();
if (!response.ok || !body.includes('"ok":1')) {
  console.error(`Échec de l'envoi (${String(response.status)}) : ${body}`);
  process.exit(1);
}
console.log(`Code envoyé sur ${config.hostname}, branche "${config.branch}".`);
