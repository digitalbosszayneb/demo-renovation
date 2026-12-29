# Atelier Marbrun – site de démonstration « rénovation »

Site vitrine **bilingue (français / néerlandais)** pour une entreprise de rénovation d'intérieur à Anvers (Belgique).
« Atelier Marbrun » est une entreprise **fictive** : tout est conçu pour être repris et adapté au nom d'un vrai client.

Réalisé par **Zayneb Digital Studio** (nom provisoire) – première démonstration du portfolio.

> **Démo en ligne** : https://digitalbosszayneb.github.io/demo-renovation/
> (si le lien ne répond pas encore : GitHub Pages n'est pas activé, voir `documentation/DEPLOIEMENT.md`)

## Ce que contient le site

- Accueil, services, réalisations (filtres, visionneuse, comparateur avant/après), estimateur de budget, demande de devis en 3 étapes, à propos, contact, mentions légales (indicatives, droit belge).
- Une page **« Votre site »** qui explique à un prospect ce qui est personnalisable (logo, couleurs, photos, services, langues, coordonnées) et le bouton **« Je souhaite un site similaire »**, présent partout.
- Sélecteur de langue FR/NL, menu mobile, barre d'actions fixe sur téléphone, accessibilité clavier, respect de « réduire les animations ».
- **Mode démonstration** : bandeau, pastilles « Fictif », pas d'indexation par les moteurs de recherche. Se désactive en une ligne pour un vrai client.
- Photos : des emplacements prêts à recevoir de vraies photos (aucune photo n'est fournie ; en attendant, des cadres de couleur « Photo à venir »).

## Démarrage rapide

Prérequis : [Node.js](https://nodejs.org) 20 ou plus récent. Aucune dépendance à installer pour fabriquer le site.

```bash
npm start            # fabrique le site dans docs/ et l'ouvre sur http://localhost:8080/
npm run build        # fabrique seulement le site (dossier docs/)
npm test             # fabrique + lance les tests automatiques (voir plus bas)
npm run captures     # régénère les captures d'écran (dossier captures/)
```

## Où modifier quoi

| Je veux changer… | Je modifie… |
|---|---|
| Nom, téléphone, adresse, couleurs, estimateur, liste des réalisations, **mode démo** | `site.config.json` |
| Tous les textes (français) / (néerlandais) | `content/fr.json` / `content/nl.json` |
| Les photos | déposer les fichiers dans `src/photos/` (liste exacte : `src/photos/LISTE-DES-PHOTOS.md`) |
| Mes coordonnées pour le bouton « site similaire » | `agency` dans `site.config.json` |
| L'apparence (avancé) | `src/styles/main.css` |
| La structure des pages (avancé) | `src/templates.mjs` |

Après chaque modification : `npm run build`, puis publier le dossier `docs/` (voir `documentation/DEPLOIEMENT.md`).

## Documentation

- [`documentation/INSTALLATION.md`](documentation/INSTALLATION.md) – installer, lancer, tester
- [`documentation/PERSONNALISATION.md`](documentation/PERSONNALISATION.md) – adapter le site à un nouveau client, pas à pas
- [`documentation/DEPLOIEMENT.md`](documentation/DEPLOIEMENT.md) – mettre en ligne gratuitement, nom de domaine
- [`documentation/LIMITES.md`](documentation/LIMITES.md) – **ce qui marche en démonstration et ce qui demande un hébergement ou un serveur professionnel**
- [`LICENCES.md`](LICENCES.md) – licences des ressources utilisées (polices, icônes, outils)
- [`RAPPORT-TESTS.md`](RAPPORT-TESTS.md) – dernier rapport de tests automatiques
- [`captures/`](captures) – captures d'écran ordinateur, iPhone (émulé), petit téléphone et tablette

## Organisation du dépôt

```
site.config.json      configuration centrale (le seul fichier à modifier pour un nouveau client, avec content/)
content/              textes fr.json et nl.json (mêmes clés dans les deux langues)
src/                  générateur (build.mjs), gabarits (templates.mjs), styles, scripts, polices, photos
docs/                 SITE FABRIQUÉ – c'est ce dossier que GitHub Pages publie (ne pas modifier à la main)
tests/                tests automatiques (navigateur Chromium via Playwright)
tools/                serveur local, générateur de captures
documentation/        guides
```

## Principes de conception

- **Site statique, sans dépendance au chargement** : pas de framework, pas de CDN, pas de service externe, pas de cookie, pas de traceur. Polices hébergées avec le site (conforme RGPD).
- Une **politique de sécurité de contenu (CSP)** stricte limite ce que les pages peuvent charger ou exécuter.
- Les liens sont relatifs : le site fonctionne dans un sous-dossier (GitHub Pages) comme à la racine d'un nom de domaine.
- Les formulaires **ne transmettent rien** en démonstration (voir `documentation/LIMITES.md`).
