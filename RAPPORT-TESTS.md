# Rapport de tests – démonstration « rénovation »

Généré automatiquement par `npm test` le 2026-12-30 14:20 UTC.

**Résultat : 26 contrôles réussis, 0 échec(s).**

## Ce qui est testé

- **20 pages** (français, néerlandais, page racine et page 404) sur **5 écrans** : ordinateur, tablette, iPhone 14 (émulé), petit téléphone 320 px, Android Pixel 7 (émulé). Pour chacune : aucune erreur JavaScript ni de chargement, aucune requête vers un site externe, aucun débordement horizontal, un seul titre principal, texte alternatif sur les images, boutons assez grands pour le doigt.
- **Liens internes et ancres** : chaque lien et chaque ancre pointe vers une page existante.
- **Parcours réels** : sélecteur de langue, menu mobile, estimateur (calculs vérifiés), demande de devis en 3 étapes (erreurs, confirmation, aucune donnée envoyée), formulaire de contact, curseur avant/après (souris et clavier), filtres et visionneuse, FAQ, lien d'évitement clavier, bandeau de démonstration, page 404, redirection de langue.
- **Vie privée** : aucun cookie, aucun stockage local, aucune requête externe.
- **Accessibilité** : analyse automatique axe-core (WCAG 2.0/2.1/2.2 niveau AA) sur toutes les pages, ordinateur et téléphone.
- **Poids** : budget de 300 Ko et 20 requêtes pour l'accueil (hors photos).

## Ce qui n'est PAS testé ici (limites)

- **Moteur Safari/iOS réel** : les tests utilisent Chromium avec l'émulation d'un iPhone (taille d'écran, tactile, agent utilisateur). Le rendu final sur un vrai iPhone doit être vérifié à la main.
- **Lecteurs d'écran** (VoiceOver, TalkBack) et **évaluation humaine de l'accessibilité** : l'analyse automatique ne détecte qu'une partie des problèmes.
- **Photos réelles** : les tests tournent avec les cadres de remplacement « Photo à venir ». Le poids et la vitesse changeront avec de vraies photos (optimisées par le build si « sharp » est installé).
- **Qualité linguistique** : la version néerlandaise doit être relue par une personne de langue maternelle.
- **Textes juridiques** : indicatifs, à faire valider par un juriste avant tout usage commercial.

## Pages

| Contrôle | Résultat | Détail |
|---|---|---|
| 20 pages · ordinateur | ✅ | aucune erreur, aucun débordement, h1 unique, alt présents |
| 20 pages · tablette | ✅ | aucune erreur, aucun débordement, h1 unique, alt présents |
| 20 pages · iPhone 14 (émulé) | ✅ | aucune erreur, aucun débordement, h1 unique, alt présents |
| 20 pages · petit téléphone 320 px | ✅ | aucune erreur, aucun débordement, h1 unique, alt présents |
| 20 pages · Android Pixel 7 (émulé) | ✅ | aucune erreur, aucun débordement, h1 unique, alt présents |

## Liens

| Contrôle | Résultat | Détail |
|---|---|---|
| 33 liens internes + ancres vérifiés | ✅ |  |
| aucun lien externe dans les pages | ✅ |  |

## Langues

| Contrôle | Résultat | Détail |
|---|---|---|
| sélecteur FR → NL → FR (ordinateur) | ✅ |  |
| sélecteur dans le menu mobile (iPhone) | ✅ |  |

## Menu

| Contrôle | Résultat | Détail |
|---|---|---|
| ouverture, fermeture (Échap et croix) du menu mobile | ✅ |  |

## Estimateur

| Contrôle | Résultat | Détail |
|---|---|---|
| calculs exacts, finition, options, réinitialisation, lien devis (FR, ordinateur) | ✅ |  |
| mêmes calculs en néerlandais + format monétaire belge (iPhone) | ✅ |  |

## Devis

| Contrôle | Résultat | Détail |
|---|---|---|
| parcours complet en 3 étapes, erreurs, confirmation, rien envoyé (FR, iPhone) | ✅ |  |
| même parcours en néerlandais (ordinateur) | ✅ |  |

## Contact

| Contrôle | Résultat | Détail |
|---|---|---|
| formulaire : erreurs puis confirmation simulée (FR)  | ✅ |  |

## Interactions

| Contrôle | Résultat | Détail |
|---|---|---|
| curseur avant/après (souris et clavier) | ✅ |  |
| filtres + visionneuse (ouvrir, suivant, Échap) | ✅ |  |
| questions fréquentes (ouvrir / fermer) | ✅ |  |
| lien d’évitement clavier (« Aller au contenu ») | ✅ |  |

## Démo

| Contrôle | Résultat | Détail |
|---|---|---|
| bandeau, pastilles « Fictif », noindex, bouton « Je souhaite un site similaire » (FR + NL) | ✅ |  |

## Vie privée

| Contrôle | Résultat | Détail |
|---|---|---|
| aucun cookie, aucun stockage local, aucune requête externe, formulaires sans envoi | ✅ |  |

## Racine

| Contrôle | Résultat | Détail |
|---|---|---|
| la page racine redirige selon la langue du navigateur (FR et NL) | ✅ |  |

## Erreurs

| Contrôle | Résultat | Détail |
|---|---|---|
| page 404 servie avec ses styles | ✅ |  |

## Accessibilité

| Contrôle | Résultat | Détail |
|---|---|---|
| axe-core WCAG 2.2 AA · 20 pages · ordinateur | ✅ |  |
| axe-core WCAG 2.2 AA · 20 pages · iPhone 14 (émulé) | ✅ |  |

## Performance

| Contrôle | Résultat | Détail |
|---|---|---|
| accueil FR : 119 Ko en 8 requêtes (sans photos) ; page la plus lourde : /nl/diensten/ 168 Ko | ✅ | budget : < 300 Ko et < 20 requêtes |

## Poids des pages (ordinateur, sans photos)

| Page | Poids | Requêtes |
|---|---|---|
| `/` | 135 Ko | 12 |
| `/404.html` | 25 Ko | 7 |
| `/fr/` | 119 Ko | 8 |
| `/fr/a-propos/` | 142 Ko | 8 |
| `/fr/contact/` | 120 Ko | 8 |
| `/fr/devis/` | 109 Ko | 8 |
| `/fr/estimation/` | 97 Ko | 8 |
| `/fr/mentions-legales/` | 26 Ko | 7 |
| `/fr/realisations/` | 113 Ko | 8 |
| `/fr/services/` | 72 Ko | 8 |
| `/fr/votre-site/` | 106 Ko | 8 |
| `/nl/` | 82 Ko | 8 |
| `/nl/contact/` | 58 Ko | 8 |
| `/nl/diensten/` | 168 Ko | 8 |
| `/nl/juridische-info/` | 26 Ko | 7 |
| `/nl/offerte/` | 63 Ko | 8 |
| `/nl/over-ons/` | 109 Ko | 8 |
| `/nl/raming/` | 109 Ko | 8 |
| `/nl/realisaties/` | 112 Ko | 8 |
| `/nl/uw-website/` | 113 Ko | 8 |
