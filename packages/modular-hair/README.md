# Modular Hair

I didn’t want to keep making the same haircut from scratch on every model. This example starts with separate hair and a clean bald head. Line up three scalp anchors, fit the hairstyle to that head, then give the loose parts a little movement. The roots stay where you put them.

Open the demo and swap the two original styles on the two sample heads. Turn them around, change head width, and move them to see the difference between the short crop and the longer sweep. Each actor has its own motion and reset.

`createHairFit(style, targetAnchors)` takes left, right and front anchor points in model space. The first two define width; front gives the facing axis and depth. The style supplies a mesh with positions, triangle indices and a flex value per vertex (0 for anchored roots). Call `reanchor` when the target fit changes, and `update(dt, localVelocity)` for optional lag. This is a small starting point, not a cloth or collision solver. It won’t separate fused hair, repair a scalp, or stop every strand from clipping a shoulder. Inspect front, side, back and motion before exporting a real character.
