# CSM Community Advisor — Strategy & Feature Roadmap

## Overview

**Purpose:** This document defines a strategic approach for a team of Customer Success Managers (CSMs) to use the Community Advisor application to maximise customer engagement, accelerate IBM technology adoption, and drive measurable success outcomes. It also proposes a prioritised set of application feature extensions to increase the tool's value over time.

**Gainsight is the primary CRM.** All workflows and integrations are framed in that context. Community signals — both thread-level replies and theme analytics results — flow into Gainsight automatically once the integration features are built.

**Guardium is out of scope** for this plan. The product remains configured in the application but is not a priority for CSM community engagement at this time.

**Individual product portfolios:** Each CSM manages a defined set of IBM products independently. Community Advisor supports this by allowing each CSM to select, scan, and formally *own* their own portfolio. A CSM who owns a product is the canonical contact for community threads on that product. Cross-portfolio scans remain available for team-level reporting but are not the default mode of operation.

**Ownership and privacy:** CSMs can claim ownership of both products and named accounts. Account entries can optionally be marked private — visible only to the owning CSM — so commercially sensitive or personally managed relationships are not exposed to the whole team. Shared account entries remain visible to all CSMs and benefit from collective watchlist matching.

**Scope:**
1. A per-CSM engagement model built around Community Advisor's existing capabilities
2. How topic trends and community signal translate into proactive CSM actions and Gainsight updates
3. A prioritised roadmap of feature extensions, with customer attribution and per-portfolio operation as the highest priorities

**Architecture foundation:** Community Advisor is a Node.js/Express API server ([`server/index.js`](server/index.js)) backed by a Puppeteer web scraper ([`server/scraper.js`](server/scraper.js)), IBM watsonx.ai text generation ([`server/watsonx.js`](server/watsonx.js)), and a vanilla JS single-page application ([`client/app.js`](client/app.js)). Products are organised into categories and pillars in [`config/groups.json`](config/groups.json). All proposed extensions follow these same conventions.

---

## Sub-Task 1 — Per-CSM Engagement Workflow Using Existing Features

### Intent
Define a repeatable, structured workflow for each individual CSM to manage their own product portfolio using Community Advisor today — with no new code — showing how existing features map to CSM outcomes. Each CSM sets their own scan cadence aligned to their customer objectives. The workflow also defines how the team avoids duplicating community replies across portfolio boundaries.

### Expected Outcomes
- A documented per-CSM rhythm that each team member can run independently on their own schedule
- Clear mapping of application features → CSM actions → customer outcomes
- A lightweight coordination model to prevent duplicate replies when product portfolios overlap
- Identification of which community signals demand same-day action vs. scheduled follow-up

### Workflow

#### Step 1 — Define and Own Your Product Portfolio
Each CSM configures their personal selection of IBM products in Community Advisor by checking the relevant product cards in the selector. Once Feature #2 (Per-CSM Portfolio Persistence & Product Ownership) is built, each CSM can also **claim ownership** of specific products, marking them as their canonical responsibility in the team view. The current product selector ([`client/app.js`](client/app.js) `renderProducts()`) is grouped by pillar and category, matching the structure in [`config/groups.json`](config/groups.json). Products with active communities today:

| Product | Category | Pillar |
|---|---|---|
| watsonx Orchestrate | AI-Powered Productivity | Data |
| Bob (watsonx Assistant) | AI-Powered Productivity | Data |
| watsonx.governance | AI-Powered Productivity | Data |
| Planning Analytics | Data Trust & Planning | Data |
| StreamSets | Data Trust & Planning | Data |
| IBM Verify | Secure Access & Identity | Automation |
| NS1 Connect | Secure Access & Identity | Automation |
| Maximo | Asset & Op Optimization | Automation |

Each CSM selects only the products in their portfolio. The scan returns threads tagged by product, so results remain clearly attributed even if two CSMs share a product. Where a product has a declared owner, the owner's name is shown on the product card so the team knows who leads on each community.

#### Step 2 — Scan on Your Own Cadence
Run a scan whenever it fits your engagement rhythm. Suggested starting cadences:

- **High-volume portfolios** (3+ active products): scan every 1–2 working days
- **Steady-state portfolios** (1–2 products): scan 2–3 times per week
- **Pre-MBR sweep**: always run a fresh scan within 48 hours of a Monthly Business Review to ensure your data is current

