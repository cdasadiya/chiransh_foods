# Delivery preference review

The shared product panel now presents availability, an editable note, a live quote and a delivery preference in English and Gujarati. Both order channels recheck the selection. No message was sent to WhatsApp. No production data was changed.

## Implementation

| Feature | Previous behaviour | New behaviour | Status |
|---|---|---|---|
| Date and time | No picker | Server clock, earliest badge, localised cards, expiry handling | PASS |
| Quantity | 1–99 on all pages | 5–200 for both family categories, 1–99 elsewhere | PASS |
| Add-ons and totals | Existing per-unit pricing | Same prices with itemised summary and optional note | PASS |
| WhatsApp | Direct text link | Validated preference and confirmation request | PASS |
| Contact | Query-based order prefill | Private router state, optional validated delivery record | PASS |
| Unavailable product | Direct link possible | Enquiries only | PASS |

## Catalogue

The Chromium run opened each detail URL, loaded the main image and verified delivery controls and WhatsApp availability. The full order flow was exercised on Baroda-Style Sev Usal.

| Product | Category | Delivery selection | Notes | Status |
|---|---|---|---|---|
| Baroda-Style Sev Usal | Sev Usal (Regular) | Yes | 60 minutes, ₹100 | PASS |
| Sev Usal with Pav | Sev Usal (Regular) | Yes | 60 minutes, ₹100 | PASS |
| Sev Usal Take-Home Pack | Sev Usal (Regular) | Yes | 60 minutes, ₹100 | PASS |
| Tuvar Totha | Tuvar Totha (Regular) | Yes | 60 minutes, ₹120 | PASS |
| Tuvar Totha with Pav | Tuvar Totha (Regular) | Yes | 60 minutes, ₹140 | PASS |
| Sev Usal and Tuvar Totha Combo Plate | Combos (Regular) | Yes | 60 minutes, ₹220 | PASS |
| Jain Sev Usal | Jain & Swaminarayan | Yes | 60 minutes, ₹120 | PASS |
| Jain Tuvar Totha | Jain & Swaminarayan | Yes | 60 minutes, ₹140 | PASS |
| Swaminarayan Sev Usal | Jain & Swaminarayan | Yes | 60 minutes, ₹120 | PASS |
| Swaminarayan Tuvar Totha | Jain & Swaminarayan | Yes | 60 minutes, ₹140 | PASS |
| Sev Usal Family and Party Pack | Family & Party Packs (Regular) | Yes | 24 hours, 5–200, quote | PASS |
| Tuvar Totha Family and Party Pack | Family & Party Packs (Regular) | Yes | 24 hours, 5–200, quote | PASS |
| Pav (2 Pcs) | Extras (Regular) | Yes | 60 minutes, ₹20 | PASS |
| Butter Pav (2 Pcs) | Extras (Regular) | Yes | 60 minutes, quote | PASS |
| Masala Chaas | Beverages | Yes | 60 minutes, ₹20 | PASS |
| Packaged Drinking Water | Beverages | Yes | 60 minutes, ₹20 | PASS |
| Bhaji Pav | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹120 | PASS |
| Khada Pav Bhaji | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹130 | PASS |
| Masala Pav | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹60 | PASS |
| Pulav | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹100 | PASS |
| Kutchi Dabeli | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹30 | PASS |
| Ragda Pattice | Family & Bulk Orders | Yes | 24 hours, 5–200, ₹75 | PASS |

## Technical changes

