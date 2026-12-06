# Character intake

## 1. Preserve and inspect the source
- Save an untouched original and record the asset author and redistribution rights separately from the resulting rig.
- Inspect front, back and side. Look for fused fingers, hands fused to hips or hair, and gaps hidden by clothing. Test A, T and Y poses before calling the geometry ready.
- If hair is separable, preserve the original style and inspect the bald base from every angle. Verify scalp, nape, shoulders, back, straps and garment edges in motion. Skip separation if it cannot be repaired safely; log the exception.

## 2. Rig and diagnose
- Start from a compatible neutral pose. Map hips, spine/head, left and right arm/wrist/hand and leg/foot chains. The names need not match exactly, but the hierarchy and axes must. See [rig conventions](RIG-SPEC.md).
- Run Rig Check. Investigate errors and unresolved warnings. Record optional parts explicitly rather than quietly treating them as functional.
- In a surface viewer, turn wrists and head; move each thumb/finger independently and in combinations. Test toes if supported. Compare foot and shin pivot positions to the model’s actual ankle and knee. View the same bend front and side; check the skin for dents, folds and detached sections. Return to neutral and check for drift.
- If facial morphs are present, test each side independently, verify eyelid closure without eyeball clipping, and check combination presets. Confirm exported controls in an independent viewer when portability matters.

## 3. Verify the animation baseline
- Test idle, walk and run, then sitting/standing, lying down, and exercises. Add supported partner motions and check hand placement, floor/seat/bed alignment, and transitions. Separate model defects from retarget or scene-fit defects.
- Check named sliders at neutral and both ends, alone and combined. Confirm shape and outfit fit in motion. Check height versus prop contact separately.
- Reapply default hair and test optional interchangeable styles. Record missing capabilities instead of pretending they work.

## 4. Accept or hold
- Keep a fresh copy of the GLB, the report, and screenshots of representative front/side/back poses. List any intentionally unsupported features and a reproduction for each open defect.
- Promote only after reviewing from the same entry point your players will use. Preserve a rollback copy and verify it can be loaded.
