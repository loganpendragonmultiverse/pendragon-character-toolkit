# Changelog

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
