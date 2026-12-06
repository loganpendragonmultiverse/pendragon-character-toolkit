"""Build the dependency-free release ZIP."""
import hashlib
import pathlib
import zipfile

root = pathlib.Path(__file__).resolve().parents[1]
path = root / "dist"
path.mkdir(exist_ok=True)
name = "pendragon-rig-check-0.1.0.zip"
files = "index.html style.css app.mjs rig.mjs preview.mjs README.md CHANGELOG.md LICENSE THIRD_PARTY_NOTICES.md docs/INTAKE.md docs/RIG-SPEC.md fixtures/ASSET-LICENSE.md fixtures/mannequin.glb fixtures/bad-weights.glb fixtures/detached-thumb.glb fixtures/low-knee.glb".split()
with zipfile.ZipFile(path / name, "w") as z:
    for rel in files:
        info = zipfile.ZipInfo(rel, (2026, 12, 6, 0, 0, 0))
        info.external_attr = 0o100644 << 16
        z.writestr(info, (root / rel).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
(path / "SHA256SUMS.txt").write_text(hashlib.sha256((path / name).read_bytes()).hexdigest() + "  " + name + "\n")
