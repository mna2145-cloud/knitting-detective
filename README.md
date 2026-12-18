# Knitting Detective

This browser game has two playable cases, The Damaged Swatch and The Unexpected Hole.

## Open the draft

Open `index.html` in a browser. Keep `style.css`, `script.js`, and `case-two.js` in the same folder.

Start the case, inspect the three clues, choose a diagnosis, and repair the stitch. Drag the hook tip into the loose loop, catch each strand, and pull it through the held loop. Return the recovered loop to the needle. **Control Settings** explains mouse, touch, and keyboard controls. The Stitch Guide is available throughout the game.

The four page Stitch Guide introduces stitches, compares knit and purl stitches, illustrates the right and wrong sides of stockinette, and shows ribbing.

During repair, **Slow Repair Demo** opens a close-up of the hook passing through the loop and pulling the next strand forward. The first completed pull plays slowly, and later pulls play faster. Pause, resume, or replay the close-up without changing game progress.

For **The Unexpected Hole**, inspect the count and pattern, identify the extra wrap, slide it off the needle, and ease the slack into the neighboring stitches. The case also includes a short illustration of undoing a worked yarn over.

## Files

- `index.html` contains the screens, buttons, guide, and feedback areas.
- `style.css` controls layout, colors, the swatch drawings, and the brief stitch animation.
- `script.js` contains the case data, game state, drawing functions, event listeners, and repair rules.
- `case-two.js` contains the second case's state, swatch drawing, and slide and slack interactions.

## Reading the JavaScript

1. Start with `newState()` to see what the game remembers, including the inspected clues and current repair step.
2. Follow `selectClue()` and `renderInspection()` to see how a click updates the evidence and unlocks the diagnosis.
3. Read `chooseDiagnosis()` to see the conditional that opens the repair.
4. Follow `performRepairAction()` and `renderRepair()` to see how valid moves advance the step and update the drawing.
5. Read `drawSwatch()` to see how loops generate the schematic stitches.
6. Look at `performRepairAction()`, the pointer event listeners, and `showNextHint()` for catching, pulling, dragging, and requested help.

Three incorrect drops on the same step show a reminder. A successful move resets the count. Hints open only when requested.

## Draft scope

The swatches are stylized SVG drawings styled in `style.css`. Progress is held in memory while the page is open. Additional cases and saved progress can be considered later.

The workshop styling uses a warm paper background, a forest green header, and brass accents. System fonts and inline illustrations keep the draft independent of external assets.
