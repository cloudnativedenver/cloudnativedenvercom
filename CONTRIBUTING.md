# Contributing to the Cloud Native Denver website

How changes move from your laptop to the live site, and the rules that keep it safe.

## The short version

- Always branch from `staging`, and open your pull request (PR) into `staging`. Never into `main`.
- Netlify builds a Deploy Preview for your PR. Review it before you merge.
- Merging into `staging` updates the shared staging site. Maintainers later promote `staging` to `main`.
- The public production site currently shows only a coming-soon page. The full site, with unfinished pages and placeholders, lives on staging and in previews.

## How the pieces fit together

There is one repository, one Netlify site, and two long-lived branches (`main` and `staging`). Both branches hold the same code. A build-time setting called `SITE_MODE` decides which version of the website gets built, so the difference between the two sites comes from the environment, not from the code.

![Branches, Netlify builds, and what visitors see](docs/workflow-diagram.png)

| Where            | Netlify context         | `SITE_MODE`   | What visitors see                           |
| ---------------- | ----------------------- | ------------- | ------------------------------------------- |
| `main` branch    | production              | `coming-soon` | Under-construction page only                |
| `staging` branch | staging (branch deploy) | `full`        | Full site with placeholders, marked noindex |
| Any PR           | deploy-preview          | `full`        | Temporary full-site preview, marked noindex |

## Your workflow, step by step

![Contributor workflow in six steps](docs/contributor-flow.png)

### 1. Create a branch from `staging`

```bash
git checkout staging
git pull
git checkout -b feature/short-description
```

Use a short, descriptive name such as `feature/speaker-page` or `fix/footer-link`.

### 2. Make your change and test locally

Build the site in both modes to confirm nothing breaks.

```bash
SITE_MODE=full npm run build
SITE_MODE=coming-soon npm run build
```

### 3. Push and open a PR into `staging`

```bash
git push -u origin feature/short-description
```

On GitHub, set the PR's base branch to `staging`. Check this twice, because GitHub defaults to `main`.

### 4. Review the Deploy Preview

Netlify posts a preview URL and a status check on your PR. Click through the pages you changed on desktop and mobile. Previews show the full site, not what production visitors see.

### 5. Merge into `staging`

Once checks pass, use **Squash and merge**. Netlify rebuilds the shared staging site at `staging--cloudnativedenver.netlify.app`.

### 6. Release (maintainers only)

A maintainer opens a PR from `staging` into `main` and merges it with a **merge commit**, never squash or rebase. Because production is set to `coming-soon`, this does not publish the full site. Launching the full site is a separate one-line change to production's `SITE_MODE` in `netlify.toml`.

## What the automated checks do

| Check                            | Applies to           | What it does                                                                  |
| -------------------------------- | -------------------- | ----------------------------------------------------------------------------- |
| Netlify deploy preview           | PRs                  | Builds your branch and posts a preview URL. A failing build blocks the merge. |
| `source-branch` (GitHub Actions) | PRs into `main`      | Fails any PR into `main` that does not come from `staging`.                   |
| Branch rules                     | `main` and `staging` | Require a PR, block direct pushes, block force pushes, block branch deletion. |

## Caveats and common mistakes

| Do                                                              | Do not                                                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Open PRs into `staging`.                                        | Open feature PRs into `main`. The `source-branch` check will fail them.                 |
| Squash merge into `staging`.                                    | Squash or rebase the `staging` to `main` PR. It makes the two branches diverge.         |
| Put secrets in the Netlify UI as per-context variables.         | Commit API keys, tokens, or passwords to `netlify.toml` or anywhere in the repo.        |
| Set a key in one place only (`netlify.toml` or the Netlify UI). | Define the same key in both places. The file wins and the UI value is silently ignored. |
| Use the variable names the code already reads.                  | Invent new variable names without updating the code that reads them.                    |
| Ask a maintainer if you need a hotfix on `main`.                | Push fixes straight to `main` without merging them back into `staging`.                 |

Things to know:

- **Previews do not show production.** Previews and staging show the full site. Production shows only the coming-soon page.
- **Staging and previews are public.** Anyone with the URL can open them. They send a noindex header so search engines should skip them, but keep confidential material out of content and placeholders.
- **Placeholders are expected on staging.** Do not report lorem ipsum or unfinished pages there as bugs. They must never appear in the production build.
- **Environment changes need a rebuild.** Editing a variable does nothing until the next build and deploy.
- **Keep staging in sync.** Every release leaves a merge commit on `main` that `staging` does not have. After each release, and after any hotfix on `main`, a maintainer must merge `main` back into `staging` through a PR (merge commit). Otherwise the next release PR will be blocked as out of date.
- **No preview on your PR?** Tell a maintainer. The Netlify Deploy Preview setting must cover PRs into `staging`.
- **Do not work around the rules.** If a required check fails and you think it is a mistake, ask a maintainer.

## Quick reference

| Task                                | Command or action                                                  |
| ----------------------------------- | ------------------------------------------------------------------ |
| Start new work                      | `git checkout staging && git pull && git checkout -b feature/name` |
| Test the full site locally          | `SITE_MODE=full npm run build`                                     |
| Test the production version locally | `SITE_MODE=coming-soon npm run build`                              |
| Push your branch                    | `git push -u origin feature/name`                                  |
| Open the PR                         | Base: `staging`. Compare: your branch.                             |
| Merge your PR                       | Squash and merge into `staging`                                    |
| Staging URL                         | `staging--cloudnativedenver.netlify.app`                           |

## Questions

Contact a maintainer: @chadmcrowell
