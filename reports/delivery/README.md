# Delivery preferences

The homepage, menu, related cards and both language routes share ProductDetail.
Each variant is its own catalogue slug. There is no separate quick view, cart,
payment, inventory ledger or delivery administration page. Existing prices and
per-serving extras still come from the catalogue and add-on list. A null price
remains a request for a quote. No charge is added for delivery.

## Configuration

Edit the exported config in [delivery.js](../../frontend/src/lib/delivery.js).
Rebuild and restart together so the browser and server use the same policy.

| Setting | Configured value | Configuration location |
|---|---|---|
| Business timezone | Asia/Kolkata, fixed offset without daylight saving | timezone |
| Booking | Enabled, including today | enabled, sameDay |
| Window | 7 calendar days including today, also supports 14 or 30 | days |
| Minutes required | 60 preparation + 0 travel + 0 buffer | prep, lead, buffer |
| Standard quantity | 1–99 | min, max |
| Family and bulk | 1,440 minutes and 5–200 people | bulk and categories |
| Note | 250 UTF-16 units to match HTML maxlength | noteLimit |
| Closures | None assumed | closedWeekdays, holidays, disabled |
| Sessions | Breakfast 10–11, Morning 11–12, Snacks 18–19, Evening 19–20, Dinner 20–21 | slots |
| Capacity | Unset | slot.capacity or remaining[date][id] |

Add a unique session object such as `{id:"lunch",start:"12:30",end:"13:30"}`
to slots. Use zero-padded local 24-hour times on the same day. Add its name
under delivery in both frontend/src/locales/{en,gu}/translation.json files.
Add its ID to any applicable allow lists. Use disabled: ["lunch"] to close it.
Set closedWeekdays to [0] for Sundays or holidays to an array of ISO dates
(YYYY-MM-DD). The start time must be at or after server time plus prep, lead
and buffer. The exact cutoff is inclusive.

Product keys are slugs. Category keys match the catalogue exactly. For example,
the following policy changes preparation and allows dinner only on Saturdays.

```js
products: {
  "tuvar-totha": {prep: 90, weekdays: {6: ["dinner"]}}
}
```

Use categories in the same way. Product values override category values, then
global defaults. A weekday list replaces the usual allowed list on that day.
Global holidays, weekly closures and disabled sessions always win. Only
availability "available" is eligible. active false, in_stock false and
enquiry_only true block direct orders. Confirm seasonal availability explicitly.
Future products inherit these rules. Update the shared bulk object for both
family categories. Verify the kitchen's actual schedule, holidays, per-person
pricing and lead times before merging.

## Data and release

The product response supplies uncached server time. Offline catalogue browsing
keeps enquiries available. POST /api/delivery/check rechecks the preference
before WhatsApp navigation. The message is encoded once and goes to the
existing settings number. The local mock uses Node via stdin for identical
validation. Notes travel to Contact in router state, outside the query string.
A copied link retains only slug, quantity and add-ons. The editable enquiry
message is free text. The validated delivery object is authoritative. Customer
instructions cannot change ingredients, eligibility or pricing.

POST /api/enquiries still accepts general enquiries. A supplied delivery
object is checked again against the server clock, catalogue, quantity,
add-on IDs, date, session, total and note length. The additional JSON field
requires no database migration or new environment variables. The existing
enquiries.json storage may be ephemeral on Render. For guaranteed bookings,
add durable transactional storage, explicit confirmation and atomic capacity
checks. The configured capacity is a limit per request. No click reserves stock.

1. Install with npm ci --prefix frontend. Run npm test --prefix frontend on
   Node 22.19+ within the Node 22 line for the jsdom dependency. Run
   npm run build and npm start. The Render Node 22.14 runtime runs the build
   and production server separately from the test runner.
2. With Python dependencies from requirements.txt and Chromium available,
   run python scripts/delivery_qa.py from the repository root against an
   isolated local server on port 10000. It writes one synthetic enquiry
   and intercepts WhatsApp. Run python -m pytest from backend for the mock.
3. Review the QA report. After approval merge to main. render.yaml uses yarn
   and yarn start. Check /api/health and both language routes after rollout.
4. To roll back, redeploy the previous successful Render release and revert
   the merge through a pull request. Preserve enquiry data before redeploying.
   Older clients can ignore the optional delivery object.
