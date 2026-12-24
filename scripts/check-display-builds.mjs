// Builds the site with sample cars under each display-settings fixture and checks
// that hidden data is absent from every page, JSON-LD block and client payload.
// Also checks the owner section / yard photos from settings/profile (PROFILE fixture).
// Run with: npm run test:build   (takes about a minute; does not touch the real database)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const SOLD = "2016-hyundai-i20-asta-sample9"; // the sold car in src/lib/cars/sample.ts
const WITH_VIDEO = "en/cars/2017-hyundai-creta-sx-1-6-crdi-sample2.html"; // sample car with videos: ["samples/cld-sample-video"]
const NO_VIDEO = "en/cars/2019-maruti-swift-vxi-sample1.html";
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ka58qdex";
const MP4 = `https://res.cloudinary.com/${CLOUD}/video/upload/c_limit,w_1280,h_1280,q_auto/samples/cld-sample-video.mp4`;
const POSTER = `https://res.cloudinary.com/${CLOUD}/video/upload/f_jpg,c_fill,w_960,h_540,q_auto/samples/cld-sample-video.jpg`;
const SITE_PHOTO = (id) => `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,c_limit,w_1200,h_1200/${id}`;
const videoObjects = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .flatMap((m) => [JSON.parse(m[1])].flat())
    .filter((o) => o["@type"] === "VideoObject");
let failures = 0;

function build(fixture, profile) {
  console.log(`\n▶ building with DISPLAY_SETTINGS=${fixture}${profile ? ` PROFILE=${profile}` : ""}`);
  const env = { ...process.env, USE_SAMPLE_CARS: "true", DISPLAY_SETTINGS: fixture };
  if (profile) env.PROFILE = profile;
  else delete env.PROFILE;
  execFileSync("npx", ["next", "build"], { stdio: ["ignore", "ignore", "inherit"], env });
}

function files(dir = OUT, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name !== "_next") files(p, acc);
    } else if (/\.(html|txt)$/.test(name) || name === "_redirects") acc.push(p);
  }
  return acc;
}

const read = (p) => readFileSync(join(OUT, p), "utf8");
const all = () => files().map((p) => [p, readFileSync(p, "utf8")]);

function check(label, ok) {
  console.log(`  ${ok ? "✓" : "✗"} ${label}`);
  if (!ok) failures++;
}
function absentEverywhere(label, pattern) {
  const hits = all().filter(([, text]) => pattern.test(text)).map(([p]) => p);
  check(`${label}${hits.length ? ` – found in ${hits.slice(0, 3).join(", ")}` : ""}`, hits.length === 0);
}

