// Shared interface helpers. Each case keeps its own knitting rules and state.
const byId = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const casePhases = ["inspect", "diagnose", "repair", "complete"];
const screenIds = ["home", "case-screen", "case-two", "case-three", "case-four"];
const hookCancellations = [];
const boardWidth = 520;
const boardHeight = 290;
const boardCenterX = boardWidth / 2;

// Position HTML controls over the SVG using its viewBox coordinates.
function placeBoardPoint(element, point) {
  element.style.left = (point.x / boardWidth * 100) + "%";
  element.style.top = (point.y / boardHeight * 100) + "%";
}

// Match the visible circular cue, including its border, in screen coordinates.
function pointInTarget(clientX, clientY, target) {
  const bounds = target.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return false;
  const dx = (clientX - (bounds.left + bounds.width / 2)) / (bounds.width / 2);
  const dy = (clientY - (bounds.top + bounds.height / 2)) / (bounds.height / 2);
  return dx * dx + dy * dy <= 1;
}

function boardPointInTarget(point, art, target) {
  const bounds = art.getBoundingClientRect();
  const clientX = bounds.left + point.x / boardWidth * bounds.width;
  const clientY = bounds.top + point.y / boardHeight * bounds.height;
  return pointInTarget(clientX, clientY, target);
}

function showGameScreen(id) {
  hookCancellations.forEach((cancel) => cancel());
  screenIds.forEach((screenId) => { byId(screenId).hidden = screenId !== id; });
}

// Give the repair stage the same heading and board layout as Case 1.
function setRepairLayout(screenId, phase) {
  byId(screenId).querySelector(".workspace").classList.toggle("repair-layout", phase === "repair");
}

function renderCaseProgress(screenId, attribute, phase) {
  const screen = byId(screenId);
  const currentIndex = casePhases.indexOf(phase);
  casePhases.forEach((name, index) => {
    const marker = screen.querySelector(`[data-${attribute}="${name}"]`);
    marker.classList.toggle("current", name === phase);
    marker.classList.toggle("trail-past", index < currentIndex);
    if (name === phase) marker.setAttribute("aria-current", "step");
    else marker.removeAttribute("aria-current");
  });
}

function updateCaseBack(id, phase, firstLabel = "Case List") {
  const previous = {
    inspect: firstLabel,
    diagnose: "Examine Evidence",
    repair: "Identify the Mistake",
    complete: "Restore the Stitch"
  };
  byId(id).textContent = "← Back to " + previous[phase];
}

// Help is opened on request. Three consecutive misses show a reminder.
function createCaseHelp(mountId, getHints) {
  const mount = byId(mountId);
  mount.innerHTML = `
    <p class="reminder" hidden>Need a hand? Help is available below.</p>
    <button class="help-toggle" type="button">Hint</button>
    <div class="card hint-panel" hidden>
      <p class="help-text" aria-live="polite"></p>
      <div class="actions">
        <button class="help-next" type="button">More Help</button>
        <button class="help-close" type="button">Close Help</button>
      </div>
    </div>`;
  const reminder = mount.querySelector(".reminder");
  const toggle = mount.querySelector(".help-toggle");
  const panel = mount.querySelector(".hint-panel");
  panel.id = `${mountId}-panel`;
  toggle.setAttribute("aria-controls", panel.id);
  const text = mount.querySelector(".help-text");
  const next = mount.querySelector(".help-next");
  let level = 0;
  let misses = 0;
  let phase = "inspect";

  function reset(newPhase = phase) {
    phase = newPhase;
    level = 0;
    misses = 0;
    mount.hidden = phase === "inspect" || phase === "complete";
    toggle.textContent = phase === "repair" ? "Repair Help" : "Hint";
    toggle.setAttribute("aria-expanded", "false");
    reminder.hidden = true;
    panel.hidden = true;
  }

  function open() {
    const hints = getHints(phase);
    if (!hints.length) return;
    text.textContent = hints[level];
    next.hidden = level >= hints.length - 1;
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }

  toggle.addEventListener("click", () => {
    if (panel.hidden) open();
    else {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  next.addEventListener("click", () => {
    level = Math.min(level + 1, getHints(phase).length - 1);
    open();
  });
  mount.querySelector(".help-close").addEventListener("click", () => {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });
  reset();
  return {
    reset,
    miss() {
      misses++;
      reminder.hidden = misses < 3;
    }
  };
}

// Shared drag controls for the column repairs in Cases 3 and 4.
// Keyboard users select the hook, then select the target with Enter or Space.
function attachHookControls(options) {
  const { hook, target, board, art, homePoint, placeHook, preview,
    canStart, onBlocked, onSuccess, onMiss, restore, draggingClass, nearClass } = options;
  let drag = null;
  let keyboardSelected = false;

  function cancel() {
    if (!drag && !keyboardSelected) return;
    drag = null;
    keyboardSelected = false;
    board.classList.remove(draggingClass, nearClass);
    hook.setAttribute("aria-pressed", "false");
    target.tabIndex = -1;
    restore();
  }

  function move(event) {
    const rect = art.getBoundingClientRect();
    const point = {
      x: (event.clientX - rect.left) / rect.width * boardWidth + drag.dx,
      y: (event.clientY - rect.top) / rect.height * boardHeight + drag.dy
    };
    placeHook(hook, point);
    preview(point);
    board.classList.toggle(nearClass, boardPointInTarget(point, art, target));
    return point;
  }

  hook.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag || keyboardSelected) return;
    if (!canStart()) return onBlocked();
    const rect = art.getBoundingClientRect();
    const home = homePoint();
    drag = {
      id: event.pointerId,
      dx: home.x - (event.clientX - rect.left) / rect.width * boardWidth,
      dy: home.y - (event.clientY - rect.top) / rect.height * boardHeight
    };
    hook.setPointerCapture(event.pointerId);
    board.classList.add(draggingClass);
    event.preventDefault();
  });
  hook.addEventListener("pointermove", (event) => {
    if (drag && event.pointerId === drag.id) move(event);
  });
  hook.addEventListener("pointerup", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const point = move(event);
    const hit = boardPointInTarget(point, art, target);
    cancel();
    if (hit) onSuccess();
    else onMiss();
  });
  hook.addEventListener("pointercancel", cancel);
  hook.addEventListener("lostpointercapture", cancel);

  function selectForKeyboard() {
    if (!canStart()) return onBlocked();
    keyboardSelected = true;
    hook.setAttribute("aria-pressed", "true");
    target.tabIndex = 0;
    target.focus();
  }
  hook.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectForKeyboard();
  });
  hook.addEventListener("click", (event) => { if (event.detail === 0) selectForKeyboard(); });
  target.addEventListener("click", () => {
    if (!keyboardSelected) return;
    cancel();
    onSuccess();
    if (!hook.hidden) hook.focus();
  });
  target.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && keyboardSelected) {
      cancel();
      hook.focus();
    }
  });
  target.addEventListener("blur", () => { if (keyboardSelected) cancel(); });
  hookCancellations.push(cancel);
  return cancel;
}

