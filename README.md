# BEST CHOICE DRC — Gestion commerciale

Code source de la version 3 de l'application, avec les interfaces existantes et une adaptation autonome pour l'hébergement hors de ChatGPT. Ce dépôt comprend les écrans d'origine, les règles de gestion et une version de production avec authentification et données persistantes.

## Contenu de l'archive

| Dossier | Contenu |
|---|---|
| `docs/` | Interface responsive HTML/CSS/JavaScript : tableau de bord, caisse, stocks, historiques, reçus, boutiques, vendeurs, rapports, paramètres ; démonstration statique pour GitHub Pages. |
| `backend/` | Serveur Cloudflare Worker, authentification, contrôle d'accès, API, transactions et migrations SQL D1. |
| `source-original/` | Sauvegarde du code original de la version 3, avec le manifeste d'hébergement anonymisé. |
| `scripts/` | Génération de code d'accès administrateur et configuration D1. |
| `tests/` | Tests automatisés locaux. |

Les fonctionnalités de gestion existantes sont conservées : plusieurs boutiques avec stocks séparés, vente d'accessoires et de divers, FC/USD, encaissement par espèces, Mobile Money ou carte/banque (enregistrement du mode de paiement, pas de traitement monétaire externe), reçus imprimables, historique, annulation avec restitution du stock, CSV, rapports et rôles. Les prix d'achat et rapports globaux ne sont pas accessibles aux vendeurs.

## 1. Publier la démonstration sur GitHub Pages

1. Décompresser le ZIP, puis créer un nouveau dépôt GitHub (ex. `best-choice-drc`).
2. Ajouter **tout le contenu de l'archive** à la racine du dépôt, y compris les sous-dossiers et les fichiers cachés. Le fichier `README.md` doit être à la racine.
3. Dans le dépôt : **Settings → Pages → Build and deployment → Deploy from a branch**.
4. Sélectionner la branche **main** et le dossier **/docs**, puis **Save**.
5. Attendre l'affichage de l'adresse GitHub Pages dans les réglages.

La démonstration utilise les écrans existants et permet de tester les opérations avec des données fictives en mémoire, sans compte. Toutes les modifications disparaissent au rechargement. **N'entrez aucune donnée réelle, mot de passe, code d'accès ou transaction commerciale sur GitHub Pages.**

