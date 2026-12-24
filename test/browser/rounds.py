"""Both rounds on their own, stopped in the middle, and with a word the people on the job cannot hear."""
from kit import button, check, go, page, site


def start(tab):
    go(tab, "home")
    tab.locator(".pj .li", has_text="Naming this tool").click()
    go(tab, "names")


def run():
    with site() as url:
        with page(url) as (tab, faults):
            start(tab)
            button(tab, "Run both rounds").click()
            tab.wait_for_selector(".steps7")
            tab.wait_for_function("!document.querySelector('.steps7')", timeout=120000)
            tab.wait_for_timeout(300)
            yield check("both rounds end with cards", tab.locator("#cards .cards5 > li").count() > 0)
            yield check("strangers have heard them", tab.locator("#cold .heard > li").count() > 5)
            button(tab, "Run both rounds").click()
            tab.wait_for_timeout(500)
            button(tab, "Stop").click()
            tab.wait_for_timeout(1200)
            yield check("Stop stops", tab.locator(".steps7").count() == 0 and tab.locator(".busy").count() == 0)
            yield check("rounds: no errors", not faults, str(faults[:3]))
        with page(url, setup="window.__sore = true;") as (tab, faults):
            start(tab)
            button(tab, "Let them hear the best ones again").click()
            tab.wait_for_selector("#cold >> text=Sore word on the job", timeout=60000)
            sore = tab.locator("#cold li", has_text="Sore word on the job").locator(".link, b").first.inner_text()
            button(tab, "Have the wall read again").click()
            tab.wait_for_timeout(1500)
            cards = tab.locator("#cards .cards5 .cart").all_inner_texts()
            yield check("a dreaded word is no card", cards and sore not in cards, f"{sore} in {cards}")
