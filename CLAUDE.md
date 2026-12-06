# ton-io.com — site de Ton.io (EI d'Antoine THOMAS)

Site **statique** (HTML/CSS/JS, pas de WordPress, pas de base de données), hébergé chez **PlanetHoster N0C**
(compte `vbxqztqr`, serveur `node70-eu.n0c.com`, port SSH 5022). Le serveur n8n de Ton.io Voice est à part (VPS Hostinger).
Antoine pilote souvent à la voix depuis son téléphone : reformule en une phrase si la demande est ambiguë.

## Ce que contient le repo
- `site/` — **exactement** ce qui est en ligne dans `public_html` (index, mentions légales, robots.txt, sitemap.xml, .htaccess, images…).
- `site/demo-resto/` — démo privée Ton.io Voice (restauration), `noindex` et protégée par mot de passe (identifiant `demo`).
- `site/demo-vente/` — démo privée « l'agent qui se vend lui-même » : l'assistant présente Ton.io Voice, lit le site du prospect,
  joue son assistant (agenda simulé, mail et SMS à ses couleurs), puis négocie. Tarifs d'annonce et planchers dans ⚙︎ (jamais affichés).
  Workflow n8n « Ton.io Voice — Démo vente » : webhooks `demo-vente-session` (crédits OpenAI) et `demo-vente-site` (lecture de page, sans IA).
- `n8n/` — exports des workflows n8n (sans aucun secret : la clé OpenAI vit uniquement dans le credential n8n).
- Démo resto ↔ n8n : l'adresse du webhook est écrite dans la page ; le code PIN (secret GitHub `DEMO_N8N_PIN`, identique à celui du
  nœud « Vérifier et préparer » dans n8n) est écrit au déploiement dans `config.js` de chaque dossier `demo-…/`, sur le serveur uniquement
  (à ajouter aussi dans `.deploy-exclude`, sinon le rsync le supprime).
- `site/assets/journal-voix.js` — **journal des conversations**, commun à toutes les démos et à tous les futurs agents vocaux.
  À la fin de chaque appel en vraie voix (ou si la page se ferme pendant l'appel), il envoie au webhook n8n `journal-conversation`
  la transcription, chaque action et son résultat, les erreurs, la durée, le coût estimé, la version du site et l'empreinte des consignes.
  n8n range tout dans la table **« Journal des conversations »** (workflow « Ton.io Voice — Journal des conversations »,
  export `n8n/journal-conversation.json`). Claude la lit avec le connecteur n8n Ton.io pour contrôler la qualité.
  **Règle : tout nouvel agent vocal se branche sur ce journal dès sa première version** (une démo guidée hors ligne, elle, n'y écrit pas).
- `.deploy-exclude` — fichiers du serveur jamais envoyés, écrasés ni supprimés (.well-known, cgi-bin, logs, sauvegardes, secrets).

## Flux de travail
1. Branche depuis `main` : `modif/<sujet>`. Ne jamais pousser directement sur `main`. Une PR = un sujet.
2. PR → « Vérifications » (aucun secret, `<title>` présent, adresse correcte, démos en noindex) puis « tester-les-demos » :
   `tests/` ouvre chaque démo dans Chrome, sans réseau ni crédit, et rejoue ses scénarios (`python -m pytest tests`).
   Toute nouvelle démo ou fonction arrive avec ses tests ; un bug corrigé arrive avec le test qui l'aurait attrapé.
3. Antoine relit et merge → « Déployer » envoie `site/` sur https://ton-io.com en ~1 min (rsync --delete : un fichier retiré du repo est retiré du site).
4. Décrire dans la PR ce qu'Antoine doit vérifier en ligne (URL + quoi regarder).

## Règles
- Entreprise : Ton.io — Antoine THOMAS (EI), SIREN 891 295 826, **3 rue du Pontchin**, 62690 Agnières (jamais « de Pontchin »).
- L'e-mail n'apparaît pas sur la page d'accueil, seulement dans les mentions légales.
- Aucun secret dans le repo (clés API, mots de passe, clé SSH) : ils vont dans les secrets GitHub, le credential n8n ou le coffre d'Antoine.
- Rien de MC Groupe (Oméo, MBA, UJEO) : ni code, ni données, ni contenu.
- Pages de démo client : dossier `site/demo-…/`, `noindex`, jamais dans le sitemap, et un `.htaccess` qui demande le mot de passe
  (copier celui de `site/demo-resto/`). Le mot de passe est le secret GitHub `DEMO_MOT_DE_PASSE` ; le déploiement écrit son empreinte
  dans `~/.ton-io/demos.htpasswd`, hors de `public_html`, donc jamais touché par le rsync.
- Mémoire du projet : Cockpit Notion perso d'Antoine (section Ton.io) et QG « Ton.io Voice ».
