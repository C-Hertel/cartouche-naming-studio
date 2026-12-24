"""Every screen of every example, on a phone, a tablet and a desk, light and dark: nothing sticks out, nothing breaks, nothing leaves the page."""
from kit import STAGES, check, go, page, site

SIZES = ((390, False), (834, False), (1440, False), (1440, True))


def run():
    with site() as url:
        for width, dark in SIZES:
            with page(url, width, dark=dark) as (tab, faults):
                wide = []
                for example in tab.locator(".pj .li .t b").all_inner_texts():
                    go(tab, "home")
                    tab.locator(".pj .li", has_text=example).click()
                    for view in (*STAGES, "method", "home"):
                        go(tab, view)
                        if tab.evaluate("document.documentElement.scrollWidth") > width:
                            wide.append(f"{example}/{view}")
                name = f"{width}{' dark' if dark else ''}"
                yield check(f"screens {name}: nothing sticks out", not wide, str(wide))
                yield check(f"screens {name}: no errors, no requests outside", not faults, str(faults[:3]))
