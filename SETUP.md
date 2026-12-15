# Naveen's GitHub profile

This repository generates an animated, contribution-square-inspired GitHub profile README.

## Quick start

```bash
npm install
npm run render
node profile/render.mjs --dark
```

Then open `README.md` in your editor and preview it on GitHub after pushing.

## Personalize

Edit only `profile/config.json` for your bio, links, skills and projects. Replace
`profile/assets/naveen-red-pixel-portrait.png` if you want to update the portrait.

## Live GitHub data

The GitHub Actions workflow refreshes the contribution graph daily and whenever
the profile generator/config changes. It uses the workflow's built-in
`GITHUB_TOKEN`; no personal token needs to be committed.

## Notes

- SVG cards are generated in both light and dark variants.
- Contribution data is real when the workflow fetch succeeds. Before the first
  successful fetch, the graph uses a visual placeholder.
- GitHub README SVG rendering has limitations; animation is intentionally subtle.
- Run `npm install` once and commit the generated `package-lock.json` so CI can use `npm ci`.
