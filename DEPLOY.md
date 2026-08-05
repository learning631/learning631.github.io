# GitHub Pages deployment

Target: `learning631.github.io`

1. Back up the current repository.
2. Copy every file and folder from this package into the repository root.
3. Commit the files.
4. Push to the branch configured under **Settings → Pages**.
5. Open `https://learning631.github.io/`.
6. Hard-refresh after deployment if an older page remains cached.

No absolute paths are used. The package can also live in a subdirectory, but the root deployment gives the cleanest URL.

## Recommended repository layout

```text
/
├── index.html
├── styles.css
├── main.js
├── .nojekyll
├── 404.html
├── README.md
└── data/
    ├── project_manifest.json
    ├── self_clock_stages.json
    ├── ptmf_24_working_faculties.json
    └── state_schema.json
```
