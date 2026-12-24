"""One person, one name: from a pasted text to the deck, every step pressed the way a person presses it."""
from kit import button, check, go, page, site

TEXT = "We open a bakery at four in the morning. The oven is lit at one. The first loaf goes to the drivers. " * 2


def idle(tab):
    tab.wait_for_function("!document.querySelector('.gen .bar') && !document.querySelector('.busy')", timeout=40000)
    tab.wait_for_timeout(150)


def run():
    with site() as url, page(url) as (tab, faults):
        button(tab, "Start a brief").click()
        tab.fill("#paste", TEXT)
        button(tab, "Fill the brief").click()
        idle(tab)
        yield check("the brief is filled from the text", tab.input_value("#b-subject").startswith("A bakery"))
        yield check("every line of evidence has a number", tab.locator(".evid .ref").count() > 5)
        button(tab, "Sign off").click()
        button(tab, "Build the reasoning").click()
        idle(tab)
        yield check("three chains, the one without evidence stays out", tab.locator(".opt3").count() == 3)
        button(tab, "Take this one").click()
        go(tab, "routes")
        button(tab, "Propose routes").click()
        idle(tab)
        yield check("six routes", tab.locator(".route").count() == 6)
        go(tab, "names")
        button(tab, "First round only").click()
        tab.wait_for_selector(".w")
        idle(tab)
        yield check("the sieve says what it threw out", "no link to the evidence" in tab.locator(".gen").inner_text())
        button(tab, "Score the best").click()
        idle(tab)
        tab.locator(".w").first.click()
        button(tab, "Finalist", True).click()
        button(tab, "Take it to Proof").click()
        button(tab, "Write the paper").click()
        idle(tab)
        for i in range(5):
            tab.locator(".v-holds").nth(i).click()
        tab.locator(".doubts textarea").nth(1).fill("The ones who are up already.")
        tab.wait_for_timeout(200)
        yield check("proof counts sentences and answers", "2 of 2 objections answered" in tab.locator("main").inner_text())
        go(tab, "room")
        for label, times in (("Sat up", 4), ("Clear no", 3)):
            for _ in range(times):
                tab.locator(".v-main", has_text=label).click()
        tab.wait_for_timeout(200)
        yield check("a split room is called a split room", "Split room" in tab.locator("main").inner_text())
        go(tab, "clearance")
        one = tab.locator(".clear").first
        one.get_by_role("button", name="Clear", exact=True).click()
        yield check("nothing is clear without two searches and four registers", "two web searches" in tab.locator("#toast").inner_text())
        go(tab, "reveal")
        tab.locator(".pick").first.click()
        tab.wait_for_timeout(200)
        yield check("the deck is there", tab.locator(".thumbs > *").count() > 15)
        for kind in ("Deck", "Dossier", "Names", "Project"):
            button(tab, "Export").click()
            tab.locator(".exports button", has_text=kind).first.click()
            tab.wait_for_timeout(200)
        yield check("four files leave the app", tab.evaluate("window.__saved.length") == 4)
        button(tab, "Present").click()
        tab.keyboard.press("ArrowRight")
        yield check("the deck plays", tab.locator("#stage").count() == 1)
        tab.keyboard.press("Escape")
        tab.wait_for_timeout(1300)
        tab.reload()
        tab.wait_for_function("!document.querySelector('#main .progress')")
        yield check("everything is still there after a reload", tab.locator("#pname").inner_text() == "Night bakery")
        go(tab, "home")
        tab.locator('[aria-label="Delete Night bakery"]').click()
        tab.locator(".modal .danger").click()
        tab.wait_for_timeout(300)
        left = tab.evaluate("JSON.stringify(JSON.parse(localStorage.getItem('stubdb')))")
        yield check("a deleted project leaves nothing behind", "bakery" not in left and "Breadly" not in left)
        tab.locator("#toast button").click()
        tab.wait_for_timeout(1300)
        tab.reload()
        tab.wait_for_function("!document.querySelector('#main .progress')")
        yield check("and comes back whole with Undo", tab.locator(".pj", has_text="Night bakery").count() == 1)
        yield check("journey: no errors", not faults, str(faults[:3]))
