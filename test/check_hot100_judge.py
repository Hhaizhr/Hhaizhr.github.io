import http.client
import importlib.util
import json
from pathlib import Path
import threading
import unittest
from unittest.mock import patch

TARGET = Path(__file__).resolve().parents[1] / "tools" / "hot100_judge.py"
spec = importlib.util.spec_from_file_location("hot100_judge", TARGET)
judge = importlib.util.module_from_spec(spec)
spec.loader.exec_module(judge)


class JudgeHttpTest(unittest.TestCase):
    def setUp(self):
        self.server = judge.ThreadingHTTPServer(("127.0.0.1", 0), judge.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.host = f"127.0.0.1:{self.server.server_port}"

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def request(self, method, path, headers=None, body=None):
        connection = http.client.HTTPConnection(self.host)
        try:
            connection.request(method, path, body=body, headers=headers or {})
            result = connection.getresponse()
            return result.status, result.read()
        finally:
            connection.close()

    def test_static_and_boundaries(self):
        self.assertEqual(self.request("GET", "/hot100/")[0], 200)
        self.assertEqual(self.request("GET", "/hot100/../README.md")[0], 404)
        self.assertEqual(self.request("GET", "/hot100/", {"Host": "other.invalid"})[0], 403)

    def test_submission_requires_same_origin(self):
        body = json.dumps({"code": "class Main {}", "inputs": ["6\n", ""]})
        headers = {"Content-Type": "application/json", "Origin": "https://other.invalid"}
        path = "/hot100/api/submit"
        with patch.object(judge, "run_one", return_value={"status": "ok", "stdout": "6\n", "stderr": ""}) as runner:
            self.assertEqual(self.request("POST", path, headers, body)[0], 403)
            runner.assert_not_called()
            headers["Origin"] = "http://" + self.host
            status, payload = self.request("POST", path, headers, body)
            self.assertEqual(status, 200)
            self.assertEqual(len(json.loads(payload)["cases"]), 2)
            self.assertEqual([c.args[1] for c in runner.call_args_list], ["6\n", ""])
            self.assertEqual(self.request("POST", path, headers, json.dumps({"code": "x", "inputs": []}))[0], 400)

    def test_compilation_failure_stops_submission(self):
        with patch.object(judge, "run_one", return_value={"status": "compile"}) as runner:
            self.assertEqual(judge.submit("bad Java", ["one", "two"]), [{"status": "compile"}])
            self.assertEqual(runner.call_count, 1)


if __name__ == "__main__":
    unittest.main()
