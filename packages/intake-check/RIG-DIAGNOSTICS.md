# Rig Diagnostics

The original Intake Check finds missing or mis-parented finger joints and invalid weights. This companion step checks what **actually moves** when a control is exercised. Both hands get individual digit sweeps, thumb opposition, two- and three-finger combinations, and a return-to-neutral check. A toe sweep is optional per side; a hand-only result never claims toes were tested.

```sh
node packages/intake-check/rig-diagnostics-cli.mjs
node packages/intake-check/rig-diagnostics-cli.mjs --fixture regression --json
node packages/intake-check/rig-diagnostics-cli.mjs --trace ./observations.json --json
```

The original synthetic examples prove the tool behaves as expected: the clean trace measures 16 sweeps, and the regression trace catches movement spilling from index to middle, an unmoving ring finger, and a thumb that doesn't return to neutral. Output identifies the fixture or actual trace. Exit codes: **0** passed, **1** measured defect or missing sweep, **2** invalid input or read error.

## Capture an actual rig in your engine

Use the `diagnosticPlan` identifiers from `rig-diagnostics.mjs`. Call `captureRigDiagnostics` directly from a JavaScript viewer, or record the same JSON structure from your engine. Convert observations to meters. Pick the same two or more ordered points for each digit in every frame. Prefer visible, skinned surface landmarks near the middle and tip, not just joint centers: a moving joint does not prove the mesh follows it. Use rest-consistent hand-local and foot-local frames so player/root travel doesn't get mistaken for cross-talk. Pause unrelated procedural motion and set the rig to the same neutral pose before the run.

```js
import {captureRigDiagnostics} from './packages/intake-check/rig-diagnostics.mjs';

const trace = await captureRigDiagnostics({
  reset: () => restoreTestBaseline(),
  pose: (id, amount, active) => applyTestControls(id, amount, active),
  observe: () => readSkinnedHandLandmarksInMeters(),
});
// Save JSON.stringify(trace), or pass it directly to analyzeRigDiagnostics.
```

The three functions above are hooks to provide from your viewer; they aren't toolkit exports. Return an observation object whose keys are `left.thumb`, `left.index`, `left.middle`, `left.ring`, `left.pinky`, and their `right.` equivalents; each value is an array of `[x,y,z]` points. For a supported toe region add `left.toe` or `right.toe` and pass `{toes:['left']}` (or the applicable sides). `pose` should set each named test control to an **absolute** normalized amount before `observe` reads the evaluated skin. Distinguish thumb opposition from thumb curl in your binding. Do not infer the anatomical correctness of an opposition pose from a magnitude check.

A JSON trace has `units: 'm'`, optional `toes`, and `runs`. Each run has `id` from the plan, `neutral` and `reset` observation objects, and `sweep`, an array of at least three observation objects as the control moves. The helper records 33%, 67%, and 100% and restores neutral even when the pose or sampling hooks throw. When authoring traces outside the helper, preserve the same ordered landmark membership across the sweep and reset.

## Interpret the report

Each active region must move at least 2 mm somewhere in the sweep. Each inactive region may drift up to 1 mm. Every sampled region must return within 0.5 mm of neutral. These are starting tolerances, not engine guarantees; `analyzeRigDiagnostics(trace, {minMotion, maxCrossTalk, maxReset})` accepts other positive meter limits. An absent sweep is a finding, not a pass.

This measures **sampled landmarks**, not all vertices. If you supply only bone markers, it only proves bone-marker motion. It does not verify anatomy, wrist rotations, toe articulation within a toe group, garment clipping, full-mesh tearing, extreme slider interactions, facial animation, or runtime timing. Continue to run the static GLB check and inspect the full mesh in the target viewer.

The checks follow the independent digit, combination, and reset procedure used in Character Studio intake. This package contains a portable implementation of that procedure and new synthetic landmark data, not a Studio runtime, character mesh, preset animation, or related private asset.
