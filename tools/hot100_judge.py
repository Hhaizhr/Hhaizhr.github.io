#!/usr/bin/env python3
"""Serve the HOT 100 trainer and judge Java submissions on this computer only."""
import argparse
import json
import os
from pathlib import Path
import selectors
import subprocess
import tempfile
import threading
import time
import uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1] / "source" / "hot100"
IMAGE = "eclipse-temurin:21-jdk-jammy"
OUTPUT_LIMIT = 24 * 1024
BODY_LIMIT = 192 * 1024
JUDGE_SLOT = threading.BoundedSemaphore(1)
SCRIPT = """cp /submission/Main.java /work/Main.java || exit 70
timeout -k 1 10 javac -encoding UTF-8 -proc:none -J-Xmx160m Main.java
case $? in 0) ;; 124|137) exit 51 ;; *) exit 40 ;; esac
timeout -k 1 3 java -Xmx96m -XX:ActiveProcessorCount=1 -cp /work Main
case $? in 0) exit 0 ;; 124|137) exit 50 ;; *) exit 41 ;; esac
"""


def run_one(directory, stdin):
    name = "hot100-" + uuid.uuid4().hex
    command = [
        "docker", "run", "--rm", "-i", "--name", name, "--pull=never",
        "--network=none", "--cap-drop=ALL", "--security-opt=no-new-privileges",
        "--memory=384m", "--memory-swap=384m", "--cpus=1", "--pids-limit=48",
        "--ulimit=nofile=128:128", "--read-only", "--user=65534:65534",
        "--tmpfs=/work:rw,exec,nosuid,nodev,size=32m,mode=1777",
        "--tmpfs=/tmp:rw,noexec,nosuid,nodev,size=16m,mode=1777",
        "--mount", f"type=bind,src={directory},dst=/submission,readonly",
        "--workdir=/work", IMAGE, "sh", "-c", SCRIPT,
    ]
    buffers = {"stdout": bytearray(), "stderr": bytearray()}
    deadline = time.monotonic() + 21
    code = "runner"
    process = None
    with tempfile.TemporaryFile() as source_input, selectors.DefaultSelector() as selector:
        source_input.write(stdin.encode("utf-8"))
        source_input.seek(0)
        try:
            process = subprocess.Popen(command, stdin=source_input,
                                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            for key in buffers:
                selector.register(getattr(process, key), selectors.EVENT_READ, key)
            while selector.get_map():
                left = deadline - time.monotonic()
                if left <= 0:
                    code = "timeout"
                    break
                exceeded = False
                for event, _ in selector.select(left):
                    chunk = os.read(event.fd, 4096)
                    if not chunk:
                        selector.unregister(event.fileobj)
                        continue
                    buffer = buffers[event.data]
                    buffer.extend(chunk[:OUTPUT_LIMIT - len(buffer) + 1])
                    if len(buffer) > OUTPUT_LIMIT:
                        code = "output"
                        exceeded = True
                        break
                if exceeded:
                    break
            else:
                status = process.wait(timeout=max(0.1, deadline - time.monotonic()))
                code = {0: "ok", 40: "compile", 41: "runtime", 50: "timeout",
                        51: "compile-timeout"}.get(status, "runner")
        except FileNotFoundError:
            buffers["stderr"].extend("未找到 Docker。请安装并启动 Docker。".encode())
        except subprocess.TimeoutExpired:
            code = "timeout"
        finally:
            if process is not None:
                if process.poll() is None:
                    process.kill()
                    process.wait()
                    try:
                        subprocess.run(["docker", "rm", "-f", name], timeout=8,
                                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                    except (OSError, subprocess.TimeoutExpired):
                        pass
                process.stdout.close()
                process.stderr.close()
    return {"status": code, **{k: v[:OUTPUT_LIMIT].decode("utf-8", "replace")
                               for k, v in buffers.items()}}


def submit(code, inputs):
    with tempfile.TemporaryDirectory(prefix="hot100-") as temporary:
        folder = Path(temporary)
        # The container runs as nobody and sees only this disposable source directory.
        folder.chmod(0o755)
        source = folder / "Main.java"
        source.write_text(code, encoding="utf-8")
        source.chmod(0o644)
        cases = []
        for stdin in inputs:
            result = run_one(folder, stdin)
            cases.append(result)
            if result["status"] in {"compile", "compile-timeout", "runner"}:
                break
        return cases


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def allowed_host(self):
        return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        super().end_headers()

    def reply(self, status, value):
        data = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_head(self):
        if not self.allowed_host():
            self.send_error(403)
            return None
        # Only expose the trainer's static assets, never the repository or filesystem.
        path = urlsplit(self.path).path
        if path in {"/", "/hot100", "/hot100/"}:
            if path != "/hot100/":
                self.send_response(302)
                self.send_header("Location", "/hot100/")
                self.end_headers()
                return None
            name = "index.html"
        elif path.startswith("/hot100/"):
            name = path[len("/hot100/"):]
        else:
            name = ""
        if not name or "/" in name or name.startswith(".") or not (ROOT / name).is_file():
            self.send_error(404)
            return None
        self.path = "/" + name
        return super().send_head()

    def do_POST(self):
        if not self.allowed_host() or self.headers.get("Origin") != f"http://127.0.0.1:{self.server.server_port}":
            return self.reply(403, {"error": "只允许本机刷题页提交。"})
        if self.path != "/hot100/api/submit":
            return self.reply(404, {"error": "接口不存在。"})
        if self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "请求格式不正确。"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= BODY_LIMIT:
                return self.reply(413, {"error": "提交内容太长或为空。"})
            data = json.loads(self.rfile.read(length))
            code, inputs = data["code"], data["inputs"]
            if not (isinstance(code, str) and code.strip() and len(code.encode("utf-8")) <= 64 * 1024
                    and isinstance(inputs, list) and 1 <= len(inputs) <= 3
                    and all(isinstance(s, str) and len(s.encode("utf-8")) <= 16 * 1024 for s in inputs)):
                raise ValueError()
        except (ValueError, TypeError, KeyError):
            return self.reply(400, {"error": "请输入 Java 代码和有效的输入用例。"})
        if not JUDGE_SLOT.acquire(blocking=False):
            return self.reply(429, {"error": "有一笔提交正在运行，请稍后再试。"})
        try:
            cases = submit(code, inputs)
        except OSError:
            return self.reply(500, {"error": "本机判题器暂时无法运行。"})
        finally:
            JUDGE_SLOT.release()
        return self.reply(200, {"cases": cases})


def serve(port):
    with ThreadingHTTPServer(("127.0.0.1", port), Handler) as server:
        print(f"HOT 100 判题：http://127.0.0.1:{server.server_port}/hot100/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    try:
        serve(parser.parse_args().port)
    except KeyboardInterrupt:
        pass
