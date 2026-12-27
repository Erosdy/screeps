# Banc d'essai

Compare des configs du bot depuis un même départ, hors du serveur officiel (#48). Chaque config joue une partie dans chacune des 4 rooms de [src/rooms.ts](src/rooms.ts), dans un serveur privé sans interface ([screeps-server-mockup](https://github.com/screepers/screeps-server-mockup)).

Il sert à choisir les **valeurs par défaut** du bot. Pour piloter la colonie en cours de partie, c'est `Memory.config`.

## Lancer

Seul prérequis en plus du bot : Docker. Le premier lancement construit l'image, ce qui prend plusieurs minutes.

```sh
npm run bench            # 5000 ticks au plus par partie
npm run bench -- 10000   # plus long
```

Les configs à comparer sont dans [src/configs.ts](src/configs.ts). Les rooms se jouent l'une après l'autre, avec toutes les configs en parallèle. La première config sert de référence pour les écarts.

## Le mètre étalon du RCL 1

Au premier tick, le banc pose les chantiers d'une route entre le spawn et sa source la plus proche, comme on le ferait à la main. L'objectif est atteint quand **la route est finie et le RCL 2 atteint**, et la partie s'arrête là.

Le banc affiche un tableau par room :

- **objectif atteint** : le tick d'arrivée. Le plus petit gagne.
- **route finie** et **RCL 2** : le tick de chaque étape, pour comprendre l'arrivée.
- **idle** : la part du temps des creeps passée sans bouger ni travailler, fatigue non comprise. C'est une information, elle ne départage pas les configs.

Puis le **classement**, sur l'écart moyen des rooms, avec pour chaque room le tick d'arrivée et son écart entre parenthèses. Chaque room y pèse autant, quelle que soit la durée de sa partie. Une config qui rate l'objectif dans une room finit dernière.

Un `-` veut dire que l'étape n'a pas été atteinte dans le temps imparti.

On ne pose pas de containers : le bot ne s'en sert pas encore, et leur construction (5000 énergies chacun) passe avant le contrôleur, ce qui bloque la colonie au RCL 1.

Une partie échoue, et le banc avec elle, si le moteur ou le bot logge une erreur : mieux vaut pas de chiffre qu'un chiffre faux.

## Un paramètre à la fois

```sh
npm run bench:sweep   # environ 5 minutes
```

Entre deux rooms du mockup, tout change à la fois : les places, les distances, le terrain. Ici, chaque scénario part d'une **room témoin** fabriquée (une plaine, une source à 3 places à 10 cases du spawn, le contrôleur à 10 cases de l'autre côté) et ne change qu'une valeur. Les paramètres et leurs valeurs sont dans [src/scenarios.ts](src/scenarios.ts), qu'ils concernent le terrain ou un réglage du bot.

Chaque scénario est joué 4 fois, dans la même room tournée d'un quart de tour. Le résultat est la médiane des ticks d'arrivée, avec le minimum et le maximum. Un écart est **incertain** quand les parties des deux scénarios se chevauchent : il peut n'être que du bruit. Un `-` à la place des ticks veut dire qu'au moins une des 4 parties a raté l'objectif en 5000 ticks.

Les tableaux s'affichent dans la console, et `bench/out/sweep.html` montre une courbe par paramètre.

## Limites

- Une room témoin est plus simple qu'une vraie : une seule source et pas de marais. Elle isole l'effet d'un paramètre, `npm run bench` dit ensuite s'il se retrouve dans de vraies rooms.

- Quatre rooms, fournies par le mockup. Un petit écart moyen peut venir d'une seule room : regarder le détail avant de changer une valeur par défaut.
- `@screeps/engine` est fixé à la version dont dépend le paquet `screeps`. Il faut les monter ensemble : avec un moteur plus récent que le reste, chaque room plante.
- Les contournements du mockup sont dans [src/patch-mockup.ts](src/patch-mockup.ts).
