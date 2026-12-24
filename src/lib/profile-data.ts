import { decodeFields, firestoreGet, isDocumentNotFound, once, type FsDocument } from "@/lib/firestore";
import { EMPTY_PROFILE, parseProfile, profileFromFixture, type SiteProfile } from "@/lib/profile";

/**
 * The owner section and yard photos the admin app saved (settings/profile), read at build
 * time like the cars. Missing document = built-in text and photos. Any other failure fails
 * the build, so the previous good version of the site stays online.
 * PROFILE (fixture name or JSON) overrides it for tests and local previews.
 */
export const getProfile = once(async (): Promise<SiteProfile> => {
  if (process.env.PROFILE) return profileFromFixture(process.env.PROFILE);
  if (process.env.USE_SAMPLE_CARS) return EMPTY_PROFILE; // local previews don't touch the real database
  const { status, json } = await firestoreGet("settings/profile");
  if (isDocumentNotFound(status, json)) return EMPTY_PROFILE;
  // Firestore rules without the settings/profile block (not deployed yet): nothing private
  // lives here, so show the built-in text instead of blocking every car update.
  if (status === 403) {
    console.warn("settings/profile: not readable (deploy firestore.rules from the admin app repo); using built-in owner text");
    return EMPTY_PROFILE;
  }
  if (status !== 200) throw new Error(`Firestore settings/profile: HTTP ${status} ${JSON.stringify(json)}`);
  return parseProfile(decodeFields((json as FsDocument).fields ?? {}));
});
