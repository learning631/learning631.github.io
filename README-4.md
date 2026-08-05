# Self-Clock 3D Faculty Laboratory

A static, GitHub Pages-ready 3D instrument built around:

- 12 recurring Self-Clock stages
- a separate working 24-faculty catalog
- Catalog, Developmental, and Relational spatial modes
- user-authored provisional crosswalks
- MoodSphere modulation
- Mnemosphere notes
- constellation snapshots and playback
- undo/redo, import/export, audit output, and counterchecks

## Run

Serve the folder with any static server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

The project uses pinned Three.js ES modules from jsDelivr, so the first load requires network access.

## Deploy to learning631.github.io

Copy the contents of this folder to the root of the `learning631.github.io` repository and push to the branch configured for GitHub Pages.

All project paths are relative. No bundler, package manager, server runtime, or build command is required.

## Source boundaries

- `SC-STAGE-12` is the active stage layer.
- `PTMF-24-WORKING` is a separate inherited working faculty layer.
- `SC-ASPECT-32` and `SC-TENSOR-36` remain preserved, not merged.
- Crosswalk relations are explicitly user-authored and provisional.
- The visualization is reflective and pedagogical, not diagnostic.
