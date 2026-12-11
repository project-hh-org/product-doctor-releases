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

/**
 * Decides which state the page shows from the "latest release" API answer.
 * GitHub answers 404 while the repo has no release yet; that is the pre-release state.
 * Anything else that fails keeps the page as it is, because the release page link still works.
 * @param {number} status
 * @param {unknown} body
 * @returns {{ state: "released", url: string, version: string } | { state: "pre-release" } | { state: "unknown" }}
 */
export function classifyRelease(status, body) {
  if (status === 404) return { state: "pre-release" };
  if (status < 200 || status >= 300) return { state: "unknown" };
  const picked = pickDmg(body);
  return picked ? { state: "released", ...picked } : { state: "unknown" };
}

/** Figma v4 "출시 전": every download button becomes a "곧 출시" button and release-only text swaps. */
function showPreRelease() {
  document.documentElement.dataset.release = "pre";
  for (const a of document.querySelectorAll("[data-download]")) {
    a.removeAttribute("href");
    a.setAttribute("aria-disabled", "true");
    a.classList.remove("btn--primary");
    a.classList.add("btn--soon");
    a.textContent = a.getAttribute("data-soon-label") ?? "곧 출시돼요";
  }
  for (const el of document.querySelectorAll("[data-prerelease-text]")) {
    el.textContent = el.getAttribute("data-prerelease-text") ?? "";
  }
}

async function wireDownloads() {
  /** @type {ReturnType<typeof classifyRelease>} */
  let result = { state: "unknown" };
  try {
    const res = await fetch(LATEST_RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(6000),
    });
    result = classifyRelease(res.status, await res.json().catch(() => null));
  } catch (err) {
    console.warn("latest release lookup failed; download buttons keep the release page link", err);
  }
  if (result.state === "pre-release") {
    showPreRelease();
    return;
  }
  if (result.state !== "released") return;
  for (const a of document.querySelectorAll("[data-download]")) a.setAttribute("href", result.url);
  if (result.version) {
    for (const el of document.querySelectorAll("[data-version]")) el.textContent = result.version;
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wireDownloads);
  else void wireDownloads();
}
