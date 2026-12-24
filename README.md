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
| `/{lang}` | Home: hero with 30+ years / 50,000+ cars, services, latest cars, brands, owner, FAQ, map |
| `/{lang}/cars` | All cars in stock with search, filters and sorting |
| `/{lang}/cars/{year-title-id}` | One car: gallery, specs, WhatsApp/call, similar cars |
| `/{lang}/cars/{firestoreId}` | Forwards to the full URL above (for links shared from the admin app) |
| `/{lang}/used-cars/{brand}` | Brand landing page, e.g. `/hi/used-cars/maruti-suzuki` |
| `/{lang}/sell`, `/{lang}/contact` | Sell your car, contact & timings |
| `/sitemap.xml`, `/robots.txt`, `404.html` | Generated at build time |

* **Text:** [src/lib/i18n/dictionaries.ts](src/lib/i18n/dictionaries.ts).
* **Business details** (address, phones, hours, listings, map pin): [src/lib/site.ts](src/lib/site.ts).
* **Cloudflare files:** [wrangler.jsonc](wrangler.jsonc) (serve `out/`), `public/_redirects` and `public/_headers`.

## Display settings (set by the owner in the admin app)

The admin app saves `settings/website` in Firestore: `{ show: { price, km, fuel, transmission, owners, insurance, fuelEconomy, color, bodyType, highlights, soldCars } }`. Each build reads it alongside `cars` ([src/lib/settings.ts](src/lib/settings.ts)):

* A field is hidden **only** when its value is exactly `false`. A missing document, `show` map or key means "show".
* Hidden values are removed from the car data right after reading, so they never reach pages, JSON-LD, meta/OG tags or the client payload.
  * `price=false` shows "Call for price" / "कीमत के लिए कॉल करें" with tap-to-call, and removes the budget filters and price sort.
  * `soldCars=false` drops sold cars entirely: no pages, no sitemap entries, and their old URLs 302 to the cars list.
* The car name, year and photos are always shown.
* If the read fails for any reason other than "document not found", the build fails and the last good deploy stays live.

**Car videos.** `cars/{id}.videos` holds Cloudinary video public IDs (usually one per car). The car page shows a player after the photos (`preload="none"`, so nothing downloads until play is tapped; it hides itself if the video fails). Cards get a "▶ Video" badge, and the page gets a `VideoObject` in its JSON-LD. `show.videos=false` removes all three. The URLs are fixed in [src/lib/cars/video.ts](src/lib/cars/video.ts):
* video `c_limit,w_1280,h_1280,q_auto/<id>.mp4`;
* poster `f_jpg,c_fill,w_960,h_540,q_auto/<id>.jpg`. `f_jpg` is needed: without it this Cloudinary account returns the MP4 for the poster. The admin app should use the same strings.

## Owner section and yard photos (set by the owner in the admin app)

The admin app (Settings → "Owner on the website" / "Yard photos on the website") saves `settings/profile` in Firestore. Each build reads it ([src/lib/profile.ts](src/lib/profile.ts), [src/lib/profile-data.ts](src/lib/profile-data.ts)):

```
owner: { en: { role, text, text2, facts[] }, hi: { … }, photo?, photo2? }
yard:  [Cloudinary public IDs]   // in display order
```

* A value is used only when it is a non-empty string or list. Anything missing falls back to the built-in text in `dictionaries.ts` (`home.owner*`) and the photos in `public/about/`. With no document at all, the page looks exactly like before.
* The owner's **name** is not editable. It is part of the business details (footer, contact page, JSON-LD) and stays in `site.ts` / `dictionaries.ts`.
* Photos are only accepted under `site/owner/` and `site/yard/`. Every website photo uses one Cloudinary string, `f_auto,q_auto,c_limit,w_1200,h_1200` (one cached derivative per photo); CSS does the cropping.
* `yard` non-empty → the "Our yard" / "हमारा यार्ड" section appears (max 24 photos). Empty → `business.gallery` in `site.ts`, which is empty, so the section is hidden.
* Unlike display settings, a 403 (Firestore rules without the `settings/profile` block) falls back to the built-in text, because nothing private is in it. Other errors fail the build.
* Unused owner/yard photos are deleted from Cloudinary by the admin app's Worker (`worker/cloudinary-signer`, `site/` prefix).

Tests: `npm test` (unit tests for parsing, redaction and the profile) and `npm run test:build` (builds with sample cars under the `missing`, `price-false` + `PROFILE=sample` and `all-false` fixtures and checks every output file). To preview locally, use `USE_SAMPLE_CARS=true DISPLAY_SETTINGS=price-false PROFILE=sample npm run dev`.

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
