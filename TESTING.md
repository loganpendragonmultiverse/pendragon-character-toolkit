# Testing

For contact review, run `node --test tests/strain.test.mjs`. Open the packaged example, compare a forced miss, select the peak and reimport the report. Confirm the comparison is recalculated and the seam slider changes only the synthetic ribbon.

`npm test` regenerates the synthetic GLBs and runs the tests. Rig Check exercises known-good and deliberately broken inputs. Shape Sliders covers both endpoints, independent controls, combined writes, clamps and reset. Body Response covers two actors, time-step subdivision, overlap limits, recovery, and separate input/output buffers.

`npm run check` checks the JavaScript modules and `npm run build` produces the three ZIPs plus the Shared Motion ZIP and checksums. Browser-smoke the packaged files, not only the source checkout: open each demo on a phone-size viewport, adjust both extremes, apply and release pressure on both actors, reset one while the other is still active, and make sure all examples load without contacting an outside server. For Shared Motion, play, pause, scrub and replay the original sample clips on both rigs. Check for different bone names, proportions, and shared timing. Rig Check still needs separate skin-surface verification in your DCC.

For v0.4, compare the face GLB in an independent glTF importer and verify that eyelids are actual vertex targets and eye nodes rotate. Swap hairstyles, check them from multiple angles, and reset one actor independently. These are synthetic fixtures, not a substitute for testing your own scalp, straps and outfit in motion.

For v0.7, compare clean and slipping gait traces, per-foot stance time, and timestamped transitions. In the contact demo verify reachable and unreachable targets across both arm proportions, including a moving hinge trace.

## 1.0 acceptance

Start with a fresh copy of the full release ZIP outside the checkout. Run Intake Check on the shipped fixtures, run a planted failure, open Starter Scene from the unpacked folder, and verify both rigs through motion, blink, style swap and a tracked moving handle. Check the smaller standalone ZIPs separately. The browser demo must not make outside network requests after extraction.

## 1.3 acceptance

From clean copies of the full and Intake Check ZIPs, run `node packages/intake-check/rig-diagnostics-cli.mjs` for the clean example (exit 0) and add `--fixture regression --json` for the planted failures (exit 1). Verify cross-talk, a digit with no motion, and a reset failure are reported separately.

## 1.6 acceptance

Scrub and run each equipment example on both rigs, then force an unreachable grip. Compare both foot and hand readouts. Press and release the pad and confirm it briefly overshoots and returns to neutral. Repeat with the standalone archives.

## Measure contact drift across five frame rates

Run node --test tests/frame-drift.test.mjs to compare both rigs on all three stations at 24, 30, 60, 90 and 120 Hz. Each half second is checked against an absolute-time sample.
