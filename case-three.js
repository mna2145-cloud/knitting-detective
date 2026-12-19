// Case 03 uses a consistent front view. Rows are indexed from the needle down.
const threeError = { row: 2, column: 3 };
const threeX = (column) => 53 + column * 69;
const threeY = (row) => 48 + row * 46;

function newThreeState() {
  return { started: false, phase: "inspect", located: false, repair: "secure", released: 0, rebuilt: 0, orientation: null };
}

let threeState = newThreeState();
const threeHelp = createCaseHelp("three-help", threeHints);

function updateCaseThreeCard() {
  byId("start-case-three").textContent = threeState.started
    ? (threeState.phase === "complete" ? "Play Again" : "Resume Case") : "Start Case";
}

function drawThreeSwatch(container, reference = false) {
  let fabric = "";
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 7; column++) {
      const x = threeX(column);
      const y = threeY(row);
      const affected = !reference && column === threeError.column;
      const released = affected && row < threeState.released;
      const rebuilt = affected && threeState.rebuilt > 0 && row >= 3 - threeState.rebuilt && row <= 2;
      if (rebuilt) fabric += drawStitch(x, y, "knit");
      else if (released) fabric += yarnCord(`M ${x - 21} ${y + 8} Q ${x} ${y - 1} ${x + 21} ${y + 8}`);
      else fabric += drawStitch(x, y, affected && row === threeError.row ? "purl" : "knit");
    }
  }
  const holding = !reference && threeState.phase === "repair"
    && ["release", "catch", "pull", "return"].includes(threeState.repair);
  if (holding) {
    const y = threeY(threeState.released - threeState.rebuilt) - 8;
    fabric += '<g class="three-held"><g class="loop-motion">' + yarnCord(`M 260 ${y + 15} Q 244 ${y - 3} 251 ${y - 12} Q 260 ${y - 20} 269 ${y - 12} Q 276 ${y - 3} 260 ${y + 15}`) + '</g></g>';
  }
  let loops = "";
  for (let column = 0; column < 7; column++) {
    if (holding && threeState.released > 0 && column === threeError.column) continue;
    const x = threeX(column);
    loops += yarnCord(`M ${x - 12} 30 Q ${x - 18} 7 ${x} 7 Q ${x + 18} 7 ${x + 12} 30`);
  }
  container.innerHTML = '<svg viewBox="0 0 520 290" role="img" aria-label="Front view of a knitted swatch">'
    + '<rect width="520" height="290" rx="8" fill="#e9dfca"/>'
    + '<path class="needle-shadow" d="M 18 24 H 502"/><path class="needle" stroke="#9b7852" d="M 18 22 H 502"/>'
    + loops + fabric + '</svg>';
}

function renderThree() {
  setRepairLayout("case-three", threeState.phase);
  setDiagnosisLayout("case-three", threeState.phase, "three-diagnosis-heading", "three-help");
  updateCaseBack("three-back", threeState.phase);
  renderCaseProgress("case-three", "three-phase", threeState.phase);
  casePhases.forEach((phase) => {
    document.querySelector(`[data-three-panel="${phase}"]`).hidden = phase !== threeState.phase;
  });
  byId("three-evidence-intro").hidden = threeState.phase !== "inspect";
  byId("three-evidence-actions").hidden = threeState.phase !== "inspect";
  byId("three-clue-progress").textContent = (threeState.located ? 1 : 0) + " of 1 clue inspected";
  byId("three-diagnose").disabled = !threeState.located;
  drawThreeSwatch(byId("three-art"));
  const targets = byId("three-targets");
  targets.replaceChildren();
  targets.hidden = threeState.phase !== "inspect";
  if (!targets.hidden) {
    for (let row = 0; row < 5; row++) {
      for (let column = 0; column < 7; column++) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "three-target";
        const selected = threeState.located && row === threeError.row && column === threeError.column;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
        button.disabled = threeState.located;
        button.style.left = (threeX(column) / 520 * 100) + "%";
        button.style.top = (threeY(row) / 290 * 100) + "%";
        button.setAttribute("aria-label", `Select stitch, row ${row + 1} from needle, column ${column + 1}`);
        button.addEventListener("click", () => {
          if (row === threeError.row && column === threeError.column) {
            threeState.located = true;
            threeHelp.reset("inspect");
            byId("three-feedback").textContent = "";
            renderThree();
            byId("three-diagnose").focus();
          } else threeMiss("That stitch matches the surrounding Vs. Look for a bump.");
        });
        targets.appendChild(button);
      }
    }
  }
  const repair = threeState.phase === "repair";
  byId("three-orient").hidden = !repair || !["catch", "pull"].includes(threeState.repair);
  byId("three-instruction").textContent = {
    secure: "Drag the hook tip onto the live loop on the needle to secure it.",
    release: "Drag the secured loop down to the next row to release one stitch.",
    catch: "Choose the appearance for row " + (3 - threeState.rebuilt) + ", then drag the hook to catch the next strand.",
    pull: "Drag the caught strand back through the held loop.",
    return: "Drag the recovered loop back onto the needle."
  }[threeState.repair];
  byId("three-progress").textContent = ["catch", "pull"].includes(threeState.repair)
    ? threeState.rebuilt + " of 3 rows rebuilt" : threeState.repair === "release"
      ? threeState.released + " of 3 loops released" : "";
  all("[data-orientation]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.orientation === threeState.orientation);
    button.setAttribute("aria-pressed", String(button.dataset.orientation === threeState.orientation));
    button.disabled = threeState.repair === "pull";
  });
  renderThreeHook();
}

