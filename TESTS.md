# Browser verification · December 13, 2026

**Passed.** TypeScript checks and the production build completed successfully. Both Playwright suites passed against the production build served under `/portfolio/` on local Windows using headless Edge. No console warnings or errors were recorded.

Run `npm run dev` in one terminal, then `npm test` in another with Edge installed. For the subfolder check run `npm run preview -- --base=/portfolio/` after building. In another PowerShell terminal use the commands below.

```powershell
$env:DEMO_URL = 'http://127.0.0.1:4174/portfolio/'
npm test
node screens.mjs
```

Tests use fresh temporary browser profiles. The clipboard test copies a sample link. Screenshots are written to `previews/`.

## Portfolio checks

- Sticky navbar, active section indicators, internal links and browser back/forward navigation passed. Keyboard menu opening, Escape, focus return and closing on resize passed.
- Verified card hover animation with motion enabled and disabled. Tested the homepage at 320, 360, 390, 700, 701, 768, 900, 940, 941, 1024, 1280, 1440 and 1920 CSS pixels.
- Tested long company and agent names, the dynamic page title and the mobile switch between agent and buyer. Checked seven routes at five widths for horizontal overflow and loading of visible images.
- Scanned built HTML, JavaScript and CSS for prior company, developer, agent and reference brand names. No matches.

## Workflow checks

| Area | Verified result |
| --- | --- |
| Reset | 12 listings, 3 developers, 20 contacts, 10 open inquiries, 8 active tasks grouped 2/3/3 and 5 visits |
| Sharing | Copied 01, 02 and 07, showed all three developers, omitted contact and note data, handled missing and archived IDs, tested manual copy fallback |
| Browse | Available up to ₱3M returned exactly 01, 02, 05, 07, 08 and 10. Tested clear, empty state, sorting, developer search, filters, gallery and scroll restoration after reload |
| Inquiry | Required and invalid email checks, retry and double click produced one IN-1011 with matching message and Amara. Totals reached 21 contacts and 11 open inquiries |
| Follow-up | Upcoming increased from 3 to 4, survived refresh, returned to 3 after rescheduling. Completion retained history and the lead appeared under Missing next action |
| Visits | Same contact and inquiry reused, 10 AM blocked against another property, 11 AM confirmed and shown in agenda. Tested cancellation, completion, calendar and status filtering |
| Listing changes | Reserved appeared in second tab, bookings blocked for all three unavailable states, appointment flagged and history preserved. Tested archive, restore, new listing, invalid prices and sizes, confirmation, developer edits and profile change |
| Records | General inquiry, Messenger, normalized contact reuse, ambiguous match warning, stage update, closure with task cancellation and client/inquiry filters |
| Layout | Checked page widths at 360, 768 and 1440 CSS pixels, mobile menus, drawer, anchors, keyboard activation and Escape. No browser console errors or warnings in the final suite |

The suite used simulated viewports. Physical phones, screen readers, other browser engines, simultaneous conflicting writes and storage exhaustion were not tested. No live service was connected or published.

