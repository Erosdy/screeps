# Banc d'essai

Compare des configs du bot depuis un même départ, hors du serveur officiel (#48). Chaque config joue sa propre partie, avec la même carte et la même room, dans un serveur privé sans interface ([screeps-server-mockup](https://github.com/screepers/screeps-server-mockup)).

Il sert à choisir les **valeurs par défaut** du bot. Pour piloter la colonie en cours de partie, c'est `Memory.config`.

## Lancer

Seul prérequis en plus du bot : Docker. Le premier lancement construit l'image, ce qui prend plusieurs minutes.

```sh
npm run bench            # 5000 ticks au plus par partie
npm run bench -- 10000   # plus long
```

Les configs à comparer sont dans [src/configs.ts](src/configs.ts). Toutes les parties tournent en parallèle, et la première config sert de référence pour les écarts.

## Le mètre étalon du RCL 1

Au premier tick, le banc pose les chantiers d'une route entre le spawn et sa source la plus proche, comme on le ferait à la main. L'objectif est atteint quand **la route est finie et le RCL 2 atteint**, et la partie s'arrête là.

- **objectif atteint** : le tick d'arrivée, c'est lui qui départage les configs. Le plus petit gagne.
- **route finie** et **RCL 2** : le tick de chaque étape, pour comprendre l'arrivée.

Un `-` veut dire que l'étape n'a pas été atteinte dans le temps imparti.

On ne pose pas de containers : le bot ne s'en sert pas encore, et leur construction (5000 énergies chacun) passe avant le contrôleur, ce qui bloque la colonie au RCL 1.

Une partie échoue, et le banc avec elle, si le moteur ou le bot logge une erreur : mieux vaut pas de chiffre qu'un chiffre faux.

## Limites

- Une seule room, fournie par le mockup. Un écart est à confirmer ailleurs avant de changer une valeur par défaut.
- `@screeps/engine` est fixé à la version dont dépend le paquet `screeps`. Il faut les monter ensemble : avec un moteur plus récent que le reste, chaque room plante.
- Les contournements du mockup sont dans [src/patch-mockup.ts](src/patch-mockup.ts).