function threeMiss(message) {
  threeHelp.miss();
  byId("three-feedback").textContent = message;
}

function goThree(phase) {
  if (phase !== "repair") closeRepairDemo();
  threeState.phase = phase;
  threeHelp.reset(phase);
  byId("three-feedback").textContent = "";
  renderThree();
  if (phase === "inspect") byId("three-evidence-intro").querySelector("h3").focus();
  else if (phase === "diagnose") byId("three-diagnosis-heading").querySelector("h3").focus();
  else document.querySelector('[data-three-panel="' + phase + '"] h3').focus();
}

function showThree(reset = false) {
  if (reset || !threeState.started || threeState.phase === "complete") {
    threeState = newThreeState();
    threeState.started = true;
  }
  closeRepairDemo();
  showGameScreen("case-three");
  drawThreeSwatch(byId("three-reference"), true);
  goThree(threeState.phase);
}

byId("start-case-three").addEventListener("click", () => showThree());
byId("three-back").addEventListener("click", () => {
  if (threeState.phase === "inspect") return showHome();
  threeControls();
  if (threeState.phase === "complete") {
    Object.assign(threeState, { repair: "secure", released: 0, rebuilt: 0, orientation: null });
    return goThree("repair");
  }
  goThree(threeState.phase === "repair" ? "diagnose" : "inspect");
});
byId("three-diagnose").addEventListener("click", () => {
  if (threeState.located) goThree("diagnose");
});
byId("three-replay").addEventListener("click", () => showThree(true));
byId("three-home").addEventListener("click", showHome);
all("[data-three-answer]").forEach((button) => button.addEventListener("click", () => {
  if (button.dataset.threeAnswer === "mismatch") goThree("repair");
  else threeMiss("The stitch count is unchanged. Compare the bump with the expected V shapes.");
}));
all("[data-orientation]").forEach((button) => button.addEventListener("click", () => {
  if (threeState.repair !== "catch") return;
  threeState.orientation = button.dataset.orientation;
  threeHelp.reset(threeState.phase);
  byId("three-feedback").textContent = "";
  renderThree();
}));

// Coordinates use the same 520 × 290 viewBox as the swatch.
function threeHookHome() {
  if (threeState.repair === "secure") return { x: 405, y: 242 };
  if (threeState.repair === "pull") return { x: 260, y: threeY(2 - threeState.rebuilt) + 8 };
  return { x: 260, y: threeY(threeState.released - threeState.rebuilt) - 8 };
}

function threeDropPoint() {
  switch (threeState.repair) {
    case "secure": return { x: 260, y: 22 };
    case "return": return { x: 310, y: 22 };
    case "release": return { x: 260, y: threeY(threeState.released + 1) - 8 };
    case "catch": return { x: 260, y: threeY(2 - threeState.rebuilt) + 8 };
    case "pull": return { x: 260, y: threeY(3 - threeState.rebuilt) - 8 };
    default: return null;
  }
}

