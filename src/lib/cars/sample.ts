import { normalizeCar } from "./normalize";

/**
 * Example listings for local development only. Turn on with USE_SAMPLE_CARS=true
 * in .env.local to preview the design without touching the real database.
 * They intentionally use the *current* admin-app field names. Photos are stock
 * placeholders from public/stock (the Alto has none, to show the no-photo state).
 * The Creta has a video: Cloudinary's default "samples/cld-sample-video" asset.
 */
export function sampleCars() {
  const day = 86_400_000;
  const now = Date.now();
  const raw = [
    { name: "Swift", model: "VXI", year: 2019, owner: "1st", mileage: 42000, average: "21 kmpl", demandPrice: "525000", fuelVersion: "Petrol", transmission: "Manual", insuranceUpto: "2026-08-14T00:00:00Z", description: ["Single owner, Bareilly registered", "Full service record", "New tyres"], images: ["/stock/hatchback-swift.jpg", "/stock/hatchback-swift-rear.jpg"], featured: true },
    { name: "Hyundai Creta", model: "SX 1.6 CRDi", year: 2017, owner: "2nd", mileage: 78000, average: "17 kmpl", demandPrice: "8,75,000", fuelVersion: "Diesel", transmission: "Manual", insuranceUpto: "2026-03-02T00:00:00Z", description: ["Sunroof", "Touchscreen with reverse camera"], images: ["/stock/suv-creta.jpg"], videos: ["samples/cld-sample-video"] },
    { name: "Tata Nexon", model: "XZ+ AMT", year: 2021, owner: "1st", mileage: 26000, average: "16 kmpl", demandPrice: "8.9 lakh", fuelVersion: "Petrol", transmission: "AMT", description: ["5-star safety rating", "Company warranty till 2026"], images: ["/stock/suv-thar.jpg"], status: "booked" },
    { name: "Wagon R", model: "LXI CNG", year: 2020, owner: "1st", mileage: 55000, average: "32 km/kg", demandPrice: "415000", fuelVersion: "Petrol + CNG", transmission: "Manual", description: ["Company fitted CNG"], images: ["/stock/hatchback-jazz.jpg"] },
    { name: "Mahindra Scorpio", model: "S11", year: 2016, owner: "2nd", mileage: 112000, demandPrice: "785000", fuelVersion: "Diesel", transmission: "Manual", description: ["7 seater", "Well maintained"], images: ["/stock/suv-thar.jpg", "/stock/lot-row.jpg"] },
    { name: "Honda City", model: "VX CVT", year: 2018, owner: "1st", mileage: 61000, demandPrice: "765000", fuelVersion: "Petrol", transmission: "Automatic", images: ["/stock/sedan-verna.jpg", "/stock/sedan-verna-rear.jpg"] },
    { name: "Alto 800", model: "LXI", year: 2015, owner: "3rd", mileage: 89000, demandPrice: "185000", fuelVersion: "Petrol", transmission: "Manual", images: [] },
    { name: "Toyota Innova Crysta", model: "2.4 GX", year: 2018, owner: "1st", mileage: 98000, demandPrice: "1525000", fuelVersion: "Diesel", transmission: "Manual", images: ["/stock/muv-innova.jpg"] },
    { name: "Hyundai i20", model: "Asta", year: 2016, owner: "2nd", mileage: 70000, demandPrice: "450000", fuelVersion: "Petrol", transmission: "Manual", images: ["/stock/hatchback-jazz.jpg"], status: "sold" },
  ];
  return raw.map((r, i) =>
    normalizeCar(`sample${i + 1}`, r, { createTime: new Date(now - i * 3 * day).toISOString() }),
  );
}
