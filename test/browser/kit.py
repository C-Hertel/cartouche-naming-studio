"""What every browser test shares: a server for the page, a browser, a stand-in for Claude, and a list of everything that went wrong."""
import contextlib, functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STAGES = ("brief", "reasoning", "routes", "names", "proof", "room", "clearance", "reveal")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


@contextlib.contextmanager
def site():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/index.html"
    finally:
        server.shutdown()


@contextlib.contextmanager
def page(url, width=1440, height=950, claude="yes", dark=False, setup=""):
    """claude: yes, no, guest, silent, or None for a page outside Claude. Yields the page and its list of faults."""
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        tab = browser.new_context(viewport={"width": width, "height": height}, color_scheme="dark" if dark else "light", reduced_motion="reduce").new_page()
        tab.set_default_timeout(15000)
        faults = []
        tab.on("pageerror", lambda e: faults.append(f"error: {e}"))
        tab.on("console", lambda m: faults.append(f"console: {m.text}") if m.type == "error" else None)
        tab.on("request", lambda r: None if r.url.startswith(url.rsplit("/", 1)[0]) or r.url.startswith(("data:", "blob:")) else faults.append(f"outside: {r.url}"))
        if claude:
            tab.add_init_script(f"window.__claude = '{claude}'; {setup}")
            tab.add_init_script(path=str(HERE / "claude.js"))
        tab.goto(url)
        tab.wait_for_function("!document.querySelector('#main .progress')", timeout=40000)
        try:
            yield tab, faults
        finally:
            browser.close()


def button(tab, name, exact=False):
    return tab.locator("main").get_by_role("button", name=name, exact=exact).first


def go(tab, view):
    tab.evaluate(f"location.hash = '#{view}'")
    tab.wait_for_timeout(250)


def check(what, ok, detail=""):
    print(("ok    " if ok else "FAIL  ") + what + (f"  {detail}" if detail and not ok else ""))
    return bool(ok)
