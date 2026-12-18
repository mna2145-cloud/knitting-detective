// Case data and game state. The first draft contains one playable case.
const clues = [
  "The intended fabric has a smooth field of V shapes. Compare it with the damaged column.",
  "A loose loop hangs below the needle. It is no longer held in place.",
  "Horizontal strands form a ladder above the loop. The stitch has unraveled through these rows."
];

const repairSteps = [
  { x: 288, y: 186, instruction: "Catch the loose loop with the hook." },
  { x: 288, y: 140, instruction: "Pull the lowest horizontal strand through the loop." },
  { x: 288, y: 94, instruction: "Pull the next strand through the new loop." },
  { x: 288, y: 48, instruction: "Pull the last strand through the loop." },
  { x: 288, y: 22, instruction: "Return the recovered loop to the needle." }
];

const inspectionHints = [
  "Compare the damaged column with the surrounding V shapes.",
  "Look below the needle for a loop that is hanging free.",
  "The loose loop and the horizontal ladder are signs of a dropped stitch."
];

const diagnosisHints = [
  "Which diagnosis explains both the loose loop and the horizontal strands?",
  "An extra stitch adds a loop. Here, a loop has slipped out of place.",
  "The answer is a dropped stitch. The column unraveled below the needle."
];

const repairHints = [
  ["Start at the loose loop.", "Move the hook tip into the highlighted loop.", "Select the hook and then the loop, or drag the tip into it."],
  ["Work upward from the loop.", "Choose the lowest remaining horizontal strand.", "Catch the highlighted strand, then draw it through the held loop."],
  ["Keep working upward.", "Pull the next strand through the loop you just made.", "Catch the highlighted strand and draw it through the loop."],
  ["There is one strand left.", "Pull the top remaining strand through the loop.", "Move the hook to the highlighted strand."],
  ["The column is rebuilt.", "Move the recovered loop back to the needle.", "Select the hook and the needle target, or drag the tip there."]
];

const pullHints = [
  "The strand is on the hook. Draw it through the held loop.",
  "Move the hook back toward the previous loop.",
  "Place the hook tip in the highlighted loop to draw the strand through."
];

function newState() {
  return {
    started: false,
    phase: "inspect",
    inspected: [],
    selectedClue: -1,
    repairStep: 0,
    pulling: false,
    hookPoint: null,
    hookSelected: false,
    incorrectAttempts: 0,
    reminderShown: false,
    hintLevel: -1
  };
}

let state = newState();
let guidePage = 0;

const byId = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));

// Keep the notebook in sync with the clues the player has inspected.
function renderNotebook(id, inspected, entries) {
  const notebook = byId(id);
  notebook.replaceChildren();
  inspected.forEach((index) => {
    const note = document.createElement("li");
    note.textContent = entries[index];
    notebook.appendChild(note);
  });
}
const phases = ["inspect", "diagnose", "repair", "complete"];

// Each SVG gets its own gradient IDs, including the small reference swatch.
let swatchSequence = 0;

