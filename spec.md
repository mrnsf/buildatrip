# TripLink — Link‑First Trip Planner (Product Spec, Rev 2)

## 1) Vision

Turn messy travel links (Google Flights, Airbnb, Expedia, Booking, train/bus tickets, etc.) into a clean, living trip plan: structured itinerary, prices, exact map of your journey, local transit guidance, and plug‑in “addons” for Things To Do, last‑mile options, and safety/convenience scores.

**North Star**: Paste links → TripLink parses with AI/ML assistance → shows a map & timeline you could travel with the same day.

---

## 2) Goals & Non‑Goals

**Goals**

* One‑paste capture: ingest a URL and auto‑extract dates, times, locations, prices, and relevant metadata.
* Unified map: show flights, trains, stays, and activities on one map with timelines and day views.
* Transit proximity: quantify “X minutes / X stations to city center or POIs,” including last‑mile options.
* “Things to do” addons: integrate activity feeds by city/day; save picks into itinerary.
* Portable: export as shareable link and PDF.
* Robust parsing: use domain‑specific extractors plus ML/AI classifiers to handle unknown structures.

**Non‑Goals (MVP)**

* Live price watching / alerts (v2).
* Booking transactions inside TripLink (v3).
* Deep social features (comments, group cost splitting) beyond simple sharing (v2+).

---

## 3) Target Users & Jobs To Be Done

**Personas**

1. **Link‑Dropper**: already has tabs and links; needs auto‑organization and a map.
2. **Planner**: wants day‑by‑day clarity, transit confidence, and quick exports.
3. **Group Organizer**: needs one source of truth that others can view and lightly edit.

**Top JTBDs**

* “When I paste a travel link, I want TripLink to pull the useful stuff so I don’t retype details.”
* “When I look at my trip, I want a map + timeline that makes logistics obvious.”
* “Before booking, I want to sanity‑check access: distance/time to transit and airport.”

---

## 4) MVP Feature Set

1. **App Shell & Auth**: secure login, trip creation, link inbox. All data tied to user.
2. **Link Inbox**: paste any URL; auto‑classify as Flight, Stay, Transport, Activity, or Note.
3. **Domain Parsers**: Google Flights, Airbnb, Booking.com, Expedia, Trainline, Amtrak, AllTrails, Google Maps Place links.
4. **AI/ML Parser**: fallback for unknown domains. Uses LLMs or ML models to detect fields (dates, locations, prices) from raw page text/markup.
5. **Normalize & Store**: structured objects in Postgres (via Supabase), exposed to client.
6. **Trip Map**: Mapbox/Leaflet map with flights/trains routes, stays/POIs.
7. **Timeline**: day view and trip overview.
8. **Transit Proximity**: compute for Seoul, Tokyo, Osaka (initial GTFS cities).
9. **Things To Do**: activity feeds from OpenTripMap/Wikidata; quick‑add to itinerary.
10. **Exports**: Share link + PDF day pack.

---

## 5) Tech Stack & Storage

* **Frontend**: Next.js, React, Tailwind, Mapbox GL JS.
* **Backend**: Supabase (Postgres + RLS), Node/TypeScript parsers.
* **Parsing Worker**: Dockerized service for extractors and ML fallback.
* **Local Dev**: All services run locally with Docker Compose (Supabase self‑hosted + parser + app shell).
* **Open Source Only**: no closed SaaS dependencies; rely on open APIs, GTFS, OpenTripMap, etc.

---

## 6) Data Flow

1. User pastes link → `POST /links:ingest`.
2. Save raw link record → enqueue parsing.
3. Parser tries domain‑specific extractor.
4. If no match, send to ML/AI parser to detect schema.
5. Normalize data, geocode, compute transit proximity.
6. Attach to trip → update map + timeline.

---

## 7) Transit Proximity & Last‑Mile

* **Cities supported (v1)**: Seoul, Tokyo, Osaka.
* Compute walking time to nearest station and hops to city center using GTFS.
* Include last‑mile options (bike share, scooters, rideshare) where open data exists.

---

## 8) AI/ML Parser Approach

