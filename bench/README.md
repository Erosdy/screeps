# Banc d'essai

Compare des configs du bot depuis un même départ, hors du serveur officiel (#48). Chaque config joue sa propre partie, avec la même carte et la même room, dans un serveur privé sans interface ([screeps-server-mockup](https://github.com/screepers/screeps-server-mockup)).

Il sert à choisir les **valeurs par défaut** du bot. Pour piloter la colonie en cours de partie, c'est `Memory.config`.

## Lancer

Seul prérequis en plus du bot : Docker. Le premier lancement construit l'image, ce qui prend plusieurs minutes.

```sh
npm run bench            # 5000 ticks par partie
npm run bench -- 1500    # plus court
```

Les configs à comparer sont dans [src/configs.ts](src/configs.ts). Toutes les parties tournent en parallèle, et la première config sert de référence pour les écarts.

## Lire le tableau

- **points de contrôleur** : l'indicateur principal, tous les points gagnés depuis le départ.
- **tick du RCL 2** : informatif, il départage mal les configs.
- **sources vides** : part du temps où une source est à 0, moyennée sur les sources. Une valeur haute veut dire qu'on les assèche.

Une partie échoue, et le banc avec elle, si le moteur ou le bot logge une erreur : mieux vaut pas de chiffre qu'un chiffre faux.

## Limites

- Une seule room, fournie par le mockup. Un écart est à confirmer ailleurs avant de changer une valeur par défaut.
- `@screeps/engine` est fixé à la version dont dépend le paquet `screeps`. Il faut les monter ensemble : avec un moteur plus récent que le reste, chaque room plante.
- Les contournements du mockup sont dans [src/patch-mockup.ts](src/patch-mockup.ts).
