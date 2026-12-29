"""Run after build.py. Uses local Chrome via Playwright. No forms are sent."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import content

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

routes = ['/'] + ['/'+p[-2]+'/' for p in content.projects] + [
    '/research/'+t[0]+'/' for t in content.topics] + ['/404.html']

def check_width(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (
        page.url, page.viewport_size, page.evaluate("""Array.from(document.querySelectorAll('body *'))
        .filter(e=>e.getBoundingClientRect().right > innerWidth+1).slice(0,5).map(e=>e.tagName+'.'+e.className)"""))

def check_controls(page):
    page.locator('a[href="#projects"]').first.click()
    assert page.url.endswith('#projects')
    for n in range(4):
        btn = page.locator('.graph button').nth(n)
        btn.focus()
        btn.press('Enter')
        assert page.locator('[data-trace][aria-pressed=true]').count() == 1
        assert page.locator('output').inner_text() == btn.get_attribute('data-trace')
    for key in ('research', 'skills', 'contact'):
        page.locator(f'#{key} summary').first.click()
        assert page.locator(f'#{key} details[open]').count() == 1
        check_width(page)
    assert not page.locator('form').evaluate('f=>f.checkValidity()')
    assert page.locator('form').get_attribute('action') == 'https://formspree.io/f/xeqvzjbn'
    page.locator('nav a[href$="research/"]').click()
    page.locator('.journal-controls button').last.click()
    assert page.locator('.entry:visible').count() == 1
    page.locator('.journal-controls input').fill('zzz-absent')
    assert page.locator('.entry:visible').count() == 0
    page.locator('#files input').fill('dashboard/report.md')
    assert page.locator('.file-list a:visible').count() == 1
    check_width(page)
    page.route('https://raw.githubusercontent.com/**', lambda r: r.fulfill(
        content_type='text/plain', body='# Test document\n## Evidence\nA simulated result.'))
    page.locator('.file-list a:visible').click()
    page.locator('#reader h2').wait_for(timeout=4000)
    assert page.locator('#reader select').is_visible()
    check_width(page)
    page.keyboard.press('Escape')
    assert page.url.endswith('#files')
    assert not page.locator('#reader').is_visible()

def run(base, browser):
    errors = []
    page = browser.new_page(reduced_motion='reduce')
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
    for width in (320, 375, 768, 1024, 1440, 1920):
        page.set_viewport_size(dict(width=width,height=812))
        for path in routes:
            page.goto(base+path)
            page.evaluate('document.fonts.ready')
            check_width(page)
            if path=='/':
                assert page.evaluate("document.fonts.check('48px Newsreader') && getComputedStyle(document.querySelector('h1')).fontFamily.includes('Newsreader')")
                assert page.locator('main').evaluate("el=>el.getAnimations({subtree:true}).length===0")
                assert page.locator('h1').evaluate("el=>el.offsetHeight<parseFloat(getComputedStyle(el).lineHeight)*1.1"), width
                if width in (375,1440):
                    check_controls(page)
        print('Checked', len(routes), 'routes at', width)
    page.goto(base+'/aura.html#evaluation')
    page.wait_for_url('**/aura/#evaluation')
    static = browser.new_page(java_script_enabled=False, viewport={'width':375,'height':812})
    static.goto(base+'/',wait_until='domcontentloaded')
    assert static.locator('#incident-walkthrough li').count()==4
    assert static.locator('#incident-walkthrough li').first.is_visible()
    check_width(static)
    assert not errors, errors

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),QuietHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome')
        try:
            run('http://127.0.0.1:'+str(server.server_port),browser)
        finally:
            browser.close()
            server.shutdown()
