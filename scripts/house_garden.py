"""A rolling garden at each public house. No personal identifiers in the snapshot.

Compare the last catalog only. A missing baseline cannot produce a change.
Repository creation, last push and release dates already live on the house.
"""
import json
import re
import urllib.request
from datetime import date
from http.client import HTTPException

from resident_profiles import _is_scheduled_refresh

FULL_NAME = re.compile(r"[A-Za-z0-9-]{1,39}/[A-Za-z0-9_.-]{1,100}")
OID = re.compile(r"[0-9a-f]{40}")
LIFETIMES = {"star": 7, "first": 7, "leaves": 5, "thanks": 14}


def _day(value):
    try:
        day = date.fromisoformat(value)
        return day if day.isoformat() == value else None
    except (TypeError, ValueError):
        return None


def _count(value):
    return type(value) is int and 0 <= value < 2**31


def _number_of_people(rows):
    # A full page might be truncated even if the Link header was stripped.
    if not isinstance(rows, list) or not 0 < len(rows) < 100:
        return None
    ids = set()
    users = 0
    for row in rows:
        if (not isinstance(row, dict) or row.get("type") not in ("User", "Bot")
                or type(row.get("id")) is not int or row["id"] <= 0 or row["id"] in ids):
            return None
        ids.add(row["id"])
        users += row["type"] == "User"
    return users


class _PublicOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def contributor_count(full_name):
    """One anonymous page on the literal public host, never follow a rename."""
    if (not isinstance(full_name, str) or not FULL_NAME.fullmatch(full_name)
            or full_name.rsplit("/", 1)[1] in (".", "..")):
        return None
    req = urllib.request.Request(
        "https://api.github.com/repos/" + full_name + "/contributors?per_page=100",
        headers={"User-Agent": "Repolis-house-garden", "Accept": "application/vnd.github+json"},
    )
    try:
        with urllib.request.build_opener(_PublicOnly()).open(req, timeout=5) as response:
            if response.status != 200 or response.getheader("Link"):
                return None
            data = response.read(256 * 1024 + 1)
            return _number_of_people(json.loads(data)) if len(data) <= 256 * 1024 else None
    except (OSError, ValueError, RecursionError, HTTPException):
        return None


def contributor_reader():
    # Keep the optional anonymous traffic bounded, even for very large towns.
    remaining = 40

    def read(full_name):
        nonlocal remaining
        if not remaining:
            return None
        remaining -= 1
        return contributor_count(full_name)

    return read


def previous_snapshot(catalog_path, state_path, today):
    try:
        day = _day(json.loads(state_path.read_text(encoding="utf-8"))["era"]["as_of"])
        if not day or not 0 <= (today - day).days <= 30:
            return {}
        rows = json.loads(catalog_path.read_text(encoding="utf-8"))
        if not isinstance(rows, list):
            return {}
        return {row["repo"]: row for row in rows if isinstance(row, dict) and isinstance(row.get("repo"), str)}
    except (OSError, ValueError, KeyError, TypeError):
        return {}


def observe(row, source, history, previous, owner, today, read_count=None):
    """All writes are an allowlist. The id is the public repository id, never a user."""
    full = owner + "/" + row["repo"]
    repo_id = source.get("id")
    if (not FULL_NAME.fullmatch(full) or source.get("private") is not False
            or source.get("visibility") != "public" or row.get("archived")
            or type(repo_id) is not int or not 0 < repo_id < 2**53
            or str(source.get("full_name")).lower() != full.lower()
            or str(row.get("url")).lower() != "https://github.com/" + full.lower()):
        return
    prev = previous.get("garden")
    if (not isinstance(prev, dict) or type(prev.get("id")) is not int or prev.get("id") != repo_id
            or previous.get("url") != row["url"] or previous.get("archived")
            or previous.get("created") != row.get("created")):
        prev, previous = {}, {}
    state = {"id": repo_id}
    row["garden"] = state
    for key, lifetime in LIFETIMES.items():
        event = _day(prev.get(key))
        if event and 0 <= (today - event).days < lifetime:
            state[key] = event.isoformat()

    stars = source.get("stargazers_count")
    before = previous.get("stars")
    if _count(stars) and _count(before) and stars > before and not prev.get("unknownStars"):
        state["star"] = today.isoformat()
        if before == 0:
            state["first"] = today.isoformat()
    if not _count(stars) or not stars:
        state.pop("star", None)
        state.pop("first", None)
        if not _count(stars):
            state["unknownStars"] = True

    # The builder already fetched the public default branch for resident memories.
    # Skip the town's nightly data commits. Require an actual ancestor in this
    # short window, so tags, other branches and force-pushes cannot fake a leaf.
    branch = row.get("default_branch")
    same_branch = branch and branch == previous.get("default_branch")
    commits = history.get("commits") if branch and history.get("branch") == branch else None
    heads = []
    if isinstance(commits, list) and all(isinstance(c, dict) and isinstance(c.get("oid"), str)
                                        and OID.fullmatch(c["oid"]) for c in commits[:30]):
        heads = [c["oid"] for c in commits[:30] if not _is_scheduled_refresh(c)]
    old_head = prev.get("head") if same_branch else None
    if heads:
        state["head"] = heads[0]
        if old_head and old_head != heads[0] and old_head in heads[1:]:
            state["leaves"] = today.isoformat()
    if not same_branch:
        state.pop("leaves", None)
        state.pop("thanks", None)

    # Recheck recently pushed houses for delayed GitHub contributor counts.
    # A partial page or failed request drops the baseline instead of inventing a gain.
    people = prev.get("people") if same_branch else None
    pushed = _day(row.get("pushed"))
    recent = pushed and 0 <= (today - pushed).days <= 2
    advanced = heads and old_head and old_head != heads[0]
    if read_count and heads and (not _count(people) or recent or advanced):
        result = read_count(full)
        if _count(result) and _count(people) and result > people:
            state["thanks"] = today.isoformat()
        people = result
    if heads and _count(people):
        state["people"] = people
