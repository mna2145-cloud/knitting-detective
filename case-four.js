// The chart and swatch share a front-view seed stitch pattern.
const fourX = (column) => 92 + column * 84;
const fourAppearance = (row, column) => (row + column) % 2 === 0 ? "knit" : "purl";

function newFourState() {
  return { started: false, phase: "inspect", patternIdentified: false, located: false, repair: "secure", rebuilt: 0, orientation: null };
}

let fourState = newFourState();
const fourHelp = createCaseHelp("four-help", fourHints);

function updateCaseFourCard() {
  byId("start-case-four").textContent = fourState.started
    ? (fourState.phase === "complete" ? "Play Again" : "Resume Case") : "Start Case";
}

// These charts describe stitch appearances from the front of the fabric.
function drawFourPatternOptions() {
  const options = byId("four-pattern-options");
  const patterns = [
    { name: "Stockinette", appearance: () => "knit" },
    { name: "Garter stitch", appearance: (row) => row % 2 === 0 ? "knit" : "purl" },
    { name: "Seed stitch", appearance: (row, column) => fourAppearance(row, column) }
  ];
  patterns.forEach((pattern) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pattern-option";
    const title = document.createElement("strong");
    title.textContent = pattern.name;
    button.appendChild(title);
    const chart = document.createElement("span");
    chart.className = "pattern-mini-chart";
    chart.setAttribute("role", "img");
    const rows = [];
    for (let row = 0; row < 4; row++) {
      const symbols = [];
      for (let column = 0; column < 4; column++) {
        const appearance = pattern.appearance(row, column);
        const square = document.createElement("span");
        square.textContent = appearance === "knit" ? "V" : "•";
        square.setAttribute("aria-hidden", "true");
        chart.appendChild(square);
        symbols.push(appearance);
      }
      rows.push(symbols.join(", "));
    }
    chart.setAttribute("aria-label", "Front view, rows from top to bottom. " + rows.join(". "));
    button.appendChild(chart);
    button.addEventListener("click", () => {
      if (fourState.phase !== "inspect" || fourState.patternIdentified) return;
      if (pattern.name !== "Seed stitch") {
        fourMiss("Compare the intact stitches across each row and between rows. Try another chart.");
        return;
      }
      fourState.patternIdentified = true;
      fourHelp.reset(fourState.phase);
      byId("four-feedback").textContent = "Seed stitch identified. Now find the dropped loop.";
      renderFour();
      byId("four-find-loop").focus();
    });
    options.appendChild(button);
  });
}

function drawFourChart() {
  const table = byId("four-chart-table");
  const head = document.createElement("thead");
  const headings = document.createElement("tr");
  ["Row", "1", "2", "3", "4", "5"].forEach((label, index) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = index ? `Col ${label}` : label;
    headings.appendChild(cell);
  });
  head.appendChild(headings);
  const body = document.createElement("tbody");
  for (let row = 0; row < 5; row++) {
    const line = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = String(5 - row);
    line.appendChild(label);
    for (let column = 0; column < 5; column++) {
      const appearance = fourAppearance(row, column);
      const cell = document.createElement("td");
      cell.textContent = appearance === "knit" ? "V" : "•";
      cell.setAttribute("aria-label", `${appearance} appearance`);
      line.appendChild(cell);
    }
    body.appendChild(line);
  }
  table.append(head, body);
}

function drawFourSwatch() {
  let fabric = "";
  const returned = fourState.repair === "done";
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 5; column++) {
      const x = fourX(column);
      const y = columnRowY(row);
      const missing = column === 2 && row < 3 && row < 3 - fourState.rebuilt;
      fabric += missing
        ? yarnCord(`M ${x - 22} ${y + 8} Q ${x} ${y - 1} ${x + 22} ${y + 8}`)
        : drawStitch(x, y, fourAppearance(row, column));
    }
  }
  let loops = "";
  for (let column = 0; column < 5; column++) {
    if (column === 2 && !returned) continue;
    const x = fourX(column);
    loops += yarnCord(`M ${x - 12} 30 Q ${x - 18} 7 ${x} 7 Q ${x + 18} 7 ${x + 12} 30`);
  }
  if (!returned) {
    const y = columnRowY(3 - fourState.rebuilt) - 8;
    fabric += drawColumnHeldLoop(y);
  }
  byId("four-art").innerHTML = '<svg viewBox="0 0 520 290" role="img" aria-label="Front view of seed stitch swatch">'
    + '<rect width="520" height="290" rx="8" fill="#e9dfca"/>'
    + '<path class="needle-shadow" d="M 18 24 H 502"/><path class="needle" stroke="#9b7852" d="M 18 22 H 502"/>'
    + loops + fabric + '</svg>';
}

