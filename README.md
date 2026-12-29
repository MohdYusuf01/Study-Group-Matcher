# 📚 StudyMatch — AI-Powered Study Group Matcher

A full-stack MERN application that uses AI to match students into productive study groups, with real-time communication, scheduling, progress tracking, gamification, and AI-powered learning assistance.

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+ 
- [MongoDB](https://www.mongodb.com/) (local or Atlas)

### Setup

1. **Clone and install dependencies:**

```bash
cd "d:\project\ai student"
npm install
```

2. **Configure environment variables:**

```bash
cp server/.env.example server/.env
# Edit server/.env with your values
```

3. **Start development servers:**

```bash
npm run dev
```

This starts both the backend (port 5000) and frontend (port 5173) concurrently.

### Individual Commands

```bash
# Backend only
npm run dev:server

# Frontend only
npm run dev:client

# Production build
npm run build
```

## 🏗️ Architecture

```
├── client/          # React + Vite + Tailwind CSS
│   └── src/
│       ├── api/         # Axios client
│       ├── components/  # Shared UI (layout, common)
│       ├── features/    # Feature modules (auth, dashboard, etc.)
│       ├── store/       # Redux Toolkit
│       └── socket/      # Socket.io client
│
├── server/          # Express.js + Mongoose
│   └── src/
│       ├── config/      # DB, env
│       ├── middleware/  # Auth, error, validation
│       ├── models/      # Mongoose schemas
│       ├── modules/     # Feature modules (auth, etc.)
│       ├── socket/      # Socket.io handlers
│       └── utils/       # Email, token helpers
```

## 🛠️ Tech Stack

| Layer       | Technology                         |
|-------------|------------------------------------|
| Frontend    | React 18, Redux Toolkit, Tailwind  |
| Backend     | Node.js, Express.js                |
| Database    | MongoDB + Mongoose                 |
| Auth        | JWT, Google OAuth                  |
| Real-time   | Socket.io                          |
| AI          | OpenAI API (Phase 6)               |

## 📦 Modules

1. ✅ Authentication & Authorization (JWT, Google OAuth, email verification)
2. 🔜 Student Profile Management
3. 🔜 AI Matching Engine
4. 🔜 Study Group Management
5. 🔜 Real-Time Chat
6. 🔜 Study Session Scheduler
7. 🔜 Virtual Study Room
8. 🔜 Progress Tracking
9. 🔜 Gamification System
10. 🔜 AI Study Tools

## 📄 License

MIT
