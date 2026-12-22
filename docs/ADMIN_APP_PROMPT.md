# Prompt for the Jeet Car Bazar admin app (Flutter)

Copy everything below the line into the coding assistant working on the admin app repository.

---

You are working on the **Jeet Car Bazar admin app**, a Flutter app used by the owner of a small used-car dealership in Bareilly, India (Manjeet Singh) to add and manage the cars shown on the website. He is not technical and is more comfortable in **Hindi** than English. The app writes car data to **Firebase Firestore** (`cars` collection, project `jeet-car-bazar-admin`) and uploads photos to **Cloudinary** (cloud name `ka58qdex`).

The public website (Next.js) has just been rebuilt. It is a static site hosted free on Cloudflare (Workers static assets). Every time it is **built**, it reads the `cars` collection, so a separate SEO page exists for every car, in Hindi and English. The website only changes when it is rebuilt, which takes about 1–2 minutes. Please upgrade the admin app to match. First read the existing code and tell me what it does today. Then make the changes below in small, reviewable steps, explaining each one.

## 1. Data contract: `cars/{autoId}`

Always use Firestore **auto-generated document IDs**. Never use the registration number as the ID, because the ID appears in public website URLs.

| Field | Type | Required | Notes |
|---|---|---|---|
| `make` | string | yes | One of: `maruti-suzuki`, `hyundai`, `tata`, `mahindra`, `honda`, `toyota`, `kia`, `renault`, `nissan`, `ford`, `volkswagen`, `skoda`, `mg`, `chevrolet`, `fiat`, `datsun`, `jeep`, `bmw`, `mercedes-benz`, `audi`. Pick from a list; never free text. |
| `name` | string | yes | Model only, e.g. `Swift`, `Creta`, `Scorpio`. Suggest models for the chosen brand, but allow typing. |
| `variant` | string | no | e.g. `VXI`, `SX 1.6 CRDi` |
| `year` | int | yes | Model year, e.g. `2019` |
| `kmDriven` | int | yes | Odometer in km, e.g. `42000` |
| `fuel` | string | yes | One of `petrol`, `diesel`, `cng`, `petrol-cng`, `electric`, `hybrid`, `lpg` |
| `transmission` | string | yes | `manual` or `automatic` |
| `owners` | int | yes | 1, 2, 3… |
| `price` | int | yes | Asking price in rupees, e.g. `525000` (no commas, no "lakh") |
| `fuelEconomy` | string | no | e.g. `21 kmpl` |
| `insuranceUpto` | timestamp | no | |
| `color` | string | no | |
| `bodyType` | string | no | `hatchback`, `sedan`, `suv`, `muv`, `pickup`, `van` |
| `description` | array&lt;string&gt; | no | Short bullet points, any language |
| `descriptionHi` | array&lt;string&gt; | no | Optional Hindi bullet points, shown on the Hindi website |
| `images` | array&lt;string&gt; | yes (≥1) | Cloudinary **public IDs** in display order, e.g. `cars/AbC123xyz/1734870000123`. The **first one is the cover photo.** |
| `status` | string | yes | `available`, `booked` or `sold` |
| `featured` | bool | no | Pinned to the top of the website |
| `createdAt` | timestamp | yes | `FieldValue.serverTimestamp()` on create |
| `updatedAt` | timestamp | yes | `FieldValue.serverTimestamp()` on every write |
| `soldAt` | timestamp | no | Set when status becomes `sold` |

The website still understands the old field names (`model`, `mileage`, `average`, `demandPrice`, `fuelVersion`, `owner`), so old documents keep working. New and edited documents should use the fields above. Write a typed `Car` model with `toFirestore` / `fromFirestore` that reads both old and new names, and always writes the new ones.

### Private data goes in a separate collection

Anyone can read the `cars` collection, because the website needs that. So **`finalPrice`, `regNo` and seller details must not be stored on it.** Move them to `cars_private/{sameIdAsCar}`:

| Field | Type |
|---|---|
| `finalPrice` | int |
| `regNo` | string |
| `sellerName` | string |
| `sellerPhone` | string |
| `notes` | string |

Create and update both documents in a single batched write. If existing `cars` documents contain `finalPrice` or `regNo`, add a one-time "migrate" action that copies those fields to `cars_private` and deletes them from `cars`.

## 2. Security

Keep this simple: there are only **2 admins**, and the app is shared as a release APK (not on the Play Store). **No login screen, no OTP, no passwords.** The database still has to be protected, though: the website needs public *read* access, and without rules anyone who knows the project ID could edit or delete cars.

1. **Silent sign-in (Firebase Anonymous Auth).** On first launch the app calls `FirebaseAuth.instance.signInAnonymously()` with no UI. This gives each phone a permanent user ID (UID).
   - Add a small "Device ID" line on the settings screen, showing that UID with a copy button.
   - One-time setup for each admin phone: copy the Device ID, and in the Firebase console create a document `admins/{thatUid}` (any field, e.g. `name: "Papa"`).
   - Until that's done, the app shows a friendly "यह फ़ोन अभी जुड़ा नहीं है / This phone isn't approved yet – share the Device ID" message instead of failing silently.
   - Reinstalling the app or clearing its data creates a new UID, which then needs adding again. That's rare, and acceptable.
   - Enable "Anonymous" under Firebase console → Authentication → Sign-in method. It's free.
