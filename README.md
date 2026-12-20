# Timi Blaze artist website

A static multipage website for Timi Blaze with a filterable music catalog,
studio services, a beats storefront, an artist bio, and a booking draft flow.

## Start locally

Requires Node.js 20 or later. The website has no npm runtime dependencies.

```sh
npm run build
npm start
```

The server listens on port 3000 by default. Set `PORT` to use another port.
Use `npm run build` after changing source files. Open `http://localhost:3000/`.

## Deploy

Configure your static host to run `npm run build` and publish `dist/`. Deploy
to the root of a domain or subdomain because site links start at the root. The output includes real
directory index pages and a 404 document. On a Node host, run `npm run build`
before `npm start` and use the platform's assigned port.

## Update content

- `src/catalog.mjs` contains artist links, release data and the first-party audio catalog.
- `src/build.mjs` contains page templates, metadata, booking copy and media credits.
- `static/styles.css` and `static/app.js` contain the presentation and
  interaction code. Keep local images and audio under `static/assets/`.
- Confirm artist name, profile photograph, catalog links and booking
  destination before publishing. The draft flow keeps form values in the page
  and copies them locally. Visitors can send the prepared text through WhatsApp
  or their email app.
- Release art is served with the site, and music links point to Audiomack and
  the first-party player. Media credits are at `/credits/`. Font licenses are in `licenses/`.

## Production audio

The `static/assets/audio/` directory contains the streaming MP3 copies used by
My Productions. The build copies them into `dist/assets/audio/` so Cloudflare
Pages serves the player and its recordings from the same domain. Track titles,
artwork, credits and genres are defined in `src/catalog.mjs`.

The production branch is `main` and Cloudflare Pages publishes the `dist/`
directory. Keep each file below Cloudflare Pages' 25 MiB asset limit.
