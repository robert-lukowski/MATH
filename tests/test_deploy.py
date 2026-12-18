"""Deployment safeguards. No credentials, subprocess or networking needed."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from infrastructure import deploy

ACCOUNT = "123456789012"
REGION = "eu-central-1"


class DeployTests(unittest.TestCase):
    def setUp(self):
        self.stack = {
            "StackId": f"arn:aws:cloudformation:{REGION}:{ACCOUNT}:stack/math-foundations/123",
            "Outputs": [{"OutputKey": k, "OutputValue": v} for k, v in {
                "ApiBase": f"https://abcd.execute-api.{REGION}.amazonaws.com/v1",
                "ClientId": "example123", "Domain": f"https://mf-abcd.auth.{REGION}.amazoncognito.com",
                "Region": REGION, "UserPoolId": REGION + "_abcd",
                "Ignored": "do not publish"
            }.items()]
        }

    def test_config_uses_allowlist(self):
        text = deploy.public_config(self.stack, ACCOUNT, REGION, False)
        self.assertNotIn("do not publish", text)
        cfg = json.loads(text.split(" = ")[1].strip().rstrip(";"))
        self.assertFalse(cfg["analyticsEnabled"])
        self.assertEqual(cfg["userPoolId"], REGION + "_abcd")
        self.stack["Outputs"][0]["OutputValue"] = "https://other.invalid"
        with self.assertRaises(ValueError):
            deploy.public_config(self.stack, ACCOUNT, REGION, False)

    def test_foreign_account(self):
        with patch("sys.argv", ["deploy.py", "--account", ACCOUNT]), \
             patch("subprocess.run", return_value=subprocess.CompletedProcess([], 0, '{"Account":"000000000000"}')) as run, \
             tempfile.TemporaryDirectory() as work, patch.object(deploy, "CONFIG", Path(work) / "config.js"):
            with self.assertRaises(ValueError):
                deploy.main()
            self.assertEqual(run.call_count, 1)
            self.assertIn("get-caller-identity", run.call_args.args[0])
            self.assertFalse(deploy.CONFIG.exists())

    def test_inline_template(self):
        root = Path(__file__).resolve().parents[1]
        source = (root / "infrastructure/math-foundations.yaml").read_text(encoding="utf-8")
        self.assertNotIn("__HANDLER__", source)
        self.assertIn("Handler: index.handler", source)
        self.assertIn("def handler(event, context):", source)
        self.assertLess(len(source.encode()), 51200)
        self.assertIn('"analyticsEnabled":false', source)
