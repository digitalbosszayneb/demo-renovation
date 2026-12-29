# Installation et utilisation

## 1. Ce qu'il faut

- **Node.js 20 ou plus récent** (gratuit : https://nodejs.org). Testé avec Node 22.
- Un éditeur de texte pour modifier les fichiers `.json` (par exemple VS Code).
- Git, uniquement pour sauvegarder et publier.

Vérifier : `node --version` doit afficher `v20…` ou plus.

## 2. Récupérer le projet

```bash
git clone https://github.com/digitalbosszayneb/demo-renovation.git
cd demo-renovation
```

## 3. Fabriquer et voir le site

```bash
npm start
```

La commande fabrique le site dans `docs/` puis le sert sur **http://localhost:8080/** (français : `/fr/`, néerlandais : `/nl/`).
Pour arrêter le serveur : `Ctrl + C`.

Autres commandes :

| Commande | Effet |
|---|---|
| `npm run build` | fabrique le site dans `docs/` (sans le lancer) |
| `npm run serve` | lance seulement le serveur local sur `docs/` (variable `PORT=9000` pour changer de port) |
| `npm test` | fabrique puis lance les tests automatiques, et écrit `RAPPORT-TESTS.md` |
| `npm run captures` | régénère les captures d'écran dans `captures/` |

Le message de fin de `npm run build` indique le nombre de pages, de photos fournies et d'emplacements photo encore vides.

## 4. Installation facultative

`npm install` n'est **pas nécessaire** pour fabriquer le site. Elle ajoute deux choses facultatives :

- **sharp** (optimisation automatique des photos : conversion en WebP, trois tailles, dimensions réservées). Sans lui, les photos sont copiées telles quelles : **réduisez-les vous-même** (2000 px de large, moins de 500 Ko chacune).
- **Playwright** et **axe-core** (tests et captures). Après `npm install`, téléchargez le navigateur de test : `npx playwright install chromium`.

## 5. Tests automatiques

```bash
npm install
npx playwright install chromium
npm test
```

Les tests ouvrent le site dans un navigateur Chromium, sur cinq tailles d'écran (ordinateur, tablette, iPhone 14 émulé, petit téléphone 320 px, Android Pixel 7 émulé) et vérifient :
chaque page (erreurs, débordements, liens, images), le sélecteur de langue, le menu mobile, l'estimateur (calculs), le formulaire de devis (erreurs et confirmation), le formulaire de contact, le curseur avant/après, les filtres et la visionneuse, la FAQ, la vie privée (aucun cookie, aucune requête externe) et l'accessibilité (axe-core, WCAG 2.2 AA).
Le résultat s'écrit dans `RAPPORT-TESTS.md`. La commande se termine par une erreur si un contrôle échoue.

**Important** : Chromium n'est pas Safari. Ces tests ne remplacent pas un essai sur un vrai iPhone (voir `LIMITES.md`).

## 6. Que faire si…

| Problème | Solution |
|---|---|
| `npm: command not found` | Node.js n'est pas installé |
| Le build s'arrête avec « Structure différente entre fr et nl » | `content/fr.json` et `content/nl.json` doivent avoir exactement les mêmes clés : le message indique la clé absente d'une des deux langues |
| Une photo n'apparaît pas | Le nom du fichier doit être exactement celui de `src/photos/LISTE-DES-PHOTOS.md`, puis relancer `npm run build` |
| Le site s'affiche mal ou la racine ne redirige pas | Ouvrir `http://localhost:8080/` après `npm start` plutôt que de double-cliquer sur un fichier `.html` : le site est prévu pour être servi par un serveur web |
| `npm test` : « Executable doesn't exist » | Lancer `npx playwright install chromium` |
