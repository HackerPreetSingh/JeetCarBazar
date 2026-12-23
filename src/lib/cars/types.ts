export type CarStatus = "available" | "booked" | "sold";

/** A car listing as the website uses it, cleaned up from the raw Firestore document. */
export interface Car {
  id: string;
  /** URL part, e.g. "2018-maruti-swift-vxi-Ab12Cd34" */
  slug: string;
  /** Display title without year, e.g. "Maruti Swift VXI" */
  title: string;
  brandKey: string | null;
  variant: string | null;
  year: number | null;
  kmDriven: number | null;
  owners: number | null;
  /** Normalised key (petrol, diesel, cng, petrol-cng, electric…) or the raw text if unknown. */
  fuel: string | null;
  /** "manual" | "automatic" or the raw text if unknown. */
  transmission: string | null;
  /** Fuel economy as typed in the admin app, e.g. "18 kmpl" */
  mileage: string | null;
  price: number | null;
  insuranceUpto: string | null;
  color: string | null;
  /** hatchback | sedan | suv | muv – from the admin app, or guessed from the model name. */
  bodyType: "hatchback" | "sedan" | "suv" | "muv" | null;
  description: string[];
  descriptionHi: string[];
  images: string[];
  /** Cloudinary *video* public IDs, e.g. "cars/<carId>/v1734912345678123". Usually 0 or 1. */
  videos: string[];
  status: CarStatus;
  featured: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}
