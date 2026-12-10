# RULES

Follow these rules for every edit to this site.

- React (JSX) built with Vite. No Tailwind or other CSS frameworks.
- Markup lives in `src/components/*.jsx`, content in `src/data.js`, and motion, sound, scares and routing in `src/site.js`.
- Strictly reuse CSS variables in `public/css/site.css` (`--ink`, `--night`, `--cold`, `--beam`, `--stamp`, `--serif`, `--mono`, `--sans`).
- Keep 60fps on laptops and phones; GPU-only animations (`transform`, `opacity`, `filter`), no layout reflows inside animation loops.
