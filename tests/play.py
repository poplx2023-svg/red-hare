"""Run a real offline ride, then measure landing order in a temporary build."""
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
GAME = HERE.parent / "docs" / "index.html"


def ride(page, url):
    page.goto(url)
    expect(page.locator("#loading")).to_be_hidden()
    expect(page.locator("#task")).to_contain_text("虎牢关")
    key = page.keyboard
    key.press("l")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    key.press("l")
    key.press("g")
    save = "() => JSON.parse(localStorage.getItem('red-hare:chronicle:1'))"
    before = page.evaluate(save)
    assert before and before["p"]["mounted"]
    card = page.locator("#fordCard")
    key.press("y")
    expect(card).to_contain_text("汜水试骑")
    key.down("Shift")
    key.down("w")
    try:
        expect(card).to_contain_text("已渡河", timeout=60000)
    finally:
        key.up("w")
        key.up("Shift")
    print("Crossing", card.inner_text().splitlines()[0].strip())
    key.press("o")
    expect(page.locator("#photo")).to_be_visible()
    key.press("o")
    key.press("y")
    expect(card).to_be_hidden()
    expect(page.locator("#task")).to_contain_text("虎牢关")
    key.press("g")
    after = page.evaluate(save)
    for name in ("p", "horse", "quest"):
        assert before[name] == after[name], name
    print("PASS language, river ride, photo mode and campaign return")


def jumps(page):
    source = GAME.read_text(encoding="utf-8")
    anchor = "renderer.setAnimationLoop(loop);"
    assert source.count(anchor) == 1
    probe = (HERE / "jumps.js").read_text(encoding="utf-8")
    with tempfile.TemporaryDirectory() as folder:
        target = Path(folder) / "landing.html"
        target.write_text(source.replace(anchor, probe), encoding="utf-8")
        page.goto(target.as_uri())
        samples = page.evaluate("window.landingSamples")
    assert len(samples) == 80
    for row in samples:
        assert row["touchdown"] >= 0 and row["compression"] > 0.9, row
        assert row["fore"] <= 2 and row["fore"] < row["hind"] <= 20, row
        assert row["penetration"] < 0.055, row
    print("PASS 80 jumps. Peak ground penetration in metres",
          round(max(r["penetration"] for r in samples), 6))


def main():
    errors = []
    with sync_playwright() as pw:
        flags = ["--use-angle=metal"] if sys.platform == "darwin" else []
        browser = pw.chromium.launch(channel="chromium", headless=True, args=flags)
        try:
            page = browser.new_page(viewport={"width": 1280, "height": 800})
            page.context.set_offline(True)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("request", lambda r: errors.append(r.url)
                    if r.url.startswith(("http:", "https:")) else None)
            ride(page, GAME.as_uri() + "#zh")
            jumps(page)
            assert not errors, errors
            print("PASS no HTTP(S) requests or browser errors")
        finally:
            browser.close()


if __name__ == "__main__":
    main()
