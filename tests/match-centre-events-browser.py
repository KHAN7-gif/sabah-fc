"""Published match events must remain visible when an old local draft exists."""
import json,threading,os
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
data=json.loads(Path('published-data.json').read_text())
stale=json.loads(json.dumps(data))
next(m for m in stale['matches'] if m.get('refIndex')==9)['events']=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [393,1440]:
  page=b.new_page(viewport={'width':width,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.add_init_script('localStorage.setItem("sabah-fc-fan-v1",'+json.dumps(json.dumps(stale))+');localStorage.setItem("sabah-fc-sync-v1",JSON.stringify({pending:true,baseRevision:"old-revision"}));')
  page.goto(f'http://127.0.0.1:{srv.server_port}/?match=ref%3A9',wait_until='networkidle')
  assert page.locator('.detail-result b').inner_text()=='0 - 2'
  assert page.locator('[data-stat-event-type="goal"]').count()==2
  assert page.locator('[data-stat-event-type="yellow"]').count()==6
  assert page.locator('[data-stat-event-type="assist"]').count()==1
  assert 'GONZALO IGNACIO DI RENZO' in page.locator('.match-goals-cards').inner_text()
  assert 'MOHD FADZRUL DANEL BIN MOHD NIZAM' in page.locator('.match-goals-cards').inner_text()
  assert page.locator('.match-event-unavailable').count()==0
  assert page.evaluate('JSON.parse(localStorage.getItem("sabah-fc-recovery-v1")).length')>=1
  page.locator('.header-menu [data-page="players"]').evaluate('(e)=>e.click()')
  page.locator('[data-player-number="7"]').first.click()
  row=page.locator('.player-match-history tbody tr').first
  assert row.locator('td').nth(9).inner_text()=='1'
  assert row.locator('td').last.inner_text()==''
  page.locator('.header-menu [data-page="about"]').evaluate('(e)=>e.click()');page.locator('.about-admin-access [data-page="admin"]').click()
  page.locator('[data-admin-demo]').click();page.locator('[data-toggle-admin]').click()
  with page.expect_download() as event:page.locator('[data-export-current]').click()
  exported=json.loads(Path(event.value.path()).read_text())
  assert next(m for m in exported['matches'] if m.get('refIndex')==9)['events']==[]
  page.locator('[data-toggle-admin]').click()
  with page.expect_download() as event:page.locator('#export').click()
  exported=json.loads(Path(event.value.path()).read_text())
  assert len(next(m for m in exported['matches'] if m.get('refIndex')==9)['events'])==9
  assert not errors,errors
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print(f'{width}px: goals, assists, cards, player history and recoverable local draft passed')
  page.close()
 b.close()
srv.shutdown()
