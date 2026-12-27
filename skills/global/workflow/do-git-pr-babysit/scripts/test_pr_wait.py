import runpy
import tempfile
import unittest
from contextlib import ExitStack
from pathlib import Path
from unittest.mock import patch


script = runpy.run_path(str(Path(__file__).with_name("pr-wait")))
Watcher = script["Watcher"]
config = Watcher.poll.__globals__
HEAD = "a" * 40


class PullfrogReadiness(unittest.TestCase):
    def watcher(self, *, run="pass", approval=None, states=(), required=(), ignored=False, author=("pullfrog", "Bot")):
        stack = ExitStack()
        self.addCleanup(stack.close)
        tmp = stack.enter_context(tempfile.TemporaryDirectory())
        stack.enter_context(patch.dict(config, STATE_DIR=Path(tmp)))
        clock = stack.enter_context(patch.object(config["time"], "monotonic", return_value=0))
        watcher = Watcher("example/project", 1, "ready", 30, ignore_review_bot=["pullfrog"] if ignored else [])
        watcher.required = set(required)
        watcher.required_base = "master"
        watcher.fetch_pr = lambda: {
            "state": "OPEN", "headRefOid": HEAD, "baseRefName": "master", "mergeStateStatus": "CLEAN",
            "viewer": "owner", "comments": {"nodes": []}, "reviewThreads": {"nodes": []},
            "reviews": {"nodes": [
                {"author": {"login": author[0], "__typename": author[1]}, "commit": {"oid": HEAD},
                 "id": "review-id", "state": state, "body": "Review verdict", "url": "review-url"}
                for state in states
            ]},
        }
        watcher.fetch_checks = lambda: {
            name: {"name": name, "bucket": bucket, "link": "check-url"}
            for name, bucket in {"ci": "pass", "pullfrog": run, "pullfrog-approval": approval}.items()
            if bucket is not None
        }
        watcher.behind = lambda *_: ""
        watcher.finish = lambda code, lines=(): self.finish(code, lines)
        return watcher, clock

    def finish(self, code, lines):
        self.result = code, " ".join(lines)
        raise SystemExit(code)

    def stopped(self, watcher, code, text):
        with self.assertRaises(SystemExit):
            watcher.poll()
        self.assertEqual(self.result[0], code)
        self.assertIn(text, self.result[1])

    def test_body_only_change_request_stops_readiness(self):
        watcher, _ = self.watcher(states=("CHANGES_REQUESTED", "COMMENTED"))
        self.stopped(watcher, 1, "pullfrog requested changes")

    def test_change_request_is_never_ready_whatever_the_checks_say(self):
        for checks in ({"run": None}, {"run": "pass"}, {"approval": "pass"}):
            with self.subTest(checks):
                watcher, _ = self.watcher(states=("CHANGES_REQUESTED",), **checks)
                self.stopped(watcher, 1, "pullfrog requested changes")

    def test_person_named_like_the_bot_is_not_its_review(self):
        watcher, clock = self.watcher(states=("APPROVED",), author=("pullfrog", "User"))
        watcher.poll()
        clock.return_value = config["REQUIRED_BOT_WAIT"] + 1
        self.stopped(watcher, 1, "pullfrog finished without a current-head review")

    def test_review_bots_are_recognized_by_graphql_and_rest_logins(self):
        for login, bot in {
            "pullfrog": "pullfrog", "greptile-apps": "greptile",
            "macroscopeapp": "macroscope", "coderabbitai": "coderabbit",
        }.items():
            for spelling in (login, f"{login}[bot]"):
                with self.subTest(spelling):
                    self.assertEqual(script["bot_login"]({"author": {"login": spelling, "__typename": "Bot"}}), bot)

    def test_new_reply_from_a_review_bot_is_an_event(self):
        for login in ("pullfrog", "coderabbitai"):
            with self.subTest(login):
                watcher, _ = self.watcher(run="pending")
                watcher.baseline = False
                lines = []
                watcher.say = lines.append
                pr = watcher.fetch_pr()
                pr["comments"]["nodes"] = [{"id": "c1", "author": {"login": login, "__typename": "Bot"},
                                            "body": "Answer to your question", "url": "comment-url"}]
                watcher.fetch_pr = lambda: pr
                watcher.poll()
                self.assertIn(f"comment from {login}: Answer to your question comment-url", lines)

    def test_comment_review_without_approval_check_can_finish(self):
        watcher, _ = self.watcher(states=("COMMENTED",))
        watcher.poll()
        self.stopped(watcher, 0, "ready on")

    def test_successful_run_without_verdict_has_a_bounded_wait(self):
        watcher, clock = self.watcher()
        watcher.poll()
        watcher.poll()
        clock.return_value = config["REQUIRED_BOT_WAIT"] + 1
        self.stopped(watcher, 1, "pullfrog finished without a current-head review")

    def test_missing_required_approval_has_a_bounded_wait(self):
        watcher, clock = self.watcher(states=("COMMENTED",), required=("ci", "pullfrog-approval"))
        watcher.poll()
        clock.return_value = config["REQUIRED_BOT_WAIT"] + 1
        self.stopped(watcher, 1, "pullfrog finished without the required pullfrog-approval check")

    def test_ignored_pullfrog_cannot_bypass_required_approval(self):
        watcher, clock = self.watcher(required=("ci", "pullfrog-approval"), ignored=True)
        watcher.poll()
        clock.return_value = config["REQUIRED_BOT_WAIT"] + 1
        self.stopped(watcher, 1, "pullfrog finished without the required pullfrog-approval check")

    def test_approval_check_is_enough_without_a_new_review(self):
        watcher, _ = self.watcher(approval="pass")
        watcher.poll()
        self.stopped(watcher, 0, "ready on")

    def test_pending_run_cannot_be_ready(self):
        watcher, clock = self.watcher(run="pending", approval="pass")
        watcher.poll()
        clock.return_value = config["REQUIRED_BOT_WAIT"] + 1
        watcher.poll()

    def test_ignored_optional_pullfrog_does_not_gate(self):
        watcher, _ = self.watcher(states=("CHANGES_REQUESTED",), ignored=True)
        watcher.poll()
        self.stopped(watcher, 0, "ready on")


if __name__ == "__main__":
    unittest.main()
