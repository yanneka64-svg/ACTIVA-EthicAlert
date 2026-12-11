# Accès au site depuis tous les opérateurs mobiles (Cloudflare)

> === AMÉLIORATION AJOUTÉE : mise de `activa-alertes.com` derrière Cloudflare
> pour que le site s'ouvre en données mobiles chez tous les opérateurs
> (MTN, Orange, Camtel, Nexttel…). ===

## Le problème

Décembre 2026 : le site s'ouvre en Wi-Fi mais pas en données mobiles
(`ERR_ADDRESS_UNREACHABLE`), aussi bien sur `activa-alertes.com` que sur
l'adresse Firebase `*.web.app`. Le site et le déploiement fonctionnent : c'est
le réseau mobile de l'opérateur qui ne joint pas les serveurs de Firebase
Hosting (`199.36.158.100`).

## La solution

Cloudflare (offre gratuite) se place devant Firebase. Les téléphones se
connectent à Cloudflare, présent en Afrique et joignable par tous les
opérateurs, et Cloudflare va chercher les pages chez Firebase. Le code,
Firebase et les adresses ne changent pas.

L'application n'utilise que la connexion par e-mail et mot de passe : aucune
redirection vers `*.firebaseapp.com` n'est nécessaire, donc rien d'autre
n'est à adapter.

## Étapes (≈ 30 minutes, puis attente de propagation)

### 1. Créer la zone chez Cloudflare
1. Créer un compte gratuit sur https://dash.cloudflare.com (adresse e-mail
   du service informatique de préférence).
2. **Add a domain** → `activa-alertes.com` → offre **Free**.
3. Cloudflare importe les enregistrements DNS existants de GoDaddy. Vérifier
   qu'ils sont **tous** présents, en les comparant à la zone GoDaddy :

| Type | Nom | Valeur | Proxy |
|---|---|---|---|
| A | `@` | `199.36.158.100` | **Proxied** (nuage orange) |
| CNAME ou A | `www` | comme chez GoDaddy | **Proxied** |
| TXT | `@` | `hosting-site=activa-ethicalert-47246` | DNS only |
| TXT | `_acme-challenge` | valeur Firebase actuelle | DNS only |
| MX / TXT / CNAME | enregistrements Resend (`send`, `resend._domainkey`, SPF…) | inchangés | **DNS only** (nuage gris) |

4. **Supprimer** tout enregistrement **AAAA** sur `@` ou `www`, s'il y en a.

### 2. Régler la sécurité et le cache
- **SSL/TLS → Overview** : mode **Full (strict)**.
- **SSL/TLS → Edge Certificates** : *Always Use HTTPS* = **On**,
  *Minimum TLS Version* = **1.2**.
- **Speed → Optimization** : *Rocket Loader* = **Off**.
- **Caching** : laisser les réglages par défaut. Cloudflare respecte les
  en-têtes de `firebase.json` (`index.html` en `no-cache`, `/assets/**` en
  cache long), donc chaque déploiement reste visible immédiatement.

### 3. Changer les serveurs de noms chez GoDaddy
1. GoDaddy → *Mes produits* → `activa-alertes.com` → **DNS**.
2. Si **DNSSEC** est activé : le désactiver d'abord.
3. **Serveurs de noms → Modifier → « J'utiliserai mes propres serveurs de
   noms »** → saisir les **deux** serveurs indiqués par Cloudflare
   (du type `xxx.ns.cloudflare.com`) → Enregistrer.

### 4. Vérifier
1. Attendre que Cloudflare affiche la zone **Active** (quelques minutes à
   24 h).
2. Tester https://activa-alertes.com **en données mobiles** sur MTN, Orange
   et Camtel : page d'accueil, envoi d'un signalement de test, suivi avec le
   code, connexion d'un membre de l'équipe.

## À savoir
- Le certificat de Firebase pour `activa-alertes.com` se renouvelle par
  l'enregistrement `_acme-challenge` : le garder en **DNS only**.
- La console Firebase peut indiquer que le domaine ne pointe plus vers
  Firebase (elle voit les adresses de Cloudflare) : c'est normal tant que le
  site répond. Si un jour Cloudflare affiche l'erreur **526**, passer
  temporairement le mode SSL en **Full** et rétablir le certificat dans
  Firebase.
- L'adresse `activa-ethicalert-47246.web.app` n'est pas concernée : elle
  restera injoignable sur les réseaux mobiles touchés. Toujours communiquer
  `activa-alertes.com`.
- Retour arrière : remettre les serveurs de noms GoDaddy d'origine.
