# Changelog

## 0.2.0 — 2026-12-06

- Added Shape Sliders. A profile now keeps the label, neutral, and range for each control. Bind it to named morphs or to your own bone and runtime adapters. Controls can share a target without overwriting each other.
- Added Body Response. Send a contact point, direction, and strength to a local surface and get a bounded push-in and recovery. Resetting one actor leaves the other alone.
- Added separate downloads and demos for both tools. Rig Check remains available with its original checks and intake checklist.
- Added tests for combined slider limits and reset, failed adapter writes, contact isolation, recovery, and overlapping pressure.

## 0.1.0 — 2026-12-06

- Initial Rig Check with local GLB input, joint-chain and vertex-weight diagnostics, a skeleton probe, and JSON output.
- Added a synthetic baseline mannequin and three deliberately faulty examples.
- Added the baseline compatibility profile and reusable character intake checklist.
