# Démonstration ou production : ce qui marche vraiment

Cette démonstration est un **site statique** : des fichiers qui s'affichent dans le navigateur, sans serveur ni base de données.
Tout ce qui demande de **recevoir, envoyer, enregistrer ou authentifier** quelque chose est donc **simulé**. Ce document sépare clairement ce qui fonctionne dans la démonstration de ce qui nécessite un service professionnel pour fonctionner réellement chez un client.

## 1. Fonctionne réellement dans la démonstration (et en production)

| Fonction | Remarque |
|---|---|
| Navigation, menu mobile, sélecteur de langue FR/NL | Entièrement fonctionnels |
| Estimateur de budget | Calcul réel dans le navigateur ; **montants fictifs** à remplacer par les tarifs du client ; résultat toujours indicatif |
| Validation des formulaires (code postal belge, téléphone belge, e-mail, champs obligatoires, consentement) | Réelle, côté navigateur |
| Filtres, visionneuse de photos, comparateur avant/après, FAQ | Entièrement fonctionnels |
| Affichage adapté au téléphone, à la tablette, à l'ordinateur ; accessibilité clavier ; réduction des animations | Fonctionnels |
| Aucune collecte de données, aucun cookie, aucune requête vers un site tiers | Vrai dans la démonstration |
| Hébergement gratuit | Possible (GitHub Pages) |

## 2. Simulé en démonstration : nécessite un service ou un serveur pour fonctionner pour de vrai

| Fonction | En démonstration | Pour un vrai client |
|---|---|---|
| **Demande de devis** et **formulaire de contact** | La confirmation et la « référence DEMO-XXXXXX » sont fabriquées localement ; **rien n'est envoyé ni enregistré** | Il faut un service de réception des formulaires (service tiers de formulaires, fonction serveur, ou envoi d'e-mail côté serveur), avec antispam, notification par e-mail au client et **déclaration RGPD** (base légale, durée de conservation, droits des personnes, politique de confidentialité). Certains services ont une offre gratuite limitée ; **à valider avec vous avant tout abonnement** |
| **Envoi d'e-mails de confirmation** au visiteur | Non | Service d'envoi d'e-mails (serveur) |
| **Enregistrement des demandes** (tableau de bord, suivi) | Non | Base de données + espace d'administration (hébergement avec serveur) |
| **Prise de rendez-vous réelle** (« prochaine visite possible sous 5 jours ouvrables ») | Texte d'exemple fictif | Agenda en ligne relié à l'agenda du client |
| **Paiement, acompte, signature de devis en ligne** | Absent volontairement | Prestataire de paiement agréé, conditions générales de vente, contrats |
| **Statistiques de fréquentation** | Aucune | Outil de mesure respectueux de la vie privée ; si cookies ou traceurs : bandeau de consentement conforme |
| **Référencement naturel (SEO)** | Les moteurs de recherche sont **volontairement bloqués** (`noindex`, `robots.txt`) | `demo.enabled = false` génère `sitemap.xml` et données structurées ; un vrai référencement demande du contenu réel, une fiche d'établissement Google, des avis réels |
| **Photos** | Cadres de couleur « Photo à venir » | Photos réelles du client, dont il détient les droits |
| **Nom de domaine** | Adresse `github.io` | Domaine personnalisé (**payant**, à valider avec le client) |
| **Mises à jour de contenu par le client** (sans développeur) | Non : il faut modifier les fichiers puis publier | Ajouter un outil de gestion de contenu, ou prévoir une prestation de maintenance |

## 3. Mentions fictives et réserves légales

- **Aucune certification, aucune garantie décennale, aucune qualification professionnelle n'est présentée comme réelle.** La rubrique « Garanties et assurances » du site porte la pastille « Exemple » : elle indique seulement où le client affichera ses justificatifs **réels**.
- Les **mentions légales** (droit belge : numéro d'entreprise BCE/KBO, TVA, autorité de protection des données, Code de droit économique) sont **indicatives**, avec un numéro fictif `BE 0000.000.000`. Elles doivent être validées par un juriste pour un vrai client.
- La réponse de la FAQ sur le **taux de TVA réduit** (6 % pour certains logements de plus de 10 ans « sous conditions ») est un contenu d'exemple : les règles belges évoluent et dépendent de chaque dossier. À faire valider par le client ou son comptable.
- Les **chiffres clés**, **avis clients** et **réalisations** sont **fictifs**, marqués comme tels et rédigés pour la démonstration. Ne jamais les conserver pour un vrai client.
- Le nom **« Atelier Marbrun »** a été inventé. Nous n'avons **pas pu vérifier** qu'aucune entreprise belge ne porte un nom identique ou proche : à contrôler (Banque-Carrefour des Entreprises, registre des marques) avant une diffusion large. Il en va de même pour le nom provisoire « Zayneb Digital Studio ».
- Coordonnées fictives : téléphone `+32 3 000 00 00`, adresse e-mail en `.example` (domaine réservé qui n'existe pas), « Voorbeeldstraat 12, 2000 Antwerpen ».

## 4. Limites connues de cette démonstration

| Limite | Détail |
|---|---|
| **Pas testé sur un vrai iPhone ni sur Safari** | Les tests utilisent Chromium avec l'émulation d'un iPhone (taille, tactile). Les différences de moteur (Safari/WebKit : défilement, barre d'adresse, clavier virtuel, polices) ne sont pas couvertes. **Essai manuel indispensable avant d'envoyer le lien à un prospect** |
| Pas testé sur Firefox, ni sur de vieux navigateurs | Les navigateurs récents sont visés (CSS moderne, `<dialog>`) |
| **Néerlandais à faire relire** | Traduction réalisée sans relecture par une personne de langue maternelle |
| Lecteurs d'écran non testés | Analyse automatique WCAG 2.2 AA satisfaisante, mais aucun essai avec VoiceOver ou TalkBack |
| Photos absentes | Le rendu final dépend des photos : tester à nouveau après leur ajout (poids, recadrage, contraste des textes sur photo) |
| Couleurs de marque ajustées | Le cuivre `#B5623A` et la sauge `#5E7A6B` validés **ne respectent pas le contraste minimum pour du texte** (4,0 : 1 et 4,3 : 1 contre 4,5 : 1 exigé). Ils sont conservés pour la décoration ; le texte et les boutons utilisent des variantes plus foncées (`copperInk #9C4F2B`, `sageInk #4A6355`) |
| Estimateur à valider | La formule est volontairement simple (base + prix au m² × finition + options) ; elle ne remplace pas un métré |
| Page d'accueil longue sur téléphone | Environ 15 écrans ; acceptable pour une vitrine, mais à raccourcir si le client le souhaite |
| Pas de gestion des cookies | Inutile ici (aucun cookie) ; à ajouter si un outil de mesure ou une vidéo externe est intégré |
| Code non publié sous licence ouverte | « Tous droits réservés » par défaut (`LICENCES.md`) : à décider |