// The same panel explains the controls for the current repair.
const controlInstructions = {
  one: ["Drag the hook tip onto each loop or strand, then release.",
    "Focus the hook with Tab and press Enter or Space. Select the focused target to place the hook."],
  two: ["Select the extra loop and drag it toward the needle tip. Use the slack controls afterward.",
    "Tab to the extra loop and select it. Use Slide Selected Loop Off, then the slack controls."],
  column: ["Drag the hook tip to the marked target and release. Choose a stitch appearance before catching each strand.",
    "Tab to the hook and press Enter or Space. Select the focused target, or press Escape to cancel. Choose an appearance before catching a strand."]
};

all("[data-controls]").forEach((button) => button.addEventListener("click", () => {
  const key = ["three", "four"].includes(button.dataset.controls) ? "column" : button.dataset.controls;
  const [pointer, keyboard] = controlInstructions[key];
  byId("control-pointer").textContent = pointer;
  byId("control-keyboard").textContent = keyboard;
  byId("control-guide").showModal();
}));

// Diagnosis headings sit above the workspace. Help panels live outside it.
function setDiagnosisHeading(headingId, phase) {
  byId(headingId).hidden = phase !== "diagnose";
}

// Preview the strand following the hook during a column repair.
function drawColumnDragYarn(yarnId, point, strandY) {
  const yarn = byId(yarnId);
  yarn.toggleAttribute("hidden", strandY === null);
  if (strandY === null) return;
  yarn.querySelector("path").setAttribute("d",
    `M 238 ${strandY} Q 250 ${strandY - 8} ${point.x} ${point.y} Q 270 ${strandY - 8} 282 ${strandY}`);
}

// Position the shared hook and target after a column repair state change.
function renderColumnHook({ hook, target, yarn, visible, homePoint, targetPoint, preview, ready, waiting }) {
  hook.hidden = !visible;
  target.hidden = !visible;
  yarn.setAttribute("hidden", "");
  if (!visible) return;
  const home = homePoint();
  placeBoardPoint(hook, home);
  placeBoardPoint(target, targetPoint());
  hook.classList.toggle("hook-ready", ready);
  hook.classList.toggle("hook-waiting", waiting);
  preview(home);
}

// Give every repair the same short settling motion after a successful move.
function settleHeldLoop(selector, previousPoint, nextPoint) {
  const motion = document.querySelector(selector);
  if (!motion || !previousPoint || !nextPoint || !motion.animate ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const offset = previousPoint.y - nextPoint.y;
  motion.animate([
    { transform: "translateY(" + (offset || 6) + "px)", opacity: 0.55 },
    { transform: "translateY(0px)", opacity: 1 }
  ], { duration: 220, easing: "ease-out" });
}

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


byId("close-controls").addEventListener("click", () => byId("control-guide").close());

// Cases 3 and 4 use the same vertical spacing for their stitch rows.
function columnRowY(row) {
  return 48 + row * 46;
}
