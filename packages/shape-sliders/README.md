# Shape Sliders

I wanted to stop hard-coding different slider behavior in every viewer. The profile keeps the label, neutral value, and limits in one place. The adapter tells your game what that value actually moves. You can point a slider at a named morph, a bone property you control, or a driver. Two sliders can affect the same target without the last one you moved wiping out the other.

## Try it

Open this folder using a local static server and use the controls on the sample torso. You can change abdomen, chest, waist, hips, and height individually or together. Reset returns the example to its starting values.

## Wire it to a mesh

```js
import {createSliderRig, bindNamedMorphs} from './sliders.mjs';
const rig = createSliderRig({
  controls: [{
    id: 'waist', label: 'Waist', min: -1, neutral: 0, max: 1,
    bindings: [
      {type: 'morph', target: 'waistNarrow', minDelta: 1, maxDelta: 0},
      {type: 'morph', target: 'waistWide', minDelta: 0, maxDelta: 1}
    ]
  }]
}, {morph: bindNamedMorphs(myThreeMesh)});
rig.set('waist', 0.5);
rig.reset();
```

A custom adapter supplies `read(target)` and `write(target,value)`. `setMany` combines changes before writing. If several controls share a target, their deltas add relative to its captured neutral value, then the result is clamped. Shared target limits must agree. Avoid letting an animation mixer fight the same channels; wire these writes into one place in your update loop.

This doesn't create morph targets for you, and its demo profile isn't a fit for every body. Test your own min, default and max together with outfits and motion. Treat height separately from width: changing scale can move hands and feet away from furniture and props.