function fourHomePoint() {
  if (fourState.repair === "secure") return { x: 405, y: 242 };
  if (fourState.repair === "pull") return { x: boardCenterX, y: columnRowY(2 - fourState.rebuilt) + 8 };
  return { x: boardCenterX, y: columnRowY(3 - fourState.rebuilt) - 8 };
}

function fourTargetPoint() {
  switch (fourState.repair) {
    case "secure": return { x: boardCenterX, y: columnRowY(3) - 8 };
    case "catch": return { x: boardCenterX, y: columnRowY(2 - fourState.rebuilt) + 8 };
    case "pull": return { x: boardCenterX, y: columnRowY(3 - fourState.rebuilt) - 8 };
    case "return": return { x: 310, y: 22 };
    default: return null;
  }
}

function fourMiss(message) {
  fourHelp.miss();
  byId("four-feedback").textContent = message;
}

function drawFourDragYarn(point) {
  const strandY = fourState.phase === "repair" && fourState.repair === "pull"
    ? columnRowY(2 - fourState.rebuilt) + 8 : null;
  drawColumnDragYarn("four-drag-yarn", point, strandY);
}

function renderFourHook() {
  renderColumnHook({
    hook: byId("four-hook"), target: byId("four-drop-target"),
    yarn: byId("four-drag-yarn"), visible: fourState.phase === "repair",
    homePoint: fourHomePoint, targetPoint: fourTargetPoint, preview: drawFourDragYarn,
    ready: fourState.repair !== "secure",
    waiting: fourState.repair === "catch" && !fourState.orientation
  });
}

function renderFour() {
  setRepairLayout("case-four", fourState.phase);
  setDiagnosisHeading("four-diagnosis-heading", fourState.phase);
  updateCaseBack("four-back", fourState.phase,
    fourState.patternIdentified ? "Pattern Identification" : "Case List");
  if (fourState.phase === "inspect" && fourState.patternIdentified) {
    byId("four-back").textContent = "← Back to Pattern Identification";
  }
  renderCaseProgress("case-four", "four-phase", fourState.phase);
  casePhases.forEach((phase) => {
    document.querySelector(`[data-four-panel="${phase}"]`).hidden = phase !== fourState.phase;
  });
  drawFourSwatch();
  byId("four-pattern-choice").hidden = fourState.patternIdentified;
  byId("four-find-loop").hidden = !fourState.patternIdentified;
  byId("four-chart").hidden = !fourState.patternIdentified;
  byId("four-evidence-intro").hidden = fourState.phase !== "inspect";
  byId("four-evidence-actions").hidden = fourState.phase !== "inspect";
  byId("four-evidence-intro").querySelector("h3").textContent = fourState.patternIdentified
    ? "Find the Dropped Loop" : "Identify the Pattern";
  byId("four-clue-progress").textContent = (Number(fourState.patternIdentified) + Number(fourState.located)) + " of 2 steps completed";
  byId("four-diagnose").disabled = !fourState.located;
  const targets = byId("four-targets");
  targets.replaceChildren();
  targets.hidden = fourState.phase !== "inspect" || !fourState.patternIdentified;
  if (!targets.hidden) {
    for (let column = 0; column < 5; column++) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "stitch-target";
      const selected = fourState.located && column === 2;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.disabled = fourState.located;
      placeBoardPoint(button, { x: fourX(column), y: columnRowY(3) - 8 });
      button.setAttribute("aria-label", `Inspect loop in column ${column + 1}`);
      button.addEventListener("click", () => {
        if (column === 2) {
          fourState.located = true;
          fourHelp.reset("inspect");
          byId("four-feedback").textContent = "";
          renderFour();
          byId("four-diagnose").focus();
        } else fourMiss("Look for the loose loop beneath the ladder.");
      });
      targets.appendChild(button);
    }
  }
  const repair = fourState.phase === "repair";
  byId("four-orient").hidden = !repair || !["catch", "pull"].includes(fourState.repair);
  byId("four-instruction").textContent = {
    secure: "Drag the hook to the loose loop to secure it.",
    catch: "Read the chart and choose the next stitch appearance. Drag to catch the next strand.",
    pull: "Drag the caught strand through the held loop.",
    return: "Return the recovered loop to the needle."
  }[fourState.repair];
  byId("four-progress").textContent = repair ? `${fourState.rebuilt} of 3 rows rebuilt` : "";
  all("[data-four-orientation]").forEach((button) => {
    const selected = button.dataset.fourOrientation === fourState.orientation;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    button.disabled = fourState.repair === "pull";
  });
  renderFourHook();
}

