# Baseline humanoid compatibility profile

Use glTF 2.0 units/axes: meters, +Y up, +Z facing forward. Keep units and root transforms consistent between the model and its clips. Use a neutral pose, an identifiable Hips/Pelvis, a spine chain leading to Head, and separate left/right chains. Neck is optional in the checker. Put shoes/feet, hands and fingers under their respective limbs. Keep independent thumbs and named finger segments; add toes when needed. Optional anatomy or face controls must be declared rather than inferred from their names.

Recommended names (examples, not requirements): Hips, Spine, Neck, Head; LeftUpLeg → LeftLeg → LeftFoot → LeftToeBase; LeftArm → LeftForeArm → LeftHand → LeftHandIndex1 → LeftHandIndex2 → LeftHandIndex3, mirrored for Right. Use Thumb, Middle, Ring and Pinky for the other digits. The checker recognizes multiple conventional aliases; unfamiliar rigs can still be examined in their engine.

Weights reference the index within the skin joint list, not the scene node index. Per-vertex skin weights should be finite, nonnegative and normalized across all influence sets. Verify rest/inverse-bind transforms in the target engine. A passing weight sum does not prove good weighting or pivot placement.
