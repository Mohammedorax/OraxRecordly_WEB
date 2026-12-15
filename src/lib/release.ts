import release from "./release.json";

export const publishedDate = "publishedDate" in release && typeof release.publishedDate === "string"
  ? release.publishedDate
  : undefined;
export const VERSION = release.version;
export const TAG = `v${VERSION}`;
export const RELEASES = "https://github.com/Mohammedorax/OraxRecordly/releases";
export const DOWNLOADS = `${RELEASES}/download/${TAG}`;
export type Asset = keyof typeof release.bytes;

export function packageSize(asset: Asset) {
  return `${(release.bytes[asset] / 1_000_000).toFixed(1)} MB`;
}
