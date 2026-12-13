# sk-jobs

Small scheduled helpers for selectionkey.com. This repository holds **no application code and no secrets**.
Workflows only call the site's public endpoints, or authenticate with GitHub's short-lived OIDC token, which the
server accepts from this repository's `main` branch for one narrow job only.
