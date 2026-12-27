# Publishing dosipas-ts to npm

Releases are automated with [Changesets](https://changesets.dev) and
`.github/workflows/publish.yml`. The workflow authenticates to npm with OIDC
([trusted publishing](https://docs.npmjs.com/trusted-publishers)). There is no npm
token, and none should be added.

## Releasing

### 1. Add a changeset with your change

In any PR that changes the published package, run:

```bash
npx changeset
```

Pick the bump, describe the change for users of the package, and commit the file it
creates in `.changeset/`. You can also write the file by hand:

```md
---
"dosipas-ts": minor
---

Add `foo()` to decode bar tickets.
```

| Bump | When |
|---|---|
| `patch` | Bug fix |
| `minor` | New, backwards-compatible feature |
| `major` | Breaking change, including one that only stops existing code from type-checking |

The text goes into `CHANGELOG.md` as written, so include migration notes for breaking
changes. Changes that don't affect the package (website, tests, CI, docs) need no
changeset.

### 2. Merge to `main`

The workflow opens a **Version Packages** PR, or updates the one already open. It bumps
`package.json` and `package-lock.json`, writes `CHANGELOG.md` and deletes the used
changesets. Several changesets combine into one release with the highest bump.

GitHub does not start `ci.yml` normally on this PR because a bot opened it with
`GITHUB_TOKEN`. The tests run again before publishing.

### 3. Merge the Version Packages PR

This is the release. The workflow tests, builds and packs the package, publishes it to
npm with provenance, then creates the `vX.Y.Z` tag and the GitHub release.

Don't run `npm version`, push tags or create GitHub releases by hand. A release created
by hand no longer publishes anything.

## Setup

### GitHub

In **Settings** → **Actions** → **General** → **Workflow permissions**, enable **Allow
GitHub Actions to create and approve pull requests**. Without it, the workflow cannot
open the Version Packages PR.

### npm

The trusted publisher is configured in the package settings on npmjs.com:

| Field | Value |
|---|---|
| Provider | GitHub Actions |
| Organization or user | `sysdevrun` |
| Repository | `dosipas-ts` |
| Workflow filename | `publish.yml` |
| Environment name | *(empty)* |
| Allowed actions | `npm publish` |

- The filename must match exactly. If you rename the workflow, add a trusted publisher
  for the new name first.
- npm does not check these values when you save them; mistakes only show when publishing.
- A new configuration expires if nothing is published with it within 2 days.

To make OIDC the only way for automation to publish, set **Publishing access** to
**Require two-factor authentication and disallow tokens**. Then revoke any old npm
tokens and delete the `NPM_TOKEN` repository secret if it still exists.

## What gets published

`dist/` (compiled ESM JavaScript and TypeScript declarations), `schemas/`,
`package.json`, `README.md` and `LICENSE`. The package is ESM only and supports Node.js
20 and later, and browsers through a bundler.

## Troubleshooting

- **npm authentication error (`ENEEDAUTH`, 403 or 404 on publish):** compare the trusted
  publisher with the table above. `repository.url` in `package.json` must also match the
  GitHub repository, and the job must run on a GitHub-hosted runner.
- **No Version Packages PR:** check that a changeset was merged, and that the GitHub
  setting above is enabled.
- **Publish failed part-way:** fix the cause and re-run the workflow. Versions already on
  npm are not published again. If the version is on npm but its tag or GitHub release is
  missing, create those by hand.
