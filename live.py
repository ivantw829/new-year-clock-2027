#!/usr/bin/env python3
"""本機展示伺服器：python3 live.py，然後打開 http://127.0.0.1:2027/"""
import http.server, os
from pathlib import Path
ROOT = Path(__file__).resolve().parent
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def do_GET(self):
        if self.path != '/__version': return super().do_GET()
        fs = [ROOT / 'index.html', *(ROOT / 'js').glob('*.js'), *(ROOT / 'css').glob('*.css')]
        b = str(max(os.stat(f).st_mtime_ns for f in fs)).encode()
        self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 2027), H).serve_forever()
