const preview = document.querySelector("#preview");
const dialog = document.querySelector("#flag-dialog");
let activeLink = null;
let hideTimer;

function hidePreview() {
  clearTimeout(hideTimer);
  activeLink = null;
  preview.hidden = true;
}

function showPreview(link) {
  if (dialog.open) return;
  clearTimeout(hideTimer);
  activeLink = link;
  preview.hidden = false;
  const anchor = link.getBoundingClientRect();
  const size = preview.offsetWidth;
  const margin = 8;
  const left = Math.min(anchor.left, document.documentElement.clientWidth - size - margin);
  const below = anchor.bottom + margin;
  const top = below + size <= window.innerHeight - margin ? below : anchor.top - size - margin;
  preview.style.left = Math.max(margin, left) + "px";
  preview.style.top = Math.max(margin, top) + "px";
}

function scheduleHide() {
  hideTimer = setTimeout(hidePreview, 180);
}

for (const link of document.querySelectorAll("[data-flag]")) {
  link.setAttribute("aria-haspopup", "dialog");
  link.setAttribute("aria-controls", dialog.id);
  link.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") showPreview(link);
  });
  link.addEventListener("pointerleave", scheduleHide);
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible")) showPreview(link);
  });
  link.addEventListener("blur", hidePreview);
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    hidePreview();
    dialog.showModal();
  });
}

preview.addEventListener("pointerenter", () => clearTimeout(hideTimer));
preview.addEventListener("pointerleave", scheduleHide);
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", hidePreview);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") hidePreview();
});
window.addEventListener("scroll", () => {
  if (!activeLink) return;
  const bounds = activeLink.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) hidePreview();
  else showPreview(activeLink);
}, { passive: true });
window.addEventListener("resize", () => {
  if (activeLink) showPreview(activeLink);
});
