# Learning BAW & FileNet — Loan Application Workshop

A hands-on workshop for building a **Loan Application System** using IBM Business Automation Workflow (BAW) integrated with IBM FileNet Content Manager, running on IBM Cloud Pak for Business Automation (CP4BA).

## What You Will Build

A complete loan approval workflow with:
- **Applicant** submits loan data and uploads documents (KTP & Salary Slip)
- **System** automatically scores risk via Debt Service Ratio (DSR) calculation
- **Credit Analyst** reviews application, documents, and risk data — can approve or reject
- **Manager** performs final approval/rejection
- **External Web UI** (Next.js) that communicates with BAW via REST API

## Architecture

```
┌─────────────────┐       REST API       ┌─────────────────────────────────────┐
│   Next.js App   │ ◄──────────────────► │          IBM BAW (CP4BA)           │
│  (Loan-Applicant)│                     │                                     │
│                 │                      │  ┌─────────┐  ┌────────┐  ┌──────┐ │
│  • Apply Page   │                      │  │ Submit  │→│ System │→│Analyst│ │
│  • Status Page  │                      │  │  App    │  │ Score  │  │Review │ │
│  • Analyst Dash │                      │  └─────────┘  └────────┘  └──┬───┘ │
│  • Manager Dash │                      │                              │      │
└─────────────────┘                      │                         ┌────▼────┐ │
                                         │                         │ Manager │ │
                                         │                         │Approval │ │
                                         │                         └─────────┘ │
                                         │           ┌──────────┐              │
                                         │           │  FileNet │              │
                                         │           │  (ECM)   │              │
                                         └───────────┴──────────┴──────────────┘
```

## Repository Structure

```
Learning-BAW-Filenet/
├── Lab 1 - Infrastructure Access/     # Environment setup & access
│   └── 01-Access-Guide.md
├── Lab 2 - BAW-FileNet-Workflow/      # BAW process development
│   └── 02-Guide-Backend-Logic.md
├── Lab 3 - External UI Configuration/ # API integration & external web app
│   └── 03-External-UI-Config.md
├── Lab 4 - Troubleshooting Log/       # Common issues & solutions
│   └── 04-Known-Issues.md
├── Assets/                            # All screenshots & resources
│   ├── Lab-1/                         #   Step 1–7 screenshots
│   ├── Lab-2/                         #   Step 8–84 screenshots
│   ├── Lab-3/                         #   Step 85–122 screenshots
│   └── Files/                         #   Postman collection & TWX export
├── Loan-Applicant/                    # Next.js external UI application
└── README.md                          # This file
```

## Labs Overview

| Lab | Title | Topics |
|-----|-------|--------|
| **[Lab 1](Lab%201%20-%20Infrastructure%20Access/01-Access-Guide.md)** | Infrastructure Access | Reserve CP4BA environment, access OpenShift, find URLs & credentials |
| **[Lab 2](Lab%202%20-%20BAW-FileNet-Workflow/02-Guide-Backend-Logic.md)** | BAW & FileNet Workflow | Build the loan process, Business Objects, FileNet integration, Coach UIs, risk scoring |
| **[Lab 3](Lab%203%20-%20External%20UI%20Configuration/03-External-UI-Config.md)** | External UI Configuration | API submission path, Postman testing, Next.js web application |
| **[Lab 4](Lab%204%20-%20Troubleshooting%20Log/04-Known-Issues.md)** | Troubleshooting | ECM connectivity, null variables, upload sync, BPD ID issues |

## Quick Start — External Web App

```bash
cd Loan-Applicant
cp .env.example .env.local   # Edit with your CP4BA credentials
npm install
npm run dev                  # Open http://localhost:3000
```

## Technologies

- **IBM CP4BA** — Cloud Pak for Business Automation
- **IBM BAW** — Business Automation Workflow
- **IBM FileNet** — Content Management (ECM)
- **Next.js 16** — React framework for the external UI
- **Tailwind CSS 4** — Utility-first CSS framework
- **OpenShift** — Container platform for CP4BA deployment
