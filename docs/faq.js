// FAQ accordion: animates open/close like the Figma prototype (Smart Animate, ease-out 300ms).
// Native <details> stays the source of truth, so the FAQ works without JS and with the keyboard.

export const FAQ_MOTION = { duration: 300, easing: "ease-out" };

/** @param {HTMLDetailsElement} details */
function wire(details) {
  const summary = details.querySelector("summary");
  if (!summary) return;
  /** @type {Animation | null} */
  let running = null;

  summary.addEventListener("click", (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    const closing = details.open && details.dataset.state !== "closing";
    const from = details.getBoundingClientRect().height;
    running?.cancel();

    let to;
    if (closing) {
      details.dataset.state = "closing";
      const style = getComputedStyle(details);
      to = summary.getBoundingClientRect().height + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    } else {
      details.dataset.state = "opening";
      details.open = true;
      to = details.getBoundingClientRect().height;
    }

    details.style.overflow = "hidden";
    running = details.animate({ height: [`${from}px`, `${to}px`] }, FAQ_MOTION);
    running.onfinish = () => {
      if (closing) details.open = false;
      details.style.overflow = "";
      delete details.dataset.state;
      running = null;
    };
    running.oncancel = () => {
      details.style.overflow = "";
    };
  });
}

if (typeof document !== "undefined") {
  const start = () => {
    for (const d of document.querySelectorAll(".faq details")) if (d instanceof HTMLDetailsElement) wire(d);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}
