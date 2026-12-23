import { request } from "node:https";

/**
 * Minimal Firestore REST reader used at build time. It uses Node's https module
 * instead of fetch() on purpose: Next.js caches fetch() responses in .next/cache,
 * and a restored build cache would otherwise publish old cars or old settings.
 * Reads need no credentials: Firestore rules make `cars` and `settings/website`
 * publicly readable (and keep `cars_private` locked).
 */
export const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "jeet-car-bazar-admin";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

export type FsValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FsValue[] };
  mapValue?: { fields?: Record<string, FsValue> };
  referenceValue?: string;
};

export type FsDocument = { name: string; fields?: Record<string, FsValue>; createTime?: string; updateTime?: string };

function decode(v: FsValue): unknown {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return Number(v.integerValue);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.timestampValue !== undefined) return v.timestampValue;
  if (v.arrayValue !== undefined) return (v.arrayValue.values ?? []).map(decode);
  if (v.mapValue !== undefined) return decodeFields(v.mapValue.fields ?? {});
  if (v.referenceValue !== undefined) return v.referenceValue;
  return null;
}

export function decodeFields(fields: Record<string, FsValue>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, decode(v)]));
}

/** GET a Firestore REST path (relative to /documents). Never throws on HTTP errors – callers decide. */
export function firestoreGet(path: string, params?: URLSearchParams): Promise<{ status: number; json: unknown }> {
  const url = `${BASE}/${path}${params ? `?${params}` : ""}`;
  return new Promise((resolve, reject) => {
    const req = request(url, { method: "GET", headers: { accept: "application/json" }, timeout: 20_000 }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode ?? 0, json: body ? JSON.parse(body) : null });
        } catch {
          reject(new Error(`Firestore ${path}: invalid JSON (HTTP ${res.statusCode})`));
        }
      });
    });
    req.on("timeout", () => req.destroy(new Error(`Firestore ${path}: timed out`)));
    req.on("error", reject);
    req.end();
  });
}

/** True only for Firestore's "this document does not exist" answer. */
export function isDocumentNotFound(status: number, json: unknown) {
  const error = (json as { error?: { status?: string; message?: string } } | null)?.error;
  return status === 404 && error?.status === "NOT_FOUND" && /^Document "/.test(error.message ?? "");
}

/** Run once per build process. In `next dev` it re-reads every time so edits show up. */
export function once<T>(load: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null;
  return () => {
    if (process.env.NODE_ENV === "development") return load();
    promise ??= load();
    return promise;
  };
}
