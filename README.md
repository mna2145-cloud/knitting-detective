# Knitting Detective

This browser game has four playable cases, The Damaged Swatch, The Unexpected Hole, The Stitch That Breaks the Pattern, and The Seed Stitch Run.

## Open the draft

Open `index.html` in a browser. Keep `style.css` and the JavaScript files in the same folder.

Start the case, inspect the three clues, choose a diagnosis, and repair the stitch. Drag the hook tip into the loose loop, catch each strand, and pull it through the held loop. Return the recovered loop to the needle. **Control Settings** explains mouse, touch, and keyboard controls. The Stitch Guide is available throughout the game.

The four page Stitch Guide introduces stitches, compares knit and purl stitches, illustrates the right and wrong sides of stockinette, and shows ribbing.

During repair, **Slow Repair Demo** opens a close-up of the hook passing through the loop and pulling the next strand forward. The first completed pull plays slowly, and later pulls play faster. Pause, resume, or replay the close-up without changing game progress.

For **The Unexpected Hole**, inspect the count and pattern, identify the extra wrap, slide it off the needle, and ease the slack into the neighboring stitches. The case also includes a short illustration of undoing a worked yarn over.

For **The Stitch That Breaks the Pattern**, locate the unexpected bump and identify the mismatch. Move the hook to secure the loop, then release one row at a time. Choose the knit or purl appearance for each row, catch and pull the strand through, and return the loop to the needle. Drag with a pointer or select the hook and then the target with the keyboard.

For **The Seed Stitch Run**, compare stockinette, garter, and seed stitch charts to identify the pattern. The full seed stitch chart then opens. Find the dropped loop and read the chart while rebuilding three rows. The chart stays visible without highlighting the active square. Choose an appearance for each row and drag the hook to catch and pull the strand through.

## Files

- `index.html` contains the screens, buttons, guide, and feedback areas.
- `game-ui.js` contains shared navigation, progress, help, control settings, and hook interactions.
- `knit-art.js` draws shared knit and purl stitches, yarn strands, and initializes the crochet hook artwork.
- `style.css` controls layout, colors, the swatch drawings, and the brief stitch animation.
- `case-one.js` contains Case 1’s state, swatch drawing, and repair rules.
- `repair-demo.js` controls the shared repair close-up.
- `stitch-guide.js` controls the Stitch Guide.
- `case-two.js` contains the second case's state, swatch drawing, and slide and slack interactions.
- `case-three.js` contains the third case's selectable swatch, unraveling steps, and row-by-row orientation choices.
- `case-four.js` contains the seed stitch chart, patterned swatch, and repair interactions.

## Reading the JavaScript

1. Start with `newState()` to see what the game remembers, including the inspected clues and current repair step.
2. Follow `selectClue()` and `renderInspection()` to see how a click updates the evidence and unlocks the diagnosis.
3. Read `chooseDiagnosis()` to see the conditional that opens the repair.
4. Follow `performRepairAction()` and `renderRepair()` to see how valid moves advance the step and update the drawing.
5. Read `drawSwatch()` to see how loops generate the schematic stitches.
6. Read `createCaseHelp()` in `game-ui.js` for hints and reminders. Follow `attachHookControls()` to see how Cases 3 and 4 share pointer and keyboard input.

Three incorrect drops on the same step show a reminder. A successful move resets the count. Hints open only when requested.

## Draft scope

The swatches are stylized SVG drawings styled in `style.css`. Progress is held in memory while the page is open. Additional cases and saved progress can be considered later.

The workshop styling uses a warm paper background, a forest green header, and brass accents. System fonts and inline illustrations keep the draft independent of external assets.

## Styling the cases

The shared styles live in `style.css`. Start with the variables in `:root` to change the palette, spacing, and board dimensions. The stylesheet is grouped by page defaults, layouts, controls, shared components, repair layouts, knitting illustrations, animations, and responsive rules.

Use `case-heading`, `swatch-board`, `evidence-card`, `case-help`, and `feedback-message` for the corresponding parts of a case. The column repairs also share `column-hook`, `column-target`, and `column-yarn`. Keep case-specific rules for interactions or illustrations that genuinely differ.

Stitch shading and twist marks are shared through the drawing helpers and `style.css`. The crochet hook artwork is defined once in the `crochet-hook-art` template in `index.html`.

Cases 1, 3, and 4 share the held-loop settling motion and the same playable repair close-up. The case files still determine the stitch order and appearance.

## Code organization

Each case owns its game state and knitting rules. `game-ui.js` supplies shared navigation, help, and column controls. `knit-art.js` draws the yarn and stitches. `repair-demo.js` owns the close-up player, and `stitch-guide.js` owns the guide. The scripts load in dependency order from `index.html`.
