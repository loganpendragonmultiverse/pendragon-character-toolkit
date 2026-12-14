# Face Controls

I wanted a blink or a smile to travel with the model instead of only working in my viewer. The sample here uses real blend shapes and separate rotating eyes. Open the GLB in another viewer and the shapes are still there. The named controls use ARKit-style names where the sample actually has the matching shape. It’s a small set, not a claim that the sample is a full ARKit face.

Try the browser demo to blink, wink, smile or look around. For a separate GLB check, open `portable-face.glb` in a glTF viewer or import it into Blender. The included preview animation moves the eyelids and eye nodes using standard glTF tracks. The sliders and expression presets run in JavaScript and aren’t baked as animation clips.

Use `bindNamedFaceMeshes` with meshes exposing `morphTargetDictionary` and `morphTargetInfluences` (like Three.js), or pass your own channel setters into `createFaceControls`. The eye direction setter receives yaw and pitch in degrees; apply them to eye pivots appropriate to your rig. Known but unbound controls are reported as missing. A painted eye isn’t converted into geometry by naming it. You still have to make and test the shapes on your model.

No camera, face tracking, biometric data, or private Studio model is used.
