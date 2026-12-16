// Refresh the pinned package sizes from the exact GitHub draft or release.
// Use --check to verify the committed manifest without writing files.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const file = new URL("../src/lib/release.json", import.meta.url);
const manifest = JSON.parse(readFileSync(file, "utf8"));
assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
const tag = `v${manifest.version}`;
const repo = "Mohammedorax/OraxRecordly";
const release = JSON.parse(execFileSync("gh", [
  "release", "view", tag, "--repo", repo, "--json", "tagName,assets,isDraft,isPrerelease,publishedAt",
], { encoding: "utf8" }));
assert.equal(release.tagName, tag);
assert(!release.isPrerelease, "Refusing a prerelease");
const bytes = {};
for (const name of Object.keys(manifest.bytes)) {
  const matches = release.assets.filter(asset => asset.name === name);
  assert.equal(matches.length, 1, `Missing or duplicate package: ${name}`);
  const [asset] = matches;
  assert.equal(asset.state, "uploaded", name);
  assert(Number.isSafeInteger(asset.size) && asset.size > 0, name);
  if (!release.isDraft) {
    assert.equal(asset.url, `https://github.com/${repo}/releases/download/${tag}/${name}`);
  }
  bytes[name] = asset.size;
}
const publishedDate = release.isDraft ? undefined : new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Aden", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date(release.publishedAt)).replaceAll("-", ".");
if (process.argv.includes("--check")) {
  assert.deepEqual(bytes, manifest.bytes, "Release sizes changed, run node scripts/sync-release.mjs");
  if (publishedDate) assert.equal(manifest.publishedDate, publishedDate, "Check the publication date");
} else {
  writeFileSync(file, JSON.stringify({ version: manifest.version, publishedDate, bytes }, null, 2) + "\n");
}
console.log(`${tag} (${release.isDraft ? "draft" : "published"}): verified ${Object.keys(bytes).length} packages`);
