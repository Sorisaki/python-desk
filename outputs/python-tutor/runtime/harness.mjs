export const harness = `
import ast
import builtins
import copy
import json
import math
import reprlib
import traceback

LIMIT = 8000
IS_CLOSE = math.isclose
SQRT = math.sqrt
IS_FINITE = math.isfinite
PI = math.pi
SAFE = (
    "abs all any bin bool chr dict divmod enumerate Exception False filter float "
    "format frozenset hex int isinstance len list map max min None oct ord pow "
    "range repr reversed round RuntimeError set slice sorted str sum True tuple "
    "TypeError ValueError KeyError IndexError ZeroDivisionError AssertionError zip"
).split()
CORE = {name: getattr(builtins, name) for name in SAFE}
MODULES = {"math": math}

def import_core(name, globals=None, locals=None, fromlist=(), level=0):
    if level or name not in MODULES or any(item.startswith("_") for item in fromlist or ()):
        raise ImportError("Only math is available in this practice editor.")
    return MODULES[name]

class Output:
    def __init__(self):
        self.text = ""
        self.cut = False

    def print(self, *values, sep=" ", end="\\n", flush=False):
        remaining = LIMIT - len(self.text)
        if not remaining:
            self.cut = True
            return
        line = sep.join(str(value) for value in values) + end
        self.text += line[:remaining]
        self.cut |= len(line) > remaining

    def display(self):
        return self.text + ("\\n[Output trimmed]" if self.cut else "")

def compile_task(code, bindings=None):
    tree = ast.parse(code, filename="your_code.py")
    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and node.attr.startswith("_"):
            raise PermissionError("Private attributes are unavailable in this editor.")
        if isinstance(node, ast.Name) and node.id.startswith("__"):
            raise PermissionError("Names starting with two underscores are unavailable here.")
    if bindings:
        replaced = set()
        for node in tree.body:
            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
                name = node.targets[0].id
                if name in bindings and name not in replaced:
                    node.value = ast.copy_location(ast.Constant(bindings[name]), node.value)
                    replaced.add(name)
    return compile(tree, "your_code.py", "exec")

def describe(error):
    if isinstance(error, SyntaxError):
        line = error.lineno
    else:
        frames = traceback.extract_tb(error.__traceback__)
        line = next((frame.lineno for frame in reversed(frames) if frame.filename == "your_code.py"), None)
    label = type(error).__name__
    explanation = (str(error) or label)[:500]
    prefix = f"Line {line}: " if line else ""
    return {"category": label, "error": prefix + label + ": " + explanation}

def matches(actual, expected):
    if type(expected) is bool:
        return type(actual) is bool and actual == expected
    if type(expected) in (int, float):
        return type(actual) in (int, float) and (
            actual == expected or (type(expected) is float and IS_CLOSE(actual, expected, abs_tol=1e-9))
        )
    if type(expected) is list:
        return type(actual) is list and len(actual) == len(expected) and all(
            matches(item, wanted) for item, wanted in zip(actual, expected)
        )
    return type(actual) is type(expected) and actual == expected

def _isnum(x):
    return type(x) in (int, float)

def _vec(x):
    if type(x) in (list, tuple) and x and all(_isnum(v) for v in x):
        found = [float(v) for v in x]
        if all(IS_FINITE(v) for v in found):
            return found
    return None

def _dot(a, b):
    return sum(p * q for p, q in zip(a, b))

def _norm(a):
    return SQRT(_dot(a, a))

def _near(a, b, scale=1.0):
    return abs(a - b) <= 1e-9 * max(1.0, abs(scale))

def _same_value(a, b):
    return _isnum(a) and _isnum(b) and (a == b or IS_CLOSE(a, b, rel_tol=1e-9, abs_tol=1e-9))

def _scales_of(judge):
    return judge.get("scales", [2, 0.5, 3, 1 / 3, 4, 0.25, PI, 1 / PI, 10, 0.1])

def _named_other(actual, judge):
    for name, value in judge.get("others", {}).items():
        if _isnum(value):
            if _same_value(actual, value):
                return name
        else:
            a, v = _vec(actual), _vec(value)
            if a is not None and v is not None and len(a) == len(v) and all(_same_value(p, q) for p, q in zip(a, v)):
                return name
    return None

def judge_value(actual, want, judge):
    if type(want) is bool or not _isnum(want):
        return (matches(actual, want), None)
    if type(actual) is bool or not _isnum(actual):
        return (False, "not-a-number")
    if matches(actual, want) or (actual == actual and abs(actual) != float("inf") and _same_value(actual, want)):
        return (True, None)
    if actual != actual or actual in (float("inf"), float("-inf")):
        return (False, "not-finite")
    named = _named_other(actual, judge)
    if named:
        return (False, named)
    if _same_value(actual, 0) and not _same_value(want, 0):
        return (False, "zero")
    if _same_value(actual, -want):
        return (False, "sign")
    if want != 0 and actual != 0:
        ratio = actual / want
        for scale in _scales_of(judge):
            if _same_value(ratio, scale):
                return (False, "factor")
            if _same_value(ratio, -scale):
                return (False, "factor-sign")
    return (False, "other")

def _unit(vector):
    # Rescale first so very large or very small components cannot overflow or vanish.
    top = max(abs(v) for v in vector)
    if top == 0:
        return None
    scaled = [v / top for v in vector]
    length = SQRT(sum(v * v for v in scaled))
    return [v / length for v in scaled]

def judge_direction(actual, want, judge):
    a, w = _vec(actual), _vec(want)
    if a is None:
        return (False, "not-a-vector")
    if len(a) != len(w):
        return (False, "wrong-size")
    ua, uw = _unit(a), _unit(w)
    if ua is None:
        return (False, "zero")
    if abs(_dot(ua, uw)) >= 1 - 1e-9:
        return (True, None)
    for name, value in judge.get("others", {}).items():
        v = _vec(value)
        uv = _unit(v) if v is not None and len(v) == len(a) else None
        if uv is not None and abs(_dot(ua, uv)) >= 1 - 1e-9:
            return (False, name)
    return (False, "other-direction")

def _rows(actual):
    if type(actual) not in (list, tuple) or not actual:
        return None
    rows = [_vec(r) for r in actual]
    return rows if all(r is not None for r in rows) else None

def judge_orthonormal(actual, want, judge):
    rows = _rows(actual)
    target = _rows(want)
    if rows is None:
        return (False, "not-a-basis")
    if len({len(r) for r in rows}) != 1 or len(rows[0]) != len(target[0]):
        return (False, "wrong-size")
    if len(rows) != len(target):
        return (False, "wrong-count")
    units = [_unit(r) for r in rows]
    if any(u is None for u in units):
        return (False, "zero")
    for i in range(len(units)):
        for j in range(i + 1, len(units)):
            if abs(_dot(units[i], units[j])) > 1e-6:
                return (False, "not-orthogonal")
    for r in rows:
        length = _norm(r)
        if not IS_FINITE(length) or abs(length - 1) > 1e-6:
            return (False, "not-normalised")
    for t in target:
        ut = _unit(t)
        if ut is None:
            continue
        rest = list(ut)
        for u in units:
            c = _dot(rest, u)
            rest = [p - c * q for p, q in zip(rest, u)]
        if _norm(rest) > 1e-6:
            return (False, "wrong-span")
    return (True, None)

def judge_case(actual, case):
    judge = case["judge"]
    mode = judge.get("mode", "value")
    if mode == "direction":
        return judge_direction(actual, case["want"], judge)
    if mode == "orthonormal":
        return judge_orthonormal(actual, case["want"], judge)
    return judge_value(actual, case["want"], judge)

def same_input(actual, expected):
    # Test arguments come from JSON. Compare their types, values, and order.
    if type(actual) is not type(expected):
        return False
    if type(expected) is list:
        return len(actual) == len(expected) and all(
            same_input(value, original) for value, original in zip(actual, expected)
        )
    if type(expected) is dict:
        return len(actual) == len(expected) and all(
            same_input(key, original_key) and same_input(value, original)
            for (key, value), (original_key, original) in zip(actual.items(), expected.items())
        )
    return actual == expected

def run_task(code, tests_json, feedback_run=False):
    report = Output()
    try:
        program = compile_task(code)
    except Exception as error:
        return json.dumps({"output": "", **describe(error)})

    tests = json.loads(tests_json)
    if tests is None:
        try:
            exec(program, {"__builtins__": {**CORE, "print": report.print, "__import__": import_core}})
            return json.dumps({"output": report.display()})
        except Exception as error:
            return json.dumps({"output": report.display(), **describe(error)})

    results = []
    case_detail = None
    for index, case in enumerate(tests):
        report = Output()
        namespace = {"__builtins__": {**CORE, "print": report.print, "__import__": import_core}}
        bindings = case.get("bindings", {})
        fn_name = case.get("fn")
        if case_detail is None:
            if fn_name:
                args = reprlib.repr(tuple(case["args"]))
                input_display = fn_name + (args[:-2] + ")" if args.endswith(",)") else args)
            else:
                input_display = reprlib.repr(bindings) if bindings else "Uses the values in the exercise."
        actual = None
        display_error = None
        input_changed = False
        try:
            namespace.update(bindings)
            exec(compile_task(code, bindings) if bindings else program, namespace)
            if fn_name:
                fn = namespace.get(fn_name)
                if not callable(fn):
                    row = {"ok": False, "category": "missing-function"}
                    display_error = "Could not find a callable " + fn_name + "."
                else:
                    args = case["args"]
                    before = copy.deepcopy(args) if case.get("preserveArgs") else None
                    actual = fn(*args)
                    if case.get("judge"):
                        ok, diagnosis = judge_case(actual, case)
                        row = {"ok": ok}
                        if diagnosis:
                            row["diagnosis"] = diagnosis
                            row["category"] = "answer-" + diagnosis
                            judge = case["judge"]
                            row["hint"] = judge.get("messages", {}).get(diagnosis, "")
                            if judge.get("tags", {}).get(diagnosis):
                                row["misconception"] = judge["tags"][diagnosis]
                    else:
                        row = {"ok": matches(actual, case["want"])}
                    if row["ok"] and before is not None and not same_input(args, before):
                        input_changed = True
                        row = {"ok": False, "category": "mutation"}
            else:
                actual = report.text.strip()
                row = {"ok": matches(actual, case["want"]) and not report.cut}
                if report.cut:
                    display_error = report.display()[:480] + "… [Output trimmed]"
        except Exception as error:
            row = {"ok": False, **describe(error)}
            display_error = row["error"]
        row["label"] = case["label"]
        if not row["ok"]:
            row.setdefault("category", case["category"])
        results.append(row)
        if case_detail is None and (feedback_run or not row["ok"]):
            def preview(value):
                return reprlib.repr(value) if fn_name else value[:480] + ("…" if len(value) > 480 else "")
            case_detail = {
                "index": index,
                "input": input_display,
                "expected": preview(case["want"]),
                "actual": display_error if display_error else preview(actual)
            }
            if row.get("hint"):
                case_detail["hint"] = row["hint"]
            if row.get("diagnosis"):
                case_detail["diagnosis"] = row["diagnosis"]
            if input_changed:
                case_detail["inputChanged"] = True
                case_detail["expected"] += "\\nInput stays unchanged."
                changed_input = args[0] if len(args) == 1 else tuple(args)
                case_detail["actual"] += "\\nInput after the call: " + reprlib.repr(changed_input)
    return json.dumps({"results": results, **({"caseDetail": case_detail} if case_detail is not None else {})})
`


