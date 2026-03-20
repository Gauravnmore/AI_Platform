<div align="center">

# ✦ SmartGenesis AI Platform

### AI-Powered Website Generator, Logo Creator & ICP Discovery Agent

![Version](https://img.shields.io/badge/Version-1.0.0-5c6bff?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-MERN-00d4aa?style=for-the-badge)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4.1-412991?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-ff4d6d?style=for-the-badge)

*Generate professional websites, logos, and discover your ideal customers — all in one platform.*

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [API Endpoints](#api-endpoints)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Deployment](#deployment)

---

## Overview

**SmartGenesis AI Platform** is a full-stack MERN application that combines three powerful AI tools into one seamless dashboard:

- **Website Generator** — Enter your business details and AI generates a complete, professional HTML website with industry-relevant images and an auto-embedded logo in the navbar.
- **Logo Generator** — Create industry-specific SVG logos with custom colors and styles. Download as SVG or PNG instantly.
- **ICP Discovery Agent** — A conversational AI chatbot that collects 8 criteria to build your Ideal Customer Profile, then discovers 8 matching companies with match scores.

All features are protected behind JWT authentication with support for Email/Password and Google OAuth 2.0 login. The platform supports Dark Mode and Light Mode with persistent theme preference.

---

## Features

### 🔐 Authentication
- Email & Password Register / Login
- Google OAuth 2.0 (One Tap Sign-In)
- JWT Token-based route protection
- Persistent sessions via localStorage
- Secure password hashing with bcryptjs
- Show/Hide password toggle on login form

### 🌐 Website Generator
- AI-generated complete HTML websites using OpenAI GPT-4.1
- Auto-generates and embeds SVG logo directly in the website navbar
- Industry-relevant images fetched automatically from Pexels API
- Light and Dark theme support for generated websites
- Live iframe preview inside the dashboard
- Copy code to clipboard
- Download as HTML file
- Secondary color picker for logo customization

### 🎨 Logo Generator
- Industry-specific SVG icons (12 industries supported)
- 4 style options — Minimal, Modern, Bold, Playful
- Dual color picker — Primary + Secondary colors
- Light and Dark background preview side by side
- Download as SVG (vector — infinitely scalable)
- Download as PNG (image format)

### 🎯 ICP Discovery Agent
- Conversational AI chatbot (8-step interview)
- Collects: Industry, Company Size, Geography, Funding Stage, Hiring Intent, AI Relevance, Tech Stack, Pain Points
- Displays structured ICP profile card after completion
- Discovers 8 matching companies with Match Score percentage
- ICP profiles saved to user's MongoDB document
- Reset and restart interview anytime

### 🎨 UI / UX
- Dark Mode 🌙 and Light Mode ☀️
- Theme toggle available on both Login page and Navbar
- Theme preference saved in localStorage — persists on refresh
- Fully responsive design — works on all screen sizes
- Smooth fade-up animations
- SmartGenesis branding with company name in Navbar

---

## Tech Stack

### Backend
| Package | Version | Purpose |
|---------|---------|---------|
| Node.js | v18+ | Runtime environment |
| Express.js | ^4.18.2 | Web framework |
| Mongoose | ^8.0.3 | MongoDB ODM |
| jsonwebtoken | ^9.0.2 | JWT authentication |
| bcryptjs | ^2.4.3 | Password hashing |
| google-auth-library | ^9.4.1 | Google OAuth 2.0 |
| openai | ^4.24.1 | AI text generation |
| express-rate-limit | ^7.1.5 | API rate limiting |
| cors | ^2.8.5 | Cross-origin requests |
| dotenv | ^16.3.1 | Environment variables |

### Frontend
| Package | Version | Purpose |
|---------|---------|---------|
| React | ^18.2.0 | UI framework |
| React Router DOM | ^6.21.0 | Client-side routing |
| Axios | ^1.6.2 | HTTP client |
| React Hot Toast | ^2.4.1 | Toast notifications |

### External APIs
| API | Purpose | Cost |
|-----|---------|------|
| OpenAI GPT-4.1-nano | Website HTML generation, ICP chatbot | Paid (per token) |
| Pexels API | Industry-relevant images for websites | Free |
| Google GSI SDK | Google OAuth 2.0 authentication | Free |

---

## Project Structure

```
AI_Platform/
│
├── package.json                          ← Root scripts (dev, install-all)
│
├── server/                               ← Backend (Node.js + Express)
│   ├── .env                              ← Environment variables (never commit)
│   ├── package.json                      ← Server dependencies
│   ├── server.js                         ← Express app entry point
│   │
│   ├── config/
│   │   └── db.js                         ← MongoDB connection
│   │
│   ├── models/
│   │   └── User.js                       ← User schema + auth methods
│   │
│   ├── middleware/
│   │   └── authMiddleware.js             ← JWT protect() middleware
│   │
│   ├── controllers/
│   │   ├── authController.js             ← register, login, googleLogin, getMe
│   │   ├── websiteController.js          ← AI website + auto logo generation
│   │   ├── logoController.js             ← SVG logo generation
│   │   └── chatbotController.js          ← ICP chat + company discovery
│   │
│   └── routes/
│       ├── auth.js                       ← /api/auth/*
│       ├── website.js                    ← /api/website/*
│       ├── logo.js                       ← /api/logo/*
│       └── chatbot.js                    ← /api/chatbot/*
│
└── client/                               ← Frontend (React)
    ├── .env                              ← React environment variables
    ├── package.json                      ← Client dependencies
    │
    ├── public/
    │   └── index.html                    ← Google GSI SDK script tag
    │
    └── src/
        ├── index.js                      ← ReactDOM entry point
        ├── App.js                        ← Router + Providers + Toaster
        │
        ├── context/
        │   ├── AuthContext.js            ← Global auth state (login, logout)
        │   └── ThemeContext.js           ← Dark/Light theme state
        │
        ├── styles/
        │   └── global.css               ← CSS variables + animations
        │
        ├── components/
        │   ├── Login.jsx + Login.css     ← Auth page (email + Google)
        │   ├── Navbar.jsx + Navbar.css   ← Navigation + theme toggle
        │   ├── Generator.jsx + .css      ← Website generator UI
        │   ├── LogoGenerator.jsx + .css  ← Standalone logo generator
        │   └── Chatbot.jsx + .css        ← ICP discovery agent
        │
        └── pages/
            ├── Dashboard.jsx             ← Protected main layout
            └── Dashboard.css
```

---

## Prerequisites

Ensure the following are installed before setup:

| Tool | Minimum Version | Download |
|------|----------------|----------|
| Node.js | v18.0.0 | https://nodejs.org |
| MongoDB | v6.0.0 | https://www.mongodb.com/try/download/community |
| Git | Latest | https://git-scm.com |

---

## Installation & Setup

### Step 1 — Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AI_Platform.git
cd AI_Platform
```

Or extract the downloaded ZIP and open the folder.

### Step 2 — Install All Dependencies

Run from the **root folder** — installs root, server, and client dependencies:

```bash
npm run install-all
```

### Step 3 — Configure Environment Variables

`.env.example` files are already included in the project — copy and rename them:
```bash
# Server
cp server/.env.example server/.env
# Client
cp client/.env.example client/.env
```
Then fill in your API keys in each file.

### Step 4 — Obtain API Keys

**OpenAI API Key**
1. Visit → https://platform.openai.com/api-keys
2. Click **"Create new secret key"**
3. Copy and add to `server/.env`

**Google OAuth Client ID**
1. Visit → https://console.cloud.google.com
2. Select or create a project
3. Go to **APIs & Services → Credentials**
4. Click **"Create Credentials" → "OAuth 2.0 Client ID"**
5. Application type: **Web application**
6. Authorized JavaScript origins: `http://localhost:3000`
7. Copy the Client ID → paste into both `.env` files

**Pexels API Key** *(Free)*
1. Visit → https://www.pexels.com/api/
2. Sign up for a free account
3. Copy your API key → add to `server/.env`

### Step 5 — Start MongoDB

```bash
# Check if already running
netstat -ano | grep 27017
# Expected: TCP 127.0.0.1:27017 LISTENING ✅

# If not running:
net start MongoDB          # Windows
brew services start mongodb-community  # macOS
sudo systemctl start mongod            # Linux
```

---

## Running the Project

From the **root folder:**

```bash
npm run dev
```

| Service | URL |
|---------|-----|
| 🟢 Backend (Express) | http://localhost:5000 |
| 🟢 Frontend (React) | http://localhost:3000 |
| 🔍 Health Check | http://localhost:5000/api/health |

Open your browser and navigate to **http://localhost:3000**

---

## API Endpoints

### Base URL
```
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/auth/register` | ❌ | Register with email & password |
| `POST` | `/auth/login` | ❌ | Login with email & password |
| `POST` | `/auth/google` | ❌ | Login with Google OAuth |
| `GET` | `/auth/me` | ✅ | Get current authenticated user |

### Website Generator

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/website/generate` | ✅ | Generate AI website with auto-embedded logo |

### Logo Generator

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/logo/generate` | ✅ | Generate SVG logo |

### ICP Chatbot

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/chatbot/chat` | ✅ | Send ICP discovery chat message |
| `POST` | `/chatbot/discover` | ✅ | Discover matching companies from ICP |

### Utility

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/health` | ❌ | Server health check |

---

## Scripts

Run from the **root folder:**

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server + client simultaneously |
| `npm run server` | Start backend only |
| `npm run client` | Start React frontend only |
| `npm run install-all` | Install all dependencies |
| `npm run build` | Build React app for production |

---

## Troubleshooting

**MongoDB not connecting**
```bash
netstat -ano | grep 27017
# No output → start MongoDB: net start MongoDB
```

**Google login showing double button**
- Remove the fallback `<button>` in `Login.jsx` — keep only `<div id="google-signin-btn" />`

**Images not loading in generated website**
- Check `PEXELS_API_KEY` is correctly set in `server/.env`
- Test key at: `https://api.pexels.com/v1/search?query=technology`

**CORS error in browser**
- Verify `CLIENT_URL=http://localhost:3000` in `server/.env`
- Restart the server after any `.env` change

**OpenAI error / empty website**
- Check API key billing at: https://platform.openai.com/usage
- Ensure model `gpt-4.1-nano` is accessible on your account

**`npm run install-all` fails**
```bash
# Install manually
cd server && npm install
cd ../client && npm install
```

---

## Deployment

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| **Vercel** | React frontend hosting | ✅ Unlimited |
| **Railway** | Express backend hosting | ✅ $5/month credit |
| **MongoDB Atlas** | Cloud database | ✅ 512MB |

**Quick Deployment Steps:**
1. Push code to GitHub (ensure `.env` files are in `.gitignore`)
2. Create MongoDB Atlas cluster → copy connection string
3. Deploy backend on Railway → add all `server/.env` variables
4. Deploy frontend on Vercel → set `REACT_APP_API_URL` to Railway URL
5. Update `CLIENT_URL` in Railway ENV to match Vercel domain
6. Update Google Console Authorized Origins with production URLs

---

<div align="center">
  <p>Built with ❤️ by <strong>SmartGenesis</strong></p>
  <p>✦ AI Platform v1.0.0 — Website Generator · Logo Creator · ICP Discovery Agent</p>
</div>
