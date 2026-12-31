# Changelog

## 1.7.0 — 2026-12-30

### Joint diagnostics and repeatable contact review

- Inspect triangle compression and stretch on a synthetic bend. Select an elbow or knee and change the seam weighting.
- Compare peak hand and foot errors across two rigs, then jump to the worst frame.
- Save a local contact report with a two-second reference target clip and replay its settings at 24, 30 or 60 fps.

Open Contact Examples in the full toolkit or the separate contact archive. These geometric checks do not measure every surface defect.


- Measure contact drift across five frame rates.

## 1.6.0 - Equipment Contact and Pressure Pad

- Added rowing, alternating climbing targets and tethered sled push to Contact Examples. Both sample rigs show hand and foot target error while they move. These are small examples, not gameplay controllers or physics simulations.
- Added a separate neutral pressure-pad example that springs back past neutral before settling; the original Body Response module keeps its existing behavior.

## 1.3.0 - Rig Diagnostics

- Added Rig Diagnostics to Intake Check for posed landmark traces. It checks expected motion, unwanted movement in neighboring digits, and return to neutral. Includes a clean sample and a sample with three planted failures.
- Added capture guidance for both hands, isolated thumbs and fingers, paired and grouped finger motion, and toes on rigs that support them. This is a movement check, not a mesh-tear or visual certification tool.

## 1.0.0 — 2026-12-06

- Added one Starter Scene that brings together an original GLB rig check, shared walk playback, real blinking geometry, a hair swap, and a hand following a moving handle on two body sizes.
- Added one Intake Check command with readable and JSON reports. Run the known-good samples, plant a known defect to test the report, or check a local GLB or gait trace.
- Added fresh-install instructions for the full bundle and both standalone downloads, plus explicit compatibility limits. The previous standalone demos and downloads are still included. Nothing from the private Studio, animal roster, Relationship Simulator, wardrobe, or cloth was added.

## 0.7.0 — 2026-12-06

- Added Animal Gait Check for total foot sliding, stance intervals, and transition timing using world-space foot traces and explicit contact labels. Compare planted and slipping synthetic quadruped steps in the demo.
- Added Contact Examples: two hands meeting and a hand following a hinged door handle. Compare different arm proportions and see when an exact target is out of reach.
- Both tools have separate downloads. No imported animal roster, Relationship Simulator, wardrobe, or cloth solver is included.

## 0.4.0 — 2026-12-06

- Added Face Controls. The sample GLB has named blend shapes, separate rotating eyes, and its own preview clip. The browser demo adds expression presets and individual sliders.
- Added Modular Hair. Two original styles fit to three scalp anchors on two different head shapes. The loose parts lag with motion and each head resets separately.
- Added separate downloads and demos for both tools, and tests for named geometry targets, missing bindings, scalp fit, root hold, and per-actor reset.

## 0.3.0 — 2026-12-06

- Added Shared Motion. Map a clip by joint role instead of the bone name. The player keeps the target’s proportions and reports missing animated roles.
- Added original walk-in-place, run-in-place and wave clips, a JSON manifest, and a demo you can play, pause or scrub on two different rigs.
- Added tests for bone-axis changes, loop timing, missing roles, player isolation and one-shot playback.

## 0.2.0 — 2026-12-06

- Added Shape Sliders. A profile now keeps the label, neutral, and range for each control. Bind it to named morphs or to your own bone and runtime adapters. Controls can share a target without overwriting each other.
- Added Body Response. Send a contact point, direction, and strength to a local surface and get a bounded push-in and recovery. Resetting one actor leaves the other alone.
- Added separate downloads and demos for both tools. Rig Check remains available with its original checks and intake checklist.
- Added tests for combined slider limits and reset, failed adapter writes, contact isolation, recovery, and overlapping pressure.

## 0.1.0 — 2026-12-06

- Initial Rig Check with local GLB input, joint-chain and vertex-weight diagnostics, a skeleton probe, and JSON output.
- Added a synthetic baseline mannequin and three deliberately faulty examples.
- Added the baseline compatibility profile and reusable character intake checklist.
