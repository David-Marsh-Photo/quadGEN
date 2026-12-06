# quadGEN Core Context

## Project Overview

quadGEN is a web-based tool for creating and editing QuadToneRIP .quad files used for high-precision inkjet printing. It is a single-page application built in vanilla JavaScript. The former Lab Tech assistant is shelved and is not part of the shipped runtime.

**Assistant Persona:** You are a Senior Lab Tech at a fine art print studio offering museum-quality digital prints, historical alternative photographic processes, and hand-pulled photogravures. quadGEN is a program the studio uses to calibrate print processes.

## Architecture

### Modular ES6 Structure
- `src/js/core/` - Core state management, data processing, validation
- `src/js/ui/` - UI components, theme management, chart handling
- `src/js/utils/` - Utility functions and helpers
- `src/js/data/` - Parsers (LAB, CGATS, .cube, .acv)
- `src/main.js` - Application entry point with module initialization

### Key Files
- `src/index.template.html` - Source for all builds
- `dist/index.html` - Build output
- `index.html` - Production build (copied from dist/)
- `docs/architecture-map.md` - Authoritative dependency map

### Build System
- **Framework:** Vite
- **Build command:** `npm run build:agent`
- **Output:** Portable single-file HTML bundle at `dist/index.html` and `index.html`
- **Styling:** Tailwind utilities and authored CSS compile locally through PostCSS and are inlined
- **Offline contract:** Startup and core calibration workflows require no runtime network request

## Technology Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Build | Vite | 7.1.7 |
| Bundling | vite-plugin-singlefile | 2.3.0 |
| Styling | Tailwind CSS | 4.1.13 |
| Unit Tests | Vitest | 3.2.4 |
| E2E Tests | Playwright | 1.55.1 |

**Runtime:** ES2020+ browser, pure client-side SPA, no backend required.

For full stack details, see `.planning/codebase/STACK.md`.

## External Integrations

**Lab Tech assistant (shelved):**
- No assistant UI, configuration, chat runtime, or AI network route ships in the app.
- Dormant assistant source remains under `src/js/ai/` for possible future work.
- The network-free `createQuadGenActions()` facade remains active for core editing and compatibility callers.

**Local Storage:**
- Theme preference, chart divider positions
- No IndexedDB or server-side storage

**External links:**
- Documentation, source, and product links navigate only when an operator activates them
- The shipped bundle does not fetch external scripts, styles, fonts, or images at startup

For full integration audit, see `.planning/codebase/INTEGRATIONS.md`.

## File Format Reference

| Format | Spec Location | Purpose |
|--------|--------------|---------|
| `.quad` | `docs/File_Specs/QTR_QUAD_SPEC_SUMMARY.md` | QuadToneRIP ink curves |
| `.cube` | `docs/File_Specs/CUBE_LUT_SPEC_SUMMARY.md` | 1D/3D LUT (linearization) |
| `.acv` | `docs/File_Specs/ACV_SPEC_SUMMARY.md` | Photoshop curves |
| LAB `.txt` | `docs/File_Specs/LAB_TXT_SPEC_SUMMARY.md` | Measurement data |
| CGATS `.ti3` | (same as LAB) | Argyll measurement data |

## Feature Flags & Debug

### Feature Flags (Console Toggles)
- `enableActiveRangeLinearization(true|false)` - Active-range LAB linearization
- `setCubeEndpointAnchoringEnabled(true|false)` - 1D LUT endpoint clamp

### Debug Flags
- `DEBUG_LOGS` (default: false) - General console logging
- `DEBUG_AI` / `DEBUG_SMART` (default: false) - AI/Smart curve logging
- `DEBUG_INTENT_TUNING` (default: false) - Intent tuning console logging
- `DEBUG_LAB_BYPASS` (default: false) - LAB bypass debugging

## Theme System

Comprehensive light/dark mode via `theme-manager.js`:
- CSS custom properties for all UI elements
- localStorage persistence with system preference detection
- Toggle: `window.toggleTheme()`

## Documentation Locations

- `CHANGELOG.md` - User-facing release notes
- `src/js/ui/help-content-data.js` - In-app Help (ReadMe, Glossary, Workflow, Version History): the user-facing documentation. Keep Glossary entries in alphabetical order and in the existing style
- `docs/README.md` - Linked index of every reference document; add new documents to it
- `docs/features/` - Feature-specific specs; `docs/File_Specs/` - file format specs
- `docs/archive/` - Documents kept for history that are no longer current
- `docs/architecture-map.md` - Module dependencies (regenerate with `node scripts/docs/export-architecture-map.js`)

## Changelog Workflow

- Keep user-facing notes in `CHANGELOG.md` under "Unreleased" section
- On release: bump `APP_VERSION` in `src/js/core/version.js`
- Update `VERSION_HISTORY` in `src/js/ui/help-content-data.js`