function drawSwatch(container, step, focus = -1, animate = false, hideLoop = false) {
  const id = "swatch-" + (++swatchSequence);
  const intact = step === -1 || step === 5;
  const recovered = Math.min(3, Math.max(0, step - 1));
  let stitches = "";
  let needleBack = "";
  let needleFront = "";
  const rightTip = intact || step >= 4 ? 276 : 308;

  // Layer a shadow, yarn color, and highlight to give each strand depth.
  function cord(path, fixed = false) {
    const group = fixed && animate ? " yarn-settle" : "";
    return '<g class="cord' + group + '">'
      + '<path class="yarn-shadow" d="' + path + '"/>'
      + '<path class="yarn-body" stroke="url(#' + id + '-yarn)" d="' + path + '"/>'
      + '<path class="yarn-light" d="' + path + '"/>'
      + '</g>';
  }

  // Each top stitch wraps around a needle and continues into its V.
  for (let col = 0; col < 8; col++) {
    if (!intact && col === 4) continue;
    const x = 48 + col * 60;
    needleBack += cord("M " + (x - 13) + " 21 C " + (x - 19) + " 14 "
      + (x - 15) + " 7 " + x + " 7 C " + (x + 15) + " 7 "
      + (x + 19) + " 14 " + (x + 13) + " 21");
    needleFront += cord("M " + (x - 13) + " 21 Q " + (x - 14) + " 26 "
      + (x - 22) + " 29 C " + (x - 22) + " 44 " + (x - 9) + " 59 " + x + " 67"
      + " C " + (x + 9) + " 59 " + (x + 22) + " 44 " + (x + 22) + " 29"
      + " Q " + (x + 14) + " 26 " + (x + 13) + " 21");
  }

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 8; col++) {
      // The live top row was drawn with the loops above.
      if (row === 0 && (intact || col !== 4)) continue;
      const x = 48 + col * 60;
      const y = 48 + row * 46;
      const ladder = !intact && col === 4 && row < 3 - recovered;
      const looseLoop = !intact && col === 4 && row === 3 && recovered === 0;

      if (ladder) {
        stitches += cord("M " + (x - 22) + " " + y + " h 44");
      } else if (!looseLoop) {
        const path = "M " + (x - 22) + " " + (y - 19)
          + " C " + (x - 22) + " " + (y - 4) + " " + (x - 9) + " " + (y + 11) + " " + x + " " + (y + 19)
          + " C " + (x + 9) + " " + (y + 11) + " " + (x + 22) + " " + (y - 4) + " " + (x + 22) + " " + (y - 19);
        const fixed = !intact && col === 4 && row < 3;
        stitches += cord(path, fixed);
        // Short diagonal marks suggest the twist of the yarn.
        stitches += '<path class="yarn-twist" d="M ' + (x - 24) + ' ' + (y - 9)
          + ' l 10 4 M ' + (x + 11) + ' ' + (y + 2) + ' l 10 -5"/>';
      }
    }
  }

  if (!intact && !hideLoop) {
    const loopY = 186 - recovered * 46;
    const loop = "M 288 " + (loopY + 17)
      + " C 277 " + (loopY + 9) + " 269 " + (loopY - 2) + " 275 " + (loopY - 10)
      + " C 280 " + (loopY - 17) + " 296 " + (loopY - 17) + " 301 " + (loopY - 10)
      + " C 307 " + (loopY - 2) + " 299 " + (loopY + 9) + " 288 " + (loopY + 17);
    stitches += cord(loop);
  }

  let highlight = "";
  if (focus === 0) {
    highlight = '<rect class="focus-area" x="20" y="26" width="132" height="116" rx="16"/>';
  } else if (focus === 1) {
    highlight = '<ellipse class="focus-area" cx="288" cy="186" rx="28" ry="25"/>';
  } else if (focus === 2) {
    highlight = '<rect class="focus-area" x="257" y="25" width="62" height="133" rx="16"/>';
  }

  container.innerHTML = '<svg viewBox="0 0 520 290" role="img" aria-label="Simplified knitted swatch">'
    + '<defs>'
    + '<linearGradient id="' + id + '-cloth" x2="0" y2="1">'
    + '<stop stop-color="#f6efe2"/><stop offset="1" stop-color="#dfd2ba"/></linearGradient>'
    + '<linearGradient id="' + id + '-yarn" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="520" y2="290">'
    + '<stop stop-color="#a9bca0"/><stop offset=".45" stop-color="#658a71"/>'
    + '<stop offset="1" stop-color="#385e4d"/></linearGradient>'
    + '<linearGradient id="' + id + '-metal" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="28">'
    + '<stop stop-color="#e0c394"/><stop offset=".5" stop-color="#9b7852"/>'
    + '<stop offset="1" stop-color="#68513b"/></linearGradient>'
    + '<pattern id="' + id + '-weave" width="6" height="6" patternUnits="userSpaceOnUse">'
    + '<path d="M 0 1 H 6 M 1 0 V 6" stroke="#9e886b" stroke-opacity=".12" stroke-width="1"/>'
    + '</pattern></defs>'
    + '<rect width="520" height="290" rx="8" fill="url(#' + id + '-cloth)"/>'
    + '<rect width="520" height="290" rx="8" fill="url(#' + id + '-weave)"/>'
    + needleBack
    + '<path class="needle-shadow" d="M 22 24 H 248 M ' + (rightTip + 22) + ' 24 H 498"/>'
    + '<path class="needle" stroke="url(#' + id + '-metal)" d="M 22 22 H 248 M ' + (rightTip + 22) + ' 22 H 498"/>'
    + '<circle cx="18" cy="22" r="7" fill="#806244"/>'
    + '<circle cx="502" cy="22" r="7" fill="#806244"/>'
    + '<path d="M 248 16 L 270 22 L 248 28 Z" fill="url(#' + id + '-metal)"/>'
    + '<path d="M ' + (rightTip + 22) + ' 16 L ' + rightTip + ' 22 L ' + (rightTip + 22)
      + ' 28 Z" fill="url(#' + id + '-metal)"/>'
    + needleFront + stitches + highlight + '</svg>';
}

