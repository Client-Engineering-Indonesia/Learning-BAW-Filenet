# Loan Applicant — External Web UI

External web application for the BAW Loan Workflow, built with **Next.js 16**, **React 19**, and **Tailwind CSS 4**.

## Prerequisites

- **Node.js** ≥ 18 (recommended: 20+)
- **npm** ≥ 9
- Access to an IBM CP4BA environment with BAW configured (see [Lab 1](../Lab%201%20-%20Infrastructure%20Access/01-Access-Guide.md))

## Getting Started

### 1. Install dependencies

```bash
cd Loan-Applicant
npm install
```

### 2. Configure environment variables

Copy the example env file and fill in your CP4BA credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local` with:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_BAW_BASE_URL` | BAW REST API base URL (e.g. `https://cpd-route/bas/rest/bpm/wle`) |
| `NEXT_PUBLIC_BPD_ID` | Business Process Definition ID from BAW Process Designer |
| `NEXT_PUBLIC_PROCESS_APP_ID` | Process App ID from BAW Process Admin Console |
| `MOCK_USER_APPLICANT` | CP4BA username for Applicant role (e.g. `cpuser0`) |
| `MOCK_PASS_APPLICANT` | Password for Applicant user |
| `MOCK_USER_ANALYST` | CP4BA username for Credit Analyst role (e.g. `cpuser1`) |
| `MOCK_PASS_ANALYST` | Password for Credit Analyst user |
| `MOCK_USER_MANAGER` | CP4BA username for Manager role (e.g. `cpuser2`) |
| `MOCK_PASS_MANAGER` | Password for Manager user |

> **Note:** See [Lab 1 — Access Guide](../Lab%201%20-%20Infrastructure%20Access/01-Access-Guide.md) for how to find these values.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Pages

| Path | Description |
|------|-------------|
| `/` | Landing page |
| `/apply` | Submit a new loan application |
| `/status` | Check application status |
| `/login` | Login page (Applicant / Analyst / Manager) |
| `/dashboard/analyst` | Credit Analyst task dashboard |
| `/dashboard/manager` | Manager approval dashboard |

## Tech Stack

- [Next.js 16](https://nextjs.org) — App Router, API Routes
- [React 19](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com) — utility-first CSS
- [Axios](https://axios-http.com) — HTTP client
- [Lucide React](https://lucide.dev) — icons
