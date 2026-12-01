# Seawasp Australia website

The new seawasp.com.au: a fast static site built with [Astro](https://astro.build), hosted on Cloudflare Pages.

## Editing content (for now)

Until the editing dashboard (Sanity) is connected, content lives in simple data files in `src/data/`:

| File | What it holds |
| --- | --- |
| `site.json` | Phone, email, address, opening hours |
| `products.json` | Every model: specs, brochure links, photo path |
| `brands.json` | Brand pages: intro, key points, logo, brochure |
| `specials.json` | Specials and used stock |
| `testimonials.json` | Customer quotes |
| `team.json` | Team members and photos |

Edit a file on GitHub and save (commit): Cloudflare rebuilds the site in about a minute.

## Photos

Photos live in `public/images/`. Pages show a "Photo coming" placeholder until a photo file exists.
`scripts/photos.json` lists every photo from the old WordPress site and where it goes. With a copy of the
old site's backup, run:

```
node scripts/import-photos.mjs /path/to/backup/wp-content/uploads
```

## Running locally

```
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Deploying (Cloudflare Pages)

- Build command `npm run build`, output folder `dist`.
- The enquiry form posts to `functions/api/enquiry.ts`, which emails via Resend. Set these environment
  variables in Cloudflare Pages: `RESEND_API_KEY`, `ENQUIRY_TO=sales@seawasp.com.au` (all form emails go here), optionally `ENQUIRY_FROM`, and `SERVICE_TO` if service bookings (from /book-a-service/) should go to a different address.
- `public/_redirects` sends old WordPress addresses to the new pages.
- Keep the Microsoft 365 email DNS records (MX, SPF, TXT) when moving DNS.

## Where product data came from

- Paguro: Volpi Tecno Energia (volpitecno.com). Data sheet links go to VTE's PDFs.
- FPT: fptindustrial.com commercial marine range. Brochure is FPT's 2026 commercial PDF.
- Honda Marine: marine.honda.com.au. Prices are not shown; the site says "Ask for a quote".
