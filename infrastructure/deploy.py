#!/usr/bin/env python3
"""Deploy the bundled Math Foundations stack using Python 3 and AWS CLI v2."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile


HERE = Path(__file__).resolve().parent
STACK = "math-foundations"
TEMPLATE = HERE / "math-foundations.yaml"
CONFIG = HERE.parent / "config.js"


def public_config(stack, account, region, analytics):
    """Only copy the five public values. Never execute an output as JavaScript."""
    if not stack["StackId"].startswith(f"arn:aws:cloudformation:{region}:{account}:stack/{STACK}/"):
        raise ValueError("Identyfikator stosu nie pasuje do konta, nazwy lub regionu.")
    outputs = {row["OutputKey"]: row["OutputValue"] for row in stack["Outputs"]}
    patterns = {
        "ApiBase": rf"https://[a-z0-9]+\.execute-api\.{region}\.amazonaws\.com/v1",
        "ClientId": r"[a-zA-Z0-9]+",
        "Domain": rf"https://mf-[a-f0-9-]+\.auth\.{region}\.amazoncognito\.com",
        "Region": region,
        "UserPoolId": rf"{region}_[a-zA-Z0-9]+",
    }
    config = {}
    for key, pattern in patterns.items():
        if not re.fullmatch(pattern, outputs.get(key, "")):
            raise ValueError(f"Brak lub błędna wartość {key} w wynikach stosu.")
        config[key[0].lower() + key[1:]] = outputs[key]
    config["analyticsEnabled"] = analytics
    return "window.MF_CONFIG = " + json.dumps(config, separators=(",", ":")) + ";\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--account", required=True, help="Oczekiwany 12-cyfrowy numer konta AWS")
    parser.add_argument("--region", default="eu-central-1")
    parser.add_argument("--site-url", help="Adres HTTPS strony z końcowym ukośnikiem")
    parser.add_argument("--analytics", action="store_true", help="Udostępnij opcję zgody na statystyki")
    args = parser.parse_args()
    if not re.fullmatch("[0-9]{12}", args.account):
        parser.error("--account wymaga dokładnie 12 cyfr.")
    if not re.fullmatch("(af|ap|ca|eu|il|me|mx|sa|us)-[a-z]+-[0-9]+", args.region):
        parser.error("Podaj region ze standardowej partycji AWS, np. eu-central-1.")
    overrides = []
    if args.site_url is not None:
        host = r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?"
        match = re.fullmatch(rf"(https://{host}(?:\.{host})+)(?:/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)*/", args.site_url)
        if not match:
            parser.error("Wymagany adres HTTPS z końcowym ukośnikiem, bez zapytania i fragmentu.")
        overrides = ["--parameter-overrides", f"SiteUrl={args.site_url}", f"SiteOrigin={match[1]}"]
    if not TEMPLATE.is_file() or "__HANDLER__" in TEMPLATE.read_text(encoding="utf-8"):
        parser.error("Brakuje gotowego szablonu infrastructure/math-foundations.yaml.")

    env = dict(os.environ, AWS_PAGER="", AWS_CLI_AUTO_PROMPT="off", AWS_IGNORE_CONFIGURED_ENDPOINT_URLS="true")

    def aws(*command, live=False):
        result = subprocess.run(
            ["aws", "--region", args.region, "--output", "json", *command],
            env=env, check=True, text=True, stdout=sys.stderr if live else subprocess.PIPE,
            stderr=None if live else subprocess.PIPE,
        )
        return None if live else json.loads(result.stdout)

    identity = aws("sts", "get-caller-identity")
    if identity.get("Account") != args.account or not identity.get("Arn", "").startswith("arn:aws:"):
        raise ValueError("Aktywna tożsamość AWS nie pasuje do --account. Wdrożenie zatrzymane.")

    def stack():
        return aws("cloudformation", "describe-stacks", "--stack-name", STACK)["Stacks"][0]

    # Avoid changing another project which happens to use our stack name.
    try:
        current = stack()
    except subprocess.CalledProcessError as error:
        if "ValidationError" not in error.stderr or "does not exist" not in error.stderr:
            raise
    else:
        public_config(current, args.account, args.region, args.analytics)

    print(f"Wdrażam {STACK} w {args.region}…", file=sys.stderr)
    aws("cloudformation", "deploy", "--stack-name", STACK, "--template-file", str(TEMPLATE),
        "--capabilities", "CAPABILITY_IAM", "--no-fail-on-empty-changeset", *overrides, live=True)
    config = public_config(stack(), args.account, args.region, args.analytics)
    with tempfile.NamedTemporaryFile(mode="w", dir=CONFIG.parent, encoding="utf-8", delete=False) as tmp:
        tmp.write(config)
    os.replace(tmp.name, CONFIG)
    print("Zapisano config.js. Po sprawdzeniu opublikuj go w repozytorium.", file=sys.stderr)
    print(config, end="")


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as exc:
        sys.exit(exc.stderr or f"Polecenie AWS CLI zakończone błędem {exc.returncode}.")
    except (OSError, ValueError, TypeError, KeyError, IndexError) as exc:
        sys.exit(f"Nie ukończono konfiguracji. Sprawdź AWS CLI, stos i wyniki. Szczegóły: {exc}")
