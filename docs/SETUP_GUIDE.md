# Setup guide – going live for free

Everything below is free and needs no credit card.

| Piece | Service | Free limit (more than enough) |
|---|---|---|
| Website hosting | Cloudflare Workers (static assets) | Unlimited visitors for static files, free builds, business use allowed |
| Car data | Firebase Firestore (Spark plan) | 50,000 reads a day; the site reads once per build |
| Photos | Cloudinary (free plan) | 25 credits a month ≈ 25 GB of storage + bandwidth |
| Daily safety rebuild | GitHub Actions | 2,000 minutes a month; this uses about 1 |
| Listing on Google Maps | Google Business Profile | Free |

---

## 1. Put the website on Cloudflare (Workers, static assets)

The project already exists, in the business owner's Cloudflare account: Worker **jeet** → **https://jeet.car-bazar.workers.dev**. The repo has a [wrangler.jsonc](../wrangler.jsonc) that tells Cloudflare to serve the static `out/` folder. No server code runs, so every visit is free.

1. Push the new code to `main` on GitHub (the `redesign-v2` work).
2. In Cloudflare, open **Workers & Pages → jeet → Settings → Build** and check:
   - Git repository: `HackerPreetSingh/JeetCarBazar`, branch `main`
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - Root directory: `/` (empty)
3. Still under **Settings → Build**, find **Variables and secrets** (the *build* variables, not the runtime "Variables and Secrets" further up). Add:
   - `NODE_VERSION` = `22`
   - `NEXT_PUBLIC_SITE_URL` = `https://jeet.car-bazar.workers.dev` (optional: this is already the default in the code)

   The site reads these while it is being **built**. Runtime variables can't be seen at that moment.
4. Remove those two variables from the runtime **Settings → Variables and Secrets** section if you added them there. They do nothing at runtime.
5. Go to **Deployments** → trigger a new build (or just push again). It takes about 2 minutes.
6. Create the rebuild link for the admin app: **Settings → Build → Deploy Hooks → Create**, name `admin-app`, branch `main`. Copy the URL. Then:
   - give it to the admin app (`--dart-define=WEBSITE_DEPLOY_HOOK=<url>`, see [ADMIN_APP_PROMPT.md](ADMIN_APP_PROMPT.md));
   - add it on GitHub under **repo → Settings → Secrets and variables → Actions → New secret**, name `CLOUDFLARE_DEPLOY_HOOK`. The daily rebuild in [.github/workflows/rebuild.yml](../.github/workflows/rebuild.yml) uses it.
7. **Delete the old Vercel project** (Vercel → project → Settings → Delete). Two copies of the same site on different addresses confuse Google.

From now on, every push to `main` and every save in the admin app rebuilds the site automatically.

> **Changing the address.** It is `<worker name>.<account subdomain>.workers.dev`. The account subdomain (`car-bazar`) is managed on the **Workers & Pages** overview page (Domains tab). If the Worker name or the subdomain ever changes, update `name` in [wrangler.jsonc](../wrangler.jsonc) (it must match the Worker name), `SITE_URL` in `src/lib/site.ts`, and `NEXT_PUBLIC_SITE_URL`, then rebuild.
>
> **A custom domain later?** A free address ranks fine for local searches, because the Google Business Profile matters much more. If you ever buy `jeetcarbazar.in` (about ₹500–800 a year), connect it under **Settings → Domains & Routes** and change `NEXT_PUBLIC_SITE_URL`.

---

## 2. Google Business Profile (the most important step for "used cars Bareilly")

JustDial is useful, and it is already linked from the website. But it is a separate directory. Google Maps and the map box at the top of Google results come **only** from a Google Business Profile.

### First, check whether one already exists
Search **"Jeet Car Bazar Bareilly"** in the Google Maps app.
- If it appears, open it and tap **"Own this business?" / "Claim this business"**, then continue at *Verify* below.
- If it doesn't appear, create one:

