# TaskFlow: Collaborative Sprint & Kanban Workspace

TaskFlow is a clean, responsive Kanban board (**To Do**, **In Progress**, and **Done**) built with vanilla HTML, CSS, and JavaScript. It runs directly in the browser, persists your tasks automatically with `localStorage`, and supports drag-and-drop reordering, starter data import, and JSON backup.

- **Live Demo:** https://taskflow-kavya.netlify.app
- **Repository:** https://github.com/KavyaMakwana2002/Task-Flow

## Features Built Across Weeks 1–4

- **Week 1 — Kanban Board Layout with HTML & CSS:** Semantic HTML5 structure (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`), CSS custom properties, Flexbox navbar, and responsive CSS Grid 3-column layout.
- **Week 2 — Add, Move & Delete Tasks with JavaScript:** Interactive modal to create tasks with due dates, priority badges (`High`, `Medium`, `Low`), and pastel card colors; move cards between columns (`←` / `→`) or delete them via event delegation.
- **Week 3 — Saving Tasks & Importing Starter Data:** Automatic `localStorage` persistence (`taskflow_tasks_v1`), cross-tab sync, `starter-tasks.json` loading with offline fallback, and a Starter / Import modal to merge starter tasks, reset the board, or import/export `.json` backups.
- **Week 4 — Drag-and-Drop, Polish & Deploy:** Positional HTML5 drag-and-drop across and within columns with a live drop indicator, inline task editing, combined search + priority filtering, live column counts, keyboard accessibility (`Escape`, `:focus-visible`), and Netlify deployment config.

## Project Structure

```text
Task-Flow/
├── index.html           # Semantic HTML structure and modals
├── style.css            # CSS variables, Kanban Grid, cards, and responsive styles
├── script.js            # State management, localStorage, drag-and-drop, and import/export
├── starter-tasks.json   # Default sprint starter dataset
├── netlify.toml         # Static site publish configuration for Netlify
└── images/              # Local SVG avatar assets
```

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder with any static server (such as VS Code Live Server or `npx serve .`).
