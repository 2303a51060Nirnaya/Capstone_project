#!/usr/bin/env python3
"""
Quantum Trade Platform - Local Development Server
Zero-dependency HTTP server with automatic browser opening.
"""

import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        super().end_headers()

def main():
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}"
        print("=" * 65)
        print("  QUANTUM TRADE | Intelligent Stock Trading Platform")
        print("  AVQRL-PO: Adaptive Variational Quantum Reinforcement Learning")
        print("=" * 65)
        print(f"  Web Server running at: {url}")
        print(f"  Project Location:      {DIRECTORY}")
        print("  Press Ctrl+C to terminate.")
        print("=" * 65)

        try:
            webbrowser.open(url)
        except Exception:
            pass

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server gracefully...")
            httpd.server_close()
            sys.exit(0)

if __name__ == "__main__":
    main()
