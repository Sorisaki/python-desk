"""Optional local Chromium smoke test. Requires separately installed Playwright.
Not part of the production application; start the isolated localhost server first.
"""
import argparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--executable")
args = parser.parse_args()
URL = "http://127.0.0.1:8765/index.html"
ORIGIN = "http://127.0.0.1:8765/"

with sync_playwright() as p:
    options = {"executable_path": args.executable} if args.executable else {}
    browser = p.chromium.launch(**options)
    for width, height, theme in [(1280, 1000, "light"), (390, 844, "dark")]:
        context = browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme)
        page = context.new_page()
        errors, external, failed = [], [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        def guard(route):
            if route.request.url.startswith(ORIGIN):
                route.continue_()
            else:
                external.append(route.request.url)
                route.abort()
        context.route("**/*", guard)
        page.on("response", lambda r: failed.append(r.url) if r.status >= 400 and not r.url.endswith("/favicon.ico") else None)
        page.goto(URL)
        assert "Ae₂ = (1, 1)" in page.locator("#basis-text").inner_text()
        assert page.locator("#image .vector").count() == 0
        assert page.locator("#answer").is_hidden()
        assert page.locator("#source .gridline").count() == 10
        assert page.locator("#image .gridline").count() == 10
        def predict(x, y):
            page.locator("#px").fill(str(x))
            page.locator("#py").fill(str(y))
            page.locator("#reveal").click()
        page.locator("#reveal").click()
        assert page.locator("#answer").is_hidden()
        predict(9, 2)
        assert page.locator("#answer").is_hidden()
        predict(3, 2)
        assert "The coordinates agree." in page.locator("#comparison").inner_text()
        assert page.locator("#calculation").inner_text() == "A(1, 2) = 1 × (1, 0) + 2 × (1, 1) = (1, 0) + (2, 2) = (3, 2)."
        line = page.locator("#image line.vector")
        assert abs(float(line.get_attribute("x2")) - 273.75) < 1e-8
        assert abs(float(line.get_attribute("y2")) - 117.5) < 1e-8
        assert "Image revealed: (3, 2)" in page.locator("#status").inner_text()
        page.locator("#b").focus()
        page.keyboard.press("ArrowLeft")
        assert page.locator("#b").input_value() == "0"
        assert page.locator("#b").evaluate("(el) => document.activeElement === el")
        assert page.locator("#answer").is_hidden()
        assert page.locator("#px").input_value() == ""
        assert page.locator("#image .vector").count() == 0
        assert page.locator("#calculation").inner_text() == ""
        page.get_by_role("button", name="Quarter turn").click()
        predict(0, 0)
        assert "Actual image: (-2, 1)." in page.locator("#comparison").inner_text()
        assert "Compare the two contributions" in page.locator("#comparison").inner_text()
        page.locator("#px").fill("-2")
        assert page.locator("#answer").is_hidden()
        predict(-2, 1)
        assert "The coordinates agree." in page.locator("#comparison").inner_text()
        page.get_by_role("button", name="Collapse").click()
        page.locator("#x").focus()
        for key in ["Home", "ArrowRight", "ArrowRight"]:
            page.keyboard.press(key)
        assert page.locator("#x").input_value() == "0"
        predict(0, 0)
        assert page.locator("#image circle.vector.zero").count() == 1
        assert page.locator("#image circle.gridpoint").count() == 5
        assert "Actual image: (0, 0)." in page.locator("#comparison").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert page.evaluate("localStorage.length === 0 && sessionStorage.length === 0")
        page.reload()
        assert page.locator("#answer").is_hidden()
        assert page.locator("#b").input_value() == "1"
        assert not errors, errors
        assert not external, external
        assert not failed, failed
        print(f"{width}px {theme}: PASS (DOM/keyboard/coordinates/storage/local-only); visual and screen-reader review separate")
        context.close()
    browser.close()
