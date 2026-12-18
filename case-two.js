// Case 02 keeps its own progress so players can return to either case.
const yoPositions = [40, 89, 138, 187, 236, 285, 334, 476];
const yoExtraX = 390;
const yoLoops = [...yoPositions, yoExtraX].sort((a, b) => a - b);
const yoPhases = ["inspect", "diagnose", "repair", "complete"];
const yoClues = [
  "There are 9 loops on the needle. The row should have 8 stitches.",
  "The pattern says to work 8 stitches in stockinette. This row has no increases.",
  "The extra wrap has no V-shaped stitch beneath it. It would leave a hole if knitted."
];

function newYoState() {
  return {
    started: false, phase: "inspect", seen: [], step: "select",
    eased: [], misses: 0, hintLevel: 0
  };
}

let yoState = newYoState();
let yoDrag = null;
let yoSlideTimer = 0;

function updateCaseTwoCard() {
  byId("start-case-two").textContent = yoState.started
    ? (yoState.phase === "complete" ? "Play Again" : "Resume Case")
    : "Start Case";
}

function showCaseTwo(reset = false) {
  if (reset || !yoState.started || yoState.phase === "complete") {
    clearTimeout(yoSlideTimer);
    yoState = newYoState();
    yoState.started = true;
  }
  closeRepairDemo();
  byId("home").hidden = true;
  byId("case-screen").hidden = true;
  byId("case-two").hidden = false;
  renderYo();
  document.querySelector('[data-yo-panel="' + yoState.phase + '"] h3').focus();
}

function yoCord(path) {
  return '<g class="cord"><path class="yarn-shadow" d="' + path + '"/>'
    + '<path class="yarn-body" stroke="url(#yo-yarn)" d="' + path + '"/>'
    + '<path class="yarn-light" d="' + path + '"/></g>';
}

function drawYoSwatch() {
  const removed = yoState.phase === "complete" || yoState.step === "ease" || yoState.step === "done";
  let back = "";
  let front = "";
  let fabric = "";
  yoPositions.forEach((x, index) => {
    const eased = (index === 6 && yoState.eased.includes("left"))
      || (index === 7 && yoState.eased.includes("right"));
    const depth = eased ? 5 : 0;
    back += yoCord("M " + (x - 12) + " 22 Q " + (x - 17) + " 7 " + x + " 7 Q "
      + (x + 17) + " 7 " + (x + 12) + " 22");
    front += yoCord("M " + (x - 12) + " 22 Q " + (x - 15) + " 28 " + (x - 20) + " 35"
      + " C " + (x - 20 - depth) + " 49 " + (x - 8) + " 64 " + x + " " + (73 + depth)
      + " C " + (x + 8) + " 64 " + (x + 20 + depth) + " 49 " + (x + 20) + " 35"
      + " Q " + (x + 15) + " 28 " + (x + 12) + " 22");
    for (let row = 1; row < 5; row++) {
      const y = 48 + row * 46;
      fabric += yoCord("M " + (x - 20) + " " + (y - 19)
        + " Q " + (x - 19) + " " + (y + 2) + " " + x + " " + (y + 19)
        + " Q " + (x + 19) + " " + (y + 2) + " " + (x + 20) + " " + (y - 19));
    }
  });

  const extra = removed ? "" : '<g id="yo-extra"'
    + (yoState.step === "sliding" ? ' class="yo-sliding"' : "") + '>'
    + yoCord("M 372 43 Q 370 22 377 12 Q 390 2 403 12 Q 410 22 408 43")
    + '</g>';
  const slack = removed
    ? yoCord("M 354 35 Q 402 " + (35 + 28 * (2 - yoState.eased.length)) + " 456 35")
    : yoCord("M 354 35 Q 366 39 372 43 M 408 43 Q 435 52 456 35");

  byId("yo-art").innerHTML = '<svg viewBox="0 0 520 290" role="img" aria-label="Swatch with '
    + (removed ? "eight" : "nine") + ' loops on the needle">'
    + '<defs><linearGradient id="yo-yarn" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="520" y2="290">'
    + '<stop stop-color="#a9bca0"/><stop offset=".45" stop-color="#658a71"/><stop offset="1" stop-color="#385e4d"/>'
    + '</linearGradient><linearGradient id="yo-metal" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="28">'
    + '<stop stop-color="#e0c394"/><stop offset=".5" stop-color="#9b7852"/><stop offset="1" stop-color="#68513b"/>'
    + '</linearGradient></defs><rect width="520" height="290" rx="8" fill="#e9dfca"/>'
    + back + '<path class="needle-shadow" d="M 22 24 H 394 M 462 24 H 520"/>'
    + '<path class="needle" stroke="url(#yo-metal)" d="M 22 22 H 394 M 462 22 H 520"/>'
    + '<circle cx="18" cy="22" r="7" fill="#806244"/>'
    + '<path d="M 394 16 L 416 22 L 394 28 Z M 440 22 L 462 16 L 462 28 Z" fill="url(#yo-metal)"/>'
    + front + fabric + slack + extra + '</svg>';
}

