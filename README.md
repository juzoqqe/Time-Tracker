# README.md

## Time Tracker

A full-stack web application for tracking working time across projects and tasks.
Built as a test assignment for an AI Web Developer position.

## Live Demo

https://time-tracker-w9yx.vercel.app/

## Repository

https://github.com/juzoqqe/Time-Tracker

---

## Features

### Core Time Tracking

* Start / Stop timer
* Always visible active timer
* Task name input with autocomplete from previous tasks
* Project / client selection from dropdown

### Task Management

* Today's time entries list
* Edit task name and assigned project
* Manually adjust tracked time
* Delete entries
* Group entries by project with total tracked time

### Project Management

* Separate projects page
* Create new projects
* Edit existing projects
* Assign custom color to each project

### Reports

* View reports by:

  * Day
  * Week
  * Month
* CSV export

---

## Tech Stack

### Frontend

* Next.js 16
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js Server Components / API routes

### Database

* PostgreSQL
* Prisma ORM
* Supabase (hosted database)

### Deployment

* Vercel

---

## Architecture

The project follows a clean and maintainable structure:

* UI components (presentation layer)
* Business logic / hooks / services
* API interaction layer
* ORM / database layer

Main entities:

* Project
* TimeEntry
* TaskName

---

## Local Setup

### 1. Clone repository

```bash
git clone https://github.com/juzoqqe/Time-Tracker.git
cd Time-Tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create environment file

```env
DATABASE_URL=your_postgresql_url
DIRECT_URL=your_direct_postgresql_url
```

### 4. Push database schema

```bash
npx prisma db push
```

### 5. Start development server

```bash
npm run dev
```

---

## Production Notes

The application uses Supabase PostgreSQL in production and is deployed on Vercel.

---

## AI-assisted Development

This project was created using AI development tools as requested in the assignment.
AI was used for scaffolding, debugging, architecture suggestions, deployment troubleshooting, and documentation.

---

## Author

GitHub: https://github.com/juzoqqe
