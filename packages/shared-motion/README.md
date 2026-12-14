# Shared Motion

I didn't want to rebuild a walk or a wave every time I brought a new character in. This package puts the motion in a library and lets a second rig play it using the same bone roles, even when that rig uses different names and proportions.

The demo plays the same original walk, run and wave on two different mannequins. You can pause, scrub, change the view, or look at either skeleton while it moves. The examples are in place: the library isn't moving a game character through the world or deciding when a foot has landed.

## Use it

```js
import {compileMotion, createPlayer} from './motion.mjs';
const setup = compileMotion(library, sourceRig, targetRig);
console.log(setup.info('walk').missing); // unmatched animated roles
const player = createPlayer(setup, 'walk');
player.play();
const pose = player.tick(deltaSeconds);
// Write each bone's local position and [x,y,z,w] quaternion to your engine.
```

Each rig has a parent-first `bones` array: `id`, `parent` (or null), `role` (or null), rest `position` and optional rest `rotation`. Both rigs must be expressed in the same model coordinate and unit conventions. Set `motionScale` if you want authored translation to scale between rigs. Unmapped target bones hold their rest pose; a mapped role may still need hand or foot correction if the rigs differ a lot.

The manifest format is `pendragon-motion-1`. Each clip has a stable ID, duration in seconds, optional loop and timing markers, and named tracks. `rotation` contains local rest-relative quaternion deltas, `translation` contains parent-space offsets, and keys are pairs of time and value in strictly increasing order. The sample manifest is in `samples.mjs`; the release also includes a JSON copy to inspect outside JavaScript.

This is for role-compatible rigs. It doesn't read FBX animation or solve foot planting, props, seat height, or partner contact for you. Keep those decisions in your game. The sample timing markers aren't collision events.
