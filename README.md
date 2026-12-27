# Gati Packers and Movers India Pvt Ltd

[Website preview](https://vegbiryanni.github.io/gati-packers/)

One static website for home relocation, office moves and vehicle transport. The homepage links to 12 location guides, a location index, three service pages, About and Contact.

## Development

Use Node.js 20 or newer. No package installation is required.

```sh
npm test
```

This regenerates the pages, checks the browser JavaScript and validates internal links, IDs, contact settings and page titles. Open `docs/index.html` locally or serve `docs` with a static server.

- Edit shared markup and artwork in `src/`. The moving process, care instructions, route animation and service-specific FAQs use `docs/assets/site.js`.
- Edit `src/locations.json` for city guides. Each record holds the location, state, headline and two planning tips. When removing or renaming a location, also remove its old generated directory.
- Edit `docs/assets/site.css` for layout, illustration colours and dark mode. The bundled Asul and Inter Tight fonts include their OFL licences.
- Run `npm test` and commit source and generated HTML together. GitHub Pages serves `/docs` from `main`. Use a feature branch for changes under review and merge to main to publish.

## Before launch

This is a public preview. Only Gurgaon to Hyderabad is a confirmed featured route. Location guides are for planning and do not claim branch offices. Check service details and local availability with the owner before launch.

Enter the approved public numbers in `src/site.json` as digits including the country code. The WhatsApp and phone numbers can differ. Empty values show the preview notice and cannot contact a stranger. With numbers configured, WhatsApp opens an editable message and the call link opens the dialler.

The browser emits a local `gati:contact` event for a configured contact click. No analytics provider is connected. There are no forms or lead records.

Keep `preview` true until approval. This adds a noindex directive to each page. Set it to false and run `npm test` to build the indexable version. The build requires both numbers for launch.
