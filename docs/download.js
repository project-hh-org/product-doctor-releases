// Points every download button at the newest .dmg in the public releases repo.
// The dmg name carries the version, so there is no fixed URL; on any failure the buttons keep
// their default href (the latest release page), which always works.

export const RELEASES_REPO = "project-hh-org/product-doctor-releases";
export const LATEST_RELEASE_PAGE = `https://github.com/${RELEASES_REPO}/releases/latest`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${RELEASES_REPO}/releases/latest`;

/**
 * Picks the dmg from a GitHub "latest release" API response.
 * @param {unknown} release
 * @returns {{ url: string, version: string } | null}
 */
export function pickDmg(release) {
  if (typeof release !== "object" || release === null) return null;
  const { tag_name: tag, assets } = /** @type {{ tag_name?: unknown, assets?: unknown }} */ (release);
  if (!Array.isArray(assets)) return null;
  const dmg = assets.find(
    (a) =>
      typeof a === "object" &&
      a !== null &&
      typeof a.name === "string" &&
      a.name.toLowerCase().endsWith(".dmg") &&
      typeof a.browser_download_url === "string" &&
      a.browser_download_url.startsWith("https://github.com/"),
  );
  if (!dmg) return null;
  const version = typeof tag === "string" && tag.length > 0 ? (tag.startsWith("v") ? tag : `v${tag}`) : "";
  return { url: dmg.browser_download_url, version };
}

async function wireDownloads() {
  let picked = null;
  try {
    const res = await fetch(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) picked = pickDmg(await res.json());
  } catch (err) {
    console.warn("latest release lookup failed; download buttons keep the release page link", err);
  }
  if (!picked) return;
  for (const a of document.querySelectorAll("[data-download]")) a.setAttribute("href", picked.url);
  if (picked.version) {
    for (const el of document.querySelectorAll("[data-version]")) el.textContent = picked.version;
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireDownloads);
  else void wireDownloads();
}
