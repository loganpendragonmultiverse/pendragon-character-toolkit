# Starter scene

From the toolkit folder, run `python3 -m http.server 8000` and open
[http://localhost:8000/examples/starter-scene.html](http://localhost:8000/examples/starter-scene.html).
No package install, account, CDN, or internet connection is required. Use the
local server rather than double-clicking the HTML; browsers restrict module
loading and fixture reads from file URLs.

One timeline drives Juniper and Rowan. The same role-based walk plays on
different limb lengths; each mannequin then reaches for its own moving door
handle. The arm solve reads the shoulder from the walk pose, and the doors
report the displayed wrist's error. Blink changes the eyelids' geometry, not a
painted overlay. Try swapping either mannequin's hair while the scene runs, or
pause and scrub to 1.93 s to see the blink up close.

The scene runs Rig Check on the included `fixtures/mannequin.glb` first. The
timeline stays disabled if that file cannot be read or is missing a required
walk or contact role. The
actors in the scene are original procedural mannequin rigs, not copies of the
GLB or of production characters. The example draws their body links and
original head/hair meshes in Canvas, and does not implement full body skinning,
cloth, collision, footsteps, or a general-purpose retargeter. The walk has an
authored stride and a staged approach; this is not a navigation or foot-lock
system. The doors are placed in reach for these two examples. The scene is a
small reference showing how to wire the modules together, not a game engine.

Run the focused tests with `node --test tests/starter-scene.test.mjs`.
