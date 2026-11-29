# AuraClean AI v3.0 — Urban Winter Smog Defense & Sustainable Living Co-Pilot

[![PromptWars Challenge 06](https://img.shields.io/badge/Hack2Skill-PromptWars%20Challenge%2006-teal.svg)](https://hack2skill.com)
[![CI Pipeline](https://github.com/aman1245678/auraclean-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/aman1245678/auraclean-ai/actions)
[![Live Demo](https://img.shields.io/badge/Live%20App-GitHub%20Pages-cyan.svg)](https://aman1245678.github.io/auraclean-ai/)
[![Security: Strict CSP](https://img.shields.io/badge/Security-Strict%20CSP%20No%20Unsafe%20Eval-emerald.svg)](index.html)
[![Zero External CDNs](https://img.shields.io/badge/Efficiency-Zero%20CDN%20%2B%20Offline%20SW-brightgreen.svg)](sw.js)
[![Tests: 21/21 Passing](https://img.shields.io/badge/Tests-21%2F21%20Passing-brightgreen.svg)](tests/aqiEngine.test.mjs)

> **AuraClean AI** is a zero-dependency, offline-capable GenAI web application that helps Indian families and communities navigate severe winter smog and urban air pollution. It delivers tailored low-emission daily routines, budget-matched indoor air quality hacks, community clean-air action tools, and an interactive **Direct Choice Impact Simulator** explaining the exact health and carbon impact of every lifestyle switch.

---

## Key Features (100% Aligned with Challenge 06)

1. **Location & Lifestyle Tailoring:**
   - Covers 6 major Indian winter-smog cities (Delhi-NCR, Patna, Lucknow, Kolkata, Mumbai, Bengaluru) plus a live **Custom Local Sensor AQI Override**.
   - Personalizes advice across **Household Vulnerabilities** (Toddlers/Kids, Elderly 60+, Asthma/COPD) and **Lifestyle Profile** (Two-Wheeler vs Car vs Metro/WFH, Biomass vs LPG vs Electric Heat, Zero-Cost vs DIY ₹1,500 vs Commercial Purifier).
2. **24-Hour Thermal Inversion SVG Chart & GRAP Compliance:**
   - Visualizes hourly thermal inversion spikes versus the afternoon **Safe Outdoor Window** (peak solar dispersion), with automatic **GRAP Stage I–IV** advisories.
3. **Interactive Direct Choice Impact Simulator:**
   - Toggle sustainable choices (Afternoon Walk Shift, Metro/EV Bus Switch, DIY Corsi-Rosenthal MERV-13 Fan Filter, Electric Radiant Heating, Society School Carpool) to see live **PM2.5 reduction %**, **weekly cigarettes avoided** (Berkeley Earth 22 µg/m³ formula), **daily CO2 saved**, and plain-language scientific explanations.
4. **Community Clean-Air Action Hub:**
   - Generates ready-to-share WhatsApp/SMS broadcasts for Resident Welfare Associations (RWAs), neighborhood school carpool clusters, and nearby HEPA-filtered public shelters.
5. **Real Google Gemini 2.0 Flash Co-Pilot + Contextual Offline Fallback:**
   - Supports live Google Gemini API calls (with optional session-memory-only API key and `AbortController` timeout) and falls back seamlessly to a deterministic context-aware engine when offline.

---

## Modular Architecture

```text
urban_air_assistant/
├── index.html                  # Semantic HTML5, strict CSP, zero inline JS/CSS
├── sw.js                       # Cache-first Service Worker for offline resilience
├── src/
│   ├── css/styles.css          # Zero-CDN responsive CSS + prefers-reduced-motion
│   └── js/
│       ├── data.js             # Immutable (Object.freeze) city & choice datasets
│       ├── aqiEngine.js        # Pure, memoized atmospheric & impact algorithms
│       ├── geminiClient.js     # Gemini 2.0 Flash REST client + offline fallback
│       ├── ui.js               # Safe DocumentFragment/textContent DOM renderer
│       └── app.js              # Controller with debouncing & localStorage state
├── tests/
│   └── aqiEngine.test.mjs      # Native Node.js ES module unit tests
├── test_air_assistant.py       # Python algorithmic, security & a11y audit suite
└── .github/workflows/ci.yml    # Automated Python + Node.js CI pipeline
```

---

## Engineering Benchmarks

| Dimension | Implementation |
|---|---|
| **Code Quality** | Modular ES6 architecture, JSDoc annotations, zero inline event handlers, zero native `alert()`, event delegation. |
| **Security** | Strict `Content-Security-Policy` with **zero `unsafe-inline` and zero `unsafe-eval`**, zero `.innerHTML` usage (100% `textContent` / DOM API), memory-only optional API key. |
| **Efficiency** | Zero external CDN waterfalls, `Map` memoization for AQI/impact calculations, debounced inputs, `DocumentFragment` batch updates, offline Service Worker (`sw.js`). |
| **Testing** | 21 automated tests across Python (`test_air_assistant.py`) and Node.js (`tests/aqiEngine.test.mjs`), executed on every push via GitHub Actions CI. |
| **Accessibility** | WCAG AAA contrast, skip-to-main-content link, semantic landmarks (`banner`, `main`, `contentinfo`), `aria-live="polite"`, `:focus-visible`, and `prefers-reduced-motion`. |

---

## Running Tests Locally

```bash
# Python algorithmic + static security/a11y audit suite
python test_air_assistant.py -v

# Native Node.js ES module unit tests (zero npm dependencies)
node --test tests/aqiEngine.test.mjs
```

---

## Live Links
- **Live Deployed App:** [https://aman1245678.github.io/auraclean-ai/](https://aman1245678.github.io/auraclean-ai/)
- **GitHub Repository:** [https://github.com/aman1245678/auraclean-ai](https://github.com/aman1245678/auraclean-ai)