// 1. Settings document missing → today's behaviour
build("missing");
check("car pages show prices", /₹\d/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("home has budget tiles and car-type tiles", /Cars by budget/.test(read("en.html")) && /Cars by type/.test(read("en.html")));
check("price sort offered", /Price: low to high/.test(read("en/cars.html")));
check("sold car page is built", existsSync(join(OUT, `en/cars/${SOLD}.html`)));
check("“Recently sold” shown", /Recently sold/.test(read("en.html")));
{
  const html = read(WITH_VIDEO);
  const tag = html.match(/<video[^>]*>/)?.[0] ?? "";
  check("car with video: <video controls playsinline preload=none poster=…>", /controls/.test(tag) && /playsinline/i.test(tag) && /preload="none"/.test(tag) && tag.includes(`poster="${POSTER}"`), tag.slice(0, 200));
  check("car with video: exact mp4 source", html.includes(`<source src="${MP4}" type="video/mp4"`));
  check("car with video: never autoplays", !/autoplay/i.test(tag));
  const [vo] = videoObjects(html);
  check("car with video: VideoObject JSON-LD", !!vo && vo.name === "2017 Hyundai Creta SX 1.6 CRDi" && vo.contentUrl === MP4 && vo.thumbnailUrl === POSTER && !!vo.uploadDate, JSON.stringify(vo ?? {}).slice(0, 160));
  check("car with video: ▶ Video badge on its card", (read("en/cars.html").match(/▶ Video/g) ?? []).length === 1);
  const plain = read(NO_VIDEO);
  check("car without video: no player, no VideoObject", !/<video/.test(plain) && videoObjects(plain).length === 0);
}
{
  // No settings/profile → built-in owner text and photos, no yard section.
  const en = read("en.html");
  check("owner: built-in photos", en.includes('src="/about/manjeet-singh.jpg"') && en.includes('src="/about/manjeet-singh-2.jpg"'));
  check("owner: built-in text", /over 50,000 cars have changed hands/.test(en) && /He looks after every deal personally/.test(en));
  check("no “Our yard” without photos", !/Our yard/.test(en));
  check("50,000+ cars sold, never 5,000", /50,000\+/.test(en) && !/(^|[^0-9])5,000/.test(en) && !/(^|[^0-9])5,000/.test(read("hi.html")));
}

// 2. price=false (+ an owner profile saved from the app)
build("price-false", "sample");
{
  const en = read("en.html");
  const hi = read("hi.html");
  check("owner: app photos (one Cloudinary string), no built-in ones", en.includes(SITE_PHOTO("site/owner/sample1")) && en.includes(SITE_PHOTO("site/owner/sample2")) && !en.includes("/about/manjeet-singh"));
  check("owner: saved English role, paragraph and points", /Founder, Jeet Car Bazar/.test(en) && /Sample paragraph one\./.test(en) && /Sample fact A/.test(en));
  check("owner: unsaved fields keep the built-in text", /He looks after every deal personally/.test(en) && !/over 50,000 cars have changed hands/.test(en));
  check("owner: Hindi role saved, Hindi paragraphs built-in", /संस्थापक, जीत कार बाज़ार/.test(hi) && /मनजीत सिंह 30 साल से ज़्यादा/.test(hi));
  check("owner: name unchanged", /Manjeet Singh/.test(en) && /मनजीत सिंह/.test(hi));
  check("“Our yard” with the 3 app photos in order", /Our yard/.test(en) && [1, 2, 3].every((n) => en.includes(SITE_PHOTO(`site/yard/sample${n}`))) && en.indexOf("site/yard/sample1") < en.indexOf("site/yard/sample3"));
  check("Hindi “हमारा यार्ड” too", /हमारा यार्ड/.test(hi) && hi.includes(SITE_PHOTO("site/yard/sample2")));
}
absentEverywhere("no rupee amount anywhere (pages, JSON-LD, payload)", /₹\s?\d/);
absentEverywhere("no price value in data or JSON-LD", /"price":\s?\d/);
check("cards and detail page say “Call for price”", /Call for price/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("Hindi says “कीमत के लिए कॉल करें”", /कीमत के लिए कॉल करें/.test(read(`hi/cars/2019-maruti-swift-vxi-sample1.html`)));
check("no price sort or budget filter", !/Price: low to high|Under ₹3 Lakh/.test(read("en/cars.html")));
check("no budget tiles; car-type tiles kept", !/Cars by budget/.test(read("en.html")) && /Cars by type/.test(read("en.html")));
check("price FAQ removed", !/Are the prices on the website fixed/.test(read("en.html")));
check("page title has no price", /<title>2019 Maruti Swift VXI for Sale in Bareilly<\/title>/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("km still shown", /42,000 km/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("video still shown when only price is hidden", /<video/.test(read(WITH_VIDEO)) && videoObjects(read(WITH_VIDEO)).length === 1);

// 3. everything false
build("all-false");
absentEverywhere("no rupee amount", /₹\s?\d/);
for (const field of ["price", "kmDriven", "owners"]) absentEverywhere(`no ${field} value`, new RegExp(`"${field}":\\s?\\d`));
for (const field of ["fuel", "transmission", "insuranceUpto", "mileage", "color", "bodyType"]) {
  // (react-icons writes "style":{"color":"$undefined"} – that's not car data)
  absentEverywhere(`no ${field} value`, new RegExp(`"${field}":\\s?"(?!\\$undefined)`));
}
absentEverywhere("no highlights", /"description(Hi)?":\s?\["/);
{
  const ldBlocks = all()
    .filter(([p]) => p.endsWith(".html"))
    .flatMap(([p, html]) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => [p, m[1]]));
  const hits = ldBlocks.filter(([, json]) => /mileageFromOdometer|fuelType|vehicleTransmission|numberOfPreviousOwners|"bodyType"|"color"|"price"/.test(json));
  check(`no hidden specs or price in JSON-LD (${ldBlocks.length} blocks)${hits.length ? ` – found in ${hits[0][0]}` : ""}`, hits.length === 0);
}
absentEverywhere("no km text", /\d km\b|\d किमी/);
check("sold car page not built", !existsSync(join(OUT, `en/cars/${SOLD}.html`)));
check("sold car URLs redirect to the listing", read("_redirects").includes(`/en/cars/${SOLD} /en/cars 302`));
check("sold car not in sitemap", !read("sitemap.xml").includes(SOLD));
check("“Recently sold” removed", !/Recently sold/.test(read("en.html")));
check("name, year and photo still shown", /2019 Maruti Swift VXI/.test(read("en.html")) && /\/stock\/hatchback-swift\.jpg/.test(read("en.html")));
check("no budget or car-type tiles", !/Cars by budget|Cars by type/.test(read("en.html")));
absentEverywhere("no video player, badge or video URL", /<video|▶ Video|▶ वीडियो|\/video\/upload\//);
absentEverywhere("no videos in client data", /"videos":\s?\["/);
check("no VideoObject", videoObjects(read(WITH_VIDEO)).length === 0);

console.log(failures ? `\n✗ ${failures} check(s) failed` : "\n✓ all display-settings build checks passed");
process.exit(failures ? 1 : 0);
