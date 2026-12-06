# Pendragon Character Toolkit

The first module, **Rig Check 0.1.0**, runs local checks on a binary glTF character before you start animating it. It flags hierarchy and joint-index errors, invalid and non-normalized skin weights, and missing or ambiguous humanoid joint names. Use the front, side, and back skeleton preview to move mapped joints individually and reset to neutral. The original model is never modified.

## Quick start

Download and unzip the Rig Check bundle, then run `python3 -m http.server 8000 --bind 127.0.0.1` from the folder and open `http://127.0.0.1:8000`. No install, dependency download, account, or network access is needed after extraction. Try **Clean mannequin**, **Broken weights**, **Detached thumbs**, then **Low knee**. You can also open a local GLB up to 32 MiB and download the JSON report.

## What it does

- Checks skinned primitives, joint and inverse-bind references, and weight sums.
- Maps common humanoid names, including many Mixamo-style names, and reports optional unmapped parts separately.
- Shows rest-pose joint pivots and simple local-axis probes: knees, hands/wrists, individual fingers and thumbs, head and neck where mapped.
- Includes four synthetic model fixtures and the [character intake checklist](docs/INTAKE.md).

## Limitations

The canvas shows bones, not the deformed surface. It cannot infer where a knee should be inside an uploaded mesh, assess pose quality, or certify a rig for production. Use the low-knee side-by-side fixture exercise and verify skin behavior in Blender or your engine. The preview uses generic local axes, so an unconventional bone roll can make a probe look different from a production bend. This is not a full glTF validator. Sparse, compressed and external weight data are out of scope; unchecked primitives are reported. This release does not include a slider, contact, facial, hairstyle, or retargeting runtime.

## Privacy

GLBs you choose stay in the browser. The tool uses no telemetry and never follows URLs from an uploaded model. Model checks report metadata, not vertex data; review your report before sharing. The demo downloads only built-in example GLBs when selected.

## Development

Run `npm test` (Node 22) for the fixture and joint-isolation checks. See [DEVELOPMENT](DEVELOPMENT.md), [TESTING](TESTING.md) and [CHANGELOG](CHANGELOG.md). Code is MIT; the synthetic example models are CC0. No production Studio assets are included.
