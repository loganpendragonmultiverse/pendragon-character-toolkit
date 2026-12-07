# Contact Examples

A wrist can meet another wrist or follow a door handle without changing the length of the arm. These two examples show the target, the actual wrist, and the gap between them. Both scenes run with compact and long-armed sample rigs side by side. Try **Put targets out of reach** to see what happens when the pose can't make contact.

Serve the package from any static web server (a local one works). Open `examples/contact-examples.html`. The demo runs offline once the files have loaded and doesn't use any models from the Studio.

## Use the helpers

- `solveArm({shoulder, upper, lower, pole, fallbackDirection}, target)` takes XYZ points in one shared coordinate system and two positive segment lengths. `pole` is a point on the side where the elbow should bend, not a direction. Keep it away from the shoulder-to-target line if you want a consistent elbow plane in motion. A stable optional `fallbackDirection` handles a target exactly at the shoulder; other near-singular orientations still need a rig-specific pole.
- The result gives the solved `elbow`, `wrist`, target, `error` (linear units), `status` and `reachable`. A target too close or too far is clamped to the nearest achievable wrist location, with neither arm segment scaled.
- `meetHands(leftRig, rightRig, target)` solves two arms toward one point and reports the final wrist separation.
- `doorHandle({hinge, axis, handleOffset}, angle)` rotates a world-space offset around the hinge at an angle in radians. `followHandle(rig, door, angle)` then solves toward that moving handle. If working in a game rig, convert the resulting positions into your skeleton's space before driving bones.

This is position-only two-bone geometry, not a full hand pose. Finger grip, wrist rotation, collisions, shoulder recruitment, and gameplay decisions are up to the caller. The diagrams use synthetic arms, not the private Relationship Simulator.
