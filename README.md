# cloudnativedenvercom

CloudNativeDenver.com

## Site modes

One codebase builds two different sites. The `SITE_MODE` environment variable
picks which one, at build time.

| Mode          | What `dist/` contains                                           |
| ------------- | --------------------------------------------------------------- |
| `coming-soon` | Only the pages in `coming-soon/` and the shared assets they use |
| `full`        | Everything in `cloudnativedenver/`, placeholders included       |

If `SITE_MODE` is unset or is not exactly `full`, the build produces
`coming-soon`. A mistake in configuration cannot publish the unfinished site.

### Which deploy gets which mode

`netlify.toml` sets the mode for each Netlify deploy context.

| Deploy                          | Context          | `SITE_MODE`   | Search engines      |
| ------------------------------- | ---------------- | ------------- | ------------------- |
| `main`                          | `production`     | `coming-soon` | Allowed             |
| `staging`                       | `staging`        | `full`        | `noindex, nofollow` |
| Pull request into either branch | `deploy-preview` | `full`        | `noindex, nofollow` |
| Any other branch deploy         | `branch-deploy`  | `coming-soon` | Allowed             |

`main` and `staging` carry the same code. Only the context differs.

### Where things live

- `cloudnativedenver/`: the full site, plus the assets both modes share.
- `coming-soon/`: the under-construction page, its thanks page and its 404.
- `scripts/build.mjs`: copies the right files into `dist/`. The `SHARED` list
  in that file names the only full-site files a coming-soon build may copy.
- `headers/noindex`: the header rule that the staging and deploy-preview build
  commands append to `dist/_headers`.
- `dist/`: build output. Netlify publishes it. It is not committed.

### Launching the full site

1. In `netlify.toml`, change `SITE_MODE` under
   `[context.production.environment]` from `"coming-soon"` to `"full"`.
2. Merge that change into `staging`, then `staging` into `main`.
3. Netlify deploys `main`. Check the deploy log for `[build] SITE_MODE=full`.

### Building locally

There are no dependencies, so there is nothing to install. Node 18 or later.

```sh
SITE_MODE=coming-soon npm run build
SITE_MODE=full npm run build
```

Each build replaces `dist/` and prints the mode and the files it wrote. To
look at the result, serve the folder, for example with
`python3 -m http.server --directory dist 8000`. The pages use root-absolute
paths, so opening the files from disk will not load their styles.

To reproduce a staging build exactly, append the noindex rule as Netlify does:

```sh
SITE_MODE=full npm run build && cat headers/noindex >> dist/_headers
```
