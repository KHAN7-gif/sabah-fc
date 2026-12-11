"""Stats filters remain usable across languages, narrow screens and empty competitions."""
import os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,393,1440]:
  page=browser.new_page(viewport={'width':width,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda route:route.abort())
  page.goto(f'http://127.0.0.1:{server.server_port}',wait_until='networkidle')
  page.locator('.header-menu [data-page="stats"]').evaluate('(e)=>e.click()')
  assert page.locator('label[for="statsPlayerSearch"]').inner_text()=='Search players'
  search=page.locator('#statsPlayerSearch');search.fill('no-such-player')
  assert page.locator('[data-stats-search-status]').inner_text().startswith('No matching players.')
  page.locator('[data-clear-stats-search]').click()
  assert search.input_value()==''
  assert search.evaluate('(e)=>e===document.activeElement')
  assert page.locator('[data-clear-stats-search]').is_hidden()
  page.locator('[data-stats-category="minutes"]').click()
  assert page.locator('.stats-category-tabs').evaluate('(e)=>{const b=e.querySelector("[aria-pressed=true]").getBoundingClientRect(),s=e.getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1}')
  page.locator('[data-stats-competition="malaysia"]').click()
  page.locator('[data-stats-category="goals"]').click()
  assert page.locator('[data-stats-category]').count()==6
  page.locator('[data-stats-category="minutes"]').click()
  assert page.locator('.stats-no-data').count()==1
  page.locator('[data-stats-competition="league"]').click()
  assert page.locator('.stats-leader-score b').inner_text()=='888'
  page.locator('[data-language="bm"]').click()
  page.locator('#statsPlayerSearch').fill('no-such-player')
  assert page.locator('[data-stats-search-status]').inner_text().startswith('Tiada pemain')
  assert page.locator('[data-clear-stats-search]').inner_text()=='Padam carian'
  page.locator('[data-language="en"]').click()
  assert page.locator('[data-stats-search-status]').inner_text().startswith('No matching players.')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(f'{width}px: language, clear search, active tab visibility and empty competition navigation passed')
  page.close()
 browser.close()
server.shutdown()
