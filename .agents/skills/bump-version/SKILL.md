---
name: bump-version
description: Increment and synchronize the project version number stored in package.json's `version` field across the entire project. Use when the user asks to bump, increment, or update the app version.
---

# Bump Version Skill

Maintains `package.json`'s `"version"` directive as the single source of truth for the application version across the project.

## Action Script

Run the bundled action script from the project root:

```bash
node .agents/skills/bump-version/scripts/bump-version.mjs [patch|minor|major|<x.y.z>] [--dry-run]
```

Or via the npm script shortcut:

```bash
npm run version:bump -- [patch|minor|major|<x.y.z>]
```

- **`patch`** (default): Increments `X.Y.Z` → `X.Y.(Z+1)`
- **`minor`**: Increments `X.Y.Z` → `X.(Y+1).0`
- **`major`**: Increments `X.Y.Z` → `(X+1).0.0`
- **`<x.y.z>`**: Sets an explicit semantic version (optional leading `v` is stripped)
- **`--dry-run`**: Previews the version change without modifying files

## Workflow

1. Run `bump-version.mjs` with the requested bump type (`patch` if unspecified).
2. Verify that `package.json` `"version"` was updated and that UI references (such as `src/App.tsx`, which reads `version` directly from `@/package.json`) reflect the new version.
3. Search for any remaining hardcoded version strings in `src/`, `public/`, or `README.md` (`grep -rnE 'v[0-9]+\.[0-9]+\.[0-9]+' src public README.md`) and update them if any exist.
4. Run `npm run lint` and `npm run build` to verify the project compiles cleanly with the updated version.
