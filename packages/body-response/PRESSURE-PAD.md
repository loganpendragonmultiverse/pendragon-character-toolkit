# Pressure pad: spring recovery

The original Body Response demo smoothly approaches a pressure target and then recovers monotonically. This companion example isolates a different bit of existing Studio behavior: a signed, damped spring, which can briefly go past neutral after release before settling. It does not replace the original Body Response API.

Open `examples/pressure-pad.html` from the same local static server as the toolkit. Toggle the neutral pad and compare Soft rebound with Less rebound. The readout is signed displacement: positive means inward, negative means past neutral. Reset clears both displacement and the spring's velocity.

```js
import { stepPressure } from './pressure-spring.mjs';
let state = { raw: 0, velocity: 0 };
const max = 0.045;
state = stepPressure({ ...state, max, goal: contactHeld ? 0.025 : 0, slow: true }, 1 / 60);
```

Use a fixed simulation step, clamp the requested goal to your region's proportions, and keep state separately per contact. Feed the signed output to your own surface renderer. The example uses an original SVG test surface, not a model or a physical simulation. The helper does not discover contact, compute geometry or depth, bind bones, mask garments, or add deformation to a GLB.

Run the neutral fixture with `node --test tests/pressure-spring.test.mjs`.
