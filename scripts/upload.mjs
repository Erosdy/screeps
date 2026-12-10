// Envoie dist/main.js sur un serveur Screeps.
// Usage local : node scripts/upload.mjs [cible]   (cible = clé de screeps.json, "main" par défaut)
// En CI : si la variable SCREEPS_TOKEN est définie, elle remplace screeps.json et vise le serveur
// officiel (SCREEPS_BRANCH pour choisir la branche de code, "default" par défaut).
import { readFile } from "node:fs/promises";

const loadConfig = async (target) => {
  const token = process.env.SCREEPS_TOKEN;
  if (token) {
    return {
      token,
      protocol: "https",
      hostname: "screeps.com",
      port: 443,
      path: "/",
      branch: process.env.SCREEPS_BRANCH ?? "default",
    };
  }
  try {
    return JSON.parse(await readFile("screeps.json", "utf8"))[target];
  } catch {
    console.error(
      "screeps.json introuvable ou invalide : copie screeps.example.json et renseigne ton token.",
    );
    process.exit(1);
  }
};

const target = process.argv[2] ?? "main";
const config = await loadConfig(target);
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
