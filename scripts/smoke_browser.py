"""Check the public, onboarding, and account paths against the local dev server."""

from __future__ import annotations

import os
import time

from playwright.sync_api import sync_playwright
from playwright.sync_api import expect


def main() -> None:
    edge = os.getenv("SUPPLY_BRIDGE_BROWSER", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
    email = f"browser-{int(time.time())}@example.test"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=edge, headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        errors: list[str] = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto("http://localhost:3000", wait_until="networkidle")
        assert page.get_by_role("heading", name="Keep essential supplies moving.").is_visible()
        page.get_by_role("link", name="Create your workspace").click()
        expect(page.get_by_role("heading", name="Tell us about your team")).to_be_visible()
        page.get_by_label("Organization name").fill("Browser Test Clinic")
        page.get_by_label("City or region").fill("Lagos")
        page.get_by_role("button", name="Continue").click()
        expect(page.get_by_role("heading", name="Create your sign-in")).to_be_visible()
        page.get_by_label("Your full name").fill("Browser Tester")
        page.get_by_label("Work email").fill(email)
        page.get_by_label("Password", exact=True).fill("a-long-demo-password")
        page.get_by_label("Confirm password").fill("a-long-demo-password")
        page.get_by_role("button", name="Create workspace").click()
        page.wait_for_url("**/portal")
        expect(page.get_by_text("Welcome back,")).to_be_visible()
        expect(page.get_by_role("button", name="Request an item")).to_be_visible()
        page.get_by_role("button", name="Request an item").click()
        page.get_by_label("Supply description").fill("We need 40 boxes of surgical masks by 2026-12-03")
        page.get_by_role("button", name="Fill the form").click()
        expect(page.get_by_label("Quantity").first).to_have_value("40")
        expect(page.get_by_label("Needed by")).to_have_value("2026-12-03")
        page.get_by_role("button", name="My inventory").click()
        page.get_by_label("Supply description").fill("We have 25 packs of sterile gauze, batch GZ-2702, expiry 2027-02-28")
        page.get_by_role("button", name="Fill the form").click()
        expect(page.get_by_label("Quantity").first).to_have_value("25")
        expect(page.get_by_label("Batch / lot")).to_have_value("GZ-2702")
        if os.getenv("SUPPLY_BRIDGE_SCREENSHOT"):
            page.screenshot(path=os.environ["SUPPLY_BRIDGE_SCREENSHOT"], full_page=True)
        page.get_by_role("button", name="Sign out").click()
        page.wait_for_url("**/sign-in")
        page.get_by_label("Email address").fill(email)
        page.get_by_label("Password").fill("a-long-demo-password")
        page.get_by_role("button", name="Continue to workspace").click()
        page.wait_for_url("**/portal")
        expect(page.get_by_role("button", name="Sign out")).to_be_visible(timeout=15000)
        page.set_viewport_size({"width": 390, "height": 844})
        page.reload(wait_until="networkidle")
        expect(page.get_by_role("button", name="Request an item")).to_be_visible()
        assert not errors, errors
        browser.close()
    print("Browser smoke passed: landing, onboarding, portal, sign-out, sign-in, mobile portal")


if __name__ == "__main__":
    main()
