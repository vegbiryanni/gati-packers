# GATI Packers and Movers India Pvt Ltd

[Website preview](https://vegbiryanni.github.io/gati-packers/)

One static website for home relocation, office moves and vehicle transport. The footer links to 12 location guides, a location index, three service pages, About and Contact.

## Development

Use Node.js 20 or newer. No package installation is required.

```sh
npm test
```

This regenerates the pages, checks the browser JavaScript and validates internal links, IDs, contact settings and page titles. Open `docs/index.html` locally or serve `docs` with a static server.

- Edit shared markup and artwork in `src/`. The moving process, care instructions, truck animations and service-specific FAQs use `docs/assets/site.js`.
- Edit `src/locations.json` for city guides. Each record holds the location, state, headline and two planning tips. When removing or renaming a location, also remove its old generated directory.
- Edit `docs/assets/site.css` for layout, illustration colours and dark mode. The bundled Asul and Inter Tight fonts include their OFL licences.
- Run `npm test` and commit source and generated HTML together. GitHub Pages serves `/docs` from `main`. Use a feature branch for changes under review and merge to main to publish.

## Before launch

This is a public preview. Location guides are for planning and do not claim branch offices. Check service details and local availability with the owner before launch.

Update the public contact numbers in `src/site.json` as digits including the country code. The WhatsApp and phone numbers can differ. Empty values show the preview notice and cannot contact a stranger. With numbers configured, WhatsApp opens an editable message and the call link opens the dialler.

The footer contact card uses the configured phone number and the build writes `docs/assets/GATI.vcf`. If the WhatsApp number changes, replace the old QR artwork with an SVG named `docs/assets/chat-NUMBER.svg` and verify the decoded destination before publishing. The template omits the QR code if there is no file for that number.

The three service settings and the illustrated footer panorama in `docs/assets/settings/` are generated artwork. The gallery uses the supplied moving-day photographs.

The browser emits a local `gati:contact` event for a configured contact click. No analytics provider is connected. There are no forms or lead records.

Keep `preview` true until approval. This adds a noindex directive to each page. Set it to false and run `npm test` to build the indexable version. The build requires both numbers for launch.

## Packing guide and 3D models

The item picker, preparation notes, step descriptions and moving checklists live in `docs/assets/site.js`. When adding a model, match its item and stage keys to `engine/stages.json`. The vase and monitor use the original SVG artwork.

The page displays WebP renders first. The optional Three.js renderer runs in a worker when supported. A direct renderer also supports local offline previews. The first angle of each model is baked in advance for quick taps. Run `node bake.cjs --turns` inside engine to update only those views. The hero, carrier and car are in `engine/models.js`. Packing geometry lives in `engine/goods.js` and lighting, camera and motion in `engine/render.js`. The bundler joins these in order. Commit the generated assets, including the Three.js licence.

For model changes, use a machine with Google Chrome installed. From the repository root run

```sh
npm --prefix engine install
npm --prefix engine run build
npm test
npm --prefix engine test
```

The last command exercises the site in Chrome at seven widths. For content-only edits, the root test remains dependency-free. Verify the proposed handling steps and inclusions with the operations team before launch.

## Gallery and vehicle makes

The gallery uses selected photos from the supplied moving-day collection. Keep readable registration plates, old branding and personal address labels out of new uploads. Home, office and vehicle galleries have separate photo selections. The office and car lists describe equipment and vehicle makes, without implying endorsements. Monochrome SVG marks come from [Simple Icons 13.21.0](https://github.com/simple-icons/simple-icons/tree/13.21.0/icons). All trademarks belong to their respective owners.

Photo previews use a -small.webp and a -wide.webp variant. Keep the matching JPEG for the full-screen viewer. For small screens the hero and bubble mask use their -small.webp variants.
