"""Di Renzo's three kits rotate; manual and reduced-motion controls stop rotation."""
import os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [393,1440]:
  page=b.new_page(viewport={'width':width,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{srv.server_port}',wait_until='networkidle')
  page.locator('.header-menu [data-page="players"]').evaluate('(e)=>e.click()');page.locator('[data-player-number="7"]').first.click()
  assert page.locator('[data-jersey-slide]').count()==3
  assert page.locator('[data-jersey-slide]:visible img').get_attribute('data-local-photo')=='assets/players/7'
  page.wait_for_function('Array.from(document.querySelectorAll("[data-jersey-slide] img")).every(i=>i.complete&&i.naturalWidth>0)')
  page.evaluate('document.activeElement.blur()');page.mouse.move(0,0)
  page.wait_for_function('document.querySelector("[data-jersey-select=\\"1\\"]").getAttribute("aria-pressed")==="true"',timeout=7500)
  page.locator('[data-jersey-select="2"]').click()
  assert '7-third.webp' in page.locator('[data-jersey-slide]:visible img').get_attribute('src')
  assert page.locator('[data-jersey-toggle]').get_attribute('aria-label')=='Play automatic slideshow'
  page.locator('[data-language="bm"]').click()
  assert 'Ketiga' in page.locator('[data-jersey-select="2"]').get_attribute('aria-label')
  page.emulate_media(reduced_motion='reduce')
  page.wait_for_function('document.querySelector("[data-jersey-toggle]").dataset.paused==="true"')
  page.locator('[data-back-players]').click();page.locator('[data-player-number="extra:2"]').first.click()
  assert page.locator('[data-jersey-gallery]').count()==0
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(width,'px: images loaded, automatic rotation, manual pause, BM, reduced motion and single-photo fallback passed')
  page.close()
 b.close()
srv.shutdown()
