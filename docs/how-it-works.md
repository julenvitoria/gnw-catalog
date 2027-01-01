# How it works

*[Leer en español](how-it-works.es.md) · [Back to the README](../README.md)*

- `catalog.json` lists the projects, edited by hand: repo, name, kind (`core`,
  `homebrew` or `tool`), system, description (English and Spanish; other
  languages show the English one), and optionally `asset` (a glob of the
  release file to offer) or `web` (a page to open instead of a download),
  `upstream` (for a fork: the original repo, whose version is shown beside it)
  and `data` (`own` = needs the original game's files, `free` = needs free
  game files), `bios` (`{dir, files, optional, included, when, about}`; `about`: per file,
  `{what, size, when}`, shown a line each) and `official` (listed
  by sylverb in the firmware's README; "in the installer" is read from
  installer-retro-go-sd's `packages.list`). The `firmware` entry at the top is shown as its own panel.
- `.github/workflows/versions.yml` runs every 30 minutes (and whenever
  `catalog.json` changes): `tools/update_versions.py` reads each project's
  latest full release, plus its newest pre-release when that one is newer (the
  firmware's RC, or a core that needs it), and writes `versions.json`
  (version, date, download link). For a core it also reads the header inside
  the `.bin` (once per version): the tabs it adds, their `/roms/` folder and
  extensions, and which firmware it is for. The
  page reads that file, so it never has to ask GitHub on every visit.
- The same run writes `notes.json`: the release notes of each project's latest version
  (up to 20,000 characters). It is a file of its own, downloaded only when somebody opens
  some notes. If GitHub does not answer for a project, its last good notes are kept.
- The notes are written by others, so `js/notes.js` never uses them as HTML: it reads the
  simple Markdown in them (headings, lists, bold, code, tables, `https` links) and puts the
  words in as plain text. Images, HTML and other links are left out. Notes with an
  "English" and an "Español" heading open in the page's language.
- A project the firmware's installer bundles that has no entry here gets an
  issue ("Falta en el catálogo: owner/repo", label `falta-en-catalogo`) with
  its release and header; it closes itself once the entry is added.
- To refresh at once: Actions → Versions → Run workflow.

## Development

Plain HTML, CSS and JavaScript modules, no build step. To try it locally:
`python3 -m http.server 8000`. The logo is made by `python3 tools/make_logo.py`.
Languages live in `js/lang/` (one file each; missing texts fall back to English).

## Maintenance: the half-hourly trigger

GitHub delays or skips many scheduled runs of public repos (with `11,41 * * * *`
it ran 1–3 times a day). So the versions workflow is triggered from outside by
**cron-job.org** (julenvitoria's account, job "gnw-catalog versions", every 30
minutes). The workflow's own schedule stays as a fallback.

- Request: `POST https://api.github.com/repos/julenvitoria/gnw-catalog/actions/workflows/versions.yml/dispatches`
  with the body `{"ref":"main"}` and the headers `Accept: application/vnd.github+json`,
  `Content-Type: application/json` and `Authorization: Bearer <token>`. Answers 204.
- Token: fine-grained "gnw-catalog cron" (GitHub → Settings → Developer settings
  → Fine-grained tokens), for this repo only and with Actions read and write only.
  No expiration.
- If it stops working: cron-job.org emails when the job fails. Check its history;
  a 401/403 is usually the token (make a new one like it and put it in the
  `Authorization` header). GitHub has announced that its API version 2022-11-28 is
  retired on 10 March 2028: if it fails from then on, add the `X-GitHub-Api-Version`
  header with the current version
  (https://docs.github.com/rest/about-the-rest-api/api-versions).
