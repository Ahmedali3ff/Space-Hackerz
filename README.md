<p align="center">
  <img src="docs/banner.svg" alt="Space Hackerz — ASTRA mission control" width="100%"/>
</p>

<p align="center">
  <a href="https://github.com/Ahmedali3ff/Space-Hackerz/actions/workflows/browser-smoke.yml"><img alt="Browser checks" src="https://github.com/Ahmedali3ff/Space-Hackerz/actions/workflows/browser-smoke.yml/badge.svg?branch=main"/></a>
  <img alt="Tests" src="https://img.shields.io/badge/tests-446%20passing-22e5dd"/>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6"/>
  <img alt="React" src="https://img.shields.io/badge/React-18-61dafb"/>
  <img alt="Deployed on Vercel" src="https://img.shields.io/badge/deployed-Vercel-000000"/>
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-7de7f2"/>
</p>

# 🚀 Space Hackerz

**ASTRA** is a mission-control game. You command a crew on the **Moon 🌕** and **Mars 🔴**, keep them alive by managing **oxygen 🫁, water 💧, food 🥗 and energy ⚡**, and solve real science puzzles along the way.

## 📸 Screenshots

Captured from the current `main` build, played through the normal flow.

| Home | Campaign |
|---|---|
| ![Home screen](docs/screenshot-home.png) | ![Campaign map](docs/screenshot-campaign.png) |

![Mission 1 on the Moon: restore power to the habitat](docs/screenshot-mission.png)

## ✨ What's inside

| | Feature | What it does |
|---|---|---|
| 🎯 | **20-mission campaign** | Five chapters, twenty missions, every one winnable for three stars |
| 🧑‍🚀 | **20 ranks** | From *Space Cadet* to *ASTRA Legend* |
| 🤖 | **Astro-AI command centre** | Mission analysis, error detection, resource forecasts and what-if scenarios |
| 🧠 | **Personalised learning** | Tracks your repeated mistakes and gives practice questions with explanations |
| 📚 | **Lumi, the science guide** | Answers from NASA, USGS and JAXA reference data, with source links |
| 📝 | **Automatic debrief** | After each mission: what went wrong, why, and the better choice |
| 📱 | **Works on phones** | Checked in CI on a 390 px phone and a 1280 px desktop |

## 🛰️ How it works

```mermaid
flowchart LR
  P[Player] -->|actions| G[Game engine]
  G -->|state each day| A[Astro-AI analysis]
  G -->|decision log| D[Debrief and learning]
  A --> UI[Astro-AI command centre]
  D --> UI
  R[NASA / USGS / JAXA data] --> L[Lumi guide]
  L --> UI
  G -->|mission results| API[(Vercel API + Turso)]
```

- **The engine is the source of truth.** Faults, resource levels and decisions come from the simulation. Astro-AI explains them; it never changes them.
- **Forecasts need real history.** A run-out date is only shown when a resource is actually falling.
- **Rewards are calculated on the server.** The client reports the mission and stars; the XP is worked out by the API.

## 🧪 Quality

- ✅ **446 unit tests** covering game rules, mission design, forecasts, debrief logic and the API.
- ✅ **Browser checks in CI**: every main page is opened in Chromium and must show no JavaScript errors.
- ✅ **Layout and accessibility checks** on phone and desktop: no horizontal scrolling, no critical accessibility issues. Screenshots are saved to every run.
- ✅ **SonarCloud** code-quality gate on every change.

## 🛠️ Tech stack

React 18 · TypeScript · Vite · Tailwind · Zustand · Express · Turso (libSQL) · Playwright · Vitest · SonarCloud · Vercel

## ▶️ Run it locally

```bash
pnpm install
pnpm dev          # the game, on http://localhost:5173
pnpm dev:full     # the game plus the API, on port 3001
pnpm test         # unit tests
```

Copy `.env.example` to `.env` to configure the API. Set `AUTH_SECRET` to a long random string in production.

> 🔐 Any variable starting with `VITE_` is bundled into the browser. Keep secrets such as `AI_API_KEY` on the server only.

## 🌌 Data and sources

- Life-support and energy reference values come from NASA technical documents (NTRS, OCHMO briefs, ISS reports), USGS and JAXA. Every value in the app links to its source.
- Simulation values are ASTRA's own teaching model. They are labelled as such and are not presented as official NASA figures.

## 📄 License

MIT. See [LICENSE](LICENSE).