| File path | Change type | Purpose |
|---|---|---|
| README.md | Modified | Documentation |
| backend/check-delivery.mjs | Added | Share the validator with the mock |
| backend/server.py | Modified | FastAPI mock endpoints |
| backend/test_server.py | Modified | Automated tests |
| frontend/src/components/Delivery.jsx | Added | Slot selection and expiry |
| frontend/src/components/Delivery.test.jsx | Added | Automated tests |
| frontend/src/components/Navbar.jsx | Modified | Retain navigation state when switching languages |
| frontend/src/lib/addons.js | Added | Shared add-on definitions |
| frontend/src/lib/api.js | Modified | Product clock and validation request |
| frontend/src/lib/delivery.js | Added | Configuration, schedule and validation |
| frontend/src/lib/delivery.test.js | Added | Automated tests |
| frontend/src/lib/order.js | Modified | Localised messages, dates and totals |
| frontend/src/lib/site.js | Modified | Re-export shared definitions |
| frontend/src/locales/en/translation.json | Modified | Delivery translations |
| frontend/src/locales/gu/translation.json | Modified | Delivery translations |
| frontend/src/pages/Contact.jsx | Modified | Preference prefill and submission |
| frontend/src/pages/ProductDetail.jsx | Modified | Quantity, note, summary and checkout |
| frontend/src/pages/ProductDetail.test.jsx | Modified | Automated tests |
| reports/delivery/README.md | Added | Documentation |
| reports/delivery/desktop.jpg | Added | Chromium screenshot |
| reports/delivery/gujarati.jpg | Added | Chromium screenshot |
| reports/delivery/mobile.jpg | Added | Chromium screenshot |
| reports/delivery/slots.png | Added | Chromium screenshot |
| reports/delivery/summary.jpg | Added | Chromium screenshot |
| reports/delivery/unavailable.jpg | Added | Chromium screenshot |
| scripts/delivery_qa.py | Added | Local Chromium regression run |
| server.mjs | Modified | Server time, validation and structured enquiry storage |
| reports/delivery/qa.md | Added | Documentation |

## Test evidence

The production build and local server used Node 22.14.0. Vitest on Node 22.24.0 passed 49 tests in 16 files. FastAPI passed 12 tests with two dependency deprecation warnings. The 60 scenarios below map to assertions in multiple suites, so their count differs from the suite totals. Schedule tests use an injected IST clock. Chromium used a Los Angeles timezone and a local server clock. WhatsApp navigation was intercepted. The contact form submitted synthetic data to localhost.

