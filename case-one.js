// Case 1 — a dropped stitch in stockinette.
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

const diagnosisHints = [
  "Which diagnosis explains both the loose loop and the horizontal strands?",
  "An extra stitch adds a loop. Here, a loop has slipped out of place."
];

const repairHints = [
  ["Start at the loose loop.", "Move the hook tip into the highlighted loop."],
  ["Work upward from the loop.", "Choose the lowest remaining horizontal strand."],
  ["Keep working upward.", "Pull the next strand through the loop you just made."],
  ["There is one strand left.", "Pull the top remaining strand through the loop."],
  ["The column is rebuilt.", "Move the recovered loop back to the needle."]
];

const pullHints = [
  "The strand is on the hook. Draw it through the held loop.",
  "Move the hook back toward the previous loop."
];

function newOneState() {
  return {
    started: false,
    phase: "inspect",
    inspected: [],
    selectedClue: -1,
    repairStep: 0,
    pulling: false,
    hookPoint: null,
    hookSelected: false
  };
}

let oneState = newOneState();

const oneHelp = createCaseHelp("one-help", () => oneHints());

// Each SVG gets its own gradient IDs, including the small reference swatch.
let swatchSequence = 0;

function drawOneSwatch(container, step, focus = -1, hideLoop = false) {
  const id = "swatch-" + (++swatchSequence);
  const intact = step === -1 || step === 5;
  const recovered = Math.min(3, Math.max(0, step - 1));
  let stitches = "";
  let needleBack = "";
  let needleFront = "";
  const rightTip = intact || step >= 4 ? 276 : 308;

  function cord(path) {
    return yarnCord(path);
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
        stitches += drawStitch(x, y, "knit");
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
  oneHelp.reset(oneState.phase);
}

function showHome() {
  closeRepairDemo();
  updateCaseFourCard();
  updateCaseThreeCard();
  updateCaseTwoCard();
  showGameScreen("home");
  byId("start-case").textContent = oneState.started
    ? (oneState.phase === "complete" ? "Play Again" : "Resume Case")
    : "Start Case";
  byId("home").querySelector("h2").focus();
}

function startNewCase() {
  oneState = newOneState();
  oneState.started = true;
  goOnePhase("inspect");
}

function goOnePhase(phase) {
  if (phase !== "repair") closeRepairDemo();
  oneState.phase = phase;
  updateCaseBack("one-back", phase);
  showGameScreen("case-screen");
  renderCaseProgress("case-screen", "phase", phase);
  casePhases.forEach((name) => {
    byId(name).hidden = name !== phase;
  });
  resetHints();

  if (phase === "inspect") renderInspection();
  if (phase === "diagnose") drawOneSwatch(byId("diagnose-art"), 0);
  if (phase === "repair") renderOneRepair();
  if (phase === "complete") {
    drawOneSwatch(byId("original-art"), 0);
    drawOneSwatch(byId("finished-art"), 5);
  }
  byId(phase).querySelector("h3").focus();
}

function selectClue(index) {
  // A new clue can only be opened after the earlier clues.
  if (index > oneState.inspected.length) return;
  if (!oneState.inspected.includes(index)) oneState.inspected.push(index);
  oneState.selectedClue = index;
  resetHints();
  renderInspection();
}

function renderInspection() {
  drawOneSwatch(byId("inspect-art"), 0, oneState.selectedClue);
  byId("clue-progress").textContent = oneState.inspected.length + " of 3 clues inspected";
  byId("clue-description").textContent = oneState.selectedClue < 0
    ? "Select the first clue to begin."
    : clues[oneState.selectedClue];
  byId("clue-description").classList.toggle("sr-only", oneState.selectedClue >= 0);
  renderNotebook("case-notes", oneState.inspected, clues);
  all("[data-clue]").forEach((button) => {
    const index = Number(button.dataset.clue);
    button.disabled = index > oneState.inspected.length;
    button.classList.toggle("inspected", oneState.inspected.includes(index));
    button.classList.toggle("selected", index === oneState.selectedClue);
    button.setAttribute("aria-pressed", String(index === oneState.selectedClue));
  });
  byId("reference").hidden = oneState.selectedClue !== 0;
  if (oneState.selectedClue === 0) drawOneSwatch(byId("reference-art"), -1);
  byId("to-diagnosis").disabled = oneState.inspected.length !== clues.length;
}

function chooseDiagnosis(answer) {
  if (answer === "dropped") {
    byId("diagnosis-feedback").textContent = "";
    goOnePhase("repair");
  } else {
    oneHelp.miss();
    byId("diagnosis-feedback").textContent =
      "Try again. Consider the loose loop and the ladder above it.";
  }
}

// The hook first catches a strand, then draws it through the held loop.
function repairTarget() {
  const step = repairSteps[oneState.repairStep];
  return oneState.pulling ? { x: step.x, y: step.y + 46 } : step;
}

function setHookPosition(point) {
  const hook = byId("hook");
  hook.classList.toggle("placed", Boolean(point));
  hook.classList.toggle("hook-ready", oneState.repairStep > 0);
  if (point) {
    hook.style.setProperty("--hook-x", (point.x / boardWidth * 100) + "%");
    hook.style.setProperty("--hook-y", (point.y / boardHeight * 100) + "%");
  }
}

function renderYarnAt(point) {
  const yarn = byId("repair-yarn");
  const visible = oneState.repairStep > 0 && Boolean(point);
  yarn.toggleAttribute("hidden", !visible);
  if (!visible) return;

  byId("held-loop").setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
  const strand = byId("pulled-strand");
  const shadow = byId("pulled-strand-shadow");
  const strandY = oneState.pulling ? repairSteps[oneState.repairStep].y : 0;
  const path = oneState.pulling
    ? "M 266 " + strandY + " Q " + (point.x - 15) + " " + point.y + " " + point.x + " " + point.y
      + " Q " + (point.x + 15) + " " + point.y + " 310 " + strandY
    : "";
  strand.setAttribute("d", path);
  shadow.setAttribute("d", path);
}

function selectHook(selected) {
  oneState.hookSelected = selected;
  byId("hook").classList.toggle("selected", selected);
  byId("hook").setAttribute("aria-pressed", String(selected));
  byId("repair-target").disabled = !selected;
  byId("repair-target").tabIndex = selected ? 0 : -1;
}

function renderOneRepair() {
  const target = repairTarget();
  drawOneSwatch(byId("repair-art"), oneState.repairStep, -1, oneState.repairStep > 0);
  setHookPosition(oneState.hookPoint);
  renderYarnAt(oneState.hookPoint);
  selectHook(false);

  const targetButton = byId("repair-target");
  targetButton.style.left = (target.x / boardWidth * 100) + "%";
  targetButton.style.top = (target.y / boardHeight * 100) + "%";
  targetButton.setAttribute("aria-label", oneState.pulling
    ? "Select held loop to pull strand through"
    : "Select target: " + repairSteps[oneState.repairStep].instruction);
  byId("repair-instruction").textContent = oneState.pulling
    ? "Draw the caught strand through the held loop."
    : repairSteps[oneState.repairStep].instruction;
  const strands = Math.min(3, Math.max(0, oneState.repairStep - 1));
  byId("repair-progress").textContent = strands + " of 3 strands restored";
}

function registerMiss() {
  oneHelp.miss();
  byId("repair-status").textContent = "The hook returned to its previous position.";
}

function advanceOneRepair(moveFocus = false) {
  if (oneState.phase !== "repair") return;
  const pulledStep = oneState.pulling ? oneState.repairStep : 0;
  const target = repairTarget();
  const previousPoint = oneState.hookPoint || target;

  if (oneState.repairStep >= 1 && oneState.repairStep <= 3 && !oneState.pulling) {
    // Catch the next horizontal strand before pulling it through.
    oneState.pulling = true;
    oneState.hookPoint = { x: target.x, y: target.y };
  } else {
    if (oneState.pulling) {
      const strand = repairSteps[oneState.repairStep];
      oneState.hookPoint = { x: strand.x, y: strand.y };
      oneState.pulling = false;
    } else {
      oneState.hookPoint = { x: target.x, y: target.y };
    }
    oneState.repairStep++;
  }

  resetHints();
  if (oneState.repairStep === repairSteps.length) {
    goOnePhase("complete");
    return;
  }
  renderOneRepair();
  if (pulledStep) playRepairDemo(pulledStep === 1 ? repairDemoSlowDuration : repairDemoFastDuration);

  settleHeldLoop("#held-loop .loop-motion", previousPoint, oneState.hookPoint);
  byId("repair-status").textContent = byId("repair-instruction").textContent;
  if (moveFocus) byId("hook").focus();
}

// Hints are requested explicitly and never advance the repair.
function oneHints() {
  if (oneState.phase === "diagnose") return diagnosisHints;
  if (oneState.phase === "repair") return oneState.pulling ? pullHints : repairHints[oneState.repairStep];
  return [];
}

byId("case-list").addEventListener("click", showHome);
byId("one-back").addEventListener("click", () => {
  if (oneState.phase === "inspect") return showHome();
  if (oneState.phase === "complete") {
    oneState.repairStep = 0;
    oneState.pulling = false;
    oneState.hookPoint = null;
    return goOnePhase("repair");
  }
  goOnePhase(oneState.phase === "repair" ? "diagnose" : "inspect");
});
byId("finish-list").addEventListener("click", showHome);
byId("start-case").addEventListener("click", () => {
  if (oneState.started && oneState.phase !== "complete") goOnePhase(oneState.phase);
  else startNewCase();
});
byId("replay").addEventListener("click", startNewCase);
all("[data-clue]").forEach((button) => {
  button.addEventListener("click", () => selectClue(Number(button.dataset.clue)));
});
byId("to-diagnosis").addEventListener("click", () => goOnePhase("diagnose"));
all("[data-answer]").forEach((button) => {
  button.addEventListener("click", () => chooseDiagnosis(button.dataset.answer));
});
// Drag the hook, or select the hook and then the target.
const hook = byId("hook");
const board = byId("repair-board");
const targetButton = byId("repair-target");
let drag = null;
let suppressHookClick = false;

function toolTip() {
  const tool = hook.querySelector("svg").getBoundingClientRect();
  const art = byId("repair-art").querySelector("svg").getBoundingClientRect();
  const x = tool.left + tool.width * 10 / 100;
  const y = tool.top + tool.height * 28 / 45;
  return {
    x: (x - art.left) / art.width * boardWidth,
    y: (y - art.top) / art.height * boardHeight,
    clientX: x,
    clientY: y
  };
}

function tipAtTarget(tip) {
  return pointInTarget(tip.clientX, tip.clientY, targetButton);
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
  renderYarnAt(oneState.hookPoint);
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
    if (valid) advanceOneRepair();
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
  if (oneState.hookSelected) advanceOneRepair(event.detail === 0);
});

[hook, targetButton].forEach((element) => {
  element.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && oneState.hookSelected) {
      selectHook(false);
      hook.focus();
    }
  });
});


