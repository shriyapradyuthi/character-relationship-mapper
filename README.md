# Mythos — Character Relationship Studio

A local-first dark-fantasy workspace for writers to organize fictional worlds, characters, stories, and the relationships between them. Mythos requires no account, backend, subscription, or cloud service. Project data is saved in the current browser.

## Features

- **Workspace dashboard** with live character, relationship, universe, and story totals.
- **Universes, stories, and standalone collections** with create, edit, delete, descriptions, genres, tags, synopsis, and cover-image URLs.
- **Character gallery** with grid/list layouts, search, category filtering, bulk creation, duplication, deletion, portrait upload, profile fields, tags, and universe/story associations.
- **Relationship profiles** with multiple edges between the same pair, one-way/mutual direction, category, status, description, history, emotional context, secrets, trust/affection/conflict/power sliders, and line styling.
- **Interactive SVG relationship canvas** with draggable character nodes, persisted positions, pan, zoom, selection, parallel relationship curves, directional arrows, labels, node shape/size/color, family-only filtering, cards view, canvas grid/background controls, and SVG export.
- **Analytics** calculated from current workspace data, including category distribution and character connection counts.
- **Notes and lore** with create, edit, delete, and note types.
- **Character groups and schema customization** with group records, editable custom profile fields, custom character categories, and custom relationship types.
- **Local backup and restore** with complete JSON project import/export and character CSV import/export (CSV is Excel-compatible).
- **Settings** for default visualization, grid/background preference, storage estimate, backup, and destructive reset confirmation.

## Technology

- React + JavaScript
- Vite
- CSS
- Browser Local Storage
- Native SVG for the interactive map (no graph rendering dependency)

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A modern browser with Local Storage and SVG support

## Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

Create a production build with:

```bash
npm run build
npm run preview
```

## Tests

Run the data-model and import/export unit tests:

```bash
npm test
```

## Project structure

```text
character-relationship-mapper/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── .gitignore
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── styles.css
│   ├── components/
│   │   └── RelationshipCanvas.jsx
│   └── lib/
│       ├── model.js
│       └── storage.js
└── tests/
    └── model.test.js
```

## Data storage and privacy

The workspace is stored under `mythos-workspace-v1` in the browser's Local Storage. No account or server is used. Portraits are stored as data URLs and limited to 1.5 MB per uploaded image to reduce quota errors. Browser data can be cleared by the browser or device; use **Settings → Export full JSON backup** regularly. Importing a JSON backup replaces the current workspace after confirmation. CSV import creates character records; JSON import restores the complete workspace and its relationships.

## Import and export

- **JSON**: full-fidelity project backup/restore, including relationships, associations, maps, and notes.
- **CSV**: character import/export; CSV files can be opened and edited in Excel or compatible spreadsheet applications.
- **SVG / PNG**: export the visible relationship graph as a vector image or a 2× raster image.
- **PDF**: open a print-ready landscape map and use the browser print dialog to save it as PDF.

## Screenshots

<img width="1918" height="1002" alt="image" src="https://github.com/user-attachments/assets/8e621a4e-5803-4344-b088-2b85871822f3" />


## Known limitations

- The current family-tree mode filters to actual family-category relationships; it does not yet infer multi-generation ancestry or arrange a genealogical tree automatically.
- The cards mode is a relationship-card view; the custom canvas currently shares the interactive graph surface and its visual settings.
- Map positions are persisted on character records (not independently per map), and undo/redo currently covers committed application edits rather than every pointer movement.
- CSV import/export covers characters. Full-fidelity project import/export is JSON. Native `.xlsx` parsing is not included; use CSV for spreadsheet interchange. Annotations and a fully hierarchical multi-generation family-tree layout are not included. Group member names are stored as a simple list rather than enforced foreign-key links. Custom canvas mode currently shares the graph surface.
- Browser storage quotas vary. Large portraits may require exporting a backup and reducing image sizes.

## GitHub publication

```bash
git init
git add .
git commit -m "Build Mythos character relationship studio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/character-relationship-mapper.git
git push -u origin main
```

Replace the remote URL with your repository URL. Do not commit `node_modules` or personal JSON backups.

## Future improvements

Independent per-map node positions, automatic genealogical family-tree arrangement, richer group/faction membership tooling, and native XLSX import/export.
