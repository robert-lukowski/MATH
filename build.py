"""Assemble the static site and standalone CloudFormation template with Python 3."""
import argparse
from pathlib import Path
from textwrap import indent

ROOT = Path(__file__).resolve().parent
SCRIPTS = "base cube basics detlessons systems extra models practice calc formulaDraw examples blocks solids geometry cloud study app"
STYLES = "style practice calc reference blocks solids geometry cloud foundation"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def bundle():
    js = "\n;\n".join("// " + name + ".js\n" + read(f"src/{name}.js") for name in SCRIPTS.split())
    css = "\n".join(read(f"src/{name}.css") for name in STYLES.split())
    return read("src/shell.html").replace("/*STYLE*/", css).replace("/*CODE*/", js)


def backend():
    template = read("infrastructure/stack.yaml.in")
    placeholder = "          __HANDLER__"
    if template.count(placeholder) != 1:
        raise ValueError("Check Lambda placeholder")
    return template.replace(placeholder, indent(read("infrastructure/handler.py").rstrip(), " " * 10))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Fail on stale artifacts")
    parser.add_argument("--dist", action="store_true", help="Build just the static site in dist")
    args = parser.parse_args()
    outputs = {"index.html": bundle()}
    if args.dist:
        outputs = {"dist/index.html": outputs["index.html"], "dist/config.js": read("config.js")}
    else:
        outputs["infrastructure/math-foundations.yaml"] = backend()
    for path, data in outputs.items():
        if args.check:
            if read(path) != data:
                raise SystemExit(f"Out of date: {path}. Run python3 build.py.")
        else:
            (ROOT / path).parent.mkdir(parents=True, exist_ok=True)
            (ROOT / path).write_bytes(data.encode("utf-8"))
        print(path, len(data.encode("utf-8")), "bytes")
