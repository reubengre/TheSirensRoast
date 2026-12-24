"""Run against a local game server with the same setup as playthrough.py."""
from playwright.sync_api import sync_playwright


def toggle(page, touch, expected):
    page.wait_for_function("buttons.some(b => b.fn === fullscreen)")
    x, y = page.evaluate("""() => {
        const b = buttons.find(b => b.fn === fullscreen)
        const r = canvas.getBoundingClientRect()
        return [r.left + (b.x + b.w / 2) * r.width / canvas.width,
                r.top + (b.y + b.h / 2) * r.height / canvas.height]
    }""")
    if touch:
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)
    page.wait_for_function("expected => !!document.fullscreenElement === expected",
                           arg=expected, timeout=4000)
    assert page.evaluate("fullscreenLabel()") == ("Exit fullscreen" if expected else "Fullscreen")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    for touch in (False, True):
        page = browser.new_page(viewport={"width": 960, "height": 540},
                                is_mobile=touch, has_touch=touch)
        page.goto("http://localhost:3000")
        toggle(page, touch, True)
        toggle(page, touch, False)
        page.keyboard.press("Escape")
        page.wait_for_function("menu?.title === 'Settings' && buttons.length === 7")
        toggle(page, touch, True)
        toggle(page, touch, False)
        page.keyboard.press("Escape")
        page.evaluate("opt.job=0; s.started=true")
        page.keyboard.press("Enter")
        page.keyboard.press("Escape")
        page.wait_for_function("mode==='play' && menu?.rows.some(row=>row[0]==='Settings')")
        for _ in range(page.evaluate("menu.rows.findIndex(row=>row[0]==='Settings')")):
            page.keyboard.press("ArrowDown")
        page.keyboard.press("Enter")
        page.wait_for_function("menu?.title === 'Settings' && buttons.length === 7")
        toggle(page, touch, True)
        toggle(page, touch, False)
        page.keyboard.press("f")
        page.wait_for_function("document.fullscreenElement !== null", timeout=4000)
        page.keyboard.press("f")
        page.wait_for_function("document.fullscreenElement === null", timeout=4000)
        page.evaluate("""() => {
            for (const prop of ['requestFullscreen', 'webkitRequestFullscreen'])
                Object.defineProperty(document.documentElement, prop, {value: undefined})
        }""")
        page.keyboard.press("f")
        assert page.evaluate("notice.includes('does not support fullscreen')")
        print("Touch" if touch else "Mouse", "passed title, settings, F and unsupported browser")
        page.close()
    browser.close()
