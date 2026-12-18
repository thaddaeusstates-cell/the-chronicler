"""Run locally with Python Playwright and Chromium (CHROMIUM env override). Mock RPC only."""
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent.parent
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':820,'height':1180});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/tests/050X02-harness.html')
  page.get_by_role('button',name='Compare attacks').click()
  assert '4.35' in page.locator('#lab').inner_text()
  page.get_by_role('button',name='Originals benchmark').click()
  page.get_by_role('button',name='Run benchmark').click()
  assert '22.5' in page.locator('#lab').inner_text()
  page.get_by_role('button',name='−1',exact=True).click()
  assert '1 / 2' in page.locator('#profile').inner_text()
  page.get_by_label('HP amount').fill('3');page.get_by_role('button',name='Damage',exact=True).click()
  assert '7 / 10' in page.locator('#profile').inner_text()
  assert not errors,errors
  browser.close()
finally:server.shutdown()
