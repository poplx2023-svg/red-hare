"""Assemble the complete offline game. Requires only Python 3.9+."""
import argparse
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "index.html"


def assemble():
    # The scripts share one strict-mode closure. Preserve order and blank lines.
    scripts = sorted((ROOT / "src").glob("[0-9][0-9]-*.js"))
    if not scripts or [int(p.name[:2]) for p in scripts] != list(range(1, len(scripts) + 1)):
        raise ValueError("Number the game sections consecutively from 01")
    page = (ROOT / "src" / "shell.html").read_bytes()
    for marker, parts in [(b"/*__THREE__*/\n", [ROOT / "vendor" / "three-r171.js"]),
                          (b"/*__GAME__*/\n", scripts)]:
        if page.count(marker) != 1:
            raise ValueError(f"Expected one slot for {marker!r}")
        blocks = [p.read_bytes() for p in parts]
        for path, code in zip(parts, blocks):
            if not code.endswith(b"\n") or b"</script" in code.lower():
                raise ValueError(f"Check final newline and inline script safety in {path.name}")
        page = page.replace(marker, b"\n".join(blocks) + b"\n")
    return page


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    new = assemble()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != new:
            raise SystemExit("docs/index.html differs. Run python3 tools/pack.py")
    else:
        OUTPUT.parent.mkdir(exist_ok=True)
        OUTPUT.write_bytes(new)
    print("OK", OUTPUT.name, len(new), "bytes", hashlib.sha256(new).hexdigest())


if __name__ == "__main__":
    main()
