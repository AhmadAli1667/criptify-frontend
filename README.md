# Secure Share — Frontend

React + Vite interface for Secure Share. Black and orange glass theme.
Backend: [secure-share-backend](https://github.com/AhmadAli1667/secure-share-backend)

## Pages

| Page | What it does |
|---|---|
| Files | Upload (encrypted on the server), list all files, owners download and view audit |
| My requests | Status, escalation, live countdown, get token and download (shows hash and signature check) |
| Approvals | Approve or deny requests routed to you (owner first, higher tiers after 24h) |
| Broadcasts | Guidelines from tier 2+ |
| Admin | Change user tiers, run escalation now, full audit log (tier 3) |

## Folders

```
src/
  App.jsx       login check + page switch
  lib/          supabase (login), api (backend calls), useLoad, format
  components/   Sidebar, Login, ServerStatus, FileRow, UploadForm, RequestAccess,
                AuditTable, Countdown, StatusBadge, PageHeader
  pages/        Files, Requests, Inbox, Broadcasts, Admin
  styles.css    theme
```

## Setup

1. Copy `.env.example` to `.env` and fill it in. Use the Supabase **anon** key and the backend URL.
2. `npm install`
3. `npm run dev`, then open http://localhost:5173

## Deploy (Vercel)

Import this repo. Vercel detects Vite. Add the three `VITE_` env values, with `VITE_API_URL` set to the Render URL.
Opening the site pings the backend and wakes it. The dot at the bottom-left turns green when the server is online.
