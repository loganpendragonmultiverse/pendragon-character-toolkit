# Intake check

Run this from the toolkit folder:

```sh
node packages/intake-check/cli.mjs
node packages/intake-check/cli.mjs --fixture regression --json
node packages/intake-check/cli.mjs --glb ./your-character.glb --gait ./trace.json
```

The first command checks the original bundled mannequin and synthetic examples. The second deliberately fails: it exercises a misplaced finger chain, stance slip, slider cross-talk and reset failure, and a contact target out of reach. The third checks the model and trace you supply. Each input can be specified independently. Local GLB input uses the toolkit's humanoid joint name conventions; other names may require mapping. Shape and contact checks remain synthetic even with local inputs: they do not inspect a character's clothes, muscles, face, or real interactions.

Use `--json` for a machine-readable report. Exit **0** means all selected checks passed, **1** means a check found a regression, **2** means the command line or an input could not be read or validated. Findings include a stable code and a suggested next step. Structural checks do not prove finger articulation, visual mesh quality or exported animation behavior. Check those in the target engine.

A gait trace is a JSON array of consecutive samples (seconds, world-space points, X/Z ground plane, consistent feet and distance units). Default slip limit is 0.045 position units per stance; gaps above 0.25 seconds are rejected. For the default limit to represent 4.5 cm, export coordinates in meters:

```json
[
  {"time":0,"feet":{"left":{"position":[0,0,0],"stance":true}}},
  {"time":0.1,"feet":{"left":{"position":[0,0,0],"stance":true}}}
]
```

## Check movement, not just structure

Use the separate [Rig Diagnostics command](RIG-DIAGNOSTICS.md) to test captured digit motion, neighboring movement and reset. GLB inspection does not run that motion check automatically.
