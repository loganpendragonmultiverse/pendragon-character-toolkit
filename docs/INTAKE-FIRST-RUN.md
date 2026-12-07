# First run: standalone Intake Check

Extract the ZIP into an empty folder. With Node.js 22 installed, open a terminal in that folder and run `node packages/intake-check/cli.mjs`. No server, browser, network, or toolkit checkout is required after extraction.

To see known failures without changing any files, run `node packages/intake-check/cli.mjs --fixture regression --json`. An exit code of 1 means the planted regressions were found. Run it with `--help` for your own inputs and report formats. See `packages/intake-check/README.md` for the GLB and gait inputs it can check.

This archive is only the command-line tool. Download Starter Scene separately or use the full toolkit ZIP to run the interactive scene.
