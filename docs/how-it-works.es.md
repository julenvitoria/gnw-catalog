# Cómo funciona

*[Read in English](how-it-works.md) · [Volver al README](../README.es.md)*

- `catalog.json` es la lista de proyectos, que se edita a mano: repo, nombre,
  tipo (`core`, `homebrew` o `tool`), sistema, descripción (en inglés y en
  español; los demás idiomas muestran la inglesa) y, si hace falta, `asset`
  (el patrón del archivo de la release que se ofrece) o `web` (una página que
  se abre en lugar de una descarga), `upstream` (en un fork: el repo original,
  cuya versión se muestra al lado) y `data` (`own` = necesita los archivos del
  juego original, `free` = necesita archivos gratuitos) y `bios`
  (`{dir, files, optional, included, when, about}`; `about`: por archivo,
  `{what, size, when}`, cada uno en su línea) y `official` (los que sylverb
  cita en el README del firmware; «en el instalador» se lee del
  `packages.list` de installer-retro-go-sd). La ficha `firmware`
  de arriba se muestra como un panel aparte.
- `.github/workflows/versions.yml` se ejecuta cada media hora (y cada vez que
  cambia `catalog.json`): `tools/update_versions.py` consulta la última release
  de cada proyecto, y también la pre-release más reciente si es más nueva (la RC del
  firmware, o un core que la necesita), y escribe `versions.json` (versión, fecha y enlace de
  descarga). En los cores lee además la cabecera del `.bin` (una vez por
  versión): las pestañas que añade, su carpeta en `/roms/`, las extensiones y
  para qué firmware es. La página lee ese archivo, así que no consulta a GitHub en cada
  visita.
- La misma ejecución escribe `notes.json`: las notas de la última versión de cada proyecto
  (hasta 20 000 caracteres). Es un archivo aparte, que solo se descarga cuando alguien abre
  unas notas. Si GitHub no responde para un proyecto, se conservan sus últimas notas buenas.
- Las notas las escriben otros, así que `js/notes.js` nunca las usa como HTML: lee el
  Markdown sencillo que llevan (títulos, listas, negrita, código, tablas, enlaces `https`) y
  pone las palabras como texto. Las imágenes, el HTML y los demás enlaces se quitan. Las notas
  con un título «English» y otro «Español» se abren en el idioma de la página.
- Si el instalador del firmware incluye un proyecto que no tiene ficha aquí,
  se abre un issue («Falta en el catálogo: owner/repo», etiqueta
  `falta-en-catalogo`) con su release y su cabecera; se cierra solo cuando se
  añade la ficha.
- Para actualizarlo al momento: Actions → Versions → Run workflow.

## Desarrollo

HTML, CSS y módulos de JavaScript tal cual, sin compilación. Para probarlo en
local: `python3 -m http.server 8000`. El icono se genera con
`python3 tools/make_logo.py`. Los idiomas están en `js/lang/` (uno por archivo;
lo que falte sale en inglés).

## Mantenimiento: el disparo cada media hora

GitHub retrasa o se salta muchas de las ejecuciones programadas de los repos
públicos (con `11,41 * * * *` hacía 1–3 al día). Por eso la Action de versiones
la lanza desde fuera **cron-job.org** (cuenta de julenvitoria, tarea
«gnw-catalog versions», cada 30 minutos). La programación del workflow se queda
como respaldo.

- Petición: `POST https://api.github.com/repos/julenvitoria/gnw-catalog/actions/workflows/versions.yml/dispatches`
  con el cuerpo `{"ref":"main"}` y las cabeceras `Accept: application/vnd.github+json`,
  `Content-Type: application/json` y `Authorization: Bearer <token>`. Responde 204.
- Token: *fine-grained* «gnw-catalog cron» (GitHub → Settings → Developer
  settings → Fine-grained tokens), solo para este repo y solo con Actions:
  lectura y escritura. Sin caducidad.
- Si deja de funcionar: cron-job.org avisa por correo cuando la tarea falla.
  Mira su historial; un 401/403 suele ser el token (crea otro igual y cámbialo en
  la cabecera `Authorization`). GitHub ha anunciado que la versión 2022-11-28 de
  su API se retira el 10 de marzo de 2028: si a partir de entonces falla, añade
  la cabecera `X-GitHub-Api-Version` con la versión actual
  (https://docs.github.com/rest/about-the-rest-api/api-versions).