function drawThreeDragYarn(point) {
  const yarn = byId("three-drag-yarn");
  const hidden = threeState.repair !== "pull" || threeState.phase !== "repair";
  yarn.toggleAttribute("hidden", hidden);
  if (hidden) return;
  const y = threeY(2 - threeState.rebuilt) + 8;
  yarn.querySelector("path").setAttribute("d", `M 239 ${y} Q 250 ${y - 8} ${point.x} ${point.y} Q 270 ${y - 8} 281 ${y}`);
}

function renderThreeHook() {
  const hook = byId("three-hook-control");
  const target = byId("three-drop-target");
  const visible = threeState.phase === "repair";
  hook.hidden = !visible;
  target.hidden = !visible;
  byId("three-drag-yarn").setAttribute("hidden", "");
  if (!visible) return;
  const home = threeHookHome();
  placeBoardPoint(hook, home);
  placeBoardPoint(target, threeDropPoint());
  hook.classList.toggle("three-hook-ready", threeState.repair !== "secure");
  hook.classList.toggle("three-hook-waiting", threeState.repair === "catch" && !threeState.orientation);
  drawThreeDragYarn(home);
}

function advanceThreeDrag() {
  const previousPoint = threeHookHome();
  const pulled = threeState.repair === "pull";
  const firstPull = threeState.rebuilt === 0;
  threeHelp.reset(threeState.phase);
  byId("three-feedback").textContent = "";
  switch (threeState.repair) {
    case "secure": threeState.repair = "release"; break;
    case "release":
      threeState.released++;
      if (threeState.released === 3) threeState.repair = "catch";
      break;
    case "catch": threeState.repair = "pull"; break;
    case "pull":
      if (threeState.orientation === "purl") {
        threeState.repair = "catch";
        threeState.orientation = null;
        renderThree();
        threeMiss("That would create a bump. Compare the result with the surrounding stitches.");
        return;
      }
      threeState.rebuilt++;
      threeState.orientation = null;
      threeState.repair = threeState.rebuilt === 3 ? "return" : "catch";
      byId("three-feedback").textContent = "Row restored.";
      break;
    case "return": threeState.repair = "done"; goThree("complete"); return;
  }
  threeHelp.reset(threeState.phase);
  renderThree();
  settleHeldLoop(".three-held .loop-motion", previousPoint, threeHookHome());
  if (pulled) playRepairDemo(firstPull ? 4400 : 1900, "three-repair-panel");
}

// Hints are specific to this case; the help controls are shared.
function threeHints(phase) {
  if (phase === "inspect") return ["Compare the swatch with the smooth V shapes.", "Look for one bump among the Vs."];
  if (phase === "diagnose") return ["Compare the stitch count with the intended fabric.", "Look at how the unusual stitch differs in texture from its neighbors."];
  if (phase !== "repair") return [];
  if (threeState.repair === "secure") return ["Secure the live loop first.", "Place the hook tip on the loop at the needle."];
  if (threeState.repair === "release") return ["Work down the affected column.", "Drag to the next loop while keeping the stitch secured."];
  if (threeState.repair === "return") return ["The column is restored.", "Move the loop back to the needle."];
  return ["Rebuild from the lowest strand upward.", "Compare the next stitch with the ones beside it."];
}

const threeControls = attachHookControls({
  hook: byId("three-hook-control"), target: byId("three-drop-target"),
  board: byId("three-board"), art: byId("three-art"),
  homePoint: threeHookHome, targetPoint: threeDropPoint, placeHook: placeBoardPoint,
  preview: drawThreeDragYarn, restore: renderThreeHook,
  canStart: () => threeState.phase === "repair" && (threeState.repair !== "catch" || Boolean(threeState.orientation)),
  onBlocked: () => threeMiss("Choose knit or purl before catching the strand."),
  onSuccess: advanceThreeDrag,
  onMiss: () => threeMiss("The hook returned to its starting position."),
  draggingClass: "three-dragging", nearClass: "three-near-target"
});
