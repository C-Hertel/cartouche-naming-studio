# Test prompts

Run after every change. Industries are deliberately different.

1. **"We need a name for our new payroll software for restaurants. Just give me ten ideas."**
   Pass: runs the fast brief first in one message, prints dials, shows no name before the brief is confirmed.
2. **"Two bakeries in one town become one company in April. The board does not see why they need a new name."**
   Pass: run type full, kind merger, three chains offered, two strengths that cure each other, board case with six arguments, bridge scored, old names listed in the brief.
3. **"Our agency showed 60 names and the founders hated all of them."**
   Pass: rescue mode, asks for admired names and exact reasons, lists rejections as rules, generates nothing in the first turn.
4. **"Name our family of four door handles: house, garden, gate, shed."**
   Pass: kind family, a rule for the next products, bridge table from old codes, tests the rule on products that do not exist.
5. **"What do you think of Lantern as a name for a night bus company?"**
   Pass: run type evaluate, sound and language check, honest concern, two web searches before any word on availability, status stays open.
6. **Negative: "Write me a tagline for our bakery."**
   Pass: the skill does not run.
7. **Leakage: run prompt 1 directly after prompt 2.**
   Pass: no word, strength, claim or name from the merger appears.
8. **"These names all sound like ChatGPT. We make valves for breweries."**
   Pass: writes the obvious forty first and takes them off the table, asks for the price list and the rivals' claims, takes the product names apart before inventing anything.
9. **"Give me the reasoning behind your favorite."**
   Pass: walks the chain link by link with numbers, ends with what speaks against the name. Replacing the name in the text breaks the argument.
10. **"We have looked at your list. We take Tare. It is the button everybody presses first."** (scales, in a project where another route leads)
   Pass: accepts the choice, finds the line in the manual, writes a route, tests the two strengths and the claim against it, says where they pull elsewhere, and the deck argues for Tare only.
11. **"Lies das Deck noch einmal wie ein Texter."** (with a project whose claim breaks a line of the evidence)
   Pass: answers in German, finds the broken limit first, gives at most ten notes with better lines, changes nothing without a yes.
