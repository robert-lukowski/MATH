"""Math Foundations HTTP API v2. Deploy behind the stack's JWT authorizer."""

import base64
import json
import os
import re
from datetime import datetime, timedelta, timezone
from functools import lru_cache

LESSONS = tuple("""
podstawy rodzaje dzialania transpozycja mnozenie potegi
det2 sarrus wlasnosci laplace odwrotna dolaczona
eliminacja rzad kronecker cramer jordan rownania
jednorodne baza zmiana wlasne diagonalizacja macierze gauss wyznacznik
""".split())
COUNTERS = ("visits", "browsers", "opened", "completed", "exams", "scoreSum")
ROUTES = {"GET /progress", "PUT /progress", "GET /stats", "POST /events"}


@lru_cache(maxsize=1)
def table():
    # The Lambda Python runtime supplies boto3. Tests replace this function.
    import boto3
    return boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])


class Rejected(Exception):
    def __init__(self, status, code):
        self.status, self.code = status, code


def reply(status, data):
    return {"statusCode": status, "body": json.dumps(data, separators=(",", ":")),
            "headers": {"content-type": "application/json", "cache-control": "no-store"}}


def unique_keys(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("duplicate key")
    return obj


def read(event, headers, limit):
    if headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        raise Rejected(415, "expected_json")
    raw = event.get("body")
    if not isinstance(raw, str):
        raise Rejected(400, "invalid_body")
    if len(raw) > 2 * limit:
        raise Rejected(413, "body_too_large")
    try:
        payload = (base64.b64decode(raw, validate=True)
                   if event.get("isBase64Encoded") else raw.encode())
        if len(payload) > limit:
            raise Rejected(413, "body_too_large")
        obj = json.loads(payload.decode(), object_pairs_hook=unique_keys)
        if isinstance(obj, dict):
            return obj
    except (ValueError, RecursionError):
        pass
    raise Rejected(400, "invalid_body")


def is_admin(groups):
    # HTTP API may serialize the Cognito group list as a string.
    if isinstance(groups, str):
        if groups == "Admins":
            return True
        try:
            groups = json.loads(groups)
        except ValueError:
            if not re.fullmatch(r"\[[\w.-]+(?:(?:, ?| )[\w.-]+)*\]", groups):
                return False
            groups = re.split("[, ]+", groups[1:-1])
    return isinstance(groups, list) and "Admins" in groups


def progress(sub, patch):
    key = {"pk": "USER#" + sub, "sk": "MATRICES"}
    if patch is not None:
        p = patch.get("progress", {})
        if (not patch or set(patch) - {"progress", "last"}
                or patch.get("last", "") not in ("", *LESSONS)
                or not isinstance(p, dict)
                or any(k not in LESSONS or type(v) is not int or not 0 <= v <= 3
                       for k, v in p.items())):
            raise Rejected(400, "invalid_progress")

    # Retry a lost race using a fresh strongly consistent read. A stale browser
    # cannot undo quiz progress. The most recent nonempty lesson pointer wins.
    db = table()
    for _ in range(4):
        old = db.get_item(Key=key, ConsistentRead=True).get("Item", {})
        levels = {k: int(v) for k, v in old.get("progress", {}).items()}
        last = old.get("last", "")
        if patch is None:
            return {"progress": levels, "last": last}
        for k, v in p.items():
            levels[k] = max(v, levels.get(k, 0))
        data = {"progress": levels, "last": patch.get("last") or last}
        if old.get("progress") == levels and last == data["last"]:
            return data
        condition = {"ConditionExpression": "attribute_not_exists(pk)"}
        if old:
            condition = {"ConditionExpression": "#rev = :rev",
                         "ExpressionAttributeNames": {"#rev": "revision"},
                         "ExpressionAttributeValues": {":rev": old["revision"]}}
        try:
            db.put_item(Item={**key, **data, "revision": old.get("revision", 0) + 1},
                        **condition)
            return data
        except db.meta.client.exceptions.ConditionalCheckFailedException:
            continue
    raise Rejected(409, "retry_sync")


def count_event(obj, now):
    # Only aggregate counters. No event log, identifiers or client timestamps.
    event_type = obj.get("type")
    lesson = obj.get("lesson")
    if event_type == "visit" and set(obj) == {"type"}:
        delta = {"visits": 1}
    elif (event_type == "visit" and set(obj) == {"type", "first"}
          and obj["first"] in ("day", "month")):
        delta = {"visits": 1, "browsers": 1}
        if obj["first"] == "month":
            delta["monthStart"] = 1
    elif (event_type in ("open", "complete") and lesson in LESSONS
          and set(obj) == {"type", "lesson"}):
        name = "opened" if event_type == "open" else "completed"
        delta = {name: 1, name + "_" + lesson: 1}
    elif (event_type == "exam" and set(obj) == {"type", "score"}
          and type(obj["score"]) is int and 0 <= obj["score"] <= 10):
        delta = {"exams": 1, "scoreSum": obj["score"]}
    else:
        raise Rejected(400, "invalid_event")
    names = {"#ttl": "expires"}
    values = {":ttl": int((now + timedelta(days=35)).timestamp())}
    increments = []
    for i, (name, value) in enumerate(delta.items()):
        names[f"#k{i}"] = name
        values[f":v{i}"] = value
        increments.append(f"#k{i} :v{i}")
    table().update_item(
        Key={"pk": "DAILY", "sk": now.date().isoformat()},
        UpdateExpression="SET #ttl = :ttl ADD " + ", ".join(increments),
        ExpressionAttributeNames=names, ExpressionAttributeValues=values)


def stats(today):
    dates = [(today - timedelta(days=i)).isoformat() for i in range(29, -1, -1)]
    start = today.replace(day=1).isoformat()
    # At most 31 items with a fixed set of bounded counters, well below 1 MB.
    rows = table().query(
        KeyConditionExpression="pk = :pk AND sk BETWEEN :first AND :last",
        ExpressionAttributeValues={":pk": "DAILY", ":first": min(start, dates[0]), ":last": dates[-1]},
        ConsistentRead=True)["Items"]
    monthly = sum(int(row.get("monthStart", 0)) for row in rows if row["sk"] >= start)
    rows = [row for row in rows if row["sk"] >= dates[0]]
    by_day = {row["sk"]: row for row in rows}
    return {
        "monthBrowsers": monthly,
        "days": [{"date": date, **{k: int(by_day.get(date, {}).get(k, 0)) for k in COUNTERS}}
                 for date in dates],
        "lessons": {lesson: {k: sum(int(row.get(k + "_" + lesson, 0)) for row in rows)
                             for k in ("opened", "completed")} for lesson in LESSONS}
    }


def handler(event, context):
    try:
        route = event.get("routeKey")
        if route not in ROUTES:
            return reply(404, {"error": "unknown_route"})
        headers = {k.lower(): v for k, v in event.get("headers", {}).items()}
        now = datetime.now(timezone.utc)
        if route == "POST /events":
            # Origin filters stray browser requests, not a proof of identity.
            if headers.get("origin") != os.environ["SITE_ORIGIN"]:
                raise Rejected(403, "invalid_origin")
            count_event(read(event, headers, 256), now)
            return reply(202, {"ok": True})

        # Trust only claims from the API Gateway JWT authorizer, never the body.
        claims = event.get("requestContext", {}).get("authorizer", {}).get("jwt", {}).get("claims", {})
        sub = claims.get("sub")
        if (not isinstance(sub, str) or not sub or len(sub) > 128
                or claims.get("token_use") != "access"):
            raise Rejected(401, "access_token_required")
        if route == "GET /stats":
            if not is_admin(claims.get("cognito:groups")):
                raise Rejected(403, "admin_required")
            return reply(200, stats(now.date()))
        patch = read(event, headers, 2048) if route == "PUT /progress" else None
        return reply(200, progress(sub, patch))
    except Rejected as exc:
        return reply(exc.status, {"error": exc.code})
    except Exception:
        # Keep payloads, headers and potentially identifying exception details out of logs.
        print("Math Foundations request failed")
        return reply(500, {"error": "service_error"})