function renderYo() {
  yoPhases.forEach((phase) => {
    document.querySelector('[data-yo-panel="' + phase + '"]').hidden = phase !== yoState.phase;
    const marker = document.querySelector('[data-yo-phase="' + phase + '"]');
    marker.classList.toggle("current", phase === yoState.phase);
    if (phase === yoState.phase) marker.setAttribute("aria-current", "step");
    else marker.removeAttribute("aria-current");
  });
  drawYoSwatch();
  const removed = yoState.step === "ease" || yoState.step === "done" || yoState.phase === "complete";
  byId("yo-count").textContent = yoState.seen.length
    ? (removed ? "8 loops on the needle" : "9 loops on the needle")
    : "Count the loops on the needle.";
  all("[data-yo-clue]").forEach((button) => {
    const index = Number(button.dataset.yoClue);
    button.disabled = index > yoState.seen.length;
    button.classList.toggle("selected", yoState.seen.includes(index));
  });
  byId("yo-clue-text").textContent = yoState.seen.length
    ? yoClues[yoState.seen[yoState.seen.length - 1]]
    : "Start by counting the loops on the needles.";
  byId("yo-clue-text").classList.toggle("sr-only", yoState.seen.length > 0);
  renderNotebook("yo-notes", yoState.seen, yoClues);
  byId("yo-diagnose").disabled = yoState.seen.length !== yoClues.length;

  const repairing = yoState.phase === "repair";
  byId("yo-choices").hidden = !repairing || yoState.step !== "select";
  byId("yo-slide").hidden = !repairing || yoState.step !== "slide";
  byId("yo-drop").hidden = !repairing || yoState.step !== "slide";
  byId("yo-slide-button").hidden = !repairing || yoState.step !== "slide";
  byId("yo-ease").hidden = !repairing || yoState.step !== "ease";
  byId("yo-finish").hidden = !repairing || yoState.step !== "done";
  byId("yo-hint").hidden = yoState.phase === "complete";
  byId("yo-reminder").hidden = yoState.misses < 3;
  byId("yo-instruction").textContent = {
    select: "Select the unworked extra loop on the needle.",
    slide: "Slide the selected loop toward the needle tip and let it fall off.",
    sliding: "The extra wrap is sliding off the needle.",
    ease: "Ease the loose yarn into the neighboring stitches on both sides.",
    done: "The slack is distributed and the stitch count is back to 8."
  }[yoState.step];
  all("[data-ease]").forEach((button) => {
    button.disabled = yoState.eased.includes(button.dataset.ease);
  });

  const choices = byId("yo-choices");
  choices.innerHTML = "";
  if (repairing && yoState.step === "select") {
    yoLoops.forEach((x, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "yo-loop-choice";
      button.style.left = (x / 520 * 100) + "%";
      button.setAttribute("aria-label", "Select loop " + (index + 1));
      button.title = "Loop " + (index + 1);
      button.addEventListener("click", () => selectYoLoop(index));
      choices.appendChild(button);
    });
  }
  byId("yo-slide").style.left = (yoExtraX / 520 * 100) + "%";
  byId("yo-drop").style.left = (430 / 520 * 100) + "%";
}

function resetYoHelp() {
  yoState.misses = 0;
  yoState.hintLevel = 0;
  byId("yo-feedback").textContent = "";
  byId("yo-hint-text").hidden = true;
}

function goYoPhase(phase) {
  yoState.phase = phase;
  resetYoHelp();
  renderYo();
  document.querySelector('[data-yo-panel="' + phase + '"] h3').focus();
}

function yoMiss(message) {
  yoState.misses++;
  byId("yo-feedback").textContent = message;
  byId("yo-reminder").hidden = yoState.misses < 3;
}

function selectYoLoop(index) {
  if (yoLoops[index] !== yoExtraX) {
    yoMiss("That loop belongs to a V-shaped stitch. Look for the extra wrap.");
    return;
  }
  yoState.step = "slide";
  resetYoHelp();
  renderYo();
  byId("yo-slide-button").focus();
}

