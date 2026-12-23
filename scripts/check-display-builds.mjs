// Builds the site with sample cars under each display-settings fixture and checks
// that hidden data is absent from every page, JSON-LD block and client payload.
// Run with: npm run test:build   (takes about a minute; does not touch the real database)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
const SOLD = "2016-hyundai-i20-asta-sample9"; // the sold car in src/lib/cars/sample.ts
let failures = 0;

function build(fixture) {
  console.log(`\n▶ building with DISPLAY_SETTINGS=${fixture}`);
  execFileSync("npx", ["next", "build"], {
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, USE_SAMPLE_CARS: "true", DISPLAY_SETTINGS: fixture },
  });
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

// 2. price=false
build("price-false");
absentEverywhere("no rupee amount anywhere (pages, JSON-LD, payload)", /₹\s?\d/);
absentEverywhere("no price value in data or JSON-LD", /"price":\s?\d/);
check("cards and detail page say “Call for price”", /Call for price/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("Hindi says “कीमत के लिए कॉल करें”", /कीमत के लिए कॉल करें/.test(read(`hi/cars/2019-maruti-swift-vxi-sample1.html`)));
check("no price sort or budget filter", !/Price: low to high|Under ₹3 Lakh/.test(read("en/cars.html")));
check("no budget tiles; car-type tiles kept", !/Cars by budget/.test(read("en.html")) && /Cars by type/.test(read("en.html")));
check("price FAQ removed", !/Are the prices on the website fixed/.test(read("en.html")));
check("page title has no price", /<title>2019 Maruti Swift VXI for Sale in Bareilly<\/title>/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));
check("km still shown", /42,000 km/.test(read(`en/cars/2019-maruti-swift-vxi-sample1.html`)));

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

console.log(failures ? `\n✗ ${failures} check(s) failed` : "\n✓ all display-settings build checks passed");
process.exit(failures ? 1 : 0);
