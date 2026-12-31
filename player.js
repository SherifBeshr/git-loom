"use strict";
// One player for all clips. Without this file every clip is a plain link.
const video = document.getElementById("clip"),
  links = [...document.querySelectorAll(".clips a")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let seen = false,
  stopped = calm.matches;
const play = () => seen && !stopped && video.play().catch(() => {});
function show(link) {
  for (const l of links) l === link ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current");
  video.poster = link.href.replace(".mp4", ".webp");
  video.src = link.href;
  video.setAttribute("aria-label", link.querySelector("b").textContent);
}
video.controls = calm.matches;
for (const link of links)
  link.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    stopped = false;
    show(link);
    seen = true;
    play();
  });
video.addEventListener("click", () => {
  if (video.controls) return;
  stopped = !video.paused;
  stopped ? video.pause() : play();
});
video.addEventListener("ended", () => {
  if (calm.matches) return;
  show(links[(links.findIndex((l) => l.hasAttribute("aria-current")) + 1) % links.length]);
  play();
});
video.addEventListener("timeupdate", () => {
  const now = links.find((l) => l.hasAttribute("aria-current"));
  now.style.setProperty("--done", String(video.duration ? video.currentTime / video.duration : 0));
});
// It plays only while it can be seen.
new IntersectionObserver(
  ([e]) => {
    seen = e.isIntersecting;
    seen ? play() : video.pause();
  },
  { threshold: 0.35 },
).observe(video);
