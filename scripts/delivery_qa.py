"""Run against a local production build only. Intercept WhatsApp before navigation."""
import json
import shutil
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

base = "http://127.0.0.1:10000"
out = Path("reports/delivery")
out.mkdir(exist_ok=True)
products = json.loads(Path("backend/data/products.json").read_text())
path = "/menu/" + products[0]["slug"]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(timezone_id="America/Los_Angeles", reduced_motion="reduce")
    urls, errors = [], []

    def intercept(route):
        urls.append(route.request.url)
        route.fulfill(body="Local test only")

    context.route("https://wa.me/**", intercept)
    page = context.new_page()
    page.set_default_timeout(30000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    get = page.get_by_test_id
    dates = get("dates").locator("button")
    slots = get("slots").locator("button")

    def visit(url):
        page.goto(base + url)
        get("delivery").wait_for()
        page.evaluate("document.fonts.ready")

    def capture(name):
        page.wait_for_timeout(450)
        page.screenshot(path=out / (name+".jpg"), quality=82, full_page=True)

    visit(path)
    for lang in ["", "/gu"]:
        visit(lang + path)
        for width in [320,360,375,390,412,768,1024,1280,1440,1920]:
            page.set_viewport_size({"width":width,"height":900})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width,lang)
            assert get("delivery").evaluate("el => el.getBoundingClientRect().right <= innerWidth"), width
            assert slots.count()==5 and dates.count()==7
            print(lang,width,slots.first.bounding_box()["width"])
            if width==390 and not lang:
                capture("mobile")
            if width==1440 and not lang:
                capture("desktop")
    visit(path)
    earliest = get("earliest").inner_text()
    page.get_by_label("Later dates").click()
    page.wait_for_timeout(600)
    assert get("dates").evaluate("el=>el.scrollLeft>0")
    page.get_by_label("Earlier dates").click()
    page.wait_for_timeout(600)
    dates.nth(1).focus()
    page.keyboard.press("Enter")
    assert dates.nth(1).get_attribute("aria-pressed")=="true"
    for slot in slots.all():
        slot.click()
        assert slot.get_attribute("aria-pressed")=="true"
    dates.nth(2).click()
    assert slots.last.get_attribute("aria-pressed")=="true"
    assert get("earliest").inner_text()==earliest
    get("quantity-increase").click()
    get("quantity-decrease").click()
    get("quantity-increase").click()
    for _ in range(3):
        get("addon-extra-sev").click()
    assert get("product-detail-total").inner_text()=="₹ 230"
    page.get_by_text("Add note",exact=True).click()
    field = page.locator("textarea")
    field.fill("a"*251)
    assert len(field.input_value())==250
    page.get_by_text("Remove note",exact=True).click()
    page.get_by_text("Add note",exact=True).click()
    assert not field.input_value()
    note="ઓછું મરચું & lemon + ₹ #1"
    field.fill(note)
    field.press("Tab")
    assert note in get("summary").inner_text()
    get("delivery").evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    page.wait_for_timeout(500)
    get("delivery").screenshot(path=out/"slots.png")
    capture("summary")
    get("lang-switch-gu").click()
    page.wait_for_url("**/gu/menu/**")
    assert field.input_value()==note
    assert slots.last.get_attribute("aria-pressed")=="true"
    assert get("product-detail-total").inner_text()=="₹ 230"
    capture("gujarati")
    with page.expect_popup() as popup:
        get("product-detail-whatsapp-btn").click()
    popup.value.wait_for_url("https://wa.me/**")
    message=parse_qs(urlsplit(urls[0]).query)["text"][0]
    assert note in message and "230" in message and "IST" in message and "રાત્રિભોજન" in message
    popup.value.close()
    get("product-detail-enquiry-btn").click()
    page.wait_for_function("note=>document.getElementById('contact-message')?.value.includes(note)",arg=note)
    assert note in get("contact-message-input").input_value() and "note" not in page.url
    get("contact-name-input").fill("Local test")
    get("contact-phone-input").fill("9000000000")
    with page.expect_response(base+"/api/enquiries") as response:
        get("contact-form-submit").click()
    assert response.value.status==201, response.value.text()
    saved=response.value.json()["delivery"]
    assert saved["note"]==note and saved["total"]==230 and saved["id"]=="dinner"
    print("handoff passed")
    visit(path)
    page.locator('[data-testid^="related-product-card"]').first.click()
    page.wait_for_function("slug => !location.pathname.endsWith(slug)", arg=products[0]["slug"])
    page.go_back()
    get("delivery").wait_for()
    page.go_forward()
    get("delivery").wait_for()
    for product in products:
        visit("/menu/"+product["slug"])
        page.wait_for_function("""()=>document.querySelector('[data-testid="product-detail"] img')?.naturalWidth>0""")
        assert get("product-detail-whatsapp-btn").is_visible()
        print(product["slug"])
    page.goto(base)
    page.locator('a[href="/menu"]:visible').first.click()
    get("menu-search-input").fill("Tuvar")
    get("menu-grid").wait_for()
    page.locator('[data-testid^="menu-category-tab-"]').nth(1).click()

    def unavailable(route):
        route.fulfill(json={**products[0],"availability":"unavailable","serverTime":0})

    page.route("**/api/products/"+products[0]["slug"],unavailable)
    page.goto(base+path)
    get("product-detail-enquiry-btn").wait_for()
    assert get("product-detail-whatsapp-btn").count()==0
    capture("unavailable")
    print("console",errors)
    assert not errors
    browser.close()
