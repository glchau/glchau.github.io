# Geeling Chau's website

Personal academic site at [glchau.github.io](https://glchau.github.io), built with Jekyll and the [al-folio v1.2](https://github.com/alshedivat/al-folio/releases/tag/v1.2) starter.

## Local development

Use Ruby 3.3, Bundler 4.0.6, Node.js 22.12 or newer, and ImageMagick. Install Python's `jupyter` and `nbconvert` if building the notebook example.

```sh
bundle install
npm ci
bundle exec jekyll serve
```

Open <http://localhost:4000/>. This is a GitHub Pages user site, so `baseurl` stays empty.

## Validation

```sh
JEKYLL_ENV=production bundle exec jekyll build
bundle exec al-folio upgrade audit
bundle exec al-folio upgrade overrides audit
npm run lint:prettier
npx playwright install chromium
npm run test:visual
```

The browser checks serve the production build from `_site`, inspect the main routes at desktop and mobile sizes, and save screenshots to `output/playwright/`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to use an installed Chrome binary.

## Site content and upgrades

- Biography and portrait: `_pages/about.md`, `assets/img/prof_pic.jpg`
- Publications: `_bibliography/papers.bib`
- CV page and PDF: `_pages/cv.md`, `assets/pdf/cv.pdf`
- Social accounts: `_data/socials.yml`
- Site settings and plugin activation: `_config.yml`
- Plugin versions: `Gemfile` and `Gemfile.lock`

The theme's runtime, layouts, styles, and feature scripts come from pinned Ruby gems. Keep only intentional site overrides locally. Update plugin pins explicitly when upgrading; `bundle update` alone respects the exact versions in `Gemfile`.

See [the migration notes](docs/migration-v1.2.md) and [upstream's upgrade guide](docs/INSTALL.md#upgrading-from-a-previous-version). The deployment workflow builds pull requests and publishes pushes to `master` or `main` to `gh-pages`.