### Create it
1. On your father's phone, signed in with **his** Gmail (the business should belong to him), open <https://business.google.com> → **Manage now**.
2. **Business name:** `Jeet Car Bazar`, exactly like this. Don't add words like "Best used cars Bareilly": Google suspends profiles that stuff keywords into the name.
3. **Category:** `Used car dealer`.
4. **Do you want to add a location customers can visit?** Yes. Use the address exactly as on the website:
   `Near Chandralok Hospital, Satellite Bus Stand, Pilibhit Bypass Road, Bareilly, Uttar Pradesh 243006`
   Then drag the pin onto the exact shop entrance.
5. **Do you also serve customers outside this location?** Optional. Add *Bareilly*.
6. **Phone:** `093589 65000`. **Website:** `https://jeet.car-bazar.workers.dev`
7. **Verify.** Google decides the method. It is usually a **short video**, recorded in one go:
   - start outside with the **signboard** and the road visible;
   - walk into the yard and show the cars;
   - show proof that he runs it, e.g. unlocking the office, the visiting card or business papers.

   Sometimes it's a phone call/SMS or a postcard by post instead. Approval can take a few days.

### Fill it in (straight after verifying)
- **Hours:** Sunday–Friday 10:00 AM – 8:00 PM, Saturday 10:00 AM – 4:00 PM.
- **Description** (paste this, max 750 characters):
  > Jeet Car Bazar is a trusted used car dealer on Pilibhit Bypass Road, Bareilly, run by Manjeet Singh for more than 30 years, with over 50,000 cars sold. We buy and sell old and new cars of all brands – Maruti Suzuki, Hyundai, Tata, Mahindra, Honda, Toyota and more – on commission basis. Complete help from start to finish: RC transfer, insurance and car finance (authorised by Mahindra Finance). Visit us near Chandralok Hospital, Satellite Bus Stand, or call / WhatsApp 93589 65000. जीत कार बाज़ार – बरेली में पुरानी कार खरीदें और बेचें, RC ट्रांसफर, बीमा और फाइनेंस में पूरी मदद।
- **Photos** (more photos = more clicks):
  - the signboard / front of the shop;
  - the yard with cars;
  - your father, and your father with a customer at a handover;
  - the logo (`public/icon.svg`) and a cover photo.
- **Updates:** once a week, post a new arrival with a photo and price. It keeps the profile active.
- **Reviews:** this matters most. In the profile, tap **Ask for reviews** and send the link on WhatsApp to every happy buyer and seller. Reply to every review, good or bad.

When it's live, send me the profile's **Share** link. It goes into `googleMapsUrl` in [src/lib/site.ts](../src/lib/site.ts).

---

## 3. Send the shop's exact location

**On a phone (standing at the shop is easiest):**
1. Open Google Maps and zoom in fully on the shop.
2. **Press and hold** on the exact spot until a red pin drops.
3. The coordinates appear at the top in the search box, e.g. `28.39123, 79.43210`. Tap them to copy and send them to me.

**On a computer:** right-click the shop on <https://maps.google.com>. The first line of the menu is the coordinates; click it to copy.

They go into `geo` in [src/lib/site.ts](../src/lib/site.ts). The map on the website then points at the exact gate instead of the general road.

---

## 4. Google Search Console (tells Google the site exists)

1. Go to <https://search.google.com/search-console> → **Add property → URL prefix** → `https://jeet.car-bazar.workers.dev/`
2. Choose **HTML tag**. Copy only the `content="…"` value.
3. In Cloudflare: **jeet → Settings → Build → Variables and secrets** → add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` = that value → start a new build.
4. Back in Search Console, click **Verify**.
5. Open **Sitemaps** → submit `sitemap.xml`.
6. Optional: use **URL inspection → Request indexing** on `/hi` and `/en` to speed things up.

Rankings usually start moving 2–8 weeks after this, faster with a verified Business Profile and a few reviews.

---

## 5. Keep the same details everywhere

Google trusts a business more when its **name, address and phone** match on every site. Check the **JustDial** listing, and any Facebook, Instagram, IndiaMART or OLX profiles, so they use:

- **Jeet Car Bazar**
- Near Chandralok Hospital, Satellite Bus Stand, Pilibhit Bypass Road, Bareilly 243006
- 93589 65000

Add the website link on each one. Send me any Facebook or Instagram page links: they go into `listings` in `site.ts` and get linked from the site.