| Test ID | Scenario | Expected result | Actual result | Status |
|---|---|---|---|---|
| TC-01 | Open every active product detail page. | All products render|22 pages with delivery controls | PASS |
| TC-02 | Verify earliest available delivery. | First eligible slot|09:30 selected 11:00 | PASS |
| TC-03 | Select today's delivery date. | Today selectable while open|Hook selected day zero | PASS |
| TC-04 | Select tomorrow's delivery date. | Tomorrow selectable|Keyboard selected day one | PASS |
| TC-05 | Navigate to future dates. | Strip advances|Positive scroll offset | PASS |
| TC-06 | Navigate back to previous dates. | Previous control responds|Returned to tomorrow and selected it | PASS |
| TC-07 | Select each available delivery time slot. | All sessions selectable|Each of five buttons became pressed | PASS |
| TC-08 | Change the delivery date after selecting a time. | Keep session|Dinner persisted across dates | PASS |
| TC-09 | Increase and decrease quantity. | Stepper works|Increased, decreased and increased again | PASS |
| TC-10 | Select and remove optional add-ons. | Toggle add-ons|Extra sev toggled three times | PASS |
| TC-11 | Add, edit and remove special instructions. | Editable and removable|Removed, reopened empty and edited | PASS |
| TC-12 | Verify dynamic order summary. | Show selection|Updated note and total | PASS |
| TC-13 | Verify dynamic price calculations. | Per-unit extras|2 × (100 + 15) gave ₹230 | PASS |
| TC-14 | Verify generated WhatsApp message. | Encode exactly once|Intercepted URL decoded with note, dinner, IST and 230 | PASS |
| TC-15 | Verify website enquiry integration. | Validated local save|201 with matching total, session and note | PASS |
| TC-16 | Switch between English and Gujarati. | Retain selection|Gujarati retained quantity, note, add-on and dinner | PASS |
| TC-17 | Verify bulk order delivery restrictions. | Delay and quantity enforced|Next day breakfast, 4 and 201 rejected | PASS |
| TC-18 | Open products from related product links. | Related card opens dish|Location changed and picker loaded | PASS |
| TC-19 | Verify new products inherit delivery configuration. | Use default policy|Synthetic new category got morning | PASS |
| TC-20 | Verify existing product selection behaviour. | Existing product flow works|ProductDetail regression suite passed | PASS |
| TC-21 | Attempt to select a past date. | Reject prior day|Validator returned null | PASS |
| TC-22 | Attempt to select an expired time slot. | Reject expired slot|Breakfast rejected at 09:30 | PASS |
| TC-23 | Attempt to select a disabled slot. | Skip disabled session|Snacks followed disabled morning | PASS |
| TC-24 | Attempt to select a holiday. | Skip closures|Skipped Monday and Tuesday holiday | PASS |
| TC-25 | Attempt to select a fully booked slot. | Exclude exhausted capacity|Two units skipped one remaining | PASS |
| TC-26 | Enter an invalid quantity. | Reject bad quantity|Negative, zero, decimal and excess rejected | PASS |
| TC-27 | Enter a note exceeding the character limit. | Cap length|Browser limited 251 to 250, validator rejected excess | PASS |
| TC-28 | Enter special characters and Gujarati notes. | Keep Unicode and symbols|Gujarati, ampersand, plus, rupee and hash survived | PASS |
| TC-29 | Attempt ordering without a valid delivery selection. | Prevent invalid handoff|Rejected validation closed blank tab | PASS |
| TC-30 | Open an unavailable product. | Keep enquiry only|Simulated unavailable product hid order action | PASS |
| TC-31 | Handle unavailable delivery configuration. | Fail closed|Disabled configuration returned no sessions | PASS |
| TC-32 | Handle API failure or slow network. | Handle verification outage|Mock failure displayed alert without WhatsApp navigation | PASS |
| TC-33 | Verify handling of stale delivery selections. | Recheck expired selection|Validator rejected after cutoff | PASS |
| TC-34 | Verify invalid input validation. | Reject fabricated inputs|Wrong price, ID, add-ons and slug rejected | PASS |
| TC-35 | Verify no availability across the booking window. | No valid choices|Empty allow list yielded no slot | PASS |
| TC-36 | Test before the first delivery slot. | First slot open|Breakfast selected before 09:00 | PASS |
| TC-37 | Test exactly at the booking cutoff. | Accept equality|09:00 accepted breakfast | PASS |
| TC-38 | Test immediately after the cutoff. | Reject after cutoff|One millisecond later selected morning | PASS |
| TC-39 | Test after the last delivery slot. | Move to tomorrow|21:30 advanced date | PASS |
| TC-40 | Test midnight date rollover. | Roll at midnight|Window started on new day | PASS |
| TC-41 | Test month-end rollover. | Cross month|February rolled into March | PASS |
| TC-42 | Test December to January rollover. | Cross year|December 31 rolled to January 1 | PASS |
| TC-43 | Test leap-year dates. | Keep leap day|February 29 included | PASS |
| TC-44 | Test devices using a different timezone. | Ignore device zone|Los Angeles browser submitted valid IST order | PASS |
| TC-45 | Test a page remaining open across slot expiry. | Require new selection|Timer expired breakfast and accepted manual morning | PASS |
| TC-46 | Homepage navigation. | Homepage menu link|Opened menu | PASS |
| TC-47 | Menu and category filters. | Menu search and tabs|Search, bulk category and bilingual tests passed | PASS |
| TC-48 | Product images and descriptions. | Load catalogue media and content|22 images loaded and product page text rendered | PASS |
| TC-49 | Existing product variants. | Variants retain own routes|Separate Jain, Swaminarayan and pack URLs loaded | PASS |
| TC-50 | Existing add-ons and pricing. | Preserve extras pricing|One extra sev cost ₹15 per unit | PASS |
| TC-51 | Existing quantity controls. | Preserve standard controls|Standard quantity reached two | PASS |
| TC-52 | WhatsApp ordering. | Preserve destination|Existing business number and encoded text verified | PASS |
| TC-53 | Contact and enquiry forms. | Retain enquiry validation|Contact and server tests passed | PASS |
| TC-54 | English and Gujarati routing. | Localised routes|Language link opened Gujarati route | PASS |
| TC-55 | Mobile and tablet layouts. | Responsive cards|20 viewport and language combinations passed | PASS |
| TC-56 | Browser back and forward navigation. | History navigation|Back and forward restored product pages | PASS |
| TC-57 | Keyboard and accessibility navigation. | Keyboard selection|Enter activated tomorrow and pressed state changed | PASS |
| TC-58 | Production build and application startup. | Build and boot|Vite built, Node served pages | PASS |
| TC-59 | Existing application console errors. | No console errors|Chromium recorded zero page or console errors | PASS |
| TC-60 | Product catalogue coverage. | Cover catalogue|22 of 22 slugs checked | PASS |

