# Catálogo G&W

*[Read in English](README.md)*

Catálogo de cores y homebrews para la Game & Watch con
[Retro-Go SD](https://github.com/sylverb/game-and-watch-retro-go-sd), con un
enlace de descarga a la última versión de cada proyecto.

**Ábrelo: <https://julenvitoria.github.io/gnw-catalog/>**

## Qué muestra

- **Todos los proyectos en una página**, por orden alfabético, con filtros (todos,
  oficiales, cores, homebrews, herramientas) y un buscador. El filtro elegido se recuerda.
- **La última versión** de cada uno, con su fecha y un botón de descarga. Si hay una
  pre-release más nueva, también aparece, marcada como tal.
- **Novedades**: un botón que ordena por la fecha de la última versión, lo más nuevo
  primero, con cualquier filtro o búsqueda. También se recuerda.
- **Las notas de la última versión** de cada proyecto, sin salir de la página, y un
  enlace a las anteriores en GitHub.
- **El firmware** en su propio panel arriba, con la RC (pre-release) que necesitan los
  cores y homebrews nuevos, y cómo instalarlo.
- **De cada core:** las pestañas que añade en la consola, su carpeta en `/roms/`, las
  extensiones y para qué firmware es (leído del propio core), y la BIOS que necesita y
  dónde va.
- **Distintivos:** oficial (en la lista de sylverb), incluido en el instalador del
  firmware, necesita los archivos del juego original o archivos de descarga gratuita.
- **En 12 idiomas**, según el idioma del navegador.
- Las versiones se actualizan cada 30 minutos.

## Añadir un proyecto

Añade una ficha a `catalog.json`, o [abre un issue](https://github.com/julenvitoria/gnw-catalog/issues/new?template=new-project.yml)
con el enlace al repo.

## Más

- [Cómo funciona](docs/how-it-works.es.md): `catalog.json`, el workflow de versiones, los
  issues de proyectos que faltan, el desarrollo y el disparo cada media hora.
