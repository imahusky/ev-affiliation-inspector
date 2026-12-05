"""Prepare the extension resources for Safari's web extension packager."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="A new staging directory")
    args = parser.parse_args()
    destination = args.destination.resolve()
    if destination.exists():
        parser.error(f"destination already exists: {destination}")

    scripts = Path(__file__).resolve().parent
    source = scripts.parent / "extension"
    if source in destination.parents:
        parser.error("stage the Safari extension outside the source extension directory")

    shutil.copytree(source, destination, ignore=shutil.ignore_patterns("README.txt", "icons"))
    manifest_path = destination / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest.pop("minimum_chrome_version", None)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    for size, icon in manifest["icons"].items():
        icon_path = destination / icon
        icon_path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run([sys.executable, scripts / "render_icon.py", size, icon_path], check=True)


if __name__ == "__main__":
    main()