## Issues and retests

| Issue | Severity | Root cause | Resolution | Retest status |
|---|---|---|---|---|
| Test workers failed on Node 22.14 | High for QA | Installed undici needs Node 22.19+ | Ran suite on 22.24 and retained 22.14 production build check | PASS |
| Concurrent browser and test runs exceeded timeouts | Medium | CPU contention and immediate read before React prefill | Increased browser wait, waited for note value and reran suites | PASS |
| Sticky header obscured capture | Low | Element scrolled under navigation | Centred panel before capturing | PASS |
| Mobile badge split time range | Low | Browser wrapped between time and meridiem | Kept time together | PASS |

## Responsive checks

Chromium viewport simulations checked page width, selector bounds and card counts. These checks do not cover physical touch devices or screen readers.

| Device | Resolution | English | Gujarati | Status |
|---|---|---|---|---|
| Phone | 320 × 900 | PASS | PASS | PASS |
| Phone | 360 × 900 | PASS | PASS | PASS |
| Phone | 375 × 900 | PASS | PASS | PASS |
| Phone | 390 × 900 | PASS | PASS | PASS |
| Phone | 412 × 900 | PASS | PASS | PASS |
| Tablet | 768 × 900 | PASS | PASS | PASS |
| Tablet | 1024 × 900 | PASS | PASS | PASS |
| Desktop | 1280 × 900 | PASS | PASS | PASS |
| Desktop | 1440 × 900 | PASS | PASS | PASS |
| Desktop | 1920 × 900 | PASS | PASS | PASS |

## Screenshots

[Desktop](desktop.jpg) · [Mobile](mobile.jpg) · [Selected date and session](slots.png) · [Note and summary](summary.jpg) · [Gujarati](gujarati.jpg) · [Unavailable fixture](unavailable.jpg)

![Selected date and session](slots.png)

## Production readiness

| Check | Status | Evidence or action |
|---|---|---|
| Dependencies, production build and startup | PASS | npm ci, Vite build, local Node server |
| Tests and translations | PASS | Vitest, pytest, Chromium and matching delivery keys |
| Dedicated lint and type scripts | NOT APPLICABLE | No project scripts configured |
| Database migration | NOT APPLICABLE | Optional field in existing JSON records |
| Live Render rollout and real WhatsApp send | NOT RUN | Outside authorised scope |
| Physical devices, Safari and screen readers | NOT RUN | Chromium simulation only |

**READY WITH DOCUMENTED LIMITATIONS** for the preference workflow. Confirm the proposed hours, prep times, bulk pricing basis, holidays and capacity with the kitchen before release. No inventory reservation or guaranteed persistence on ephemeral storage. See the [policy and deployment guide](README.md) for configuration and rollback.