The scan result is scoped entirely to your selected products. Another CSM's scan of their own portfolio does not affect your view.

#### Step 3 — Daily Triage — Zero-Reply Threads (Highest Priority)
The "Needs a First Response" section ([`client/app.js`](client/app.js) `renderThreads()`) shows unanswered threads with zero replies — customers who have received no help at all.

1. Navigate to **"Needs a First Response"** immediately after each scan
2. Any thread with a **red badge** (14+ days old, zero replies) is a same-day action — the customer has waited two weeks with no response
3. Any thread with a **yellow badge** (< 14 days, zero replies) should be actioned within 24 hours
4. For each thread: expand it → click **Generate Draft** → review and personalise → copy → reply in the IBM Community forum
5. Log the thread URL, product, and customer author name as a **"Community Engagement"** activity in Gainsight against the relevant account
6. If a thread is also relevant to a colleague's portfolio (e.g. a shared product), post a note in the team channel with the thread URL to indicate it has been replied to — this is the manual coordination mechanism until Thread Reply Tracking (Feature #2) is built

#### Step 4 — Per-Cadence Unanswered-Thread Sweep
On each scan cycle:
1. After zero-reply items are cleared, review the full unanswered thread list for your portfolio
2. Use the **filter input** to search by customer company name if you know your named accounts post under their real names
3. For threads where the author is a known named account customer: generate a personalised draft and reply, referencing any known context about that customer's deployment
4. Flag threads where the question signals a **deployment blocker** (e.g. "cannot connect", "permission denied", "upgrade failing") — these need escalation to the relevant SE or Support team, not just a community reply
5. Log all replies as Gainsight activities against the relevant account

#### Step 5 — Theme Analysis on Your Engagement Cadence
Run theme analysis at a frequency that supports your reporting rhythm — bi-weekly is a sensible default, but align it to when you next need to update Gainsight Success Plans or prepare MBR material.

1. After a scan of your portfolio, click **Analyse Themes**
2. The bar chart shows theme frequency across your selected products
3. For each dominant theme (top 3–5 by count), assess whether it maps to:
   - A known product limitation → escalate to Product Management
   - A documentation or FAQ gap → escalate to Technical Enablement
   - A training or onboarding gap → trigger a proactive enablement session with affected customers
4. Capture the theme summary and record it in Gainsight (timeline entry or Success Plan update) and include it in your next MBR deck as a Voice of the Customer data point

#### Step 6 — Customer Attribution Loop
After every community reply:
1. Search the thread author's name in Gainsight
2. If the author is a named account customer: log a **"Community Engagement"** timeline activity, include the thread URL and product, and note whether the thread signals an adoption gap
3. If the thread reveals an adoption gap, create a **Success Plan action item** in Gainsight to follow up with a call or enablement session
4. In your next customer touchpoint, reference the community interaction — "I saw your question about X in the community and wanted to follow up directly" — this demonstrates proactive engagement and strengthens the relationship

### Relevant Context
- Thread urgency logic: [`client/app.js`](client/app.js) `renderThreads()` — `daysAgo ≥ 14` = red badge, `< 14` = yellow
- Zero-reply section: [`client/app.js`](client/app.js) — separate DOM section for `replies === 0`
- Draft generation: [`server/drafter.js`](server/drafter.js) — watsonx prompt includes product name and full thread body
- Scan API: [`server/index.js`](server/index.js) POST `/api/scan` — accepts an array of product IDs; results are always product-tagged
- Product configuration: [`config/groups.json`](config/groups.json) — 8 active products across 5 categories (Guardium excluded)

### Status
[ ] pending

---

## Sub-Task 2 — Using Topic Trends for Proactive CSM Strategy and Gainsight Updates

### Intent
Explain how the Theme Analytics output maps to proactive customer success activities and specific Gainsight updates — both at the individual CSM level (per portfolio) and across the team. Theme signals are not just internal intelligence: they drive Gainsight CTAs, Timeline entries, and ultimately health score inputs.

### Expected Outcomes
- A framework for interpreting theme clusters as adoption and health signals, scoped to each CSM's portfolio
- Concrete examples of how a dominant theme translates into a specific CSM action and a Gainsight update
- A process for sharing community intelligence with product teams, enablement, and leadership
- A mechanism for demonstrating IBM responsiveness to customers over time

### Framework — Reading Theme Clusters as Business Signals

