# G&W Catalog

*[Leer en español](README.es.md)*

Catalog of cores and homebrews for the Game & Watch running
[Retro-Go SD](https://github.com/sylverb/game-and-watch-retro-go-sd), with a
download link to each project's latest release.

**Open it: <https://julenvitoria.github.io/gnw-catalog/>**

## What it shows

- **Every project on one page**, alphabetically, with filters (all, official, cores,
  homebrews, tools) and a search box. The filter you pick is remembered.
- **The latest version** of each one, with its date and a download button. When a newer
  pre-release exists, it is shown too, marked as such.
- **What's new**: a button that sorts by the date of the latest version, newest first,
  with any filter or search. It is remembered too.
- **The release notes** of each project's latest version, without leaving the page, and a
  link to the earlier ones on GitHub.
- **The firmware** on its own panel at the top, with the RC (pre-release) that new cores
  and homebrews need, and how to install it.
- **For each core:** the tabs it adds on the console, their `/roms/` folder and the file
  extensions, and which firmware it is for (read from the core itself), and the BIOS it
  needs and where it goes.
- **Badges:** official (listed by sylverb), included in the firmware's installer, needs
  the original game's files, or needs free game files.
- **In 12 languages**, following the browser's language.
- Versions are refreshed every 30 minutes.

## Adding a project

Add an entry to `catalog.json`, or [open an issue](https://github.com/julenvitoria/gnw-catalog/issues/new?template=new-project.yml)
with the repo's link.

## More

- [How it works](docs/how-it-works.md): `catalog.json`, the versions workflow, the issues
  for missing projects, development and the half-hourly trigger.
