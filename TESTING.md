# Testing

`npm test` regenerates the synthetic GLBs and runs the tests. Rig Check exercises known-good and deliberately broken inputs. Shape Sliders covers both endpoints, independent controls, combined writes, clamps and reset. Body Response covers two actors, time-step subdivision, overlap limits, recovery, and separate input/output buffers.

`npm run check` checks the JavaScript modules and `npm run build` produces the three ZIPs and checksums. Browser-smoke the packaged files, not only the source checkout: open each demo on a phone-size viewport, adjust both extremes, apply and release pressure on both actors, reset one while the other is still active, and make sure all examples load without contacting an outside server. Rig Check still needs separate skin-surface verification in your DCC.
