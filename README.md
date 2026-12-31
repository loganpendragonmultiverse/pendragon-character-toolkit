# Pendragon Character Toolkit

## New in 1.7 · Inspect a bend and compare contact

Open [Contact Examples](examples/contact-examples.html) and choose Rowing, Climbing or Sled. Enable the heat map and select a triangle to inspect the joint. Adjust seam weight to see compression and stretch. The demonstration uses synthetic ribbons. For your own mesh call `areaRatios(rest, posed, faces)` in `packages/contact-examples/strain.mjs` with paired XYZ arrays and triangle index triples. Area alone cannot detect winding reversal or shear.

Compare a twelve-second take at 24, 30 or 60 fps. Select a peak to scrub to that frame. Error is distance from the specified moving target, in centimetres. Export the JSON suite for the rig summaries and a two-second reference target track (compact rig, metres, Y up, left then right). Reopening the suite re-samples the built-in station from its settings. No imported mesh, skin weights or character files are exported.

## Also included from 1.6: Equipment Contact and Pressure Pad

I kept the neutral parts of my stress-test room. See a moving rower seat and handle, alternating climbing targets, and a short tethered sled push on two rigs. The separate pressure pad shows spring rebound and settling without changing the existing Body Response API. [Equipment contact examples](examples/contact-examples.html) · [Pressure pad](examples/pressure-pad.html).

## New in 1.3: Rig Diagnostics

A skeleton can look fine until you move an index finger and the one next to it moves too. This diagnostic checks that on captured poses. Try the clean and deliberately broken examples or supply a landmark trace from your own runtime. [Open the Rig Diagnostics guide](packages/intake-check/RIG-DIAGNOSTICS.md).

I built this while trying to get my own 3D characters out of the studio and into games. A model can look fine standing still and then start bending in the wrong place or doing something completely different when you move two sliders at once. These are some of the smaller tools I use to catch that kind of thing. You don't need my Character Studio to try them.

## Start here: 1.0

If you’re new to the toolkit, start with the [Starter Scene](examples/starter-scene.html). It takes the pieces from the individual examples and puts them in one place so you can watch the same controls work on two sets of proportions. If you’re checking a model or trace for a project, use the [Intake Check](packages/intake-check/README.md) to get one report you can read or save as JSON.

[Clean-install steps and compatibility](docs/FIRST-RUN.md)

## What it does

- **Rig Check:** Drop in a GLB to check joint links, skin weights, and mapped bones. Move those joints in a front, side, or back view and export a report.
- **Shape Sliders:** Keep the names and limits in a profile, and tell your renderer what each slider should move. Combine sliders without one overwriting the other.
- **Body Response:** Feed in a contact point, direction, and strength. The surface gives under pressure and recovers afterward. Each actor keeps its own contact state.

- **Shared Motion:** Put a move in the library once, then play it on another rig with matching roles. I included a walk, run and wave, plus a demo with two different skeletons.

- **Face Controls:** Keep a blink or a smile with the model, not just in the viewer. Try the controls and open the sample GLB in another glTF viewer.
- **Modular Hair:** Start with a bald mesh and separate hair. Fit the style using three scalp anchors, then give the loose parts a little motion.

- **Animal Gait Check:** Give it a trace of when each foot is down and where it is in world space. It shows how far the feet slide while planted, how long they stay down, and where the steps change.
- **Contact Examples:** Watch two hands meet and an arm follow a moving door handle. Try both on different limb lengths and see where the target goes out of reach.

## Quick start

[Try the tools on Logan Pendragon Forge](https://www.loganpendragonforge.com/open-source/pendragon-character-toolkit/) or download the next tool you actually need from [GitHub Releases](https://github.com/loganpendragonmultiverse/pendragon-character-toolkit/releases). For offline use, unzip the bundle, run `python3 -m http.server 8000 --bind 127.0.0.1` in that folder, and open `http://127.0.0.1:8000`.

- [Rig Check intake checklist](docs/INTAKE.md) and [rig naming guide](docs/RIG-SPEC.md)
- [Shape Sliders examples and wiring](packages/shape-sliders/README.md)
- [Body Response examples and wiring](packages/body-response/README.md)
- [Shared Motion manifest and examples](packages/shared-motion/README.md)
- [Face Controls, sample GLB, and named targets](packages/face-controls/README.md)
- [Modular Hair setup and sample styles](packages/modular-hair/README.md)
- [Animal Gait Check trace format and examples](packages/animal-gait-check/README.md)
- [Contact Examples and solver limits](packages/contact-examples/README.md)

## Limitations

Rig Check shows the skeleton, not how the mesh bends. It won't tell you whether a knee sits in the right spot under the skin. Shape Sliders doesn't create the morphs or fit the clothes; it drives targets you've already made. Body Response doesn't choose which things collide or bake the effect into your file. The game has to supply the contact. Shared Motion doesn’t plant feet, align hands to a partner, or move a character around the world by itself. Face Controls doesn’t convert a painted eye into a working eye, and Modular Hair doesn’t pull fused hair off a model or solve hair collisions. Animal Gait Check needs stance labels; it doesn’t infer them from a mesh. The contact examples show hand placement, not a general-purpose relationship or collision system. Test those things on the character you are going to ship.

## Privacy

Files you open in Rig Check stay on your device. None of the demos uses telemetry or loads anything from an uploaded model. The examples use a synthetic mannequin and surfaces, not models from my studio.

## Development

Run `npm test` with Node 22. See [DEVELOPMENT](DEVELOPMENT.md), [TESTING](TESTING.md) and the [changelog](CHANGELOG.md). The code is MIT and the synthetic model fixtures are CC0.

## Measure contact drift across five frame rates

Run node --test tests/frame-drift.test.mjs to compare both rigs on all three stations at 24, 30, 60, 90 and 120 Hz. Each half second is checked against an absolute-time sample.
