# ton-io-site

Code de https://ton-io.com. Merge sur `main` = mise en ligne automatique.

## Secrets (Settings → Secrets and variables → Actions)
| Nom | Valeur |
|---|---|
| `SSH_HOST` | `node70-eu.n0c.com` |
| `SSH_PORT` | `5022` |
| `SSH_USER` | `vbxqztqr` |
| `SSH_KEY` | clé privée de déploiement (la publique est dans N0C → Clés SSH → `github-ton-io`) |

Variable facultative `SITE_PATH` (défaut `~/public_html`).

## Première fois
Actions → « Importer le site en ligne » → Run workflow, puis merger la PR `import/site-en-ligne → main`.
