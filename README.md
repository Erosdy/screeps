# Bot Screeps

Bot [Screeps](https://screeps.com) en TypeScript strict. Seul prérequis : Node.js 22 ou plus (Windows, macOS ou Linux).

```sh
npm install
# copier screeps.example.json en screeps.json, puis renseigner le token
npm run check                          # typecheck, lint, format, tests
npm run push:sim                       # build et envoi sur la branche "sim"
```

Pour suivre le bot dans Grafana (CPU, économie, logs) : [observability](observability/README.md).
Pour comparer des réglages sur un serveur privé : [bench](bench/README.md).

L'architecture et les règles du projet sont décrites dans [CLAUDE.md](CLAUDE.md) et dans [docs/adr](docs/adr).
La v1 est archivée sur la branche [`legacy/v1`](https://github.com/Erosdy/screeps/tree/legacy/v1).
