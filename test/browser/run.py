"""python3 test/browser/run.py [screens visitor journey rounds]   Needs: pip install playwright && playwright install chromium"""
import importlib, sys, time

names = sys.argv[1:] or ["screens", "visitor", "journey", "rounds"]
begin, results = time.time(), [ok for name in names for ok in importlib.import_module(name).run()]
print(f"\n{sum(results)} of {len(results)} checks passed in {time.time() - begin:.0f}s")
sys.exit(0 if all(results) else 1)
