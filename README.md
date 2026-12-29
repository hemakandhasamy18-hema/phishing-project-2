# Phishing Awareness and Detection Platform

A full-stack cybersecurity web application built with **React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB (Mongoose)**, and **JWT Authentication**.

## Features

- **User Authentication**: Registration, login, bcrypt password hashing, JWT-protected routes, role-based Admin access.
- **Suspicious URL Checker**: Safe static analysis (never visits or fetches submitted URLs) with risk score (0–100), risk levels (`Low`, `Medium`, `High`), indicator explanations, and persistent scan history.
- **Phishing Email Lab**:
  - Legitimate and phishing email examples with highlighted indicators.
  - Interactive phishing email simulation.
  - Live email-pattern checker API.
- **Awareness Quiz**: Multiple-choice questions, 5-minute countdown timer, instant scoring, correct answers, and detailed explanations.
- **Results Dashboard**: Quiz accuracy stats, URL risk distribution, recent quiz history, and recent URL scans.
- **Leaderboard**: User rankings based on best quiz score, average score, and completion time.
- **Safety Tips**: Actionable phishing prevention guidelines.
- **Admin Dashboard**: Manage quiz questions and email examples.
- **Dark / Light Mode & Responsive Design**: Cybersecurity dark navy/blue/cyan theme with light mode toggle.

## Local Setup Commands (VS Code Terminal)

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and a strong JWT_SECRET
npm run seed
npm run dev
```

### 2. Frontend Setup
Open a new terminal tab:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

### 3. Default Seeded Admin Account
- **Email**: `admin@phishguard.local`
- **Password**: `Admin@12345` *(Change immediately in production!)*

## Deployment (Render + MongoDB Atlas)

1. Create a **MongoDB Atlas** cluster and copy the connection string into `MONGO_URI`.
2. Push this project to a GitHub repository.
3. On **Render**, use the included `render.yaml` Blueprint (or create a Web Service for `server` and a Static Site for `client`).
4. Set environment variables:
   - Backend: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL)
   - Frontend: `VITE_API_URL` (your deployed backend URL + `/api`)
