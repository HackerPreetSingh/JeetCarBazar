import { business } from "@/lib/site";

/**
 * Car video URLs. The transformations are fixed on purpose: every distinct
 * Cloudinary transformation costs credits on the free plan, and the admin app
 * already generates exactly these two, so the website re-uses them.
 * Public IDs have no extension ("cars/<carId>/v1734912345678123").
 */
const VIDEO_TRANSFORM = "c_limit,w_1280,h_1280,q_auto";
// f_jpg is required: on this Cloudinary account a ".jpg" URL for a video still returns
// the MP4 (≈1.6 MB) unless the format is forced, so the poster would be black and
// every page view would download the whole video. With f_jpg it's a ~46 KB JPEG.
// The admin app must use this exact string too, so both share one derived asset.
const POSTER_TRANSFORM = "f_jpg,c_fill,w_960,h_540,q_auto";

const base = () => `https://res.cloudinary.com/${business.cloudinaryCloudName}/video/upload`;

export function videoUrl(publicId: string) {
  return `${base()}/${VIDEO_TRANSFORM}/${publicId}.mp4`;
}

export function videoPosterUrl(publicId: string) {
  return `${base()}/${POSTER_TRANSFORM}/${publicId}.jpg`;
}
