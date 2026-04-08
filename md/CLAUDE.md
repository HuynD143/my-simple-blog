# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A full-stack monorepo blog application with a Node.js/Express backend and a React frontend. Both are independent npm projects in their respective directories.

## Commands

### Backend (`/backend`)
```bash
npm start    # Start server on port 8080
```

### Frontend (`/frontend`)
```bash
npm start    # Start dev server on port 3000
npm run build  # Production build
```

Both must run simultaneously for the app to work. The frontend proxies API calls to `http://localhost:8080` (configured in [frontend/src/config.js](frontend/src/config.js)).

## Architecture

### Backend
- Entry point: [backend/server.js](backend/server.js) — Express app with CORS, all routes defined inline
- Data: In-memory arrays in [backend/data/blogPosts.js](backend/data/blogPosts.js) and [backend/data/user.js](backend/data/user.js) — no database, data resets on restart
- Auth: Hardcoded credentials checked in `POST /api/login`; no JWT or session persistence

### Frontend
- Entry point: [frontend/src/App.js](frontend/src/App.js) — React Router setup with routes and `ProtectedRoute` wrapper
- Pages: [frontend/src/pages/](frontend/src/pages/) — one component per route
- Shared components: [frontend/src/components/](frontend/src/components/) — `AppLayout` (nav/shell) and `ProtectedRoute` (auth guard)
- API base URL: [frontend/src/config.js](frontend/src/config.js) — change this to point to a different backend

### Auth Flow
Login via `POST /api/login` → backend returns user data → frontend stores auth state locally → `ProtectedRoute` gates pages like NewPost and Profile.
