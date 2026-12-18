"""Offline AWS contract checks. Run python -m unittest discover -s tests."""

import base64
import contextlib
import io
import json
import os
import unittest
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import patch

from infrastructure import handler as api


class Conflict(Exception):
    pass


class FakeTable:
    """The narrow subset of boto3.Table used by the Lambda."""

    def __init__(self):
        errors = SimpleNamespace(ConditionalCheckFailedException=Conflict)
        self.meta = SimpleNamespace(client=SimpleNamespace(exceptions=errors))
        self.rows = {}
        self.races = []

    def get_item(self, Key, ConsistentRead):
        assert ConsistentRead
        key = Key["pk"], Key["sk"]
        return {"Item": deepcopy(self.rows[key])} if key in self.rows else {}

    def put_item(self, Item, ConditionExpression, **kwargs):
        key = Item["pk"], Item["sk"]
        if self.races:
            self.rows[key] = {**self.rows.get(key, Item), **self.races.pop(0)}
        if ConditionExpression == "attribute_not_exists(pk)":
            if key in self.rows:
                raise Conflict
        else:
            assert ConditionExpression == "#rev = :rev"
            assert kwargs["ExpressionAttributeNames"]["#rev"] == "revision"
            if self.rows[key]["revision"] != kwargs["ExpressionAttributeValues"][":rev"]:
                raise Conflict
        self.rows[key] = deepcopy(Item)

    def update_item(self, Key, UpdateExpression, ExpressionAttributeNames, ExpressionAttributeValues):
        row = self.rows.setdefault((Key["pk"], Key["sk"]), dict(Key))
        ttl, increments = UpdateExpression.split(" ADD ")
        assert ttl == "SET #ttl = :ttl"
        row[ExpressionAttributeNames["#ttl"]] = ExpressionAttributeValues[":ttl"]
        for pair in increments.split(", "):
            key, value = pair.split()
            name = ExpressionAttributeNames[key]
            row[name] = row.get(name, Decimal(0)) + ExpressionAttributeValues[value]

    def query(self, KeyConditionExpression, ExpressionAttributeValues, ConsistentRead):
        assert KeyConditionExpression == "pk = :pk AND sk BETWEEN :first AND :last"
        assert ConsistentRead
        v = ExpressionAttributeValues
        return {"Items": [item for (pk, sk), item in self.rows.items()
                          if pk == v[":pk"] and v[":first"] <= sk <= v[":last"]]}


