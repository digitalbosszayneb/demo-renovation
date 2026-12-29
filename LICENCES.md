# Licences des ressources utilisées

Informations relevées en décembre 2026 : à revérifier avant tout nouvel usage commercial. **Aucune ressource payante n'est utilisée.** Aucune image de tiers n'est incluse dans le dépôt.

## Livrées avec le site (dans `docs/`)

| Ressource | Licence | Usage commercial | Détail |
|---|---|---|---|
| Police **Fraunces** (titres) | SIL Open Font License 1.1 | Oui | Fichiers `src/fonts/fraunces*.woff2`, licence : `src/fonts/OFL-Fraunces.txt`. Téléchargée sous forme de sous-ensemble latin depuis Google Fonts, puis hébergée avec le site (aucun appel à Google à l'affichage) |
| Police **Inter** (texte) | SIL Open Font License 1.1 | Oui | `src/fonts/inter.woff2`, licence : `src/fonts/OFL-Inter.txt`. Même procédé |
| **Icônes** | Création originale pour ce projet (tracés SVG simples dans `src/lib.mjs`) | Oui | Aucune bibliothèque d'icônes tierce |
| **Logo / monogramme « Atelier Marbrun »**, favicon, image de partage `og.png` | Création originale pour ce projet | Oui | Entreprise fictive : à remplacer par le logo du client |
| **Cadres « Photo à venir »** (dégradés, grain) | Générés par du CSS et un petit SVG | Oui | Aucune image tierce |
| Textes (FR/NL) | Rédigés pour ce projet | Oui | Fictifs, à adapter |
| JavaScript du site | Écrit pour ce projet, aucune bibliothèque | Oui | — |

La licence OFL autorise l'usage commercial et l'intégration des polices dans un site web ; elle interdit de **vendre la police seule**. Le fichier de licence doit rester avec les polices.

## Outils de fabrication et de test (non publiés avec le site)

| Outil | Licence | Remarque |
|---|---|---|
| **Node.js** | MIT | Exécution du générateur |
| **sharp** (facultatif) | Apache-2.0 (embarque libvips, LGPL-3.0) | Optimisation des photos au moment du build ; rien n'est redistribué dans `docs/` |
| **Playwright** (tests, captures) | Apache-2.0 | Développement uniquement |
| **axe-core** (accessibilité) | MPL-2.0 | Développement uniquement ; aucun fichier modifié ni redistribué |

## Les photos ajoutées plus tard

**Vous êtes responsable des droits des photos que vous ajoutez.** Avant d'utiliser une photo, conservez la preuve de la licence (facture du photographe, licence de la banque d'images, contrat) et vérifiez qu'elle autorise :
l'usage **commercial**, la **publication sur un site web**, la **modification** (recadrage, compression), et pour une personne reconnaissable, **le droit à l'image**. Évitez les photos générées par IA présentées comme de vrais chantiers : elles tromperaient le visiteur sur un travail que l'entreprise n'a pas réalisé.

## Le code du projet

Le code (générateur, gabarits, styles, scripts) est la propriété de son auteur et n'est publié sous **aucune licence ouverte** : « tous droits réservés » (`"license": "UNLICENSED"` dans `package.json`). Dépôt public ne signifie pas libre de réutilisation. Choisir une licence (propriétaire pour vos clients, ou ouverte) est une décision commerciale qui vous appartient ; je n'en ai pas choisi à votre place.
