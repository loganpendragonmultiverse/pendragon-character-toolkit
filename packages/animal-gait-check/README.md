# Animal Gait Check

I wanted a way to catch a foot sliding when it was supposed to be planted, without having to load my Studio or use my animal models. This module takes positions you sampled in your game or animation viewer. Give it one world-space point per foot and tell it whether that foot is planted. It measures drift, estimated stance time, duty cycle and where the foot switched between stance and swing.

Open the browser example and switch from the planted trace to the slipping trace. Only the front-left foot has deliberate slip. Step through the faster cadence after 2.65 seconds to see how the transition timing changes. The quadruped is an original procedural fixture, not an imported animal rig.

## Bring your own samples

```js
import {analyzeGait} from './gait.mjs';
const result = analyzeGait(samples, {slideWarning: .045, maxGap: .25});
```

Give it an array in the shape below. Times are seconds and must strictly increase. Keep the same foot names in every row. Positions are world-space `[x, y, z]` in consistent units, with Y up. When the camera moves, keep sampling in the same world frame. If you're testing locomotion in place, add the intended world translation before measuring slip. The demo takes JSON files with this array at the top level.

```json
[
  {"time": 0.00, "feet": {"front-left": {"position": [0, 0, 0], "stance": true}}},
  {"time": 0.06, "feet": {"front-left": {"position": [0.01, 0, 0], "stance": true}}},
  {"time": 0.15, "feet": {"front-left": {"position": [0.08, 0.04, 0], "stance": false}}}
]
```

- Slide distance is the horizontal path traveled while both samples are marked planted. It catches a foot that slips out and back. The warning threshold is in your position units for each stance interval, not units per second.
- Estimated stance and swing time use the timestamp spacing, not the frame count. When a label changes, the tool reports the midpoint **and** the two timestamps around it. Motion in that bracket isn't counted as slide since we don't know when contact changed.
- A gap longer than `maxGap` breaks the measurement and is shown in the results. The tool doesn't guess across it. Stances clipped by the trace edges or gaps are marked as partial. Duty cycle is stance time divided by time observed; it is `null` when there is no observed interval. Slide speeds are `null` when there are no adjacent stance samples.
- This doesn't infer contacts, retarget an animal, or decide whether a gait looks natural. Give it reliable contact labels and use it alongside your own visual checks. The module and demo have no external runtime dependencies. The original generated traces are available under CC0 1.0; code is MIT.
