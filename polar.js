const banner = document.getElementById("polar-video");
const toggle = document.getElementById("polar-toggle");
const mobile = matchMedia("(max-width: 45rem)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function updateButton() {
  toggle.querySelector('[lang="ru"]').textContent = banner.paused ? "Смотреть" : "Пауза";
  toggle.querySelector('[lang="en"]').textContent = banner.paused ? "Play" : "Pause";
}

function playBanner() {
  banner.muted = true;
  banner.play().catch(updateButton);
}

function selectVideo(shouldPlay) {
  banner.src = mobile.matches ? "video/polar-mobile.mp4" : "video/polar.mp4";
  if (shouldPlay) playBanner();
}

banner.addEventListener("playing", updateButton);
banner.addEventListener("pause", updateButton);
toggle.addEventListener("click", () => {
  if (banner.paused) playBanner();
  else banner.pause();
});
mobile.addEventListener("change", () => selectVideo(!banner.paused));
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) banner.pause();
});

toggle.hidden = false;
updateButton();
selectVideo(!reducedMotion.matches);
