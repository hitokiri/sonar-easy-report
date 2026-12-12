<div align="center">

# Sonar Easy Report

**Local visual reports for SonarQube projects — in the style of SonarQube's "Overview" — with PDF export.**

[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://tauri.app)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-blue?style=flat-square)](#quick-start)
[![Proxy](https://img.shields.io/badge/proxy-read--only-blue?style=flat-square)](#security)
[![Export](https://img.shields.io/badge/export-PDF-critical?style=flat-square)](#pdf-export)
[![License](https://img.shields.io/badge/license-see%20LICENSE-lightgrey?style=flat-square)](#license)

[![English](https://img.shields.io/badge/English-2da44e?style=for-the-badge)](./README.md)
[![Español](https://img.shields.io/badge/Espa%C3%B1ol-6a737d?style=for-the-badge)](./README.es.md)

<img src="./assets/hero.png" alt="Sonar Easy Report — connection screen" width="640">

</div>

---

## Table of contents

- [About](#about)
- [Features](#features)
- [Quick start](#quick-start)
- [Usage](#usage)
- [PDF export](#pdf-export)
- [Known limitations](#known-limitations)
- [Security](#security)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [License](#license)

## About

Sonar Easy Report is a small desktop app (Windows, macOS and Linux) that connects to any SonarQube server and generates clean, self-contained reports of your projects. No plugins, no cloud, no external accounts: everything runs on your machine. A built-in Rust proxy does all the SonarQube talking — no local server, no browser needed.

## Features

- **Desktop app** — installers for Windows, macOS and Linux; no Node.js, no browser, nothing to configure.
- **Read-only by design** — the local proxy only forwards `GET` requests to a whitelist of SonarQube API endpoints; it cannot modify anything.
- **Project overview** — quality gate, ratings, coverage, duplications and hotspots for every project your token can access, with KPIs, search, filters and column sorting.
- **SonarQube-style reports** — quality gate status, *New Code* / *Overall Code* tabs, severity bars, gate conditions, activity chart and analysis history.
- **Historical analyses** — open the report of any past analysis (#1 is the first one) with First / Previous / Next / Current navigation.
- **PDF export** — a single report, several projects (one per page) or the full summary table.
- **Bilingual interface** — English by default with a one-click switch to Spanish (EN/ES button in the top bar); the choice is remembered.
- **Built-in logs console** — the *Logs* button (bottom right) shows what the app is doing, so any problem can be diagnosed.

## Quick start

Download the installer for your platform from [Releases](https://github.com/hitokiri/sonar-easy-report/releases):

| Platform | File |
|---|---|
| Windows (x64) | `sonar-report-<version>-win-x64-setup.exe` |
| macOS (Apple Silicon) | `sonar-report-<version>-macos-arm64.dmg` |
| Linux (x86_64, Ubuntu 24.04+) | `sonar-report-<version>-linux-x86_64.AppImage` |

Optional: copy `.env.example` to `.env` (next to the executable) to preset the SonarQube URL and a default token.

### Run from source (developers)

```bash
git clone https://github.com/hitokiri/sonar-easy-report.git
cd sonar-easy-report
npm install
npm run tauri:dev   # needs the Rust toolchain (and WebView deps on Linux)
```

## Usage

1. Enter the **SonarQube URL** and your **user token** (or define them in `.env`).
2. The app lists **only the projects your token can access**, with quality gate, ratings, coverage, duplications, etc.
3. Click a project to open its report: quality gate, *New Code* / *Overall Code*, gate conditions and activity (chart + analyses).
4. **Previous analyses** — in the report, the *Analysis* selector and the *First / Previous / Next / Current* buttons show the report of any analysis performed (#1 is the first one). You can also click *View report* in the activity list.

## PDF export

| Button | Result |
|---|---|
| **Generate PDF** | Report of the project you are viewing, for the analysis currently selected. |
| **PDF of selected** | Tick several projects and generate a single PDF (one project per page). |
| **Summary PDF** | Table with every project matching the current filters. |

The print dialog opens: choose **"Save as PDF"**. The PDF includes both views (new code and overall code). When exporting a historical analysis, the file name includes its number, version and date.

## Known limitations

SonarQube stores the history of the overall metrics and the quality gate result of each analysis, but **not** the *New Code* details of past analyses. For a previous analysis, the *New Code* section shows the values evaluated by that analysis's quality gate (coverage, duplications and ratings) plus the issue variation since the start of the period.

## Security

- The app itself is a **read-only proxy**: it only issues `GET` requests to a whitelist of SonarQube read endpoints (the Rust command `sonar_request`). It cannot modify anything in SonarQube.
- The token is kept in the app's `sessionStorage` (or `localStorage` if you tick *Remember on this machine*) and is only sent to the SonarQube server you specified.
- The token from `.env` is only used with the URL from `.env`; it is never sent to any other URL typed in the interface.

## Project structure

```text
src-tauri/         Desktop app (Tauri 2, Rust)
  ├─ src/main.rs   → window, commands and startup
  ├─ src/sonar.rs  → read-only GET proxy to SonarQube (whitelist) + .env handling
  └─ src/applog.rs → in-app logs console + app.log file (rotates at 512 KB)
public/index.html  Views: connection, project list, report, logs drawer
public/app.js      Logic: API calls (invoke), report, SVG charts, history, PDF
public/styles.css  Screen styles + print styles (@media print, A4)
```

## Documentation

Further development details (architecture, SonarQube endpoints used, data notes, stage-by-stage log) in [docs/DESARROLLO.md](./docs/DESARROLLO.md) — in Spanish.

## License

Free for open / non-commercial use with attribution; commercial or proprietary use requires prior written permission. See [LICENSE.en](./LICENSE.en) (English) or [LICENSE](./LICENSE) (Spanish).

## Contact

Permission requests and questions: [lastvnm@gmail.com](mailto:lastvnm@gmail.com)