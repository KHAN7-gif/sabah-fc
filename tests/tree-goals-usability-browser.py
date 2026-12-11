"""Tree Goals totals, combined filters, reset, stoppage time and responsive controls."""
import os,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
class Q(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [320,393,1440]:
  page=b.new_page(viewport={'width':width,'height':900});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{srv.server_port}',wait_until='networkidle')
  page.locator('.header-menu [data-page="tree-goals"]').evaluate('(e)=>e.click()')
  assert page.locator('[data-goal-count]').inner_text()=='18 goals'
  minutes=page.locator('.stats-goal-minute').all_text_contents()
  def moment(s):
   parts=s.rstrip('′').split('+');return int(parts[0]),int(parts[1]) if len(parts)>1 else 0
  assert [moment(s) for s in minutes]==sorted(moment(s) for s in minutes)
  assert page.locator('.stats-goal-opponent').first.locator('small').count()==2
  page.locator('#threeGoalLeague').select_option('league')
  assert page.locator('[data-goal-count]').inner_text()=='15 goals'
  options=page.locator('#threeGoalMatchday option').all_text_contents()
  assert 'Matchday 10' in options and 'Matchday 11' not in options
  page.locator('#threeGoalMatchday').select_option('9')
  assert page.locator('[data-goal-count]').inner_text()=='3 goals'
  page.locator('[data-goal-half="second"][type="button"]').click()
  assert page.locator('[data-goal-count]').inner_text()=='1 goal'
  assert page.locator('.stats-goal-row:visible .stats-goal-minute').inner_text()=='90+5′'
  page.locator('#threeGoalPlayer').fill('no-such-player')
  assert page.locator('[data-goal-empty]').is_visible()
  assert page.locator('[data-goal-empty]').inner_text()=='No goals match these filters.'
  page.locator('[data-reset-goal-filters]').click()
  assert page.locator('[data-goal-count]').inner_text()=='18 goals'
  assert page.locator('#threeGoalPlayer').evaluate('(e)=>e===document.activeElement')
  page.locator('#threeGoalLeague').select_option('malaysia')
  assert page.locator('[data-goal-count]').inner_text()=='0 goals'
  page.locator('[data-language="bm"]').click()
  assert page.locator('[data-goal-count]').inner_text()=='0 gol'
  assert page.locator('[data-reset-goal-filters]').inner_text()=='Reset penapis'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print(width,'px: totals, dates, minute order, filters, stoppage goal, empty state and reset passed')
  page.close()
 b.close()
srv.shutdown()
