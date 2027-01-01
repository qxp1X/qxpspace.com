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

The tests start a local preview of the production output, check both themes and five viewport sizes, compare all steps against the text guide and test playback, reduced motion, accessibility, GitHub links, clipboard fallback, the original ZIP and the contact link. No email is sent. Set QXP_SHOTS to a separate output directory to keep screenshots.

## Content and distribution

- Edit the scenario data in src/maps.ts. The build renders the complete text of every scenario at /guide/ and the first map in both entry documents. Interactive views and the text guide use the same definitions. Update the corresponding illustration and exercise when adding a step.
- Vite builds the pages with bundled assets and the files in site/. The older media in public/ stay outside the build. Deploy only the contents of dist/.
- /portfolio/ covers the public examples. The QXP Status link opens the visitor’s own email app. No status service, server-side form, account or tracking code is connected.
- The setup section links to [the agent kit](https://github.com/qxp1X/qxp-agent-setup) and offers two installation prompts. Global (the default) applies to all projects in the agent profile. This project targets only the current repository. Grok Bot coordinates the examples and is separate from the kit. Existing links to the original ZIP still serve a pinned snapshot. Its MIT license applies to the kit only. To compare it to a local checkout, run `bun run pack /path/to/kit --check`. To prepare a new snapshot, update the pinned revision in scripts/build-pack.mjs, run the command without --check and verify the resulting archive before release. The site build needs no access to the other repository.
- Self-hosted Bricolage Grotesque, Source Sans 3 and IBM Plex Mono include their OFL notices in site/licenses/.

## Build modes

`bun run build:preview` adds robots exclusion metadata to all five pages. With the Dockerfile, NOINDEX=true also emits a blocking robots file and a response header. The production build uses the default mode. Supply SOURCE_COMMIT to stamp version.json. Verify both the version and the content of each route.

The container serves dist/ with nginx. Existing health checks, security headers, log rotation and the separate Matrix discovery handling remain in place. Domain routing and any legacy redirects belong to the edge or the old service. The new image must not redirect its own requests.
