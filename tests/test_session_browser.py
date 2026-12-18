"""Run with Python Playwright and Chromium installed; serves local files only."""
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
  page.goto(f'http://127.0.0.1:{server.server_port}/tests/session-harness.html')
  page.get_by_role('button',name='Conditions',exact=True).click();page.get_by_role('checkbox',name='Poisoned',exact=True).check();assert page.locator('.ps-condition').inner_text()=='Poisoned'
  assert page.get_by_role('button',name='Trackers',exact=True).count()==0
  page.evaluate("(()=>{const k='ch-session-notebook-v1:test:character';const s=JSON.parse(localStorage.getItem(k));s.trackers.push({id:'legacy',name:'Guardian',kind:'Construct',current:12,max:12,notes:''});localStorage.setItem(k,JSON.stringify(s));})()")
  page.reload()
  page.get_by_role('button',name='Trackers',exact=True).click()
  assert page.get_by_role('button',name='Add tracker').count()==0
  page.get_by_role('button',name='−1').click();assert '11 / 12' in page.locator('.ps-tracker').inner_text()
  page.get_by_role('button',name='Journal',exact=True).click();page.get_by_label('Session notes',exact=False).fill('Glass Reach field notes');c=page.locator('canvas').bounding_box();page.mouse.move(c['x']+15,c['y']+15);page.mouse.down();page.mouse.move(c['x']+70,c['y']+70,steps=5);page.mouse.up();assert page.evaluate("JSON.parse(localStorage.getItem('ch-session-notebook-v1:test:character')).strokes.length")==1
  page.get_by_role('button',name='Appearance',exact=True).click();page.get_by_label('Theme',exact=True).select_option('forest');assert page.locator('#wrap').get_attribute('data-session-theme')=='forest'
  page.reload();assert page.locator('.ps-condition').inner_text()=='Poisoned';page.get_by_role('button',name='Journal',exact=True).click();assert page.get_by_label('Session notes',exact=False).input_value()=='Glass Reach field notes';assert not errors,errors
  print('Browser module smoke PASS: conditions, trackers, journal, sketch, theme, reload; no page errors.')
  browser.close()
finally:server.shutdown()
