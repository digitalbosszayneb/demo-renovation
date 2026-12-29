# Mise en ligne

Le site fabriqué (dossier `docs/`) est composé de **fichiers statiques** : il se publie sur n'importe quel hébergement de fichiers, gratuitement.

## Option A – GitHub Pages (utilisée pour la démonstration, gratuite)

À faire **une seule fois** :

1. Sur GitHub, ouvrir le dépôt → **Settings** → **Pages**.
2. *Build and deployment* → *Source* : **Deploy from a branch**.
3. *Branch* : **main**, dossier : **/docs** → **Save**.
4. Attendre une à deux minutes. L'adresse apparaît en haut de la page : `https://<compte>.github.io/<dépôt>/`.

Pour la démonstration : **https://digitalbosszayneb.github.io/demo-renovation/**

Ensuite, à chaque mise à jour :

```bash
npm run build        # (ou npm test)
git add -A
git commit -m "Mise à jour du site"
git push
```

Le site se met à jour tout seul après le `push`. **Le dossier `docs/` doit être « commité »** : c'est lui qui est publié (le build ne tourne pas sur GitHub).

Conditions de GitHub Pages (gratuit), **à vérifier sur https://docs.github.com/pages avant tout usage client** : dépôt public sur un compte gratuit, taille du site et trafic limités, et, à notre connaissance, usage comme hébergement gratuit d'une activité commerciale en ligne (boutique, service payant) non prévu. Pour une démonstration de portfolio sans transaction, c'est un usage normal ; pour le site d'un vrai client, préférez un hébergeur adapté (option C) ou vérifiez que les conditions en vigueur l'autorisent.

`site.url` dans `site.config.json` doit toujours être **l'adresse publique exacte** (sans `/` final) ; elle sert aux liens canoniques, à `og:image`, au `sitemap.xml` et à la page 404. Les liens internes, eux, sont relatifs : le site fonctionne sous un sous-dossier (GitHub Pages) comme à la racine d'un domaine.

## Option B – Aperçu sur votre ordinateur

`npm start`, puis http://localhost:8080/ (voir `INSTALLATION.md`). Utile pour montrer le site sans connexion.

## Option C – Autres hébergeurs de fichiers statiques

Netlify, Cloudflare Pages, Vercel, un hébergement mutualisé classique (envoi des fichiers par FTP)… Principe identique : publier le **contenu** du dossier `docs/` (ou lancer `npm run build` sur la plateforme, dossier de sortie `docs`). Ces services proposent des offres gratuites aux conditions variables ; **vérifiez-les et obtenez l'accord de votre agence avant de souscrire à quoi que ce soit**. Ce dépôt n'a pas été testé sur ces plateformes.

## Option D – Nom de domaine personnalisé

Un nom de domaine (ex. `atelier-dupont.be`) est **payant** (environ une dizaine d'euros par an, chez un registraire) : à faire seulement avec l'accord du client.

1. Créer le fichier `src/CNAME` contenant uniquement le nom de domaine (ex. `www.atelier-dupont.be`), sans `https://`. Le build le copie dans `docs/`.
2. Mettre le même domaine dans `site.url` (`https://www.atelier-dupont.be`), puis `npm run build`.
3. Chez le registraire, créer l'enregistrement DNS : `CNAME` de `www` vers `<compte>.github.io`.
4. Dans GitHub → Settings → Pages → *Custom domain* : saisir le domaine, puis cocher **Enforce HTTPS** quand la case devient disponible (le certificat est gratuit et automatique).

## Liste de contrôle avant de donner le lien à un prospect

- [ ] La page est accessible : `/` redirige vers `/fr/` ou `/nl/`, les deux langues s'ouvrent.
- [ ] `agency` est rempli dans `site.config.json` (sinon « Je souhaite un site similaire » n'a personne à joindre), puis `npm run build` et `git push`.
- [ ] Essai sur **un vrai iPhone** (Safari) et un téléphone Android : menu, sélecteur de langue, estimateur, formulaire de devis.
- [ ] Les photos sont en place (sinon les cadres « Photo à venir » sont visibles : acceptable, mais moins convaincant).
- [ ] La relecture du néerlandais par une personne de langue maternelle est faite.
- [ ] `npm test` : tout est vert.

## Liste de contrôle pour un vrai client (mode production)

- [ ] `demo.enabled` = `false` ; `npm run build` n'affiche plus de point à traiter.
- [ ] Toutes les coordonnées, tous les textes, toutes les photos sont réels et appartiennent au client ; aucun faux avis, aucune fausse certification.
- [ ] Mentions légales relues par un juriste ; numéro d'entreprise, assurance et garanties **réels**, ou retirés.
- [ ] Formulaires reliés à un vrai service d'envoi et déclaration RGPD faite (voir `LIMITES.md`).
- [ ] Contraste et accessibilité contrôlés avec les couleurs du client (`npm test`).
