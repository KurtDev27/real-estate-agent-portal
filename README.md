# Real Estate Agent Portal

**Solo project · 2026** · React, TypeScript and Vite

[Buyer website](https://nueva-ecija-homes-demo.sharpazalea64.chatgpt.site/) · [Agent dashboard](https://nueva-ecija-homes-demo.sharpazalea64.chatgpt.site/#agent/Today) · [Case study](https://www.kurttimothy.com/projects/real-estate-agent-portal/)

Buyers can search for homes in Nueva Ecija, compare listings and request a viewing. The agent can follow up on inquiries, schedule visits and update property availability.

| Buyer website | Agent dashboard |
| --- | --- |
| ![Buyer search and featured properties](docs/buyer.jpg) | ![Agent tasks and viewing requests](docs/agent.jpg) |

This prototype uses fictional data. Open both views in the same browser profile to see changes sync across tabs. The dashboard simulates access without a login. All changes stay in the browser. The demo cannot send messages, book real appointments or take payments.

## Start

Use Node 22.12+ or 24 and npm. In the source folder run

```sh
npm ci
npm run dev
```

Open [the buyer site](http://127.0.0.1:5174/) or [the agent workspace](http://127.0.0.1:5174/#agent/Today). If dependencies are already installed, skip the first command. Keep the same browser profile, host and port for both views.

## Personalize the demo

- For a quick preview, go to **Open agent demo → Settings → Public profile**. Replace **Your Company**, **Your Agent Name** and the introduction. The logo text, page title, profile, contact and inquiry labels will update. The avatar uses initials once the name is changed.
- Change Developer A, B and C in **Developers**. Manage sample homes and their status in **Properties**.
- Settings edits are browser-local. To change the initial values for **every new visitor**, edit `defaultProfile` and the developers in `src/data.ts` before rebuilding. Replace `public/mark.svg` and the default page title in `index.html` if required. Edit colors in `src/styles/base.css`.
- **Settings → Reset demo data → Confirm reset** restores the portfolio fixtures, including the placeholder profile. This replaces only the local `estate-portfolio-v1` records and rebases all dates to Manila time. The earlier demo uses separate storage. Reset before the five-minute walkthrough if the demo has been open since a previous day.

## Build and preview

Run `npm run build` to type-check and build the static files in `dist/`. Run `npm run preview` to serve that build locally at [port 4174](http://127.0.0.1:4174/). Serve the complete folder using HTTP or HTTPS. Relative paths and hash routes support a portfolio subfolder with a trailing slash. Keep `THIRD-PARTY-NOTICES.txt` alongside the bundled assets. A local server is required. No external service or API key is used.

## Limang minutong demo

1. Sa **Properties** ng agent, piliin ang Amara, Casa Verde at Sinag. Pindutin ang **Copy link**, tapos **Open shortlist**. Iwanang bukas ang tab para makita mamaya ang bagong status.
2. Sa buyer **Properties**, piliin ang ₱3,000,000 na maximum. Anim ang available. Buksan ang Amara, piliin ang **Ask the agent → Fill sample details → Submit inquiry**. Tandaan ang reference.
3. Sa **Today**, buksan ang inquiry ni Buyer Demo. Maglagay ng **Add follow-up** para bukas. I-refresh ang **Upcoming**, ilipat sa araw na ito at i-mark complete. Makikita pa rin sa **Missing next action**.
4. Balik sa Amara. Gamitin ulit ang sample details at mag-request ng viewing bukas, 10 AM. Sa **Viewings**, subukang i-confirm. May conflict, kaya i-offer ang 11 AM at i-confirm ulit.
5. Sa **Properties → Edit**, gawing Reserved ang Amara. Tingnan ulit ang dating shortlist at ang review flag sa agenda. Nandoon pa rin ang inquiry at viewing history.


## Source map

- `src/app.tsx` handles navigation, page titles, scroll and focus. `src/navigation.tsx` contains the header, sidebar and mobile menus.
- `src/buyer.tsx` contains home, filters, catalog, shortlist, property details and the gallery. `src/workspace.tsx` contains the agent views. `src/common.tsx` contains shared dialogs, forms and the inquiry workflow.
- `src/data.ts` contains the fixtures, demo identity and Manila dates. `src/store.ts` manages browser persistence and same-origin tab updates.
- `src/styles/` separates base styles, navigation, buyer pages, agent pages and motion. Motion respects the visitor’s reduced-motion preference.
- `public/hero.webp` is the wide cover, 1–12 are sample exteriors and 13–16 are shared illustrative interiors. [Image prompts](images.md) document the original generated images. DM Sans, Lora and icons are local.
- See [test notes](TESTS.md) for browser coverage and limitations.

## Demo assumptions and client decisions

- Use example.com demo addresses only. A matching name and email reuse a client after case and whitespace normalization. A partial match creates a separate record with a review flag. Separate inquiries stay separate. A viewing attaches to the newest matching open inquiry.
- Follow-ups group by Manila date. A future confirmed visit covers the next action. A pending request still needs attention. Rescheduling a viewing returns it to Pending until confirmed. All slots are 60 minutes.
- Property sizes are positive whole square meters, up to two full lot levels in this demo. All flood history is unknown.


Before any real client use, confirm the brand and contact details, photography rights, whether a record is a model or an individual unit, who verifies public availability, and the follow-up and handover process. Access control, private data handling and real communications require a separate implementation.
