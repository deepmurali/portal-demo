# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (requires Node.js 18+)
npm run build    # Production build
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

## Architecture

This is a React + Vite SPA — a mock financial client portal for "Visionary Financial." There is no backend, router library, or state management library. All data is hardcoded in the components.

**Auth flow:** `App.jsx` holds the single `isAuthenticated` boolean in state, initialized from `localStorage` (`vf_auth`). It renders either `<Login>` or `<Dashboard>`. Login credentials are hardcoded: `client@example.com` / `password123`.

**Navigation:** `Dashboard.jsx` owns the active page state and a `PAGES` map keyed by string IDs (`overview`, `policies`, `documents`, `advisor`). It passes `onNavigate(pageId)` down to every page component so pages can cross-link (e.g. an activity row on Overview can navigate to Documents). There is no URL-based routing — the URL never changes.

**Layout:** Fixed 240px sidebar (`Sidebar.jsx`) + sticky topbar (`Topbar.jsx`) + scrollable main content area. The main column has a `marginLeft: 240px` offset. Page transitions are a 120ms opacity/translateY fade managed manually with a `visible` flag and `setTimeout` in `Dashboard.jsx`.

**Styling:** All component styles are defined as plain JS objects (`const styles = { ... }`) at the bottom of each file. Global CSS variables (colors, fonts, shadows) live in `index.css`. Hover states are applied inline via `onMouseEnter`/`onMouseLeave` handlers rather than CSS classes. The design tokens are:
- `#FAF9F6` ivory background, `#1A1A18` dark text/sidebar, `#C47F5A` clay accent, `#2D6A4F` success green
- Fonts: Playfair Display (headings), DM Sans (body), DM Mono (numbers/data)

**Icons:** `icons.jsx` exports individual named SVG components (`IconHome`, `IconShield`, etc.) based on Lucide icon shapes. Add new icons here following the same pattern.