2. **Firestore rules.** Deploy the rules below, and check that the app works with them:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null
        && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    match /cars/{id} {
      allow read: if true;
      allow create, update: if isAdmin()
        && request.resource.data.status in ['available', 'booked', 'sold']
        && !('finalPrice' in request.resource.data)
        && !('regNo' in request.resource.data);
      allow delete: if isAdmin();
    }
    match /cars_private/{id} { allow read, write: if isAdmin(); }
    match /admins/{uid} { allow read: if request.auth != null && request.auth.uid == uid; }
  }
}
```

3. **Cloudinary.** An unsigned upload preset is fine for this small app. Lock it down in the Cloudinary console: folder `cars/`, image formats only, max 10 MB, plus an incoming transformation that limits images to 2000 px. Don't build a signing server.
4. Keep secrets out of the source. Pass them with `--dart-define` at build time.

## 3. Rebuild the website after changes

The website is rebuilt by calling a Cloudflare Workers Builds **deploy hook**:

```
POST <the deploy hook URL copied from Cloudflare → Workers & Pages → jeet → Settings → Build → Deploy Hooks>
(no body, no headers)
```

- Read the hook URL from `--dart-define=WEBSITE_DEPLOY_HOOK=...` and never commit it. Anyone with the URL can only trigger a rebuild, but keep it private anyway.
- Call it after a successful create, update, status change or delete. **Debounce:** if he edits several cars in a row, send at most one call every 2 minutes, plus a final call after the last change. Hooks are rate-limited (10 builds a minute), free build minutes are limited, and builds run one at a time.
- Fire and forget: log failures but don't show an error. A scheduled GitHub Action also rebuilds the site every morning.
- After saving, show a small note: "वेबसाइट 2 मिनट में अपडेट हो जाएगी / Website will update in about 2 minutes".

## 4. Photos

- Pick several photos at once from the gallery or camera. Show thumbnails that can be **dragged to reorder**, with a "cover photo" badge on the first one.
- **Compress on the phone before uploading** (e.g. `flutter_image_compress`): longest side 1600 px, JPEG quality around 80. Phone photos are 4–8 MB, and a compressed one is about 300 KB, which makes uploads much faster on mobile data.
- Upload in parallel with a per-photo progress bar and retry on failure. Save the car only after all uploads have finished.
- **One Cloudinary folder per car: `cars/{firestoreDocId}/`.** Create the Firestore document reference first (`FirebaseFirestore.instance.collection('cars').doc()` gives you the ID before anything is saved), upload the photos into that folder, then write the document. Then all of a car's photos sit together, and deleting a car means deleting one folder.
  - Upload parameters: `folder` / `asset_folder` = `cars/{docId}`, and a `public_id` that includes the folder (e.g. `cars/{docId}/{timestamp}`). Newer Cloudinary accounts use "dynamic folders", where `asset_folder` alone does not change the `public_id`.
- Store the `public_id` that Cloudinary **returns**, exactly as returned. Don't store the full URL: the website builds resized URLs itself.
- Removing a photo from a car removes it from `images` only. Don't try to delete it from Cloudinary inside the app: that needs the Cloudinary API secret, which must never be put in an app. Storage is not a concern on the free plan (thousands of compressed photos fit easily).
- Recommended photo order to show as a hint: front ¾, side, back, interior/dashboard, odometer, engine.

## 5. Owner-friendly UX (most important)

- **Hindi and English** inside the app, with Hindi as the default, a toggle in settings, and all labels translated. Use `flutter_localizations` + ARB files.
- Large text and large buttons, one column on phones, no hidden gestures.
- **Home screen**: tabs "उपलब्ध / Available", "बुक / Booked", "बिकी / Sold", with a count on each tab. Each row shows the cover photo, title, price and status.
- **One-tap status change** on each car: available → booked → sold. Ask for confirmation, and ask before deleting. **Prefer marking a car "sold" to deleting it.** The website keeps sold cars for "recently sold" social proof and hides them from search.
- **Add/Edit form**:
  - brand dropdown, then model with suggestions for that brand, then variant
  - numeric keyboards for year, km and price
  - the price field shows a live preview, "₹5.25 लाख / ₹5.25 Lakh"
  - dropdowns, not free text, for fuel, gearbox and owners
  - description as a list of short points with add/remove buttons
  - private section (final price, reg no, seller) clearly marked "सिर्फ़ आपके लिए / Only visible to you"
  - validation messages in Hindi
- **Share to WhatsApp** button on each car. It opens WhatsApp with a message and the car's website link, `https://jeet.car-bazar.workers.dev/hi/cars/<docId>`. The website answers a bare ID with a 301 redirect to the full SEO URL, so WhatsApp previews show the car. The link only works once the rebuild after saving that car has finished, so show the button for cars saved more than 2 minutes ago.
- Firestore offline persistence is on by default on Android. Keep it, but don't build extra sync UI.
- Pull to refresh, and empty states with a big "+ नई कार जोड़ें / Add car" button.

## 6. Deliverables

1. A short summary of the current app structure and what you changed.
2. The `Car` and `CarPrivate` models, the repository layer (Firestore + Cloudinary + debounced website-rebuild call), and screens.
3. The updated `firestore.rules`, plus instructions to deploy them (Firebase console → Firestore → Rules → paste → Publish, or `firebase deploy --only firestore:rules`), and to add each admin phone's Device ID to `admins`.
4. The migration action for old documents, if any exist.
5. A test checklist I can run by hand on a real phone:
   - add a car with 5 photos on mobile data
   - reorder the photos
   - mark it booked, then sold
   - confirm the website shows the change within about 2 minutes
   - confirm `finalPrice` is not readable without signing in