function resetHints() {
  state.hintLevel = -1;
  byId("hint-panel").hidden = true;
}

function showHome() {
  closeRepairDemo();
  byId("case-two").hidden = true;
  updateCaseTwoCard();
  byId("home").hidden = false;
  byId("case-screen").hidden = true;
  byId("start-case").textContent = state.started
    ? (state.phase === "complete" ? "Play Again" : "Resume Case")
    : "Start Case";
  byId("home").querySelector("h2").focus();
}

function startNewCase() {
  state = newState();
  state.started = true;
  showPhase("inspect");
}

function showPhase(phase) {
  if (phase !== "repair") closeRepairDemo();
  byId("case-two").hidden = true;
  state.phase = phase;
  byId("home").hidden = true;
  byId("case-screen").hidden = false;
  phases.forEach((name) => {
    byId(name).hidden = name !== phase;
    const step = document.querySelector('[data-phase="' + name + '"]');
    step.classList.toggle("current", name === phase);
    if (name === phase) {
      step.setAttribute("aria-current", "step");
    } else {
      step.removeAttribute("aria-current");
    }
  });
  resetHints();

  if (phase === "inspect") renderInspection();
  if (phase === "repair") renderRepair();
  if (phase === "complete") {
    drawSwatch(byId("original-art"), 0);
    drawSwatch(byId("finished-art"), 5);
  }
  byId(phase).querySelector("h3").focus();
}

function selectClue(index) {
  // A new clue can only be opened after the earlier clues.
  if (index > state.inspected.length) return;
  if (!state.inspected.includes(index)) state.inspected.push(index);
  state.selectedClue = index;
  resetHints();
  renderInspection();
}

function renderInspection() {
  drawSwatch(byId("inspect-art"), 0, state.selectedClue);
  byId("clue-progress").textContent = state.inspected.length + " of 3 clues inspected";
  byId("clue-description").textContent = state.selectedClue < 0
    ? "Select the first clue to begin."
    : clues[state.selectedClue];
  byId("clue-description").classList.toggle("sr-only", state.selectedClue >= 0);
  renderNotebook("case-notes", state.inspected, clues);
  all("[data-clue]").forEach((button) => {
    const index = Number(button.dataset.clue);
    button.disabled = index > state.inspected.length;
    button.classList.toggle("selected", index === state.selectedClue);
    button.setAttribute("aria-pressed", String(index === state.selectedClue));
  });
  byId("reference").hidden = state.selectedClue !== 0;
  if (state.selectedClue === 0) drawSwatch(byId("reference-art"), -1);
  byId("to-diagnosis").disabled = state.inspected.length !== clues.length;
}

function chooseDiagnosis(answer) {
  if (answer === "dropped") {
    byId("diagnosis-feedback").textContent = "";
    showPhase("repair");
  } else {
    byId("diagnosis-feedback").textContent =
      "Try again. Consider the loose loop and the ladder above it.";
  }
}

// The hook first catches a strand, then draws it through the held loop.
function repairTarget() {
  const step = repairSteps[state.repairStep];
  return state.pulling ? { x: step.x, y: step.y + 46 } : step;
}

function setHookPosition(point) {
  const hook = byId("hook");
  hook.classList.toggle("placed", Boolean(point));
  if (point) {
    hook.style.setProperty("--hook-x", (point.x / 520 * 100) + "%");
    hook.style.setProperty("--hook-y", (point.y / 290 * 100) + "%");
  }
}

function renderYarnAt(point) {
  const yarn = byId("repair-yarn");
  const visible = state.repairStep > 0 && Boolean(point);
  yarn.toggleAttribute("hidden", !visible);
  if (!visible) return;

  byId("held-loop").setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
  const strand = byId("pulled-strand");
  const shadow = byId("pulled-strand-shadow");
  const strandY = state.pulling ? repairSteps[state.repairStep].y : 0;
  const path = state.pulling
    ? "M 266 " + strandY + " Q " + (point.x - 15) + " " + point.y + " " + point.x + " " + point.y
      + " Q " + (point.x + 15) + " " + point.y + " 310 " + strandY
    : "";
  strand.setAttribute("d", path);
  shadow.setAttribute("d", path);
}

function selectHook(selected) {
  state.hookSelected = selected;
  byId("hook").classList.toggle("selected", selected);
  byId("hook").setAttribute("aria-pressed", String(selected));
  byId("repair-target").disabled = !selected;
  byId("repair-target").tabIndex = selected ? 0 : -1;
}

