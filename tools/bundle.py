"""Build reproducible portable ZIPs without pulling runtime dependencies."""
import hashlib
import pathlib
import zipfile

root = pathlib.Path(__file__).resolve().parents[1]
out = root / "dist"
out.mkdir(exist_ok=True)
base = "index.html style.css app.mjs rig.mjs preview.mjs README.md CHANGELOG.md LICENSE THIRD_PARTY_NOTICES.md docs/INTAKE.md docs/RIG-SPEC.md docs/FIRST-RUN.md fixtures/ASSET-LICENSE.md fixtures/mannequin.glb fixtures/bad-weights.glb fixtures/detached-thumb.glb fixtures/low-knee.glb".split()
common = "examples/style.css examples/surface.mjs packages/shape-sliders/demo-asset-license.md".split()
packs = {
    "face-controls": "examples/face-controls.html examples/face-demo.mjs examples/head-render.mjs packages/shared-motion/motion.mjs packages/face-controls/README.md packages/face-controls/ASSET-LICENSE.md packages/face-controls/controls.mjs packages/face-controls/head.mjs packages/face-controls/portable-face.glb".split(),
    "modular-hair": "examples/modular-hair.html examples/hair-demo.mjs examples/head-render.mjs packages/shared-motion/motion.mjs packages/face-controls/head.mjs packages/face-controls/ASSET-LICENSE.md packages/modular-hair/README.md packages/modular-hair/ASSET-LICENSE.md packages/modular-hair/hair.mjs packages/modular-hair/styles.mjs packages/modular-hair/sample-hairstyles.json".split(),
    "shared-motion": "examples/shared-motion.html examples/motion-demo.mjs packages/shared-motion/README.md packages/shared-motion/motion.mjs packages/shared-motion/samples.mjs packages/shared-motion/sample-library.json packages/shared-motion/ASSET-LICENSE.md".split(),
    "shape-sliders": "examples/shape-sliders.html examples/slider-demo.mjs packages/shape-sliders/README.md packages/shape-sliders/sliders.mjs packages/shape-sliders/profile.mjs".split(),
    "body-response": "examples/body-response.html examples/response-demo.mjs packages/body-response/README.md packages/body-response/response.mjs packages/body-response/PRESSURE-PAD.md packages/body-response/pressure-spring.mjs examples/pressure-pad.html examples/pressure-pad.mjs".split(),
}
for module, demo in [('animal-gait-check','animal-gait-demo.mjs'),('contact-examples','contact-examples-demo.mjs')]:
    directory = root / 'packages' / module
    contents = [str(f.relative_to(root)) for f in sorted(directory.rglob('*')) if f.is_file() and f.suffix in ('.mjs','.md','.json','.glb')]
    if not contents:
        raise FileNotFoundError(f'No package files for {module}')
    packs[module] = [f'examples/{module}.html', f'examples/{demo}', *contents]

starter = [str(f.relative_to(root)) for f in sorted((root/'packages'/'starter-scene').rglob('*')) if f.is_file()]
intake = [str(f.relative_to(root)) for f in sorted((root/'packages'/'intake-check').rglob('*')) if f.is_file()]
if not starter or not intake:
    raise FileNotFoundError('Starter Scene and Intake Check must both be included')
def dependencies(module):
    return [str(f.relative_to(root)) for f in sorted((root/'packages'/module).glob('*')) if f.is_file() and f.suffix in ('.mjs','.glb','.json','.md')]
packs['starter-scene'] = starter + [
    'examples/starter-scene.html', 'examples/starter-demo.mjs', 'examples/head-render.mjs',
    'rig.mjs', 'preview.mjs', 'fixtures/mannequin.glb', 'fixtures/ASSET-LICENSE.md', 'docs/FIRST-RUN.md',
] + [f for module in ('shared-motion','face-controls','modular-hair','contact-examples','shape-sliders','body-response') for f in dependencies(module)]
packs['intake-check'] = intake + ['rig.mjs','fixtures/mannequin.glb','fixtures/bad-weights.glb','fixtures/detached-thumb.glb','fixtures/low-knee.glb','fixtures/ASSET-LICENSE.md','docs/FIRST-RUN.md'] + [
    f for module in ('animal-gait-check','contact-examples','shape-sliders','body-response','shared-motion','face-controls','modular-hair') for f in dependencies(module)]
docs_intake = root/'docs'/'INTAKE-CHECK.md'
if docs_intake.is_file(): packs['intake-check'].append('docs/INTAKE-CHECK.md')
def archive(name, files, single=None):
    with zipfile.ZipFile(out / name, "w") as z:
        for rel in dict.fromkeys(files):
            source_path = rel
            if rel == 'docs/FIRST-RUN.md' and single in ('starter-scene', 'intake-check'):
                source_path = 'docs/STARTER-FIRST-RUN.md' if single == 'starter-scene' else 'docs/INTAKE-FIRST-RUN.md'
            data = (root / source_path).read_bytes()
            if single and rel == f"examples/{single}.html":
                import re
                data = re.sub(rb"<nav>.*?</nav>", b"", data, count=1, flags=re.S)
            info = zipfile.ZipInfo(rel, (2026, 12, 6, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED)
        if single:
            index = zipfile.ZipInfo("index.html", (2026, 12, 6, 0, 0, 0))
            destination = "packages/intake-check/README.md" if single == "intake-check" else f"examples/{single}.html"
            label = "Open the command-line guide" if single == "intake-check" else "Open the demo"
            z.writestr(index, f'<!doctype html><html lang="en"><meta charset="UTF-8"><title>{single}</title><a href="{destination}">{label}</a></html>')

names = []
for slug, files in packs.items():
    name = f"pendragon-{slug}-1.6.0.zip"
    archive(name, ["LICENSE", "CHANGELOG.md", "THIRD_PARTY_NOTICES.md", *common, *files], slug)
    names.append(name)
name = "pendragon-character-toolkit-1.6.0.zip"
archive(name, base + common + [f for files in packs.values() for f in files])
names.append(name)
(out / "SHA256SUMS.txt").write_text("".join(hashlib.sha256((out / n).read_bytes()).hexdigest() + "  " + n + "\n" for n in names))
