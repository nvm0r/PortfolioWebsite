"use strict";

const navLinks = document.querySelectorAll('#main-nav a[href^="#"]');
function updateCurrentTab() {
  for (const link of navLinks) {
    if (link.hash === window.location.hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateCurrentTab);
updateCurrentTab();

const refreshButton = document.querySelector("#refresh-status");
const healthLabel = document.querySelector("#app-health");
const statusMessage = document.querySelector("#status-message");
const footerHealth = document.querySelector("#footer-health");
const footerVersion = document.querySelector("#footer-version");
const footerCommit = document.querySelector("#footer-commit");
const fields = ["version", "environment", "commit", "platform"];
async function refreshStatus() {
  refreshButton.disabled = true;
  footerHealth.textContent = "CHECKING";
  footerHealth.dataset.state = "checking";
  footerCommit.textContent = "—";
  footerCommit.removeAttribute("title");
  refreshButton.textContent = "↻ CHECKING…";
  healthLabel.textContent = "CHECKING";
  healthLabel.dataset.state = "checking";
  statusMessage.textContent = "Contacting this application's endpoints…";
  fields.forEach((field) => { document.querySelector(`#app-${field}`).textContent = "—"; });
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const responses = await Promise.all([
      fetch("/health", { cache: "no-store", signal: controller.signal }),
      fetch("/api/version", { cache: "no-store", signal: controller.signal }),
    ]);
    if (responses.some((response) => !response.ok)) throw new Error("Endpoint unavailable");
    const [health, metadata] = await Promise.all(responses.map((response) => response.json()));
    if (fields.some((field) => typeof metadata[field] !== "string" || !metadata[field].trim())) {
      throw new Error("Invalid metadata");
    }
    fields.forEach((field) => {
      const node = document.querySelector(`#app-${field}`);
      node.textContent = field === "commit" && /^[a-f0-9]{40}$/i.test(metadata[field]) ? metadata[field].slice(0, 12) : metadata[field];
      node.title = metadata[field];
    });
    footerVersion.textContent = metadata.version;
    footerCommit.textContent = document.querySelector("#app-commit").textContent;
    footerCommit.title = metadata.commit;
    const healthy = health.status === "healthy";
    healthLabel.textContent = healthy ? "HEALTHY" : "DEGRADED";
    healthLabel.dataset.state = healthy ? "healthy" : "degraded";
    footerHealth.textContent = healthLabel.textContent;
    footerHealth.dataset.state = healthLabel.dataset.state;
    statusMessage.textContent = healthy
      ? `Application responded. Checked at ${new Date().toLocaleTimeString()}.`
      : "The endpoint responded but did not report a healthy application.";
  } catch {
    healthLabel.textContent = "UNAVAILABLE";
    footerHealth.textContent = "UNAVAILABLE";
    footerHealth.dataset.state = "unavailable";
    healthLabel.dataset.state = "unavailable";
    statusMessage.textContent = "Could not verify application health and metadata. Try refreshing.";
    fields.forEach((field) => { const node = document.querySelector(`#app-${field}`); node.textContent = "—"; node.removeAttribute("title"); });
  } finally {
    window.clearTimeout(timer);
    refreshButton.disabled = false;
    refreshButton.textContent = "↻ REFRESH STATUS";
  }
}
refreshButton.hidden = false;
refreshButton.addEventListener("click", refreshStatus);
refreshStatus();
