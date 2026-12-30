# Adapter le site à un nouveau client

Tout se fait dans **trois endroits** : `site.config.json`, `content/fr.json` + `content/nl.json`, et `src/photos/`.
Après chaque série de modifications : `npm run build`, puis vérifier sur http://localhost:8080/ (`npm start`).

## Check-list complète

1. **Copier le dépôt** vers un nouveau dépôt au nom du client (ex. `site-dupont-renovation`). Ne jamais modifier la démonstration elle-même.
2. **Passer en mode production** : dans `site.config.json`, `demo.enabled` → `false`.
   Effets : le bandeau « site de démonstration », les pastilles « Fictif », la page « Votre site » (elle n'est plus générée) et l'interdiction d'indexation disparaissent ; `robots.txt` autorise les moteurs de recherche, un `sitemap.xml` et des données structurées d'entreprise (schema.org) sont générés.
   **Attention** : les textes de `content/*.json` qui parlent de « démonstration » ou de « fictif » (descriptions, notes sous les avis, formulaires…) ne changent pas tout seuls. En mode production, `npm run build` **liste tous les textes à réécrire** (ainsi que les coordonnées encore fictives) ; la liste doit être vide avant la mise en ligne.
3. **Entreprise** (`company`) : nom, raison sociale, téléphone (`phone` affiché, `phoneHref` au format international sans espaces), e-mail, adresse, numéro d'entreprise (BCE/TVA), année de création, zones d'intervention.
4. **Adresse du site** (`site.url`) : l'adresse publique définitive, sans `/` final.
5. **Couleurs** (`theme`) : voir « Couleurs » ci-dessous.
6. **Textes** : dans `content/fr.json` et `content/nl.json` (voir « Textes »).
7. **Photos** : voir « Photos ».
8. **Réalisations** (`projects`) : une entrée par chantier (voir « Réalisations »).
9. **Estimateur** (`estimator`) : remplacer les montants fictifs par les vrais tarifs du client (voir « Estimateur »), ou le retirer.
10. **Mentions légales et FAQ** : faire relire par le client **et** par un juriste (`legal` dans `content/*.json`). Les textes fournis sont **indicatifs**.
11. **Formulaires** : brancher un vrai service d'envoi (voir `LIMITES.md`). Sans cela, aucune demande n'arrive au client.
12. **Tests** : `npm test`, puis essai sur un vrai téléphone.
13. **Publication** : `documentation/DEPLOIEMENT.md`.

## Couleurs (`theme`)

| Clé | Rôle |
|---|---|
| `ivory`, `ivoryDeep` | fonds clairs |
| `ink`, `inkSoft` | texte, fonds sombres |
| `copper`, `copperLight` | couleur de marque (décoration, grands aplats) |
| `copperInk` | **couleur de marque utilisée pour le texte et les boutons** (assez foncée pour être lisible) |
| `sage`, `sageInk` | couleur secondaire (décoration / texte) |
| `muted`, `line` | texte secondaire, filets |

Règle d'accessibilité : un texte doit avoir un contraste d'au moins **4,5 : 1** avec son fond (norme WCAG AA). Une couleur de marque claire convient pour décorer mais **pas pour du texte** : renseignez alors une variante plus foncée dans `copperInk` / `sageInk`. Un vérificateur gratuit : https://webaim.org/resources/contrastchecker/. Lancez ensuite `npm test` : l'analyse d'accessibilité signale les contrastes insuffisants.

## Textes

- `content/fr.json` et `content/nl.json` ont **exactement la même structure**. Le build refuse de continuer si une clé manque dans l'une des deux langues.
- Les balises `<em>…</em>` mettent un mot en italique cuivré dans les titres.
- Les URL des pages (`meta.slugs`) sont aussi traduisibles.
- **La version néerlandaise doit être relue par une personne de langue maternelle** avant diffusion.
- Les textes marqués « fictif / voorbeeld / exemple » (témoignages, chiffres, FAQ) sont des exemples : à remplacer par des contenus réels et vérifiables, **ne jamais publier de faux avis ni de fausses certifications**.

### Ajouter ou retirer une langue
Le sélecteur de langue est piloté par `site.languages` et par la section `meta` de chaque fichier de langue (`htmlLang`, `short`, `name`, `slugs`). Pour une troisième langue : copier `content/fr.json` en `content/xx.json`, traduire (en adaptant `meta`), puis ajouter `"xx"` à `site.languages`. Ce mécanisme est prévu pour plus de deux langues, mais **seuls le français et le néerlandais ont été testés**. Pour un site monolingue : ne garder qu'une langue dans `site.languages`.

## Photos

1. Ouvrir `src/photos/LISTE-DES-PHOTOS.md` (fichier généré par le build) : il donne **le nom exact**, l'emplacement et le format conseillé de chaque photo.
2. Déposer vos fichiers dans `src/photos/` avec ces noms (JPG, PNG ou WebP).
3. `npm run build`. Chaque photo manquante est remplacée par un cadre de couleur « Photo à venir ».

Conseils : photos horizontales ou verticales selon le format indiqué ; 2000 px de large maximum ; pas de texte ni de logo incrusté ; **photos dont vous détenez les droits** (ou libres de droits pour usage commercial, licence à conserver). Ne publiez pas de personnes reconnaissables sans accord écrit. Avec `npm install` (sharp), les photos sont converties en WebP et déclinées en 3 tailles automatiquement. Chaque photo a un texte alternatif (`alt`) dans `content/*.json`, à adapter.

## Réalisations (`projects`)

Chaque entrée : `id` (identifiant unique, sans espace), `category` (`kitchen`, `bathroom`, `living`, `full`), `tone` (couleur du cadre vide), `ratio`, `file` (photo principale), `before` / `after` (facultatifs : active le comparateur avant/après), `featured` (`true` = affichée sur l'accueil).
Le titre, le lieu et la description de chaque réalisation sont dans `content/*.json`, section `projectsSection.items`, sous le même `id`.

## Estimateur (`estimator`)

Fourchette = (`base` + `perM2` × surface) × coefficient de finition (`finishes`) + options, puis −10 % / +15 % (`rangeLow`, `rangeHigh`), arrondie à `roundTo` euros.
`min`, `max`, `default` règlent le curseur de surface. **Les montants fournis sont fictifs.** Ils doivent être validés par le client, et l'estimation doit toujours rester présentée comme **indicative et non contractuelle**. Pour le retirer : supprimer l'entrée « Estimation » du menu dans les gabarits et la bande de l'accueil (`src/templates.mjs`).

## Vos coordonnées d'agence (`agency`)

Utilisées par le bouton **« Je souhaite un site similaire »** de la démonstration. Renseignez au moins un des champs : `url` (page de contact ou de prise de rendez-vous), `email`, `whatsapp` (numéro international), `instagram`, `phone`. Si `url` est rempli, le bouton y mène directement ; sinon il ouvre la page « Votre site » avec vos moyens de contact. Si tout est vide, la page affiche un message d'attente.

## Logo
Le logo est un monogramme dessiné dans les gabarits (`src/templates.mjs`, repère `mark`) et dans `favicon.svg` généré par `src/build.mjs`. Pour un logo client : remplacer ce dessin par l'image du client (fichier SVG ou PNG dans `src/`, à copier dans `docs/assets/`), puis régénérer l'image de partage `src/og.png` (1200 × 630 px).

## Modifier l'apparence ou la structure
- `src/styles/main.css` : variables de couleurs et d'espacements en tête de fichier ; points de rupture 640, 900, 960 et 1040 px.
- Le style actuel est « éditorial » (coins droits, boutons rectangulaires noirs, titres en serif léger, photos dominantes) : il est regroupé dans le bloc « Direction artistique éditoriale » de `main.css`. Supprimer ce bloc et remettre `--r` à `22px` redonne un style arrondi, plus « application ».
- `src/templates.mjs` : une fonction par page. Les pages doivent rester **sans script en ligne** (la politique de sécurité l'interdit) : le JavaScript se met dans `src/scripts/main.js`.
