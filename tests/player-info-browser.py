"""Player Info facts, citations, honest gaps and responsive game-style layout."""
import os,threading,json
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
data=json.loads(Path('player-bio-data.json').read_text())
published=json.loads(Path('published-data.json').read_text())
extra_keys={str(player['number']):'extra:'+str(i) for i,player in enumerate(published['players'])}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [393,1440]:
  page=b.new_page(viewport={'width':width,'height':1000},reduced_motion='reduce');errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{srv.server_port}',wait_until='networkidle')
  page.locator('.header-menu [data-page="players"]').evaluate('(e)=>e.click()')
  for number,bio in data.items():
   key=extra_keys.get(number,number)
   page.locator(f'[data-player-number="{key}"]').first.click()
   card=page.locator('.player-info-game')
   assert card.locator('.bio-heading').evaluate('(e)=>getComputedStyle(e).display')=='block'
   assert card.locator('.bio-facts>div').count()==10
   if bio['nationality']:assert bio['nationality'] in card.inner_text()
   assert page.locator('.player-feature-fullname').inner_text()==bio['rosterName']
   age=card.locator('.bio-facts>div').filter(has=page.locator('dt',has_text='Age')).locator('dd')
   assert age.inner_text()==str(bio['ageSnapshot']['value']),(number,age.inner_text())
   card.locator('summary').click()
   assert card.locator('.bio-sources a').count()==len(bio['sources'])
   assert card.locator('.bio-sources a').first.get_attribute('rel')=='noopener noreferrer'
   if bio['conflicts']:assert 'Conflicting sources' in card.inner_text()
   if number=='7':
    assert '187 cm' in card.inner_text();assert '30 December 1995' in card.inner_text()
    card.screenshot(path=f'/tmp/player-info-{width}.png')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),number
   page.locator('[data-back-players]').click()
  page.locator('[data-player-number="7"]').first.click();page.locator('[data-language="bm"]').click()
  assert page.locator('#player-info-heading').inner_text()=='Info Pemain'
  assert 'Tarikh lahir' in page.locator('.bio-facts').inner_text()
  assert not errors,errors
  print(width,'px: all 30 sourced profiles, verification gaps, metrics, bilingual labels and layout passed')
  page.close()
 b.close()
srv.shutdown()
