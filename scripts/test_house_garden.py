"""Offline tests. No model calls, GitHub access or local credentials."""
import json
import os
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch

from house_garden import LIFETIMES, _number_of_people, contributor_count, contributor_reader, observe, previous_snapshot

TODAY = date(2026, 12, 24)
HEAD_A, HEAD_B = "a"*40, "b"*40
FULL = "public-town/house"


class GardenTests(unittest.TestCase):
    def house(self, before=None, age=0, stars=0, people=1, heads=(HEAD_A,), branch="main",
              source=None):
        day = TODAY + timedelta(days=age)
        row = {"repo": "house", "stars": stars, "default_branch": branch,
               "created": "2020-01-01", "pushed": day.isoformat(), "url": "https://github.com/" + FULL}
        src = {"full_name": FULL, "private": False, "visibility": "public", "id": 71892,
               "stargazers_count": stars}
        history = {"branch": branch, "commits": [{"oid": h} if isinstance(h, str) else h for h in heads]}
        obs = []
        observe(row, {**src, **(source or {})}, history, before or {},
                "public-town", day, lambda name: obs.append(name) or people)
        self.observed = obs
        return row

    def test_seed_and_consecutive_growth(self):
        seed = self.house()
        self.assertEqual(seed["garden"], {"id": 71892, "head": HEAD_A, "people": 1})
        self.assertEqual(self.observed, [FULL])
        snapshot = self.house(seed, 1, 3, 2, [HEAD_B, HEAD_A])
        garden = snapshot["garden"]
        for key in ("leaves", "star", "first", "thanks"):
            self.assertEqual(garden[key], "2026-12-25")
        self.assertEqual(snapshot, self.house(snapshot, 1, 3, 2, [HEAD_B, HEAD_A]))
        later = self.house(snapshot, 6, 4, 2, [HEAD_B])
        self.assertNotIn("leaves", later["garden"])
        self.assertEqual(later["garden"]["first"], "2026-12-25")
        self.assertEqual(later["garden"]["star"], "2026-12-30")
        self.assertEqual(self.house(later, 15, 4, 2, [HEAD_B])["garden"],
                         {"id": 71892, "head": HEAD_B, "people": 2})

    def test_owner_visibility_and_regeneration(self):
        seed = self.house()
        for delta in ({"private": True}, {"private": None}, {"visibility": "private"},
                      {"full_name": "foreign/house"}, {"full_name": None}, {"id": False}):
            self.assertNotIn("garden", self.house(seed, source=delta))
            self.assertEqual(self.observed, [])
        replacement = self.house(seed, 1, 5, 4, [HEAD_B, HEAD_A], source={"id": 81903})
        self.assertEqual(replacement["garden"], {"id": 81903, "head": HEAD_B, "people": 4})
        moved = self.house(seed, 1, 0, 5, [HEAD_B, HEAD_A], "develop")
        self.assertNotIn("thanks", moved["garden"])
        self.assertNotIn("leaves", moved["garden"])

    def test_missing_or_partial_inputs_do_not_create_changes(self):
        seed = self.house()
        dropped = self.house(seed, 1, 0, None, source={"stargazers_count": None})
        self.assertNotIn("people", dropped["garden"])
        again = self.house(dropped, 2, 1, 5)
        self.assertNotIn("star", again["garden"])
        self.assertNotIn("thanks", again["garden"])
        self.assertNotIn("leaves", self.house(seed, 1, heads=[HEAD_B])["garden"])
        self.assertNotIn("leaves", self.house(seed, 1, heads=[])["garden"])
        self.assertNotIn("leaves", self.house(seed, 1, heads=[HEAD_B, {}, HEAD_A])["garden"])
        refresh = {"oid": HEAD_B, "message": "chore: refresh Repolis traffic + data (2026-12-25)"}
        self.assertEqual(self.house(seed, 1, heads=[refresh, HEAD_A])["garden"], seed["garden"])
        zero = self.house(self.house(seed, 1, 2), 2, 0)
        self.assertNotIn("first", zero["garden"])
        self.assertNotIn("star", zero["garden"])

    def test_data_minimization(self):
        rows = [{"type": "User", "id": 77, "login": "do-not-republish"}, {"type": "Bot", "id": 8}]
        self.assertEqual(_number_of_people(rows), 1)
        for bad in (rows * 2, [], None, {}, [{}], rows * 50, [{"type": "User", "id": True}]):
            self.assertIsNone(_number_of_people(bad))
        with patch("urllib.request.build_opener") as build:
            opened = build.return_value.open
            for name in ("//user/project", "owner/..", "owner/../secret", "owner/project?private=1"):
                self.assertIsNone(contributor_count(name))
            opened.assert_not_called()
            response = opened.return_value.__enter__.return_value
            response.status, response.read.return_value = 200, json.dumps(rows).encode()
            response.getheader.return_value = 'rel="next"'
            self.assertIsNone(contributor_count(FULL))
            response.getheader.return_value = None
            self.assertEqual(contributor_count(FULL), 1)
            req = opened.call_args[0][0]
            self.assertEqual(req.full_url, "https://api.github.com/repos/" + FULL + "/contributors?per_page=100")
            self.assertFalse(req.has_header("Authorization"))

    def test_daily_request_limit(self):
        with patch("house_garden.contributor_count", return_value=1) as count:
            read = contributor_reader()
            self.assertEqual([read(FULL) for _ in range(42)], [1]*40 + [None, None])
            self.assertEqual(count.call_count, 40)

    def test_two_isolated_daily_builds(self):
        with patch.dict(os.environ, {"REPO_OWNER": "public-town", "GARDEN_CONTRIBUTORS": "1"}):
            import build_repos as builder
            row = {"name": "house", "visibility": "public", "private": False,
                   "id": 18, "stargazers_count": 0, "default_branch": "main", "full_name": FULL,
                   "html_url": "https://github.com/" + FULL, "created_at": "2025-05-05T00:00:00Z"}
            history = {"branch": "main", "commits": [{"oid": HEAD_A}]}
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                with patch.multiple(builder, OUT=root/"repos.json", GTM_DIR=root, OWNER="public-town",
                                    RESIDENTS_OUT=root/"residents", RESIDENT_REGISTRY_OUT=root/"registry.js",
                                    CITY_STATE_OUT=root/"state.json", CITY_STATE_AS_OF="2026-12-24T00:00:00Z",
                                    gh_api=lambda _: [row, {"name": "excluded", "private": True}],
                                    social_map=lambda _: {}, latest_release=lambda _: None,
                                    resident_history=lambda _: history), \
                        patch("house_garden.contributor_count", side_effect=[1, 2]), patch("builtins.print"):
                    builder.build()
                    self.assertEqual(json.loads(builder.OUT.read_text())[0]["garden"],
                                     {"id": 18, "people": 1, "head": HEAD_A})
                    row["stargazers_count"] = 1
                    history["commits"].insert(0, {"oid": HEAD_B})
                    builder.CITY_STATE_AS_OF = "2026-12-25T00:00:00Z"
                    builder.build()
                    rows = json.loads(builder.OUT.read_text())
                    self.assertEqual([r["repo"] for r in rows], ["house"])
                    for key in LIFETIMES:
                        self.assertEqual(rows[0]["garden"][key], "2026-12-25")
                    ledger = json.loads(builder.CITY_STATE_OUT.read_text())["sap_ledger"]
                    self.assertEqual(len(ledger["entries"]), 2)

    def test_ledger_window_and_clock(self):
        with tempfile.TemporaryDirectory() as tmp:
            catalog, state = Path(tmp)/"repos.json", Path(tmp)/"city.json"
            self.assertEqual(previous_snapshot(catalog, state, TODAY), {})
            catalog.write_text(json.dumps([self.house()]))
            for delta in (0, 30, 31, -1):
                then = (TODAY - timedelta(days=delta)).isoformat()
                state.write_text(json.dumps({"era": {"as_of": then}}))
                self.assertEqual(bool(previous_snapshot(catalog, state, TODAY)), 0 <= delta <= 30)


if __name__ == "__main__":
    unittest.main()