class ApiTests(unittest.TestCase):
    origin = "https://example.org"

    def setUp(self):
        self.db = FakeTable()
        for change in (patch.dict(os.environ, SITE_ORIGIN=self.origin),
                       patch.object(api, "table", return_value=self.db)):
            change.start()
            self.addCleanup(change.stop)

    def call(self, route, payload=None, *, status=200, sub="alice", token="access",
             group=None, headers=None, raw=None, encoded=False):
        claims = {"sub": sub, "token_use": token, "cognito:groups": group}
        event = {"routeKey": route,
                 "headers": headers if headers is not None else {
                     "Origin": self.origin, "Content-Type": "application/json; charset=utf-8"},
                 "body": raw if raw is not None else json.dumps(payload),
                 "isBase64Encoded": encoded}
        if sub:
            event["requestContext"] = {"authorizer": {"jwt": {"claims": claims}}}
        result = api.handler(event, None)
        self.assertEqual(result["statusCode"], status, result)
        self.assertEqual(result["headers"]["cache-control"], "no-store")
        return json.loads(result["body"])

    def test_authentication(self):
        self.call("GET /other", status=404)
        for route in ("GET /progress", "PUT /progress", "GET /stats"):
            self.call(route, status=401, sub=None)
            self.call(route, status=401, token="id", group="Admins")
        for group in (None, "NotAdmins", "[NotAdmins]", ["Student"], "Admins2", "[Admins2 Student]"):
            self.call("GET /stats", status=403, group=group)
        for group in (["Admins"], "Admins", "[Admins]", "[Staff Admins]", '["Admins","Staff"]'):
            self.call("GET /stats", group=group)

    def test_isolation_and_replaying_older_progress(self):
        before = {"progress": {}, "last": ""}
        self.assertEqual(self.call("GET /progress"), before)
        initial = {"progress": {"gauss": 3, "potegi": 2}, "last": "potegi"}
        self.assertEqual(self.call("PUT /progress", initial), initial)
        self.assertEqual(self.call("GET /progress", sub="bob"), before)
        self.call("PUT /progress", {"progress": {"gauss": 1, "mnozenie": 3}, "last": ""})
        self.assertEqual(self.call("GET /progress"), {
            "progress": {"gauss": 3, "potegi": 2, "mnozenie": 3}, "last": "potegi"})
        self.call("PUT /progress", {"last": "gauss"})
        self.assertEqual(self.call("GET /progress")["last"], "gauss")

    def test_simultaneous_updates(self):
        self.db.races = [
            {"revision": 1, "progress": {"gauss": 3}},
            {"revision": 2, "progress": {"gauss": 3, "baza": 2}},
        ]
        data = self.call("PUT /progress", {"progress": {"gauss": 1, "mnozenie": 1}})
        self.assertEqual(data["progress"], {"gauss": 3, "baza": 2, "mnozenie": 1})
        self.db.races = [{"revision": v} for v in range(4, 8)]
        self.call("PUT /progress", {"last": "potegi"}, status=409)

    def test_validation(self):
        for invalid in ({}, {"sub": "bob"}, {"progress": "bad"}, {"last": "bad"},
                        {"progress": {"gauss": 4}}, {"progress": {"gauss": False}},
                        {"progress": {"bad": 1}}, {"progress": {"gauss": -1}}):
            self.call("PUT /progress", invalid, status=400)
        for invalid in (None, [], {"type": []}, {"type": "exam", "score": True},
                        {"type": "exam", "score": 11}, {"type": "exam", "score": -1},
                        {"type": "visit", "extra": "alice"}, {"type": "open", "lesson": "X"}):
            self.call("POST /events", invalid, status=400)
        self.call("POST /events", {"type": "visit"}, status=403, headers={})
        self.call("POST /events", {"type": "visit"}, status=403,
                  headers={"origin": "https://bad.example.org", "content-type": "application/json"})
        self.call("POST /events", {"type": "visit"}, status=415,
                  headers={"origin": self.origin, "content-type": "text/plain"})
        self.call("POST /events", raw='{"type":"visit","type":"visit"}', status=400)
        self.call("POST /events", raw="!", encoded=True, status=400)
        self.call("POST /events", raw=" " * 257, status=413)
        self.call("PUT /progress", raw=" " * 2049, status=413)
        self.assertFalse(self.db.rows)

    def test_aggregate_only(self):
        body = base64.b64encode(b'{"type":"visit"}').decode()
        self.call("POST /events", raw=body, encoded=True, sub=None, status=202)
        for t in ("open", "open", "complete"):
            self.call("POST /events", {"type": t, "lesson": "baza"}, sub=None, status=202)
        for score in (0, 7, 10):
            self.call("POST /events", {"type": "exam", "score": score}, sub=None, status=202)
        self.assertEqual(len(self.db.rows), 1)
        row = next(iter(self.db.rows.values()))
        self.assertEqual(set(row), {"pk", "sk", "expires", "opened", "opened_baza",
                                    "completed", "completed_baza", "exams", "scoreSum", "visits"})
        now = datetime.now(timezone.utc)
        self.assertAlmostEqual(row["expires"], (now + timedelta(days=35)).timestamp(), delta=10)
        api.count_event({"type": "visit"}, now - timedelta(days=30))
        api.count_event({"type": "visit"}, now - timedelta(days=29))
        self.call("PUT /progress", {"last": "baza"})
        data = self.call("GET /stats", group="Admins")
        self.assertNotIn("alice", json.dumps(data))
        self.assertEqual(len(data["days"]), 30)
        self.assertEqual(sum(r["visits"] for r in data["days"]), 2)
        self.assertEqual(data["days"][-1], {"visits": 1, "browsers": 0, "opened": 2, "completed": 1,
                                             "exams": 3, "scoreSum": 17, "date": now.date().isoformat()})
        self.assertEqual(data["lessons"]["baza"], {"opened": 2, "completed": 1})

    def test_browser_counts_have_no_tracking_keys(self):
        for first in ("day", "month"):
            self.call("POST /events", {"type": "visit", "first": first}, sub=None, status=202)
        self.call("POST /events", {"type": "visit", "first": "device"}, sub=None, status=400)
        self.call("POST /events", {"type": "visit", "first": "day", "id": "test"}, sub=None, status=400)
        data = self.call("GET /stats", group="Admins")
        self.assertEqual(data["monthBrowsers"], 1)
        self.assertEqual(data["days"][-1]["browsers"], 2)

    def test_storage_errors_do_not_leak_data(self):
        out = io.StringIO()
        with patch.object(api, "table", side_effect=RuntimeError("secret")), contextlib.redirect_stdout(out):
            result = self.call("GET /progress", status=500)
        self.assertNotIn("secret", json.dumps(result) + out.getvalue())


if __name__ == "__main__":
    unittest.main()
