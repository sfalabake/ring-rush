const yearEl = document.getElementById("current-year");
const lastModEl = document.getElementById("last-modified");

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (lastModEl) {
  lastModEl.textContent = `Last Modified: ${document.lastModified}`;
}
