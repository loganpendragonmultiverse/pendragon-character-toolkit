# First run from a fresh download

You don't need Character Studio or a Forge account. Get the full toolkit ZIP from GitHub Releases and extract it into an empty folder. Open a terminal in that folder.

1. Run `python3 -m http.server 8000 --bind 127.0.0.1` (on Windows, `py -3 -m http.server 8000 --bind 127.0.0.1`).
2. Go to `http://127.0.0.1:8000` in a modern browser. Open Starter Scene and use both rig sizes. Try the shared move, blink, hair swap, and door contact, then reset. The bundled files are enough; no private directory, account, or remote asset is required.
3. With Node.js 22 installed, open a second terminal in the extracted folder and run `node packages/intake-check/cli.mjs`. It runs the included checks. Use `--help` for JSON, your own files, and the deliberately failing example.

## What to expect

The tested browser package is a reference, not an engine plug-in. Rig Check works on the documented binary glTF / GLB subset. The original bundled GLB must pass intake to unlock the starter scene. The scene draws two procedural avatars and uses explicit bindings; it does not render the uploaded or audited GLB skin. The face sample is a separate portable GLB that was checked in an independent glTF importer. The gait checker takes world-space positions and explicit stance labels; it doesn't infer a walk cycle from a model. The contact sample doesn't solve clothing, collisions, stairs, or partner animation. Check your own inputs in the viewer or engine where they'll run.

See the root README, the module guides, and the changelog for exact limits and examples.
