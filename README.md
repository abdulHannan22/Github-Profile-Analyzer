# GitHub Profile Analyzer API

Backend service that analyzes GitHub user profiles via the GitHub public API and stores useful insights in a MySQL database.

Tech: Node.js, Express, MySQL

Quickstart

1. Copy `.env.example` to `.env` and fill DB credentials.
2. Create the database named in `DB_NAME` (e.g. `github_analyzer`).
3. Install dependencies and start:

```bash
npm install
npm run start
```

API

- POST /analyze/:username  -> Fetches GitHub public profile, analyzes, stores/updates in DB.
- GET /profiles            -> Returns all stored analyzed profiles.
- GET /profiles/:login     -> Returns a single profile by login.

Notes

- Optionally set `GITHUB_TOKEN` in `.env` to increase API rate limits.
- The server will create the `profiles` table on startup if it doesn't exist.

