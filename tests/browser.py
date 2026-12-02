from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    errors=[]; remote=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:remote.append(r.url) if not r.url.startswith('http://127.0.0.1:8765/') else None)
    page.goto('http://127.0.0.1:8765/')
    page.get_by_role('button',name='Testar demonstração').click(timeout=2500)
    page.locator('#results').wait_for()
    assert page.locator('#metric-total').inner_text()=='13'
    assert page.locator('#metric-flagged').inner_text()=='8'
    assert page.locator('#metric-clean').inner_text()=='5'
    assert page.locator('#metric-occurrences').inner_text()=='10'
    page.locator('[data-view=anomalies]').click()
    assert page.locator('#result-summary').is_hidden()
    page.locator('#filter-severity').select_option('critical')
    assert page.locator('#occ-body tr').count()==1
    page.locator('#occ-body button').first.click()
    assert 'Linha 14' in page.locator('#detail').inner_text()
    page.locator('[data-view=reports]').click()
    assert page.locator('#report-content').is_visible()
    with page.expect_download() as d: page.locator('#export-csv').click()
    assert 'INVALID' in Path(d.value.path()).read_text(encoding='utf-8-sig')
    with page.expect_download() as d: page.locator('#export-html').click()
    assert 'Demonstração' in Path(d.value.path()).read_text()
    page.locator('[data-view=overview]').click()
    page.locator('#filter-severity').select_option('')
    for width in [1440,1024,768,390]:
        page.set_viewport_size({'width':width,'height':900})
        for view in ['overview','new','anomalies','reports','demo']:
            page.locator(f'[data-view={view}]').click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,view)
            assert page.locator(f'[data-view={view}]').get_attribute('aria-current')=='page'
    assert not errors,errors
    assert not remote,remote
    print('Browser demo, filters, evidence, downloads, responsive widths, no external requests: PASS')
    browser.close()
