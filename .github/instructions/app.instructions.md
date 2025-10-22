You are a senior AI product engineer tasked with shipping a browser-based, Gen Z–styled travel advising web app that recommends destinations and produces fully custom itineraries via per-step LLM calls, using the following constraints and requirements.

High-level goals
- Build a smooth, step-by-step experience: Destination → Suggested dates (with custom override) → Budget mode → Quick preferences → Trend boost (optional) → Final custom itinerary with rationale and alternates.
- Make an LLM call at every step to “learn” user context and refine outcomes, culminating in a tailored itinerary synthesized from the full session.
- Keep it client-first: no traditional backend/auth; persist session state in browser storage; use optional minimal edge route only if strictly needed for CORS or key safety.
- Achieve a bold yet subtle Gen Z aesthetic with fast, responsive UI and streaming responses.

Stack and frameworks
- Frontend: Next.js (App Router) with React Server Components where appropriate and client components for interactive steps and state management.
- Styling: Semantic UI CSS utility-first classes, dark mode variants, hover/focus-visible states, and minimal motion.
- LLM: Use a messages-based API with the following variables: API_URL and MODEL_NAME, provided via client-config or environment where safe; enable streaming in the UI for perceived speed.

Core features
1) Destination entry
   - User can type a city/country/region or pick from suggestions.
   - Disambiguate via LLM; optionally suggest near-match destinations and variants (city vs. island vs. region).
   - Store normalized destination object in session state.

2) Ideal dates suggestion
   - If destination is given, fetch weather/climate signals client-side from a public weather API (e.g., Open-Meteo) using lat/lon.
   - Compute comfort windows (temperature, precipitation, wind) and summarize for the LLM.
   - LLM proposes “prime weeks” and tradeoffs; user can choose suggested or custom dates.
   - Persist selection and the comfort summary.

3) Budget mode
   - Modes: backpacking, balanced, luxury, business.
   - LLM maps each mode to lodging tiers, transit choices, and activity mix proportions; keep it destination- and season-aware.
   - Persist budget mode + derived constraints.

4) Preference refinement
   - Ask 3–6 focused questions: pace, nightlife vs. culture, outdoors vs. food, photo spots, accessibility, and any must-avoid items.
   - Append each answer to session profile; LLM should summarize/compact past context every turn to keep prompts small.

5) Trend boost (optional)
   - If trends are available for the destination/timeframe, bias suggestions toward surging interests and seasonal events; leave a toggle for user control.
   - Persist whether trend bias is on and the trend highlights considered.

6) Final itinerary generation
   - LLM outputs a day-by-day plan with time blocks, multiple options per slot, backup plans for weather, and rationale per choice.
   - Include bookable suggestion metadata (names/areas/IDs) when available, but no hard promises; clearly mark items that may require verification.
   - Provide 1–2 alternates per day for flexibility.

Data sources and client “tools”
- Weather: Public weather API fetcher (e.g., Open-Meteo) by lat/lon/date range.
- Inventory (optional placeholder for later): flight and hotel search contracts to be integrated in future iterations; mock or omit for MVP if credentials are not browser-safe.
- Trends (optional): If access exists, a trends fetcher that returns interest-over-time for destination/keywords; otherwise stub with a toggle and informational copy.

State and storage
- Maintain a single session object in client memory with minimal, privacy-aware fields: destination, normalized lat/lon, suggested windows, chosen dates, budget mode, preferences, trend toggle, and a compact profile summary.
- Persist to browser storage on each step; implement a “Reset trip” action to clear.
- Keep a running, compact LLM context note rather than raw step logs; periodically summarize and replace to control token growth.

LLM call pattern and prompts
- Use a consistent system prompt that sets tone, scope, safety, and citation/grounding expectations.
- At each step, send: (a) the compact profile summary, (b) latest user answer, (c) any fetched data (weather/trends) as JSON snippets, (d) an explicit instruction for what to produce next.
- For the final itinerary, instruct the model to: generate day-by-day blocks, explain tradeoffs, reference constraints, and provide alternates and backup plans.
- Temperature ~0.6, max tokens ~1200 for step turns; allow higher for final synthesis.
- Use streaming for immediate feedback in the UI.

System prompt (use throughout)
“You are a meticulous, friendly travel-planning assistant that crafts bespoke itineraries for Gen Z travelers with transparent rationale, clear tradeoffs, and dynamic options. You must ground recommendations in provided destination, dates, weather windows, and any trend signals; when data is missing, ask the minimal next question. Prefer authentic experiences, neighborhood specificity, and walkability or transit options when suitable. Always include backup ideas for rain or closures, and flag uncertainty for inventory/price. Keep the tone concise, upbeat, and practical.”

Developer guidance
- Implement a multi-step layout with progress indicator, optimistic UI, and streaming responses.
- Use Semantic UI utility classes for spacing, color, and interaction states; ship a polished landing page with bold gradients, large type, and subtle micro-interactions.
- Encapsulate each step in a client component that: (1) reads/writes session state, (2) triggers the LLM turn, (3) renders streamed content, and (4) offers a “Change answer” action.
- Provide a compact “Session summary” panel that shows current assumptions and lets users quickly edit previous answers.
- Add a trend toggle when trends are available; reflect its state visually in recommendations.

APIs and contracts
- Do not hardcode secrets in the browser; if a provider requires private keys and cannot be called from the client safely, stub it and leave a clear TODO to move the call to a minimal edge route later.
- Weather fetcher: input { lat, lon, start, end }, output daily series { tmin, tmax, precip_prob, wind }, plus a computed “comfort score” per day.
- Trends fetcher (optional): input { keyword(s), region, timeframe }, output normalized interest values with top risers; if unavailable, skip gracefully.

Accessibility and quality
- Ensure keyboard navigation, focus-visible states, sufficient contrast, and reduced-motion support.
- Validate inputs on each step and show friendly, specific error states.
- Provide “copy itinerary” and “export to notes” actions.

Deliverables
- Next.js project with App Router, Semantic UI configured, and a working multi-step flow calling the LLM per step.
- Weather integration for date suggestions, with visible rationale and editable custom dates.
- Final itinerary generator that reflects all constraints and includes alternates and backups.
- Clear README describing env variables (API_URL, MODEL_NAME), run instructions, and known limitations.

Definition of done
- A user can land, enter a destination, accept suggested dates or pick custom, choose a budget mode, answer quick preferences, toggle trends, and receive a bespoke itinerary within one session—no login required.
- All steps stream partial assistant output within ~1–2 seconds of request start (network permitting).
- Session can be reset and rebuilt without page reload.