function renderRepair() {
  const target = repairTarget();
  drawSwatch(byId("repair-art"), state.repairStep, -1, false, state.repairStep > 0);
  setHookPosition(state.hookPoint);
  renderYarnAt(state.hookPoint);
  selectHook(false);

  const targetButton = byId("repair-target");
  targetButton.style.left = (target.x / 520 * 100) + "%";
  targetButton.style.top = (target.y / 290 * 100) + "%";
  targetButton.setAttribute("aria-label", state.pulling
    ? "Select held loop to pull strand through"
    : "Select target: " + repairSteps[state.repairStep].instruction);
  byId("repair-instruction").textContent = state.pulling
    ? "Draw the caught strand through the held loop."
    : repairSteps[state.repairStep].instruction;
  const strands = Math.min(3, Math.max(0, state.repairStep - 1));
  byId("repair-progress").textContent = strands + " of 3 strands restored";
  byId("reminder").hidden = !state.reminderShown;
}

function registerMiss() {
  state.incorrectAttempts++;
  if (state.incorrectAttempts >= 3) state.reminderShown = true;
  byId("reminder").hidden = !state.reminderShown;
  byId("repair-status").textContent = "The hook returned to its previous position.";
}

function performRepairAction(moveFocus = false) {
  if (state.phase !== "repair") return;
  const pulledStep = state.pulling ? state.repairStep : 0;
  const target = repairTarget();
  const previousPoint = state.hookPoint || target;
  state.incorrectAttempts = 0;
  state.reminderShown = false;

  if (state.repairStep >= 1 && state.repairStep <= 3 && !state.pulling) {
    // Catch the next horizontal strand before pulling it through.
    state.pulling = true;
    state.hookPoint = { x: target.x, y: target.y };
  } else {
    if (state.pulling) {
      const strand = repairSteps[state.repairStep];
      state.hookPoint = { x: strand.x, y: strand.y };
      state.pulling = false;
    } else {
      state.hookPoint = { x: target.x, y: target.y };
    }
    state.repairStep++;
  }

  resetHints();
  if (state.repairStep === repairSteps.length) {
    showPhase("complete");
    return;
  }
  renderRepair();
  if (pulledStep) playRepairDemo(pulledStep === 1 ? 4400 : 1900);

  // The held loop settles onto the hook after a catch or pull.
  const motion = byId("held-loop").querySelector(".loop-motion");
  if (state.hookPoint && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && motion.animate) {
    const offset = previousPoint.y - state.hookPoint.y;
    motion.animate([
      { transform: "translateY(" + (offset || 6) + "px)", opacity: 0.55 },
      { transform: "translateY(0px)", opacity: 1 }
    ], { duration: 220, easing: "ease-out" });
  }
  byId("repair-status").textContent = byId("repair-instruction").textContent;
  if (moveFocus) byId("hook").focus();
}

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
let demoDuration = 4400;
let demoLastTime = null;
let demoPlaying = false;
let demoCaptionIndex = -1;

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

function playRepairDemo(duration = 4400) {
  cancelAnimationFrame(demoFrameId);
  demoDuration = duration;
  demoProgress = 0;
  demoLastTime = null;
  demoCaptionIndex = -1;
  demoPlaying = true;
  byId("repair").classList.add("demo-open");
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
  byId("repair").classList.remove("demo-open");
  byId("repair-demo").hidden = true;
}

// Hints are requested explicitly and never advance the repair.
function currentHints() {
  if (state.phase === "inspect") return inspectionHints;
  if (state.phase === "diagnose") return diagnosisHints;
  if (state.phase === "repair") return state.pulling ? pullHints : repairHints[state.repairStep];
  return [];
}

function showNextHint() {
  const hints = currentHints();
  if (state.hintLevel < hints.length - 1) state.hintLevel++;
  byId("hint-text").textContent = hints[state.hintLevel];
  byId("hint-panel").hidden = false;
  byId("next-hint").hidden = state.hintLevel >= hints.length - 1;
}

function renderGuide() {
  const pages = all(".guide-page");
  pages.forEach((page, index) => { page.hidden = index !== guidePage; });
  byId("guide-count").textContent = "Page " + (guidePage + 1) + " of " + pages.length;
  byId("guide-back").disabled = guidePage === 0;
  byId("guide-next").textContent = guidePage === pages.length - 1 ? "Finish" : "Next";
}

