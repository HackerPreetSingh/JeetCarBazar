import { business } from "@/lib/site";

const CLOUDINARY_UPLOAD = /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/;

/**
 * Builds an image URL at the requested size. Works with:
 *  - Cloudinary public IDs ("cars/abc123") – what the admin app stores today,
 *  - full Cloudinary URLs (resized on the fly),
 *  - any other full URL, e.g. Firebase Storage (used as-is).
 */
export function imageUrl(src: string, width: number, height?: number) {
  const t = ["f_auto", "q_auto", "c_fill", `w_${width}`, height ? `h_${height}` : null].filter(Boolean).join(",");
  const match = src.match(CLOUDINARY_UPLOAD);
  if (match) return `${match[1]}${t}/${match[2]}`;
  if (/^https?:\/\//.test(src) || src.startsWith("/")) return src;
  return `https://res.cloudinary.com/${business.cloudinaryCloudName}/image/upload/${t}/${src
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export function isResizable(src: string) {
  return CLOUDINARY_UPLOAD.test(src) || !/^https?:\/\/|^\//.test(src);
}
