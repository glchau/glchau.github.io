# Migration to al-folio v1.2

This site migrates from `master` at `a6ecf329aa32044872ad497ad5ece84bb32a0303` to the starter contract in [al-folio v1.2](https://github.com/alshedivat/al-folio/tree/v1.2), commit `b95d6d61a1b0663529094b1b5f4fbe8aa41f8a04`.

## Preserved content

The bibliography, social accounts, portrait, CV PDF, biography, navigation choices, and existing routes are preserved. At the migration commit, the source bibliography, social-data file, portrait, and CV PDF were byte-for-byte identical to the original branch. Subsequent publication updates are separate commits. Existing content collections remain; no new upstream demo posts or teaching courses are added.

The CV continues to embed `assets/pdf/cv.pdf`. Its page now uses valid HTML and includes a visible download link plus fallback text. Home-page announcements and latest posts stay disabled.

## Runtime changes

The pinned v1.2 `Gemfile` and lockfile supply `al_folio_core` 1.0.15 and the bundled plugins. `_config.yml` activates the same plugins and uses the v1 API contract, Tailwind, and an empty `baseurl` for this user site.

Copied pre-v1 runtime directories are removed: `_includes`, `_layouts`, `_sass`, `_scripts`, `_plugins`, old `assets/css` contents, `assets/js`, `assets/fonts`, and `assets/webfonts`. Their functionality comes from the versioned gems. Two intentional local overrides are retained and reviewed in `.al-folio-overrides.yml`:

- `assets/css/main.scss` imports the v1.2 theme partials and adds a navbar visibility correction. The Bootstrap compatibility plugin otherwise hides the desktop navigation.
- `_includes/plugins/al_charts_scripts.liquid` inserts `assets/js/vega-csp.js` before the gem’s Vega setup. The shim selects Vega-Embed’s bundled expression interpreter with `ast: true`, including on theme changes, so charts render under the v1.2 content security policy. See [Vega’s interpreter documentation](https://vega.github.io/vega/usage/interpreter/).

All other runtime files come from gems. The Plotly demo also takes v1.2’s `carto-positron` map style to replace retired Stamen tiles. A sample image reference to the removed `prof_pic_color.png` is updated to the existing portrait.

Social links come from `_data/socials.yml`; duplicate social settings in `_config.yml` are removed. External feed ingestion stays empty. Public repository trophies are disabled, following v1.2's default because the previous free service is unavailable. Repository cards use v1.2's replacement stats service.

Existing posts and project pages retain Bootstrap markup. `al_folio_bootstrap_compat` is enabled to keep those routes working during the transition. Upstream supports it through v1.2, deprecates it in v1.3, and removes it in v2.0; migrate that content before removing the compatibility plugin.

CSS minification stays disabled in `jekyll-minifier`, as required by v1.2: its compressor corrupts Tailwind spacing variables. Production CSS is already minified by the theme build. The deployment workflow retains the upstream PurgeCSS stage, and browser checks run against the final static output.

## Validation

The production build succeeds with Ruby 3.3.14, Bundler 4.0.6, Jekyll 4.4.1, ImageMagick, and notebook conversion enabled. `Gemfile` and `Gemfile.lock` match the v1.2 release exactly. The optimized output contains 103 HTML pages, with no missing local script, stylesheet, image, or embedded-object references. Tailwind CSS variables remain valid after PurgeCSS.

Validation commands:

```sh
JEKYLL_ENV=production bundle exec jekyll build
npx purgecss -c purgecss.config.js
bundle exec al-folio upgrade audit
bundle exec al-folio upgrade overrides audit
npm run lint:prettier
npm run test:visual
npm run test:visual -- --grep 'renders /blog/2021/distill/'
git diff --check
```

Browser verification covers 28 desktop/mobile cases: 26 passed in the final full run, and the two Distill cases passed in the affected-page rerun after configuring software WebGL and bounded screenshots for the very long post. Tests use Chromium at 1440 × 1000 and 390 × 844; mobile is viewport/touch emulation, not a Safari-device test. The Distill preview captures the viewport and Vega chart separately to avoid oversized GPU textures.

The upgrade audit has zero blocking findings and six advisory findings: four Bootstrap table markers covered by the compatibility plugin and two false-positive jQuery matches in TikZ math. Both intentional theme overrides are acknowledged. Formatting and whitespace checks pass.

Browser artifacts are generated under `output/playwright/` and excluded from both Git and the published site.

The browser suite covers the home, publications, CV, repositories, projects, blog, an individual project, and a Distill post at desktop and mobile widths. It checks local assets, page errors, horizontal overflow, rendered Vega charts, the original research links, social accounts, portrait, PDF response, publication controls, mobile navigation, and persisted dark mode. The ordinary Vega post is also covered.

Visual review against the existing public home, publications, and CV pages confirms the familiar layout, portrait, content, and navigation. Expected v1.2 differences include its button labels and updated icon set. The CV gains a clear download fallback. Desktop/mobile light and dark previews were inspected; no unresolved layout defects were found in the reviewed pages.

The deployment, accessibility, and generated-site link workflows use Ruby 3.3, Node 24, and the pinned PurgeCSS dependency. Deployment runs the browser checks and uploads previews before publishing.

Docker is optional; this migration is validated with a local Ruby 3.3 build rather than Docker.
