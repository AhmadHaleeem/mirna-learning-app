#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
=============================================================================
  🧪✨ مختبر الجرعات السحرية لميرنا (Mirna's Magic Potion Lab)
  مشغل لعبة التفكير المنطقي والذكاء عبر بايثون (Pure Logic Puzzle)
=============================================================================
"""

import http.server
import os
import socket
import socketserver
import sys
import threading
import time
import webbrowser

PORT = 8899

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def run_server(port, directory):
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=directory, **kwargs)
        def log_message(self, format, *args):
            pass

    class ReusableTCPServer(socketserver.TCPServer):
        allow_reuse_address = True

    with ReusableTCPServer(("127.0.0.1", port), QuietHandler) as httpd:
        httpd.serve_forever()

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(base_dir)

    print("\n" + "=" * 65)
    print("      🧪✨ مختبر الجرعات السحرية لميرنا (Magic Potion Lab) 🌟")
    print("      لعبة التفكير المنطقي والذكاء الخالص — للمتعة والمرح فقط!")
    print("=" * 65)
    print("  🧠 نمط اللعبة: لغز منطقي 100% (فرز الألوان في القوارير السحرية)")
    print("  📱 متوافقة تماماً مع: هواتف الموبايل، وتابلت Samsung Tab S9 Plus")
    print("=" * 65)

    port = PORT
    if is_port_in_use(port):
        print(f"  ⚡ الخادم نشط حالياً على المنفذ: {port}")
    else:
        thread = threading.Thread(target=run_server, args=(port, base_dir), daemon=True)
        thread.start()
        time.sleep(0.5)
        print(f"  🌐 تم تشغيل الخادم على: http://localhost:{port}/")

    target_url = f"http://localhost:{port}/mirna_potion_lab.html"
    print(f"\n  🚀 يتم الآن فتح اللعبة لميرنا في المتصفح...")
    print(f"  👉 رابط اللعبة المباشر: {target_url}")
    print(f"  👉 رابط التطبيق الرئيسي: http://localhost:{port}/?game=potionLab\n")
    print("  [اضغط Ctrl + C في أي وقت للخروج]")
    print("=" * 65 + "\n")

    try:
        webbrowser.open(target_url)
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n  👋 مع السلامة! نتمنى لميرنا أوقاتاً ممتعة وذكية! 🌸\n")
        sys.exit(0)

if __name__ == "__main__":
    main()
