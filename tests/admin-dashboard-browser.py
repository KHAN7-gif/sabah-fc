"""Admin read-only state, fixture filters and draft export remain usable on phones."""
import os,threading,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,393,1440]:
  page=b.new_page(viewport={'width':width,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{srv.server_port}/#admin',wait_until='networkidle')
  page.locator('[data-admin-demo]').click()
  assert 'Read only' in page.locator('.admin-summary').inner_text()
  assert page.locator('#opponentForm button').is_disabled()
  assert page.locator('[data-edit-match]').first.is_disabled()
  page.locator('#adminFixtureSearch').fill('2026-12-11')
  assert page.locator('[data-admin-fixture-search]:visible').count()==1
  assert '0–2' in page.locator('[data-admin-fixture-search]:visible').inner_text()
  page.locator('#adminFixtureStatus').select_option('PREVIEW')
  assert page.locator('[data-admin-fixture-empty]').is_visible()
  page.locator('[data-toggle-admin]').click()
  assert page.locator('#adminFixtureSearch').input_value()=='2026-12-11'
  assert page.locator('#opponentForm button').is_enabled()
  page.locator('#adminFixtureStatus').select_option('FULL TIME')
  assert page.locator('[data-admin-fixture-search]:visible').count()==1
  page.locator('#opponentForm [name="opponent"]').fill('Dashboard Test Team')
  page.locator('#opponentForm button').click()
  assert 'Saved locally' in page.locator('.admin-summary').inner_text()
  with page.expect_download() as event:page.locator('[data-export-current]').click()
  assert 'Dashboard Test Team' in json.loads(Path(event.value.path()).read_text())['opponents']
  page.locator('[data-language="bm"]').click()
  assert 'Disimpan setempat' in page.locator('.admin-summary').inner_text()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(width,'px: read-only controls, search/status, persistent filters, bilingual draft status and export passed')
  page.close()
 b.close()
srv.shutdown()
