// Shared repair close-up. The player never changes case progress.
const repairDemoSlowDuration = 4400;
const repairDemoFastDuration = 1900;
// The close-up is an independent illustration. Playing it never changes
// the player's repair state.
const demoFrames = [
  { at: 0, x: 124, y: 151, caption: "Start with the loose loop in front of the strand." },
  { at: 0.23, x: 185, y: 135, caption: "Insert the hook through the loop from front to back." },
  { at: 0.46, x: 202, y: 75, caption: "Catch the lowest horizontal strand behind the loop." },
  { at: 0.82, x: 185, y: 140, caption: "Draw the strand forward through the old loop." },
  { at: 1, x: 185, y: 121, caption: "The new loop stays on the hook. Repeat with the next strand." }
];

let demoFrameId = 0;
let demoProgress = 0;
let demoDuration = repairDemoSlowDuration;
let demoLastTime = null;
let demoPlaying = false;
let demoCaptionIndex = -1;
let demoHost = null;
const demoOrigin = document.createComment("Repair demo home");
byId("repair-demo").before(demoOrigin);

function drawRepairDemo(progress) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = demoFrames.length - 1;
  for (let i = 0; i < demoFrames.length - 1; i++) {
    if (progress < demoFrames[i + 1].at) {
      index = i;
      break;
    }
  }
  const current = demoFrames[index];
  const next = demoFrames[Math.min(index + 1, demoFrames.length - 1)];
  let amount = next.at === current.at ? 0 : (progress - current.at) / (next.at - current.at);
  amount = reduced ? 0 : amount * amount * (3 - 2 * amount);
  const x = current.x + (next.x - current.x) * amount;
  const y = current.y + (next.y - current.y) * amount;
  const transform = "translate(" + x + " " + y + ")";
  byId("demo-hook-back").setAttribute("transform", transform);
  byId("demo-hook-front").setAttribute("transform", transform);

  const pull = reduced ? (index >= 3 ? 1 : 0)
    : Math.max(0, Math.min(1, (progress - 0.52) / 0.3));
  const strand = pull === 0
    ? "M 85 75 Q 185 71 305 75"
    : "M 85 75 Q 135 75 " + (x - 20) + " " + (75 + (y - 75) * pull)
      + " C " + (x - 20) + " " + (y + 22 * pull) + " " + (x + 20) + " " + (y + 22 * pull)
      + " " + (x + 20) + " " + (75 + (y - 75) * pull) + " Q 250 75 305 75";
  ["demo-strand-back", "demo-strand", "demo-strand-front"].forEach((id) => {
    byId(id).setAttribute("d", strand);
  });
  byId("demo-strand-front").style.opacity = String(pull);
  byId("demo-hook-front").style.opacity = String(pull);
  byId("demo-old-loop").style.opacity = String(1 - pull);
  byId("demo-new-loop").style.opacity = String(pull);
  const captionIndex = reduced ? index : Math.min(index + 1, demoFrames.length - 1);
  if (captionIndex !== demoCaptionIndex) {
    byId("demo-caption").textContent = demoFrames[captionIndex].caption;
    demoCaptionIndex = captionIndex;
  }
}

function tickRepairDemo(time) {
  if (!demoPlaying) return;
  if (demoLastTime !== null) demoProgress = Math.min(1, demoProgress + (time - demoLastTime) / demoDuration);
  demoLastTime = time;
  drawRepairDemo(demoProgress);
  if (demoProgress < 1) {
    demoFrameId = requestAnimationFrame(tickRepairDemo);
  } else {
    demoPlaying = false;
    demoLastTime = null;
    byId("demo-pause").disabled = true;
    byId("demo-pause").textContent = "Pause";
  }
}

function playRepairDemo(duration = repairDemoSlowDuration, hostId = demoHost ? demoHost.id : "repair") {
  const host = byId(hostId);
  if (demoHost !== host) {
    closeRepairDemo();
    demoHost = host;
    host.appendChild(byId("repair-demo"));
  }
  cancelAnimationFrame(demoFrameId);
  demoDuration = duration;
  demoProgress = 0;
  demoLastTime = null;
  demoCaptionIndex = -1;
  demoPlaying = true;
  demoHost.classList.add("demo-open");
  byId("repair-demo").hidden = false;
  byId("demo-pause").disabled = false;
  byId("demo-pause").textContent = "Pause";
  drawRepairDemo(0);
  demoFrameId = requestAnimationFrame(tickRepairDemo);
}

function closeRepairDemo() {
  cancelAnimationFrame(demoFrameId);
  demoPlaying = false;
  demoLastTime = null;
  if (demoHost) demoHost.classList.remove("demo-open");
  byId("repair-demo").hidden = true;
  demoOrigin.after(byId("repair-demo"));
  demoHost = null;
}


byId("open-demo").addEventListener("click", () => {
  playRepairDemo();
  byId("repair-demo").scrollIntoView({ block: "nearest" });
});
all("[data-repair-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    playRepairDemo(repairDemoSlowDuration, button.dataset.repairDemo);
    byId("repair-demo").scrollIntoView({ block: "nearest" });
  });
});
byId("demo-replay").addEventListener("click", () => playRepairDemo());
byId("close-demo").addEventListener("click", closeRepairDemo);
byId("demo-pause").addEventListener("click", () => {
  if (demoPlaying) {
    demoPlaying = false;
    cancelAnimationFrame(demoFrameId);
    byId("demo-pause").textContent = "Resume";
  } else if (demoProgress < 1) {
    demoPlaying = true;
    demoLastTime = null;
    byId("demo-pause").textContent = "Pause";
    demoFrameId = requestAnimationFrame(tickRepairDemo);
  }
});

