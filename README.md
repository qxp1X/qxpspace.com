# QXP1 Explore

An English, static guide to the QXP1 workflow with Claude Code, Codex and T3. The root and the original Explore URL open the same map. No gesture, sign-in or audio is required. The festival examples, decisions and project status are fictional. All simulations run in the browser.

## Local development

Use Bun and a recent Node 22 release. To run the browser checks, provide Chromium via the CHROMIUM_PATH environment variable or install the matching Chromium build with the Playwright Core CLI.

```sh
bun install --frozen-lockfile
bun run dev
bun run build
bun run test
```

The tests start a local preview of the production output, check both themes and five viewport sizes, compare all steps against the text guide and test controls, accessibility, downloads and the contact link. No email is sent. Set QXP_SHOTS to a separate output directory to keep screenshots.

## Content and distribution

- Edit the scenario data in src/maps.ts. The build renders the complete text of every scenario at /guide/ and the first map in both entry documents. Interactive views and the text guide use the same definitions. Update the corresponding illustration and exercise when adding a step.
- Vite publishes only the current entries, bundled assets and the curated site/ tree. The earlier public/ folder contains legacy material including third-party media. It is intentionally excluded from the build. Do not serve the source checkout or overlay it on the static files.
- /portfolio/ covers the public examples. The QXP Status link opens the visitor’s own email app. No status service, server-side form, account or tracking code is connected.
- The separate agent kit is a pinned source snapshot at the original ZIP path. Its MIT license applies to the kit only. To compare it to a local checkout, run `bun run pack /path/to/kit --check`. To prepare a new snapshot, update the pinned revision in scripts/build-pack.mjs, run the command without --check and verify the resulting archive before release. The site build needs no access to the other repository.
- Self-hosted Bricolage Grotesque, Source Sans 3 and IBM Plex Mono include their OFL notices in site/licenses/.

## Build modes

`bun run build:preview` adds robots exclusion metadata to all five pages. With the Dockerfile, NOINDEX=true also emits a blocking robots file and a response header. The production build uses the default mode. Supply SOURCE_COMMIT to stamp version.json. Verify both the version and the content of each route.

The container serves dist/ with nginx. Existing health checks, security headers, log rotation and the separate Matrix discovery handling remain in place. Domain routing and any legacy redirects belong to the edge or the old service. The new image must not redirect its own requests.
