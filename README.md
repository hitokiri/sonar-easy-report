<div align="center">

# Sonar Easy Report

**Local visual reports for SonarQube projects — in the style of SonarQube's "Overview" — with PDF export.**

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-43853d?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](./package.json)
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
- [Direct links](#direct-links)
- [Known limitations](#known-limitations)
- [Security](#security)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [License](#license)

## About

Sonar Easy Report is a small local web app that connects to any SonarQube server and generates clean, self-contained reports of your projects. No plugins, no cloud, no external accounts: everything runs on your machine. A dependency-free Node.js server acts as a read-only proxy, and the browser renders the reports.

## Features

- **Zero dependencies** — just Node.js ≥ 18; there is nothing to install.
- **Read-only by design** — the local proxy only forwards `GET` requests to a whitelist of SonarQube API endpoints; it cannot modify anything.
- **Project overview** — quality gate, ratings, coverage, duplications and hotspots for every project your token can access, with KPIs, search, filters and column sorting.
- **SonarQube-style reports** — quality gate status, *New Code* / *Overall Code* tabs, severity bars, gate conditions, activity chart and analysis history.
- **Historical analyses** — open the report of any past analysis (#1 is the first one) with First / Previous / Next / Current navigation.
- **PDF export** — a single report, several projects (one per page) or the full summary table.

## Quick start

```bash
git clone https://github.com/hitokiri/sonar-easy-report.git
cd sonar-easy-report
npm start        # no install step: zero dependencies
```

Then open **http://localhost:4000**.

Optional: copy `.env.example` to `.env` to preset the SonarQube URL, a default token or the port.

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

The browser print dialog opens: choose **"Save as PDF"**. The PDF includes both views (new code and overall code). When exporting a historical analysis, the file name includes its number, version and date.

## Direct links

- `http://localhost:4000/#/project/<key>[,<key2>]`
- `http://localhost:4000/#/project/<key>/analysis/<analysisId>`

## Known limitations

SonarQube stores the history of the overall metrics and the quality gate result of each analysis, but **not** the *New Code* details of past analyses. For a previous analysis, the *New Code* section shows the values evaluated by that analysis's quality gate (coverage, duplications and ratings) plus the issue variation since the start of the period.

## Security

- The local server (`server.js`) listens only on `127.0.0.1` and works as a **read-only proxy**: it accepts only `GET` requests to a whitelist of SonarQube read endpoints. It cannot modify anything in SonarQube.
- The token is kept in `sessionStorage` (or `localStorage` if you tick *Remember on this machine*) and is only sent to the SonarQube server you specified.
- The token from `.env` is only used with the URL from `.env`; it is never sent to any other URL typed in the interface.

## Project structure

```text
server.js          Dependency-free Node server (127.0.0.1:PORT)
                   ├─ serves /public
                   ├─ /config  → default URL and whether .env carries a token
                   └─ /sonar/api/* → read-only GET proxy to SonarQube (whitelist)
public/index.html  Views: connection, project list, report
public/app.js      Logic: API calls, report, SVG charts, history, PDF
public/styles.css  Screen styles + print styles (@media print, A4)
```

## Documentation

Further development details (architecture, SonarQube endpoints used, data notes, stage-by-stage log) in [docs/DESARROLLO.md](./docs/DESARROLLO.md) — in Spanish.

## License

Free for open / non-commercial use with attribution; commercial or proprietary use requires prior written permission. See [LICENSE.en](./LICENSE.en) (English) or [LICENSE](./LICENSE) (Spanish).