The theme analyser ([`server/analyser.js`](server/analyser.js)) groups threads by recurring topic using IBM Granite via watsonx.ai. Each theme output carries: a label, description, thread count, and the full list of threads in that cluster. Because each CSM scans only their own portfolio, their theme analysis reflects signals specific to their product set and customer base.

| Theme Pattern | Business Signal | CSM Action | Gainsight Update |
|---|---|---|---|
| "authentication", "login", "access denied" | Configuration or identity integration gap | Share setup guide; offer a configuration call | CTA: "Authentication Enablement" for affected named accounts |
| "error", "crash", "500", "exception" | Possible product regression or environment issue | Escalate to Support; notify product team | Timeline entry: product issue signal; flag in health score notes |
| "how to", "getting started", "tutorial" | Onboarding or documentation gap | Flag to Technical Enablement; offer a webinar | CTA: "Onboarding Check-In" for affected named accounts |
| "upgrade", "migration", "version" | Customers blocked on newer releases | Proactive outreach to customers on older versions | CTA: "Upgrade Assistance" for customers on older versions |
| "API", "rate limit", "quota" | Usage ceiling friction | Pre-emptively share guidance before customers hit limits | Timeline entry: usage growth signal; potential expansion opportunity |
| "performance", "slow", "timeout" | Scalability or sizing concern | Offer an architecture review call | CTA: "Architecture Review" for affected accounts |

### Gainsight Updates Driven by Theme Analysis