function slideYoOff() {
  if (yoState.step !== "slide") return;
  yoState.step = "sliding";
  resetYoHelp();
  renderYo();
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340;
  yoSlideTimer = setTimeout(() => {
    yoState.step = "ease";
    renderYo();
    byId("yo-feedback").textContent = "The extra loop is off the needle. Ease the slack next.";
  }, delay);
}

byId("start-case-two").addEventListener("click", () => showCaseTwo());
byId("yo-replay").addEventListener("click", () => showCaseTwo(true));
byId("yo-home").addEventListener("click", showHome);
all("[data-yo-clue]").forEach((button) => button.addEventListener("click", () => {
  const index = Number(button.dataset.yoClue);
  if (index > yoState.seen.length) return;
  if (!yoState.seen.includes(index)) yoState.seen.push(index);
  renderYo();
}));
byId("yo-diagnose").addEventListener("click", () => goYoPhase("diagnose"));
all("[data-yo-answer]").forEach((button) => button.addEventListener("click", () => {
  if (button.dataset.yoAnswer === "accidental") goYoPhase("repair");
  else yoMiss("Check whether the pattern calls for an increase.");
}));
byId("yo-slide-button").addEventListener("click", slideYoOff);
all("[data-ease]").forEach((button) => button.addEventListener("click", () => {
  const side = button.dataset.ease;
  if (yoState.eased.includes(side)) return;
  yoState.eased.push(side);
  if (yoState.eased.length === 2) yoState.step = "done";
  resetYoHelp();
  renderYo();
  byId("yo-feedback").textContent = "Slack eased " + side + ".";
  if (yoState.step === "done") byId("yo-finish").focus();
}));
byId("yo-finish").addEventListener("click", () => goYoPhase("complete"));

const yoSlide = byId("yo-slide");
function moveYoSlide(event) {
  const art = byId("yo-art").querySelector("svg").getBoundingClientRect();
  const dx = Math.max(0, Math.min(55, (event.clientX - yoDrag.startX) / art.width * 520));
  yoDrag.dx = dx;
  byId("yo-extra").setAttribute("transform", "translate(" + dx + " 0)");
  yoSlide.style.left = ((yoExtraX + dx) / 520 * 100) + "%";
  byId("yo-board").classList.toggle("target-preview", yoExtraX + dx >= 426);
}
function clearYoSlide() {
  yoDrag = null;
  const extra = byId("yo-extra");
  if (extra) extra.removeAttribute("transform");
  yoSlide.style.left = (yoExtraX / 520 * 100) + "%";
  byId("yo-board").classList.remove("target-preview");
}
yoSlide.addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || yoState.step !== "slide") return;
  yoDrag = { id: event.pointerId, startX: event.clientX, dx: 0 };
  yoSlide.setPointerCapture(event.pointerId);
});
yoSlide.addEventListener("pointermove", (event) => {
  if (yoDrag && yoDrag.id === event.pointerId) moveYoSlide(event);
});
yoSlide.addEventListener("pointerup", (event) => {
  if (!yoDrag || yoDrag.id !== event.pointerId) return;
  moveYoSlide(event);
  const dx = yoDrag.dx;
  clearYoSlide();
  if (yoExtraX + dx >= 426) slideYoOff();
  else if (dx > 6) yoMiss("Slide the loop all the way to the needle tip.");
});
yoSlide.addEventListener("pointercancel", clearYoSlide);
yoSlide.addEventListener("lostpointercapture", clearYoSlide);
yoSlide.addEventListener("click", (event) => { if (event.detail === 0) slideYoOff(); });

byId("yo-hint").addEventListener("click", () => {
  const hints = yoState.phase === "inspect"
    ? ["Compare the loop count with the pattern.", "Look for a wrap without a V below it."]
    : yoState.phase === "diagnose"
      ? ["The pattern calls for no increase.", "The extra wrap is an accidental yarn over."]
      : yoState.step === "select"
        ? ["Look for a loop without a V beneath it.", "The extra wrap is nearest the needle tip."]
        : yoState.step === "slide"
          ? ["Move the wrap toward the tip.", "Drag it past the tip or use Slide Selected Loop Off."]
          : ["Share the slack with the stitches on both sides.", "Select each Ease Slack button."];
  const text = byId("yo-hint-text");
  if (!text.hidden) yoState.hintLevel = Math.min(hints.length - 1, yoState.hintLevel + 1);
  text.textContent = hints[yoState.hintLevel];
  text.hidden = false;
});