* **Step 1**: Check for structured data (schema.org, OpenGraph, JSON‑LD).
* **Step 2**: If not found, run ML model (NER/LLM) to detect entities: times, places, costs.
* **Step 3**: Validate with heuristics (ISO date parse, currency regex, lat/lng plausibility).
* **Step 4**: Ask user to confirm low‑confidence parses.

---

## 9) Exports

* **PDF**: day‑by‑day plan, summary, QR link.
* **Share link**: read‑only web version.

---

## 10) Rollout Priorities

1. App shell + authentication + trip creation (Week 1–2).
2. Core parsers (Google Flights, Airbnb, Booking, Expedia) (Week 3–4).
3. ML fallback parser baseline (Week 5).
4. Map + timeline + PDF/share export (Week 6–7).
5. Transit proximity for Seoul, Tokyo, Osaka (Week 8).

---

## 11) Open Questions

1. Should ML parsing run locally (on Docker) or via hosted open‑source models (e.g., Hugging Face Inference)?
2. Do we prioritize email ingest or browser extension early, or save for v1.5?
3. Should trips always sync to Supabase DB, or allow fully offline/local‑only trips with later sync?
4. How strict should we be about supporting non‑English link content (Japanese, Korean)?
5. What’s the preferred PDF format: compact one‑pager vs. detailed multi‑page itinerary?
6. For transit proximity, do we hard‑code supported cities or allow user‑supplied GTFS feeds?

---

## 12) Data Sources & Free APIs (KR/JP/US) — Implementation Notes

### A) OpenTripMap (POIs / Things to do)

* Endpoints we’ll use: `/{lang}/places/autosuggest`, `/{lang}/places/radius`, `/{lang}/places/bbox`, and detail via `/{lang}/places/xid/{xid}`.
* Behavior: language fallback to English when localized fields are missing.
* App plan: per‑trip `things_to_do_provider = 'opentripmap'`; rate‑limit guard; cache POI results by bbox+filters.
* UI: autosuggest input + map chips for Kinds (museums, viewpoints, architecture, etc.); drag to timeline.

### B) Transit — KR/JP focus

* Sources: operator GTFS feeds (via official portals where available), plus discovery through Transitland v2 / Mobility Database. Stage coverage clearly (exact vs estimated metrics).
* Compute: `walk_minutes`, `station_hops` to a trip‑configurable center hub (Tokyo Station / Shinjuku / user‑set).
* Routing: local OSS (OSRM/Valhalla) for distance matrices; optionally test MOTIS/Transitous for journey planning during prototyping (respect usage policy; set identifying headers).

### C) US Example (511 SF Bay)

* Use 511.org tokens only in local/dev examples; do not ship tokens client‑side. Good for parser QA and transit tooling validation.

### D) Map Provider Toggle (per trip)

* `map_provider`: `maptiler` | `openmaptiles` (OSS). Styles: Streets / Outdoor / Topo / Satellite (or nearest equivalents in OSS tiles). Saved per trip.

## 13) Key & Token Protection Playbook

* **Never** commit real secrets; commit `.env.example` only.
* Browser only gets the **anon** key; keep `service_role` server‑only.
* Rotate and restrict any token that was ever pasted in chat or logs.
* For Transitous, set a descriptive `User-Agent` / `X-Client-Identification` header and contact channel if load grows.
* Map tokens: use referrer/domain‑restricted tokens. Separate web token (public) and server token (if proxying).
* Compose: keep secrets in Docker secrets/volumes; bind into API/worker containers only.

## 14) Minimal Key Checklist (MVP)

* OpenTripMap API key.
* KR/JP transit: per‑operator feeds (catalogued via Transitland / Mobility Database); keys only where required.
* Optional: MapTiler restricted token (if not using self‑hosted tiles yet).
* Local‑only OSS services (MapLibre, Nominatim/Pelias, OSRM/Valhalla) need **no third‑party keys**.

## 15) Acceptance Criteria add‑ons

* Paste link with typo domain (e.g., experdia): UX shows correction suggestion and health status before save.
* OpenTripMap autosuggest returns localized names where available; fallback to English.
* Per‑trip map style persists and reflects on map & PDF export.
* Transit proximity displays a **data provenance** tooltip (exact/estimated + last computed date).
