const banner = document.getElementById("polar-video");
const mobile = matchMedia("(max-width: 45rem)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const connection = navigator.connection;
let attempt = 0;
let timeout;

function showStill() {
  attempt++;
  clearTimeout(timeout);
  banner.classList.remove("playing");
  if (banner.hasAttribute("src")) {
    banner.removeAttribute("src");
    banner.load();
  }
}

function selectVideo(local = false) {
  showStill();
  if (reducedMotion.matches || connection?.saveData ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType)) return;

  const current = attempt;
  const file = mobile.matches ? "video/polar-mobile.mp4" : "video/polar.mp4";
  const primary = local !== true && window.cehMedia ? cehMedia(file) : file;
  banner.src = primary;
  banner.muted = true;
  const fallback = () => primary.startsWith("https://ceh-core.") ? selectVideo(true) : showStill();
  timeout = setTimeout(fallback, 5000);
  banner.play().catch(() => {
    if (current === attempt) fallback();
  });
}

banner.addEventListener("playing", () => {
  if (!banner.hasAttribute("src") || banner.paused) return;
  clearTimeout(timeout);
  banner.classList.add("playing");
});
banner.addEventListener("error", showStill);
banner.addEventListener("waiting", () => {
  if (!banner.classList.contains("playing")) return;
  clearTimeout(timeout);
  timeout = setTimeout(showStill, 3000);
});
mobile.addEventListener("change", selectVideo);
reducedMotion.addEventListener("change", selectVideo);

selectVideo();
