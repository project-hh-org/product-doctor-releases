// Cookie-free visit and download-click counting with GoatCounter (no cookies, no personal data).
// Off until GOATCOUNTER_CODE is set: with an empty code nothing is loaded and nothing is sent.
// Download buttons carry data-goatcounter-click, which count.js turns into click events.

/** The site code from https://<code>.goatcounter.com. Empty = analytics off. */
export const GOATCOUNTER_CODE = "project-hh";

/**
 * @param {string} code
 * @returns {string | null} the /count endpoint, or null when the code is empty or malformed
 */
export function goatcounterEndpoint(code) {
  if (!/^[a-z0-9-]{2,50}$/.test(code)) return null;
  return `https://${code}.goatcounter.com/count`;
}

if (typeof document !== "undefined") {
  const endpoint = goatcounterEndpoint(GOATCOUNTER_CODE);
  if (endpoint) {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.dataset.goatcounter = endpoint;
    document.head.append(script);
  }
}
