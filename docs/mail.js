// Mail links: keep the native mailto (opens the mail app) and also copy the address with a toast,
// because on many PCs no mail app is set up and mailto then does nothing.
// Motion matches the Figma prototype "메일 토스트": fade in + 8px rise 200ms ease-out, 4s, fade out 200ms ease-in.

export const TOAST_MOTION = { enter: 200, hold: 4000, exit: 200, rise: 8 };

/**
 * @param {unknown} href
 * @returns {string | null}
 */
export function mailAddress(href) {
  if (typeof href !== "string" || !href.startsWith("mailto:")) return null;
  let addr;
  try {
    addr = decodeURIComponent(href.slice("mailto:".length).split("?")[0] ?? "");
  } catch {
    return null;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr) ? addr : null;
}

/** @param {string} text */
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.warn("clipboard write failed; the toast shows the address instead", err);
    return false;
  }
}

function wire() {
  const toast = document.querySelector("[data-toast]");
  const title = toast?.querySelector("[data-toast-title]");
  const body = toast?.querySelector("[data-toast-body]");
  if (!(toast instanceof HTMLElement) || !title || !body) return;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  /** @param {string} heading @param {string} detail */
  const show = (heading, detail) => {
    clearTimeout(timer);
    title.textContent = heading;
    body.textContent = detail;
    toast.hidden = false;
    void toast.offsetWidth; // start the enter transition from the hidden state
    toast.classList.add("is-in");
    timer = setTimeout(() => {
      toast.classList.remove("is-in");
      timer = setTimeout(() => {
        toast.hidden = true;
      }, TOAST_MOTION.exit);
    }, TOAST_MOTION.enter + TOAST_MOTION.hold);
  };

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="mailto:"]') : null;
    const addr = link ? mailAddress(link.getAttribute("href")) : null;
    if (!addr) return;
    // No preventDefault: the mail app still opens where one is set up.
    void copy(addr).then((ok) =>
      ok
        ? show("메일 주소를 복사했어요", "메일 앱이 열리지 않으면 붙여 넣어 보내 주세요.")
        : show(addr, "메일 앱이 열리지 않으면 이 주소로 보내 주세요."),
    );
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();
}
