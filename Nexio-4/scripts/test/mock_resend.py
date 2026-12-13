"""Local mock of Resend's POST /emails for testing (127.0.0.1 only).
Mode file controls behaviour: 'ok' (default) or 'fail500'. Implements Idempotency-Key replay.
Each accepted request is appended as JSON to the output file."""
import json, sys, threading, uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(sys.argv[1]); OUT = sys.argv[2]; MODE = sys.argv[3]
seen = {}; lock = threading.Lock()

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        mode = open(MODE).read().strip() if MODE else "ok"
        key = self.headers.get("Idempotency-Key")
        auth = self.headers.get("Authorization", "")
        if mode == "fail500":
            return self._send(500, {"name": "internal_server_error", "message": "mock failure"})
        with lock:
            if key and key in seen:
                return self._send(200, seen[key])
            rid = str(uuid.uuid4())
            resp = {"id": rid}
            if key: seen[key] = resp
            rec = {"id": rid, "idempotency_key": key, "auth_present": auth.startswith("Bearer "), "payload": json.loads(body)}
            with open(OUT, "a", encoding="utf-8") as f: f.write(json.dumps(rec) + "\n")
        self._send(200, resp)
    def _send(self, code, obj):
        data = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