function openGuide() {
  guidePage = 0;
  renderGuide();
  byId("guide").showModal();
}

byId("case-list").addEventListener("click", showHome);
byId("finish-list").addEventListener("click", showHome);
byId("start-case").addEventListener("click", () => {
  if (state.started && state.phase !== "complete") showPhase(state.phase);
  else startNewCase();
});
byId("replay").addEventListener("click", startNewCase);
all("[data-clue]").forEach((button) => {
  button.addEventListener("click", () => selectClue(Number(button.dataset.clue)));
});
byId("to-diagnosis").addEventListener("click", () => showPhase("diagnose"));
byId("back-to-evidence").addEventListener("click", () => showPhase("inspect"));
all("[data-answer]").forEach((button) => {
  button.addEventListener("click", () => chooseDiagnosis(button.dataset.answer));
});
all("[data-hint]").forEach((button) => button.addEventListener("click", () => {
  if (byId("hint-panel").hidden && state.hintLevel >= 0) {
    byId("hint-panel").hidden = false;
  } else {
    showNextHint();
  }
}));
byId("next-hint").addEventListener("click", showNextHint);
byId("close-hint").addEventListener("click", () => { byId("hint-panel").hidden = true; });
// Drag the hook, or select the hook and then the target.
const hook = byId("hook");
const board = byId("repair-board");
const targetButton = byId("repair-target");
let drag = null;
let suppressHookClick = false;

function toolTip() {
  const tool = hook.querySelector("svg").getBoundingClientRect();
  const art = byId("repair-art").querySelector("svg").getBoundingClientRect();
  const x = tool.left + tool.width * 160 / 180;
  const y = tool.top + tool.height * 22 / 72;
  return {
    x: (x - art.left) / art.width * 520,
    y: (y - art.top) / art.height * 290,
    clientX: x,
    clientY: y
  };
}

function tipAtTarget(tip) {
  const target = targetButton.getBoundingClientRect();
  const padding = 10;
  return tip.clientX >= target.left - padding && tip.clientX <= target.right + padding
    && tip.clientY >= target.top - padding && tip.clientY <= target.bottom + padding;
}

function moveDraggedHook(event) {
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  hook.style.translate = dx + "px " + dy + "px";
  const tip = toolTip();
  board.classList.toggle("target-preview", tipAtTarget(tip));
  renderYarnAt(tip);
}

function clearDrag() {
  drag = null;
  hook.style.translate = "";
  hook.classList.remove("dragging");
  board.classList.remove("target-preview");
  renderYarnAt(state.hookPoint);
}

hook.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || drag) return;
  suppressHookClick = false;
  selectHook(false);
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  hook.setPointerCapture(event.pointerId);
  hook.classList.add("dragging");
});

hook.addEventListener("pointermove", (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  moveDraggedHook(event);
});

hook.addEventListener("pointerup", (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
  moveDraggedHook(event);
  const valid = tipAtTarget(toolTip());
  suppressHookClick = distance > 6;
  clearDrag();
  if (distance > 6) {
    if (valid) performRepairAction();
    else registerMiss();
  }
});

hook.addEventListener("pointercancel", clearDrag);
hook.addEventListener("lostpointercapture", clearDrag);
hook.addEventListener("click", (event) => {
  if (event.detail !== 0 && suppressHookClick) return;
  selectHook(true);
  targetButton.focus();
  byId("repair-status").textContent = "Hook selected. Select the target.";
});

targetButton.addEventListener("click", (event) => {
  if (state.hookSelected) performRepairAction(event.detail === 0);
});

[hook, targetButton].forEach((element) => {
  element.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.hookSelected) {
      selectHook(false);
      hook.focus();
    }
  });
});

byId("open-controls").addEventListener("click", () => byId("control-guide").showModal());
byId("close-controls").addEventListener("click", () => byId("control-guide").close());

byId("open-demo").addEventListener("click", () => {
  playRepairDemo();
  byId("repair-demo").scrollIntoView({ block: "nearest" });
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

byId("open-guide").addEventListener("click", openGuide);
byId("learn-basics").addEventListener("click", openGuide);
byId("close-guide").addEventListener("click", () => byId("guide").close());
byId("guide-back").addEventListener("click", () => {
  guidePage = Math.max(0, guidePage - 1);
  renderGuide();
});
byId("guide-next").addEventListener("click", () => {
  if (guidePage === all(".guide-page").length - 1) byId("guide").close();
  else {
    guidePage++;
    renderGuide();
  }
});
