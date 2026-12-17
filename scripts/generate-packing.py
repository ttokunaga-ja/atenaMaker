"""uv run --with ortools==9.15.6755 --python 3.12 scripts/generate-packing.py

Prove the strip layout optimal or emit an improved packing. All lengths are
integer twelfths of a mm. A left/top compacted packing has each coordinate
equal to a sum of side lengths (follow touching rectangles to the edge).
Checking all such origins suffices: any overlap contains a candidate corner.
"""
import json
from pathlib import Path
from ortools.sat.python import cp_model


def solve(width, height, a, b):
    def positions(limit):
        return sorted({i * a + j * b for i in range(limit // a + 1)
                       for j in range((limit - i * a) // b + 1)})

    def strips(w, h):
        return max(i * (w // a) + (h - i*b) // a * (w // b)
                   for i in range(h // b + 1))

    xs, ys = positions(width), positions(height)
    count = max(strips(width, height), strips(height, width))
    if count == xs[-1] * ys[-1] // (a*b):
        return count, []
    model = cp_model.CpModel()
    choices = {(x,y,w,h): model.new_bool_var("") for w,h in [(a,b),(b,a)]
               for x in xs for y in ys if x+w <= width and y+h <= height}
    for i in xs:
        for j in ys:
            model.add_at_most_one(v for (x,y,w,h),v in choices.items()
                                  if x <= i < x+w and y <= j < y+h)
    total = sum(choices.values())
    model.add(total > count)
    model.maximize(total)
    solver = cp_model.CpSolver()
    solver.parameters.num_workers = 1
    status = solver.solve(model)
    if status == cp_model.INFEASIBLE:
        return count, []
    if status != cp_model.OPTIMAL:
        raise RuntimeError("optimality not proved")
    result = [[x/12, y/12, w != a] for (x,y,w,h),v in choices.items() if solver.value(v)]
    return len(result), result


special = {}
for a,b in [(99,210),(257/3,182),(74.25,210),(148,105),(210,297),(182,257),
            (148,210),(45,90),(35,75),(35,80),(90,35),(75,30),(85,30),
            (70,100),(65,90),(50,80),(45,70)]:
    counts = []
    for w,h in [(297,420),(210,297),(148,210),(182,257)]:
        for margin in (0,16):
            width, height = w-margin, h-margin
            n, layout = solve(width*12, height*12, round(a*12), round(b*12))
            counts.append(n)
            if layout:
                special[f"{width}x{height}/{a}x{b}"] = layout
    print(a,b,counts)
path = Path(__file__).resolve().parents[1] / "src" / "packing.json"
path.write_text("{\n" + ",\n".join(
    f'  "{k}": ' + json.dumps(v, separators=(",", ":")) for k,v in special.items()
) + "\n}\n")
