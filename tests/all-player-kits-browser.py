"""All field players have three kits; Juan has keeper kits and other keepers retain the original portrait."""
import os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q);threading.Thread(target=srv.serve_forever,daemon=True).start()
extra_keys={str(player['number']):'extra:'+str(i) for i,player in enumerate(__import__('json').loads(Path('published-data.json').read_text())['players'])}
field=[2,3,5,7,8,9,10,13,14,17,18,20,21,23,28,33,34,70,72,76,88]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [393,1440]:
  page=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce');errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{srv.server_port}',wait_until='networkidle')
  page.locator('.header-menu [data-page="players"]').evaluate('(e)=>e.click()')
  for number in field+[22,1,31,36]:
   key=extra_keys.get(str(number),str(number))
   page.locator(f'[data-player-number="{key}"]').first.click()
   red=page.locator('.player-feature-picture .player-feature-photo').first
   assert red.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
   if number in field+[22]:
    assert page.locator('[data-jersey-slide]').count()==3,number
    assert page.locator('[data-jersey-select] svg').count()==3
    if number==22:
     assert page.locator('[data-jersey-select="0"]').get_attribute('aria-label')=='Purple'
     assert page.locator('[data-jersey-select="2"] svg path').first.get_attribute('fill')=='#1d9f58'
    page.wait_for_function('Array.from(document.querySelectorAll("[data-jersey-slide] img")).every(i=>i.complete&&i.naturalWidth>0)')
    for part in [1,2]:
     page.locator(f'[data-jersey-select="{part}"]').click()
     image=page.locator('[data-jersey-slide]:visible img')
     if number not in [7,22]:
      assert image.get_attribute('data-jersey-part')==str(part-1)
      assert f'/{number}-kits.webp' in image.get_attribute('src')
      frame=page.locator('[data-jersey-slide]:visible .jersey-sprite-frame')
      slot=page.locator('.player-feature-picture').bounding_box();box=frame.bounding_box()
      assert abs(box['x']+box['width']/2-(slot['x']+slot['width']/2))<1,(number,part)
      assert abs(box['height']-slot['height']*.97)<1,(number,part)
      assert abs(box['width']/box['height']-.75)<.01,(number,part)
      assert abs(image.bounding_box()['width']-box['width']*2)<1,(number,part)
     assert page.locator('[data-jersey-toggle]').get_attribute('data-paused')=='true'
    if number==2:page.screenshot(path=f'/tmp/player-kits-{width}.png')
   else:
    assert page.locator('[data-jersey-gallery]').count()==0,number
    assert page.locator('.jersey-controls').count()==0,number
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),number
   page.locator('[data-back-players]').click()
  assert not errors,errors
  print(width,'px: 21 outfield galleries, Juan keeper kits, SVG controls and 3 other keeper exclusions passed')
  page.close()
 b.close()
srv.shutdown()
