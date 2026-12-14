# Body Response

I wanted a prop or another character to be able to press against a model and have the surface give a little instead of staying rigid. This module handles the push-in and recovery. Your game still decides when contact happens, where it lands, and how strong it is.

## Try it

Open the demo from a local static server. Press the sample surface on the left or the right. Release it and watch that actor recover. Resetting one doesn't touch the other.

## Wire it to your own geometry

```js
import {createBodyResponse} from './response.mjs';
const responder = createBodyResponse({
  restPositions: geometry.attributes.position.array,
  regions: [{id: 'front', center: [0, 1, 0.2], normal: [0, 0, 1],
    radius: 0.23, depth: 0.055, back: 0.12}]
});
const output = new Float32Array(geometry.attributes.position.array.length);
responder.press('door-edge', 'front', {strength: 0.65});
// Per update, with dt in seconds:
responder.advance(dt);
responder.apply({output});
// Copy the output to an actor-owned position buffer, refresh normals/bounds
// as appropriate, and call responder.release('door-edge') when contact ends.
```

Keep the point, normal and the sampled vertices in the same model-local coordinate space. Pass current undeformed positions if you already have a pose-space surface, and obtain the region center and normal from that pose rather than assuming a bind-pose vector will track it. Keep input and output buffers separate so dents don't pile up over time. Create one responder per actor: each owns its own contacts and recovery. This is vertex displacement for a game effect. It is not a collision detector, skinning system, clothing solver, or GLB exporter.

## Pressure pad

[Try the pressure pad](../../examples/pressure-pad.html) for the separate spring response: it can overshoot neutral on release, then settle. [Read how it works](PRESSURE-PAD.md). The existing Body Response API is unchanged.
