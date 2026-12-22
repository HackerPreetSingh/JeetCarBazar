# Jeet Car Bazar – website

Bilingual (Hindi / English) website for **Jeet Car Bazar**, a used-car dealer on Pilibhit Bypass Road, Bareilly, run by Manjeet Singh for 30+ years. It lists the cars in stock and is built to rank on Google for searches like "used cars Bareilly" and "Maruti cars Bareilly".

**Going live / Google setup:** [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) · **Admin app changes:** [docs/ADMIN_APP_PROMPT.md](docs/ADMIN_APP_PROMPT.md)

## How it fits together (all free)

```
 Admin app (Flutter)                          Website (this repo)
 ───────────────────                          ───────────────────
 photos ──► Cloudinary  cars/{carId}/…  ◄──── resized on the fly (f_auto,q_auto,w_…)
 car data ─► Firestore `cars` ◄──────────── read once per build (REST, public fields only)
          └► Firestore `cars_private`       (finalPrice, regNo – never read by the site)
 after save ─► Cloudflare deploy hook ──► `next build` → static HTML in out/ → Cloudflare (Workers static assets)
                       GitHub Action ──► same hook every morning (safety net)
```

* **Static and fast.** Every page is plain HTML built ahead of time (`output: "export"`). Google sees every car, and visitors' phones download almost no JavaScript.
* **Updates in about 2 minutes.** Saving in the admin app triggers a rebuild.
* **Tolerant of old data.** [normalize.ts](src/lib/cars/normalize.ts) accepts both the old admin-app fields (`demandPrice`, `mileage`, `fuelVersion`…) and the new ones.

## Pages

| URL | What |
|---|---|
| `/` | Picks `/hi` or `/en` in the browser (saved choice → browser language → Hindi) |
| `/{lang}` | Home: hero with 30+ years / 5,000+ cars, services, latest cars, brands, owner, FAQ, map |
| `/{lang}/cars` | All cars in stock with search, filters and sorting |
| `/{lang}/cars/{year-title-id}` | One car: gallery, specs, WhatsApp/call, similar cars |
| `/{lang}/cars/{firestoreId}` | Forwards to the full URL above (for links shared from the admin app) |
| `/{lang}/used-cars/{brand}` | Brand landing page, e.g. `/hi/used-cars/maruti-suzuki` |
| `/{lang}/sell`, `/{lang}/contact` | Sell your car, contact & timings |
| `/sitemap.xml`, `/robots.txt`, `404.html` | Generated at build time |

* **Text:** [src/lib/i18n/dictionaries.ts](src/lib/i18n/dictionaries.ts).
* **Business details** (address, phones, hours, listings, map pin): [src/lib/site.ts](src/lib/site.ts).
* **Cloudflare files:** [wrangler.jsonc](wrangler.jsonc) (serve `out/`), `public/_redirects` and `public/_headers`.

## SEO built in

* Separate Hindi and English URLs with `hreflang`, canonical URLs, and titles and descriptions written for local searches.
* Structured data:
  * `AutoDealer` on every page: address, opening hours, services, founder, JustDial link;
  * `Car` + `Offer` on each car;
  * `BreadcrumbList`, `ItemList`, `FAQPage`.
* A sitemap with image entries. Sold cars and empty brand pages are `noindex`.

## Development

```sh
npm install
cp .env.example .env.local     # set USE_SAMPLE_CARS=true to preview with example cars
npm run dev                    # http://localhost:3000/hi
npm run build                  # writes the static site to out/
```
