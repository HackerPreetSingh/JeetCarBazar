import type { BodyType } from "@/lib/cars/brands";

/**
 * Temporary stock photos (public/stock, see CREDITS.md). Used only for decoration and
 * for the local sample cars, never as photos of a real listing.
 * Replace them with real shop/yard photos when available.
 */
export const STOCK = {
  hero: ["/stock/suv-creta.jpg", "/stock/muv-innova.jpg", "/stock/hatchback-swift.jpg"],
  sellBanner: "/stock/lot-aerial.jpg",
  lot: "/stock/lot-row.jpg",
  body: {
    hatchback: "/stock/hatchback-swift.jpg",
    sedan: "/stock/sedan-verna.jpg",
    suv: "/stock/suv-thar.jpg",
    muv: "/stock/muv-innova.jpg",
  } satisfies Record<BodyType, string>,
};
