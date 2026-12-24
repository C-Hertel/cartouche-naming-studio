"""Who opens the public link, and what they see: the owner of a copy, a visitor without Claude, a visitor nobody answers, and somebody with the folder on a disk."""
from kit import button, check, page, site


def run():
    with site() as url:
        for who, claude, note, chip in (("owner of a copy", "yes", 0, "Private workspace"), ("visitor", "no", 1, "Public page"), ("visitor who is signed in", "guest", 1, "Public page"), ("visitor, nobody answers", "silent", 1, "Public page"), ("a folder on a disk", None, 0, "This browser only")):
            with page(url, claude=claude) as (tab, faults):
                tab.wait_for_function(f"document.querySelector('#mode').textContent === '{chip}'", timeout=40000)
                tab.wait_for_timeout(300)
                yield check(f"{who}: {chip}", tab.locator("#visitor").count() == note)
                if note:
                    yield check(f"{who}: three steps to a copy", tab.locator("#visitor li").count() == 3)
                    button(tab, "Open the playground project").click()
                    tab.wait_for_timeout(300)
                    yield check(f"{who}: the example opens", tab.locator("h1").first.inner_text() == "Reasoning" and tab.locator("#pname").inner_text() == "Playground inspections")
                yield check(f"{who}: set in the open typeface", "Inter" in tab.evaluate("getComputedStyle(document.body).fontFamily"))
                yield check(f"{who}: no errors", not faults, str(faults[:3]))
