# La Galerie — site vitrine

Site pour une galerie qui accueille un artiste par semaine : page d'accueil
(expo en cours + suivante), calendrier des expositions, fiche par artiste
(bio, photos des expos passées, réservation d'une semaine), espace privé
pour que chaque artiste gère sa fiche.

Stack : **Next.js** (le code du site) + **Supabase** (base de données,
comptes, stockage des photos) + **Vercel** (hébergement) + **GitHub**
(pour connecter le code à Vercel).

---

## 1. Créer le projet Supabase

1. Va sur [supabase.com](https://supabase.com), crée un compte, puis
   **New project**. Choisis un mot de passe de base de données (garde-le
   de côté, tu n'en auras normalement plus besoin après).
2. Une fois le projet créé, va dans **SQL Editor** (menu de gauche) >
   **New query**.
3. Ouvre le fichier `supabase/schema.sql` de ce projet, copie tout son
   contenu, colle-le dans l'éditeur SQL de Supabase, puis clique
   **Run**. Ça crée les tables, les règles de sécurité, et l'espace de
   stockage des photos, en une seule fois.
4. Va dans **Project Settings > API**. Tu y trouveras deux valeurs à
   garder sous la main :
   - **Project URL**
   - **anon public key**

Ces deux valeurs sont faites pour être publiques (elles sont visibles côté
site) — ce n'est pas une faille, c'est le fonctionnement normal de
Supabase. La vraie sécurité vient des règles écrites dans `schema.sql`
(chaque artiste ne peut modifier que sa propre fiche, réserver que des
semaines libres, etc.).

### Autoriser les liens de connexion

Va dans **Authentication > URL Configuration** et renseigne :
- **Site URL** : l'adresse de ton site une fois en ligne (ex.
  `https://tonnomdedomaine.fr`)
- **Redirect URLs** : ajoute `https://tonnomdedomaine.fr/auth/callback`
  (et, pour tester avant la mise en ligne, `http://localhost:3000/auth/callback`)

---

## 2. Mettre le code sur GitHub

1. Crée un nouveau dépôt (repository) sur GitHub, par exemple
   `galerie-vitrine`.
2. Pousse le contenu de ce dossier dedans (exactement comme tu l'as fait
   pour ton projet sculpteur).

---

## 3. Déployer sur Vercel

1. Sur [vercel.com](https://vercel.com), **Add New > Project**, choisis
   le dépôt GitHub que tu viens de créer.
2. Avant de cliquer sur "Deploy", ouvre la section **Environment
   Variables** et ajoute :
   - `NEXT_PUBLIC_SUPABASE_URL` → ta Project URL Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → ta clé anon public
3. Clique **Deploy**. Après une minute ou deux, ton site est en ligne sur
   une adresse `xxx.vercel.app`.

### Brancher ton nom de domaine

Dans le projet Vercel > **Settings > Domains**, ajoute ton nom de
domaine et suis les instructions (ajouter un enregistrement DNS chez ton
registrar). Vercel gère automatiquement le certificat HTTPS.

---

## 4. Devenir administrateur (optionnel, pour modérer)

1. Va sur ton site, `/espace-artiste`, connecte-toi avec ton propre
   email.
2. Dans Supabase > **Authentication > Users**, trouve ton compte et
   copie son **User UID**.
3. Retourne dans **SQL Editor** et lance :
   ```sql
   insert into public.admins (user_id) values ('colle-ton-user-id-ici');
   ```

Un administrateur peut supprimer une fiche ou une exposition en cas de
besoin (spam, litige) — ce n'est pas nécessaire pour le fonctionnement
normal du site.

---

## 5. Développer en local (optionnel)

```bash
npm install
cp .env.local.example .env.local   # puis renseigne tes valeurs Supabase
npm run dev
```
Le site est alors visible sur `http://localhost:3000`.

---

## Comment ça marche, en bref

- **Un artiste** se connecte via un lien reçu par email (pas de mot de
  passe à retenir), crée sa fiche, réserve une semaine libre dans les 6
  prochains mois, et ajoute des photos à ses expositions.
- **La base de données empêche elle-même** deux artistes de réserver la
  même semaine (contrainte au niveau SQL, pas juste une vérification
  dans le site).
- **Chaque artiste ne peut modifier que ses propres données** — c'est
  garanti par les règles Supabase (RLS), pas par une simple vérification
  côté site, donc même une erreur de code ne pourrait pas exposer les
  données des autres artistes.
- **Les visiteurs** voient tout en lecture seule : accueil, calendrier,
  fiches artistes.

## Pour aller plus loin

Des idées d'améliorations possibles plus tard : un email automatique de
confirmation de réservation, une page "contact" pour les artistes qui
n'ont pas encore de compte, une modération des photos avant publication,
des statistiques de fréquentation par artiste.
