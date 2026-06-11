# Extra Challenge — Dynamic Grid

Project Team Dashboard: Extra Challenges in JVR

## Overview
This is a small front-end app demonstrating a dynamic multi-column grid with controls to:
- Set the number of columns via input or + / - buttons
- Add or remove columns
- Reorder columns by typing an index or dragging and dropping
- Edit column title and background color (text input, color picker, or presets)

Open `index.html` in a browser to run the app locally.

## Controls
- Grid Columns input: type a number or use the `+` / `-` buttons.
- Add Column / Remove Column buttons add or remove columns from the end.
- Each column has an `Edit` button exposing:
  - Title text input
  - Hex color text input
  - Color picker
  - Preset color select
- Use the small "Position Index" input inside each column to reorder, or drag columns to reorder.

## Files
- `index.html` — main page
- `style.css` — styling
- `script.js` — application logic

## Development / QA Checklist
- [x] Open `index.html` in Chrome/Firefox/Edge
- [x] Verify add / remove columns
- [x] Verify changing column count updates layout
- [x] Verify reorder via index input
- [x] Verify drag & drop reorder
- [x] Verify edit panel updates title and color immediately
- [ ] Test mobile/responsive layout
- [ ] Accessibility checks (keyboard navigation & color contrast)

## Git & Release
To create a release locally and tag it:

```bash
git init                # if not already a repo
git add .
git commit -m "chore: release v1.0.0"
git tag v1.0.0
```

## Deploy (optional)
To deploy as a static site, push the repository to GitHub and enable GitHub Pages for the `main` branch, or use Netlify/Vercel to deploy the `index.html` file.

## License
This project is released under the MIT License (see `LICENSE`).
