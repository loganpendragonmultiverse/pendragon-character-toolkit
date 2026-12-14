# Contact Examples

A wrist can meet another wrist or follow a door handle without changing the length of the arm. These examples show the target, the actual wrist, and the gap between them. The original two scenes run with compact and long-armed sample rigs side by side. Try **Put targets out of reach** to see what happens when the pose can't make contact.

Serve the package from any static web server (a local one works). Open `examples/contact-examples.html`. The demo runs offline once the files have loaded and doesn't use any models from the Studio.

## Use the helpers

- `solveArm({shoulder, upper, lower, pole, fallbackDirection}, target)` takes XYZ points in one shared coordinate system and two positive segment lengths. `pole` is a point on the side where the elbow should bend, not a direction. Keep it away from the shoulder-to-target line if you want a consistent elbow plane in motion. A stable optional `fallbackDirection` handles a target exactly at the shoulder; other near-singular orientations still need a rig-specific pole.
- The result gives the solved `elbow`, `wrist`, target, `error` (linear units), `status` and `reachable`. A target too close or too far is clamped to the nearest achievable wrist location, with neither arm segment scaled.
- `meetHands(leftRig, rightRig, target)` solves two arms toward one point and reports the final wrist separation.
- `doorHandle({hinge, axis, handleOffset}, angle)` rotates a world-space offset around the hinge at an angle in radians. `followHandle(rig, door, angle)` then solves toward that moving handle. If working in a game rig, convert the resulting positions into your skeleton's space before driving bones.

This is position-only two-bone geometry, not a full hand pose. Finger grip, wrist rotation, collisions, shoulder recruitment, and gameplay decisions are up to the caller. The diagrams use synthetic arms, not the private Relationship Simulator.

### Equipment stations

The same example page also offers **Rowing machine**, **Climbing wall** and **Resistance sled**. Use `equipmentScene(fitId, mode, seconds, {outOfReach})` in `stations.mjs` to sample the diagrams without a browser. Fits are `compact` and `long`; the modes are `row`, `climb` and `sled`. Each sample gives the two hand and foot contact chains, their independent targets, the remaining error in meters, reach status, and simple prop geometry.

- **Rowing:** the cosine catch/finish cycle moves the seat and pull bar while feet target a fixed footboard. The bar follows the requested path, not the already-solved hands, so a contact miss stays visible.
- **Climbing:** opposite sides alternate high and low hand/foot targets as the rig rises and descends. These paths are continuous. The example doesn't plant on discrete holds, grip them, or test balance under load.
- **Sled:** the posts move with a short-travel, tethered sled, while left and right swing paths alternate. This doesn't simulate dynamic mass, friction, or a foot planted under load.

The example adapts the neutral station target equations from Logan Pendragon's Character Studio Stress Test, with original procedural diagrams and sample proportions. It keeps the active portions of the three cycles. Studio-specific actor loading, poses, models, outfit controls, fatigue, camera effects and private scenarios are not included. The public two-bone solver is shared by the arm and leg examples; this doesn't stretch segments to reach a goal. It does not test skin weights, foot orientation, grip, or prop collisions on an imported mesh.