function goFour(phase) {
  if (phase !== "repair") closeRepairDemo();
  fourState.phase = phase;
  fourHelp.reset(phase);
  byId("four-feedback").textContent = "";
  renderFour();
  if (phase === "inspect") byId("four-evidence-intro").querySelector("h3").focus();
  else if (phase === "diagnose") byId("four-diagnosis-heading").querySelector("h3").focus();
  else document.querySelector('[data-four-panel="' + phase + '"] h3').focus();
}

function showFour(reset = false) {
  if (reset || !fourState.started || fourState.phase === "complete") {
    fourState = newFourState();
    fourState.started = true;
  }
  closeRepairDemo();
  showGameScreen("case-four");
  goFour(fourState.phase);
}

byId("start-case-four").addEventListener("click", () => showFour());
byId("four-back").addEventListener("click", () => {
  fourControls();
  if (fourState.phase === "inspect") {
    if (!fourState.patternIdentified) return showHome();
    fourState.patternIdentified = false;
    fourState.located = false;
    byId("four-feedback").textContent = "";
    renderFour();
    byId("four-evidence-intro").querySelector("h3").focus();
    return;
  }
  if (fourState.phase === "complete") {
    Object.assign(fourState, { repair: "secure", rebuilt: 0, orientation: null });
    return goFour("repair");
  }
  goFour(fourState.phase === "repair" ? "diagnose" : "inspect");
});
byId("four-diagnose").addEventListener("click", () => {
  if (fourState.located) goFour("diagnose");
});
byId("four-replay").addEventListener("click", () => showFour(true));
byId("four-home").addEventListener("click", showHome);
all("[data-four-answer]").forEach((button) => button.addEventListener("click", () => {
  if (button.dataset.fourAnswer === "dropped") goFour("repair");
  else fourMiss("Look for a loose loop and the horizontal strands above it.");
}));
all("[data-four-orientation]").forEach((button) => button.addEventListener("click", () => {
  if (fourState.repair !== "catch") return;
  fourState.orientation = button.dataset.fourOrientation;
  fourHelp.reset(fourState.phase);
  byId("four-feedback").textContent = "";
  renderFour();
}));

function advanceFourDrag() {
  const previousPoint = fourHomePoint();
  const pulled = fourState.repair === "pull";
  const firstPull = fourState.rebuilt === 0;
  byId("four-feedback").textContent = "";
  switch (fourState.repair) {
    case "secure": fourState.repair = "catch"; break;
    case "catch": fourState.repair = "pull"; break;
    case "pull": {
      const expected = fourAppearance(2 - fourState.rebuilt, 2);
      if (fourState.orientation !== expected) {
        fourState.repair = "catch";
        fourState.orientation = null;
        renderFour();
        fourMiss("That appearance does not match the chart. Reconsider the next square.");
        return;
      }
      fourState.rebuilt++;
      fourState.orientation = null;
      fourState.repair = fourState.rebuilt === 3 ? "return" : "catch";
      byId("four-feedback").textContent = "Row restored.";
      break;
    }
    case "return": fourState.repair = "done"; goFour("complete"); return;
  }
  fourHelp.reset(fourState.phase);
  renderFour();
  settleHeldLoop(".column-held .loop-motion", previousPoint, fourHomePoint());
  if (pulled) playRepairDemo(firstPull ? repairDemoSlowDuration : repairDemoFastDuration, "four-repair-panel");
}

function fourHints(phase) {
  if (phase === "diagnose") return ["Look at the loose loop and the strands above it.", "A loop has slipped out of the fabric."];
  if (phase !== "repair") return [];
  if (fourState.repair === "secure") return ["Secure the loose loop first.", "Drag the hook tip into the loop."];
  if (fourState.repair === "return") return ["The column is rebuilt.", "Return the loop to the needle."];
  return ["Read the next row from the bottom of the chart upward.", "Choose the appearance for the affected column, then catch and pull the strand."];
}

const fourControls = attachHookControls({
  hook: byId("four-hook"), target: byId("four-drop-target"),
  board: byId("four-board"), art: byId("four-art"),
  homePoint: fourHomePoint, placeHook: placeBoardPoint,
  preview: drawFourDragYarn, restore: renderFourHook,
  canStart: () => fourState.phase === "repair" && (fourState.repair !== "catch" || Boolean(fourState.orientation)),
  onBlocked: () => fourMiss("Choose a stitch appearance from the chart first."),
  onSuccess: advanceFourDrag,
  onMiss: () => fourMiss("The hook returned to its starting position."),
  draggingClass: "column-dragging", nearClass: "column-near-target"
});

drawFourChart();
drawFourPatternOptions();