Community Advisor theme analysis should trigger specific Gainsight updates. Until the automated Gainsight integration (Feature #5) is built, these are manual actions. Once Feature #5 is live, the application pushes them automatically.

**After every theme analysis run, the CSM should:**

1. **For each dominant theme affecting one or more named accounts:**
   - Create a Gainsight **CTA (Call to Action)** of type "Community Signal" against each affected account
   - CTA description: the theme label, description, thread count, and links to the relevant threads
   - CTA owner: the CSM responsible for that account
   - This ensures the theme signal is tracked to resolution in Gainsight, not just noted informally

2. **For any theme appearing for the second consecutive analysis cycle:**
   - Update the relevant **Success Plan** in Gainsight to include the persistent theme as an open risk or action item
   - A theme that persists across two cycles signals a systemic issue, not a one-off question

3. **For any theme that has disappeared since the last cycle (resolved theme):**
   - Add a **Timeline entry** noting the resolution — "Authentication theme (6 threads) from previous cycle no longer present — likely resolved by updated documentation"
   - This is evidence of IBM responsiveness, valuable in MBRs

4. **After each analysis, update the account health score notes** in Gainsight for any named account whose author appeared in a high-frequency or frustration-indicating theme cluster

### Proactive Outreach Based on Themes

1. **Identify the affected customer population:** Cross-reference thread authors in the theme cluster with your named account list in Gainsight. Even one named account in a theme cluster justifies direct outreach
2. **Trigger a targeted communication:** Send a personalised email referencing community discussion patterns — frame it as "We've been monitoring community discussions and wanted to reach out proactively" — never reference other customers' posts
3. **Create a team-wide Gainsight CTA** for any theme affecting three or more named accounts across the team, so all CSMs can address it in their next customer touchpoints
4. **Feed into the product roadmap:** Themes that persist across multiple analysis cycles represent genuine product gaps — package them into a structured Voice of the Customer briefing for the Product Management team, citing thread counts and affected customer names (where appropriate)

### Community Intelligence Briefings

Each CSM should produce a short per-portfolio briefing at their theme analysis cadence, covering:

- **Top 3 themes this cycle** with thread counts and representative thread links
- **New themes** not present in the previous cycle (early signals)
- **Resolved themes** that have disappeared (evidence of IBM responsiveness — use in MBRs)
- **Named accounts appearing in theme clusters** (for internal use only)
- **Gainsight actions taken:** which CTAs were created, which Success Plans were updated

For products that span multiple CSM portfolios, the relevant CSMs should share their per-product theme summaries in the team channel to build a complete picture. These briefings should be stored in a shared folder linked from the team's Gainsight workspace.

### Relevant Context
- Theme output structure: [`server/analyser.js`](server/analyser.js) — `{theme, description, count, threadNumbers[], threads[]}`
- Keyword fallback for unconfigured watsonx: [`server/analyser.js`](server/analyser.js) lines 44+ — extendable keyword list covers common error/auth/install patterns
- Theme cards UI: [`client/app.js`](client/app.js) `renderThemes()` — each card links to the individual threads in that cluster

### Status
[ ] pending

---

## Sub-Task 3 — Feature Extension Roadmap (Prioritised)

### Intent
Define a prioritised roadmap of application feature extensions that increase each CSM's effectiveness in managing their individual portfolio, with customer attribution, per-portfolio operation, and Gainsight integration as the highest priorities. All options are grounded in the existing architecture and its established extension points.

### Expected Outcomes
- A clear, sequenced feature roadmap the development team can execute
- Each feature includes its CSM value, the data it uses, and which component it extends
- Features are grouped into three tiers by development effort, with the highest-value items first

---

### Tier 1 — Highest Priority (Implement First)

#### 1. Named Account Management — UI + Watchlist + Ownership ⭐ Customer Attribution Priority ✅ IMPLEMENTED
*This is the highest-priority extension.* It is the foundational step for customer attribution — connecting community activity to known customer accounts — and includes a simple in-app UI so CSMs can manage their watchlist, claim account ownership, and control the visibility of their entries without touching config files.

**CSM value:** Instantly identifies when a strategic or at-risk customer has posted a question in the community. Each CSM can claim ownership of the accounts they manage, and choose whether each entry is visible to the whole team or kept private to them alone.

**How the UI works:**
- A **"Accounts"** settings panel is accessible from the application header via an "Accounts" button
- The panel displays the watchlist in a table: Account Name | Owner | Author Names | Products | Visibility | Actions
- CSMs can **add** a new entry by typing a customer company name, one or more community author names, and selecting which products they are associated with
- When adding or editing an entry, the CSM can:
  - **Claim ownership** — set themselves as the named owner of that account (one owner per account; an existing owner must release the claim before another CSM can take it)
  - **Set visibility** — toggle between **Shared** (visible and matched for all CSMs) and **Private** (visible and matched only to the owning CSM)
- Each entry can be **edited** or **deleted** by its owner; other CSMs can view but not modify entries they do not own
- The owner's display name appears in the Owner column so the team knows who manages each relationship
- Changes are saved immediately via a backend API — no file editing or server restart required

**How ownership affects scan matching:**
- At scan time, [`server/scraper.js`](server/scraper.js) receives the full accounts list from [`server/index.js`](server/index.js), but **private entries are filtered to only the requesting CSM** before being passed to the scanner
- The requesting CSM's identity is passed with the POST `/api/scan` request (from localStorage identity, established in Feature #2)
- Matched threads gain `watchlisted: true`, `accountName: string`, `accountOwner: string`, and `private: boolean` fields on the thread object
- Threads matched by a private account entry display the **gold "Strategic Account" badge** only in that CSM's scan results — other CSMs scanning the same product see the thread without the badge
- Threads matched by a shared account entry are badged for all CSMs

**How the watchlist works at scan time (shared entries):**
- Shared account entries are matched for all CSMs scanning the relevant product
- In the UI, watchlisted threads display a **gold border and "Strategic Account" badge**, sorted to the top of the unanswered list
- The **"Owner: [CSM name]"** label on the badge signals who the primary relationship holder is, so other CSMs know to defer or coordinate before replying
- A filter toggle — **"Watchlisted only"** — lets a CSM instantly narrow to named account threads (includes both their own private entries and all shared entries)

**Extends:**
- New `data/accounts.json` persistence file (git-ignored; writable by the server at runtime) — each entry: `{id, accountName, owner, authors[], products[], private: boolean}`
- New GET `/api/accounts` endpoint — returns all shared entries plus the requesting CSM's private entries (CSM identity passed as query param from localStorage)
- New POST `/api/accounts`, PATCH `/api/accounts/:id`, DELETE `/api/accounts/:id` endpoints in [`server/index.js`](server/index.js) — enforce ownership rules server-side (only the owner may edit/delete their entry; any CSM may add a new entry and claim it)
- [`server/scraper.js`](server/scraper.js) — `scanGroup()` receives filtered accounts list; adds `watchlisted`, `accountName`, `accountOwner`, and `private` fields to thread objects
- [`server/index.js`](server/index.js) — load accounts at startup; filter by CSM identity on GET and scan; enforce ownership rules on write
- [`client/app.js`](client/app.js) — `renderAccounts()` settings panel with ownership/visibility controls; `renderThreads()` gold card variant with owner label; "Watchlisted only" toggle
- [`client/index.html`](client/index.html) — "Accounts" button in header; settings panel container
- [`client/style.css`](client/style.css) — `.ca-thread--watchlisted` gold border; `.ca-thread--watchlisted-private` muted gold variant (own private entries); `.ca-accounts-panel` settings panel styles following `.ca-*` conventions

---

#### 2. Per-CSM Portfolio Persistence and Product Ownership
**CSM value:** Each CSM's product selection is remembered between sessions — no re-clicking on every visit. Additionally, each CSM can formally **claim ownership** of one or more products, marking themselves as the lead for that product community in the team. Product ownership is advisory and visible to all, making it clear who to coordinate with before replying to a thread on a product someone else owns.

**How portfolio persistence works:**
- When a CSM selects or deselects a product card, their selection is saved to `localStorage` under a key scoped to their CSM identifier (entered once on first use via a one-time name prompt)
- On next load, the product cards are pre-checked to match their saved portfolio
- The CSM identifier is also used by Feature #3 (Reply Tracking) and Feature #6/7 (Gainsight pushes) to attribute all actions to the right person

**How product ownership works:**
- Each product card in the selector gains a **"Claim ownership"** action — a small button visible on hover or in a product detail tooltip
- Clicking it sets that CSM as the owner of that product in a server-side ownership registry (`data/product-owners.json`)
- Only one CSM can own a product at a time; the current owner's name is displayed on the product card for all team members
- The owner can **release** their claim at any time, making the product available for another CSM to claim
- Product ownership is always visible to all (never private) — it is a coordination signal, not a privacy mechanism
- The Slack/Teams webhook (Feature #9) and Gainsight pushes (Features #6 and #7) use product ownership to route notifications to the correct CSM when no watchlist account match exists for a thread

**A "My Portfolio" label** appears in the header showing: how many products are currently selected and how many of those the CSM owns.

**Extends:**
- [`client/app.js`](client/app.js) — `savePortfolio()` / `loadPortfolio()` using `localStorage`; CSM name prompt on first use; `claimProduct()` / `releaseProduct()` functions
- [`client/index.html`](client/index.html) / [`client/style.css`](client/style.css) — "My Portfolio" indicator in header; "Claim / Release" button on product cards; owner name display on card
- New `data/product-owners.json` persistence file (git-ignored; writable at runtime) — `{productId: csmName}`
- New GET `/api/product-owners`, POST `/api/product-owners/claim`, DELETE `/api/product-owners/claim` endpoints in [`server/index.js`](server/index.js)

---

#### 3. Thread Reply Tracking (Team Coordination)
**CSM value:** Prevents multiple CSMs from replying to the same thread when portfolios overlap. Shared visibility of who has already replied replaces the manual team-channel coordination currently required.

**How it works:**
- After replying in the community, the CSM clicks **"Mark as Replied"** on the thread card
- The thread URL, CSM name (from localStorage identity), product, and timestamp are stored server-side in `data/replied.json`
- On the next scan, any previously replied thread shows a **"Replied ✓ [CSM name]"** badge and is visually de-emphasised — visible to all team members on the same server instance
- The replied log is included in the CSV export (Feature #4) for Gainsight reporting

**Extends:**
- New POST `/api/threads/mark-replied` endpoint in [`server/index.js`](server/index.js) — accepts `{url, csmName, product}`
- New GET `/api/threads/replied` endpoint — returns the full replied set for badge rendering on scan
- [`client/app.js`](client/app.js) — "Mark as Replied" button per thread card; badge rendering with CSM name
- New `data/replied.json` persistence file (git-ignored)

---

#### 4. Export to CSV
**CSM value:** Enables CSMs to paste thread lists into Gainsight timeline entries, weekly reports, or management briefings without manual copy-pasting.

**How it works:**
- An **"Export CSV"** button appears in the toolbar after a scan completes
- Client-side Blob download of the current filtered thread list: title, product, URL, age (days), reply count, watchlisted status, account name, replied status, replied by (CSM name)
- The export reflects whatever filter or sort is currently active — if a CSM has filtered to "Watchlisted only", the CSV contains only those threads
- No new API route needed — all data is already in the client state

**Extends:**
- [`client/app.js`](client/app.js) — `exportCsv()` function using Blob + `<a download>` pattern
- [`client/index.html`](client/index.html) — "Export CSV" button in the toolbar area

---

#### 5. Thread Age Sort & Filter Controls
**CSM value:** Allows each CSM to surface the oldest unanswered threads in their portfolio, or find threads with high community engagement (many replies but still unanswered), without manually scanning the list.

**How it works:**
- Sort dropdown: "Oldest first" (default), "Newest first", "Most replies", "Least replies"
- "Show threads older than N days" numeric input field
- "Watchlisted only" toggle (also used by Feature #1)
- All filtering is client-side — no backend changes required

**Extends:**
- [`client/app.js`](client/app.js) — sort/filter logic added to the existing filter handler
- [`client/index.html`](client/index.html) / [`client/style.css`](client/style.css) — sort dropdown and age filter input in toolbar

---

### Tier 2 — Strategic Value (Implement After Tier 1)

#### 6. Gainsight Integration — Thread Reply Activity Push
**CSM value:** Automatically logs every community thread reply as a Gainsight activity against the matching customer account, eliminating manual logging and ensuring attribution is consistent and complete across the team.

**How it works:**
- When a CSM clicks "Mark as Replied" (Feature #3), Community Advisor simultaneously calls the Gainsight API to log a **"Community Engagement"** Timeline activity
- The activity payload includes: account name (from watchlist match), CSM name, thread URL, product, thread title, thread age at time of reply, and a summary of the AI draft used
- If no watchlist match exists for the thread author, the activity is logged to a **"Community — Unattributed"** holding record in Gainsight for the CSM to manually associate later
- Gainsight API credentials are stored in `config/gainsight.json` (git-ignored; follows the `watsonx.json` credential pattern in [`config/watsonx.json.example`](config/watsonx.json.example))

**Extends:**
- New `server/gainsight.js` module — Gainsight REST API client (Timeline API)
- [`server/index.js`](server/index.js) POST `/api/threads/mark-replied` — triggers Gainsight activity log after storing replied status
- New `config/gainsight.json.example` credential template

---

#### 7. Gainsight Integration — Theme Analytics Signal Push
**CSM value:** Automatically creates Gainsight CTAs and Timeline entries from theme analysis results, so theme signals are tracked to resolution in Gainsight rather than being manually noted and potentially forgotten.

**How it works:**
- When a CSM clicks **"Analyse Themes"** and results are returned, Community Advisor evaluates each theme against the watchlist
- For each theme that contains threads authored by watchlisted accounts, the application automatically:
  - Creates a Gainsight **CTA** of type "Community Signal" against each affected account — including theme label, description, thread count, and thread URLs
  - Sets CTA owner to the CSM who ran the analysis (from localStorage identity in Feature #2)
  - Sets CTA due date to 7 days from today
- For high-frequency themes (configurable threshold, default ≥ 3 threads) affecting any portfolio product — regardless of watchlist match — a **Team Timeline entry** is created in a designated shared Gainsight account (e.g. "IBM Community Signals") to inform the whole team
- The application does not duplicate CTAs: before creating, it checks for an open CTA with the same account + theme label from the last 14 days

**Extends:**
- [`server/gainsight.js`](server/gainsight.js) — add `createCta()` and `createTimelineEntry()` functions
- [`server/index.js`](server/index.js) POST `/api/analyse-themes` — after theme results are returned, call Gainsight push for matched accounts
- [`client/app.js`](client/app.js) — show "Gainsight updated" status indicator after analysis completes

---

#### 8. Trend Dashboard — Theme Over Time (Per Portfolio)
**CSM value:** Allows each CSM to track how themes evolve across their own product portfolio over time — demonstrating IBM responsiveness and surfacing persistent issues before they become escalations.

**How it works:**
- Each theme analysis result is persisted to `data/theme-history.json` with a timestamp and the list of products that were scanned
- A new **"Trends"** tab in the UI displays a chart showing how theme frequency has changed across the last N analysis runs, filtered to the CSM's current portfolio selection
- Themes that are declining confirm issue resolution; themes that are growing flag emerging problems
- Trend data is included in the AI Weekly Digest (Feature #10) for a complete narrative

**Extends:**
- [`server/index.js`](server/index.js) POST `/api/analyse-themes` — persist result with timestamp and product list
- New GET `/api/trends?products=...` endpoint — returns historical theme data filtered by product
- [`client/app.js`](client/app.js) — new `renderTrends()` function and "Trends" tab
- [`client/style.css`](client/style.css) — trend chart styles following `.ca-*` conventions

---

#### 9. Slack / Teams Notification Webhook (Per-Portfolio)
**CSM value:** Each CSM receives an automated alert after their scan completes, without having to keep the application open. Alerts are scoped to their portfolio so each CSM only receives signal relevant to them.

**How it works:**
- Each CSM can configure their own webhook URL in the Accounts settings panel (Feature #1 panel extended with a "Notifications" section)
- After a scan completes for a given set of products, if a webhook is configured for any of those products' owner CSM, Community Advisor POSTs a formatted message
- Message includes: portfolio products scanned, zero-reply thread count, watchlisted account threads (by account name), oldest unanswered thread, and top theme from the last analysis of those products
- A single team webhook can also be configured for cross-portfolio alerts

**Extends:**
- `config/notifications.json` (git-ignored) — per-CSM and team-level webhook URLs
- [`server/index.js`](server/index.js) POST `/api/scan` — call webhook after scan if configured
- New `server/notifier.js` module — formats and POSTs webhook payload

---

#### 10. AI-Generated CSM Digest (Per Portfolio)
**CSM value:** Produces a ready-to-share natural-language summary of community activity for each CSM's portfolio, suitable for pasting into a Gainsight timeline entry, a team channel, or an MBR slide.

**How it works:**
- After a scan + theme analysis, a **"Generate Digest"** button produces a natural-language summary via watsonx.ai, scoped to the products in the current scan
- Example output: *"This week, 9 unanswered threads were found across IBM Verify and NS1 Connect. The dominant theme was authentication configuration (5 threads, including 2 from strategic accounts). One thread from Acme Corp has had no reply for 23 days and requires immediate attention."*
- A **"Copy Digest"** button pastes the summary to clipboard; a **"Log to Gainsight"** button pushes it as a Timeline entry to the Gainsight shared "IBM Community Signals" account

**Extends:**
- [`server/analyser.js`](server/analyser.js) — new `generateDigest(threads, themes, accounts)` function using [`server/watsonx.js`](server/watsonx.js)
- New POST `/api/digest` endpoint in [`server/index.js`](server/index.js)
- [`client/app.js`](client/app.js) — "Generate Digest" button; digest display area; "Log to Gainsight" button
- [`client/style.css`](client/style.css) — digest panel styles

---

### Tier 3 — Advanced Capability (Longer-Term Investment)

#### 11. Sentiment Analysis per Thread
**CSM value:** Automatically surfaces threads where customers are frustrated or escalating, so each CSM can prioritise the most emotionally urgent threads in their portfolio — not just the oldest.

**How it works:**
- After scraping, each thread body is scored for sentiment (frustrated / neutral / positive) using a short watsonx.ai classification call
- High-frustration threads receive a **red sentiment badge** and are sorted above other threads of the same age
- Sentiment is included in the CSV export, Gainsight activity log, and Digest
- Frustration sentiment from a watchlisted account triggers an immediate Gainsight CTA regardless of theme analysis cadence

**Extends:**
- [`server/drafter.js`](server/drafter.js) — new `classifySentiment(body)` function
- [`server/index.js`](server/index.js) — enrich threads post-scan with sentiment scores; trigger immediate Gainsight CTA for frustrated watchlisted threads
- [`client/app.js`](client/app.js) — sentiment badge rendering
- [`client/style.css`](client/style.css) — `.ca-sentiment--frustrated` badge class

---

#### 12. Gainsight Health Score Signal — Community API
**CSM value:** Feeds community engagement data directly into Gainsight's health scorecard, so community silence or a surge of unanswered questions for a specific product automatically degrades the health score of affected customer accounts.

**How it works:**
- A new read-only endpoint GET `/api/health-summary` returns a structured JSON payload per product: thread count, % answered, dominant theme, oldest unanswered thread age, watchlisted account thread count, average sentiment score (if Feature #11 is built)
- Gainsight's Rules Engine or Bulk API polls this endpoint on a scheduled basis
- Health score rule example: watchlisted account author + unanswered thread > 14 days + frustration sentiment = health score degradation signal

**Extends:**
- New GET `/api/health-summary?products=...` endpoint in [`server/index.js`](server/index.js) — aggregates from latest scan + theme data
- Gainsight Rules Engine configuration (outside the application itself)

---

#### 13. Team Leaderboard — Engagement Metrics
**CSM value:** Encourages consistent community engagement across the team by making individual contributions visible. Useful for team management reporting and recognising high performers.

**How it works:**
- Building on the CSM identity established in Feature #2, the application tracks: drafts generated, threads replied to, average response time (thread age at reply), and watchlisted account threads actioned — per CSM
- A **"Team Activity"** tab displays a leaderboard and per-CSM summary, with product-portfolio breakdown
- Data is exportable for management reporting

**Extends:**
- New `server/metrics.js` module — tracks and aggregates per-CSM actions from the replied log
- New GET `/api/metrics` endpoint in [`server/index.js`](server/index.js)
- [`client/app.js`](client/app.js) — "Team Activity" tab and leaderboard rendering
- [`client/style.css`](client/style.css) — leaderboard table styles

---

### Relevant Context for All Extensions
- Extension point for new config/data: [`config/groups.json`](config/groups.json) — all new JSON files follow the same pattern; runtime-writable files go in `data/` (git-ignored)
- Thread object shape (add new fields in `scanGroup()`): [`server/scraper.js`](server/scraper.js)
- Reusable AI client: [`server/watsonx.js`](server/watsonx.js) `generate(prompt, maxTokens, temperature)` — used by any new AI feature
- UI component pattern: [`client/app.js`](client/app.js) `render*()` functions + [`client/style.css`](client/style.css) `.ca-*` CSS classes
- New API routes: [`server/index.js`](server/index.js)

### Status
[x] done

**Implementation notes (branch: `feature/1-named-account-management`):**
- `data/accounts.json` — runtime-writable persistence (git-ignored via `data/`)
- `server/index.js` — `GET/POST/PATCH/DELETE /api/accounts`; `POST /api/scan` accepts `csmName` and filters private entries server-side
- `server/scraper.js` — `matchAccount()` helper; `scanGroup()` enriches threads with `watchlisted`, `accountName`, `accountOwner`, `private` fields
- `server/watsonx.js` — graceful startup when `config/watsonx.json` is absent (stub mode)
- `client/index.html` — "Accounts" header button; slide-in panel with add/edit form and table
- `client/app.js` — CSM identity via `localStorage`; full accounts CRUD panel; `renderThreads()` sorts watchlisted threads first with gold owner badge; filter extended to match `accountName`
- `client/style.css` — `.ca-thread--watchlisted`, `.ca-thread--watchlisted-private`, `.ca-watchlist-badge`, accounts panel and table styles
- `Containerfile` + `.containerignore` — Podman image using system Chromium (`PUPPETEER_SKIP_DOWNLOAD=true`); smoke-tested all 10 API scenarios

---

## Feature Roadmap Summary

| Priority | Feature | Tier | Key Benefit |
|---|---|---|---|
| ⭐ 1 | Named Account Management — UI + Watchlist + Ownership | 1 | Attribution, self-service management, ownership, and privacy control |
| 2 | Per-CSM Portfolio Persistence and Product Ownership | 1 | Saved portfolio, product ownership visibility, and routing for notifications |
| 3 | Thread Reply Tracking | 1 | Team coordination — no duplicate replies across portfolios |
| 4 | Export to CSV | 1 | Gainsight logging & reporting |
| 5 | Thread Age Sort & Filter Controls | 1 | Faster triage for each CSM's portfolio |
| 6 | Gainsight Integration — Thread Reply Push | 2 | Automatic activity logging on reply — closes attribution loop |
| 7 | Gainsight Integration — Theme Analytics Push | 2 | Theme signals automatically create Gainsight CTAs |
| 8 | Trend Dashboard (per portfolio) | 2 | Track theme evolution per product portfolio over time |
| 9 | Slack / Teams Webhook (per portfolio) | 2 | Per-CSM alerts scoped to owned products and accounts |
| 10 | AI Weekly Digest (per portfolio) | 2 | Ready-to-share summary for Gainsight & MBRs |
| 11 | Sentiment Analysis | 3 | Prioritise frustrated customers; trigger immediate CTAs |
| 12 | Gainsight Health Score API | 3 | Community signal feeds health scorecard automatically |
| 13 | Team Leaderboard | 3 | Engagement visibility & management reporting |

**Sub-Tasks 1 and 2 require no new code** — every CSM can act on them today using the existing application. Sub-Task 3 provides the development roadmap, sequenced so that the foundational features (attribution, per-portfolio persistence, Gainsight integration) are built first and every subsequent feature builds on them.