GitHub Pages est un hébergement statique ; il n'exécute pas un serveur d'API ni une base de données. Ses conditions précisent aussi que le service ne doit pas être utilisé pour héberger gratuitement une activité commerciale, faciliter des transactions commerciales ou un SaaS commercial. La démonstration n'est donc pas l'outil de caisse réel. Sources : [À propos de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages), [Limites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## 2. Déployer l'application réelle avec Cloudflare Workers + D1

La version de production sert l'interface et l'API sur une même adresse HTTPS, sans dépendance à un compte ChatGPT pour les vendeurs. Elle requiert un compte Cloudflare et la configuration d'une nouvelle base D1. Les limites et tarifs Cloudflare dépendent du plan et de l'usage. Le ZIP ne crée pas automatiquement un compte, une base hébergée ou un déploiement.

### Installation

Sur un ordinateur, installez Node.js 22.13 ou plus récent et ouvrez un terminal dans le dossier décompressé.

```bash
npm install
npm test
npx wrangler login
npx wrangler d1 create best-choice-drc
```

Copiez l'identifiant UUID de la base affiché par Wrangler et exécutez la commande suivante en remplaçant l'exemple par cet identifiant :

```bash
npm run configure:db -- VOTRE_UUID_D1
npm run db:migrate:remote
npm run deploy
```

Configurez ensuite l'administrateur. Le site est inaccessible avant que les deux secrets soient renseignés.

```bash
npx wrangler secret put ADMIN_EMAIL
npm run key
npx wrangler secret put ADMIN_ACCESS_KEY
npm run deploy
```

- Saisissez votre véritable e-mail à la première invite.
- `npm run key` affiche un code aléatoire hexadécimal de 48 caractères. Copiez-le dans un gestionnaire de mots de passe et saisissez-le à l'invite `ADMIN_ACCESS_KEY`. Ne le publiez jamais.
- Ouvrez l'adresse HTTPS indiquée par Wrangler (workers.dev ou votre domaine personnalisé), et connectez-vous avec ces deux identifiants.
- Pour ajouter un lien vers l'application de production à la démonstration (facultatif), remplacez seulement la valeur vide de `productionUrl` dans `docs/config.js` par l'adresse HTTPS réelle, puis envoyez la modification sur GitHub. Ne changez pas le mode `demo` de ce fichier : le serveur de production le remplace automatiquement.

Documentation officielle : [Workers](https://developers.cloudflare.com/workers/), [D1](https://developers.cloudflare.com/d1/), [migrations](https://developers.cloudflare.com/d1/reference/migrations/), [secrets](https://developers.cloudflare.com/workers/configuration/secrets/).

### Mettre à jour un déploiement Cloudflare déjà existant

Ne recréez ni la base D1 ni les secrets administrateur. Depuis le dossier de votre déploiement actuel, remplacez `backend/auth.js`, `backend/worker.js` et `docs/app.js` par ceux de cette archive. Conservez votre `wrangler.jsonc` déjà configuré, vos variables et vos secrets. Cette modification des mots de passe vendeurs ne nécessite aucune nouvelle table si les migrations précédentes sont déjà appliquées. Exécutez `npm run deploy` pour publier la mise à jour. Les données commerciales existantes ne sont pas modifiées par ce déploiement.

### Créer les vendeurs

Dans **Vendeurs & accès**, créez le profil, indiquez son e-mail, attribuez les boutiques autorisées, puis définissez et confirmez un mot de passe personnel de 15 à 128 caractères. Le formulaire s’ouvre automatiquement après enregistrement du profil. Pour changer ce mot de passe, utilisez **Mot de passe** dans la liste des vendeurs. Transmettez-le en privé. Le vendeur utilise l’adresse de production, son e-mail et ce mot de passe.

Le serveur vérifie les droits pour chaque lecture et écriture. Les mots de passe vendeurs sont salés et hachés avec PBKDF2, les codes existants et les jetons de session sont stockés sous forme d’empreintes ; les cookies sont sécurisés, non accessibles à JavaScript et expirent après 12 heures. La définition d’un nouveau mot de passe révoque les sessions associées. Après toute modification d’un profil vendeur, définissez un nouveau mot de passe. Les codes d’accès déjà émis restent compatibles jusqu’à leur remplacement. Aucune migration D1 supplémentaire n’est nécessaire pour cette fonctionnalité. La rotation du secret administrateur invalide les anciennes sessions administrateur.

### Développement local

Après avoir configuré l'identifiant D1, créez un fichier `.dev.vars` avec les deux variables de `.env.example` et vos identifiants de test, jamais des secrets de production.

```bash
npm run db:migrate:local
npm run dev
```

Pour la démonstration statique, servez le dossier `docs` avec un serveur HTTP local (les modules JavaScript ne sont pas conçus pour être ouverts directement via file://).

## 3. Données existantes et limites

Ce ZIP contient le code, les interfaces, le schéma de base de données et les scripts, **pas les données de la boutique publiée ni les sessions, comptes ou mots de passe existants**. Le déploiement démarre avec une nouvelle base vide ; il faut recréer ou migrer séparément les boutiques, vendeurs, produits et historiques si nécessaire. La source publiée originale n'a pas été modifiée.

La version portable remplace la connexion ChatGPT par une authentification autonome ; la démonstration est volontairement non persistante et sans authentification. Le stockage reprend le modèle d'origine (état commercial JSON avec contrôle de révision) et les limites de taille de D1 : prévoir une évolution du schéma pour un très gros historique. Avant exploitation, vérifier la configuration HTTPS et les sauvegardes D1, les rôles et le flux de caisse sur l'hébergement réel.

Tests locaux : connexion admin et vendeur, isolation des boutiques, visibilité des coûts, contrôle des permissions, vente et mise à jour du stock, annulation, désactivation, révocation, déconnexion, rotation du code admin et démonstration. Le déploiement Cloudflare réel nécessite votre compte et vos secrets ; il n'a pas été exécuté dans cet export. La vérification visuelle automatique dans un navigateur n'a pas pu être réalisée dans cet environnement ; le code original des écrans est préservé et les scripts ont été vérifiés syntaxiquement.
