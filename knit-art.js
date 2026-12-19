// Shared yarn, stitch, and crochet hook artwork for the cases.
// Coordinates use the 520 × 290 swatch viewBox.
function yarnCord(path) {
  return `<g class="cord">
    <path class="yarn-shadow" d="${path}"/>
    <path class="yarn-body" d="${path}"/>
    <path class="yarn-light" d="${path}"/>
  </g>`;
}

function drawStitch(x, y, appearance, options = {}) {
  const width = options.halfWidth ?? 22;
  if (appearance === "purl") {
    return yarnCord(`M ${x - width} ${y + 5}
      Q ${x - width * 0.75} ${y - 12} ${x} ${y - 6}
      Q ${x + width * 0.75} ${y - 12} ${x + width} ${y + 5}
      Q ${x} ${y + 16} ${x - width} ${y + 5}`);
  }
  const path = `M ${x - width} ${y - 19}
    C ${x - width} ${y - 4} ${x - width * 9 / 22} ${y + 11} ${x} ${y + 19}
    C ${x + width * 9 / 22} ${y + 11} ${x + width} ${y - 4} ${x + width} ${y - 19}`;
  const twist = `M ${x - width - 2} ${y - 9} l 10 4 M ${x + 11} ${y + 2} l 10 -5`;
  return yarnCord(path)
    + `<path class="yarn-twist" d="${twist}"/>`;
}

// Clone the same hook into each repair control.
const hookTemplate = document.getElementById("crochet-hook-art");
document.querySelectorAll("[data-crochet-hook]").forEach((control) => {
  control.replaceChildren(hookTemplate.content.cloneNode(true));
});

// The live loop in a column repair uses the same shape in both cases.
function drawColumnHeldLoop(y) {
  const x = boardCenterX;
  const path = `M ${x} ${y + 15} Q ${x - 16} ${y - 3} ${x - 9} ${y - 12}
    Q ${x} ${y - 20} ${x + 9} ${y - 12}
    Q ${x + 16} ${y - 3} ${x} ${y + 15}`;
  return '<g class="column-held"><g class="loop-motion">' + yarnCord(path) + '</g></g>';
}
