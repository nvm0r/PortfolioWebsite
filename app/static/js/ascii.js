"use strict";

// Visit every subject before repeating. Storage contains only artwork IDs.
(() => {
  const art = document.querySelector(".ghost");
  if (!art) return;
  let gallery;
  try { gallery = JSON.parse(art.dataset.gallery); } catch { return; }
  if (!Array.isArray(gallery) || !gallery.length) return;
  const key = "portfolio-ascii-deck-v2";
  const ids = gallery.map((item) => item.id);
  const signature = ids.join("|");
  let state = {};
  try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch { /* Optional storage. */ }
  if (typeof state !== "object" || Array.isArray(state)) state = {};
  let remaining = state.signature === signature && Array.isArray(state.remaining)
    ? [...new Set(state.remaining)].filter((id) => ids.includes(id) && id !== state.last)
    : [];

  function showNext() {
    if (!remaining.length) {
      remaining = [...ids];
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      if (remaining.length > 1 && remaining[remaining.length - 1] === state.last) {
        [remaining[0], remaining[remaining.length - 1]] = [remaining[remaining.length - 1], remaining[0]];
      }
    }
    const nextId = remaining.pop();
    const chosen = gallery.find((item) => item.id === nextId);
    art.textContent = chosen.art;
    art.classList.toggle("art-wide", Boolean(chosen.wide));
    art.setAttribute("aria-label", `ASCII illustration: ${chosen.name}`);
    document.querySelector("#art-subject").textContent = chosen.name.toUpperCase();
    document.querySelector("#art-render").textContent = `RENDER_${chosen.render_id}`;
    state = {last: chosen.id, remaining, signature};
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Render normally when storage is unavailable. */ }
  }
  showNext();
})();
