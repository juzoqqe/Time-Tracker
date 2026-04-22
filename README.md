# README.md

## Time Tracker

Production-ready full-stack web application for tracking working time across projects and tasks.

Built as a technical assessment for an AI Web Developer role with focus on clean architecture, maintainable codebase, database integration, and deployment readiness.

## Live Demo

https://time-tracker-w9yx.vercel.app/

## Source Code

https://github.com/juzoqqe/Time-Tracker

---

## Overview

Time Tracker helps users organize daily work sessions, assign time to projects, manage tasks, and generate reports.

The application is designed with scalability in mind and uses a modern React / Next.js stack with PostgreSQL persistence.

---

## Core Features

### Time Tracking

* Start / Stop timer for active work session
* Always visible active timer
* Task name input with autocomplete from previous entries
* Project / client selection
* Automatic duration calculation

### Daily Entries Management

* View today's tracked sessions
* Edit task names
* Reassign entries to another project
* Manual time correction
* Delete records
* Group records by project with total tracked time

### Project Management

* Dedicated projects page
* Create new projects
* Update existing projects
* Custom project colors for visual identification

### Reports

* Filter by day / week / month
* Aggregated tracked time insights
* CSV export support

---

## Tech Stack

### Frontend

* Next.js 16
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js server-side features / routes

### Data Layer

* Prisma ORM
* PostgreSQL
* Supabase

### Deployment

* Vercel

---

## Architecture

The project follows separation of concerns and modular structure.

### Presentation Layer

Reusable UI components and pages.

### Logic Layer

State handling, timer behavior, user interactions.

### Data Layer

Prisma models and database access.

### Main Domain Entities

* Project
* TimeEntry
* TaskName

---

## Local Development

### 1. Clone repository

```bash id="m0q3tn"
git clone https://github.com/juzoqqe/Time-Tracker.git
cd Time-Tracker
```

### 2. Install dependencies

```bash id="e4r8wa"
npm install
```

### 3. Configure environment variables

Create `.env` file:

```env id="n6v2pk"
DATABASE_URL=your_postgresql_connection_url
DIRECT_URL=your_direct_connection_url
```

### 4. Sync database schema

```bash id="r7m5ly"
npx prisma db push
```

### 5. Run development server

```bash id="z2p9ke"
npm run dev
```

---

## Production Notes

The production version is deployed on Vercel and connected to Supabase PostgreSQL.

---

## Key Focus Areas

* Clean project structure
* Practical business logic
* Database reliability
* Production deployment
* Maintainable codebase
* Fast modern UI

---

## Author

GitHub: https://github.com/juzoqqe
