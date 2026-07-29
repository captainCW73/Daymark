from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
OUTPUT = ROOT / "release/daymark-1.0.0-store-clean.zip"

files = sorted(path for path in DIST.rglob("*") if path.is_file())
if not files or files[0].relative_to(DIST).as_posix() == "":
    raise SystemExit("dist is empty")
if DIST / "manifest.json" not in files:
    raise SystemExit("manifest.json missing from dist root")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(OUTPUT, "w", ZIP_DEFLATED, compresslevel=9) as archive:
    for path in files:
        name = path.relative_to(DIST).as_posix()
        info = ZipInfo(name, date_time=(2026, 7, 28, 20, 30, 0))
        info.compress_type = ZIP_DEFLATED
        info.create_system = 0
        info.external_attr = 0
        info.extra = b""
        archive.writestr(info, path.read_bytes())
