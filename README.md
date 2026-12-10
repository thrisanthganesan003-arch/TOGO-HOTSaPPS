# TOGO — Connect. Share. Move Together.

**TOGO** is a self-hosted, 100% offline-capable local Wi-Fi and mobile hotspot social networking web application. Built for students, teams, events, and nearby communities, TOGO lets everyone on the same local network share posts, photos, likes, real-time comments, and live online presence directly from their browsers—without requiring an internet connection or external cloud servers.

---

## Key Features

- **Offline Local Wi-Fi & Hotspot Socializing**: Runs directly on a host computer (`0.0.0.0:3000`) so laptops and mobile phones on the same Wi-Fi or hotspot connect instantly via local IPv4.
- **Real-Time Pulse Feed**: Powered by Socket.IO for live new posts, edits, deletions, like counts, comments, and active online user presence.
- **Local Media Uploads**: Upload JPG, JPEG, PNG, and WEBP images (up to 5 MB) for posts and profile avatars, stored locally on the host in `server/uploads/`.
- **User Profiles & Connections**: Search nearby members, filter online users, follow/unfollow accounts, and customize display names, bios, and avatars.
- **Real-Time Activity Center**: Live notifications for likes, comments, and new followers with unread counters and mark-as-read controls.
- **TOGO Visual Experience**:
  - Custom **TOGO** emblem, typography, and animated splash screen.
  - Deep Red, Vibrant Red, Royal Purple, Dark Purple, and Soft Lavender palette with **Lavender Light** and **Obsidian Purple** themes.
  - Lightweight animated aurora/particle backgrounds, smooth page transitions, and responsive desktop + mobile dock navigation.
- **Private & Secure Local Storage**: SQLite (`better-sqlite3`) persistence, bcrypt password hashing, HTTP-only session cookies, Helmet headers, and rate-limited auth/write endpoints.

---

## Tech Stack

- **Frontend (`client/`)**: React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router 7, Lucide Icons, Socket.IO Client
- **Backend (`server/`)**: Node.js, Express 5, TypeScript, Socket.IO, SQLite (`better-sqlite3`), `bcrypt`, `multer`, `helmet`, `express-rate-limit`

---

## Project Structure

```text
Interconnection-main/
├── package.json              # Root scripts for installing, building, and running
├── database/                 # SQLite database directory (created at runtime)
├── client/                   # React + Vite + Tailwind frontend
│   ├── index.html
│   ├── public/               # App icons, logo SVG, and PWA manifest
│   └── src/
│       ├── components/       # Logo, SplashScreen, AnimatedBackground, AppLayout, PostCard, etc.
│       ├── contexts/         # AuthContext, SocketContext, ThemeContext, ToastContext
│       ├── pages/            # Welcome, Login, Register, Feed, CreatePost, Users, Notifications, Profile, PostDetail, Settings
│       ├── services/         # REST API client
│       ├── styles/           # Global TOGO theme tokens & CSS animations
│       └── utils/            # Formatting & clipboard helpers
└── server/                   # Express + Socket.IO backend
    ├── uploads/              # Locally uploaded images
    └── src/
        ├── config/           # Environment & LAN IPv4 discovery
        ├── controllers/      # Auth, posts, users, notifications handlers
        ├── database/         # SQLite schema & session cleanup
        ├── middleware/       # Auth guard, rate limiting, multer upload, error handling
        ├── routes/           # REST API route definitions
        ├── services/         # Post & notification services
        ├── socket/           # Socket.IO real-time room & presence manager
        └── server.ts         # App entry point
```

---

## Prerequisites

- **Node.js** (v18+ or v20+ recommended)
- **npm**

---

## Getting Started

### 1. Install Dependencies

From the project root (`Interconnection-main/`):

```powershell
npm run install:all
```

### 2. Build Client & Server

```powershell
npm run build
```

### 3. Run in Production Mode (Single Server)

```powershell
npm start
```

Open **`http://localhost:3000`** on the host machine, or use one of the **LAN / Hotspot IPv4 URLs** printed in the terminal (e.g., `http://192.168.x.x:3000`) on mobile phones connected to the same Wi-Fi network.

---

## Development Mode (Hot Reload)

Open two terminals in the project root:

**Terminal 1 — Backend API & Socket.IO (`:3000`):**
```powershell
npm run dev:server
```

**Terminal 2 — Frontend Vite Dev Server (`:5173`):**
```powershell
npm run dev:client
```

Open **`http://localhost:5173`**. Vite automatically proxies `/api`, `/uploads`, and `/socket.io` requests to `http://127.0.0.1:3000`.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run install:all` | Install npm dependencies for both `server` and `client` |
| `npm run dev:server` | Start backend with `tsx watch` on port `3000` |
| `npm run dev:client` | Start Vite frontend dev server on port `5173` |
| `npm run build:client` | Type-check and build the React production bundle into `client/dist/` |
| `npm run build:server` | Compile backend TypeScript into `server/dist/` |
| `npm run build` | Build both client and server |
| `npm start` | Start the compiled production server serving API + frontend on port `3000` |

---

## Environment Configuration

Optional environment variables supported by `server/src/config/env.ts`:

- `PORT` — Server port (defaults to `3000`)
- `DB_PATH` — Custom path for the SQLite database file (defaults to `database/interconnection.db`)

---

## REST API Overview

- **System**
  - `GET /api/health` — Server health check (`{ status: "ok", app: "TOGO" }`)
  - `GET /api/network-info` — Host port and detected local IPv4 addresses
- **Auth (`/api/auth`)**
  - `POST /api/auth/register` — Register a new account
  - `POST /api/auth/login` — Sign in with username or email
  - `POST /api/auth/logout` — End current session
  - `GET /api/auth/me` — Fetch authenticated user
  - `PUT /api/auth/password` — Change password
- **Posts & Comments (`/api/posts`, `/api/comments`)**
  - `GET /api/posts` — Fetch feed posts
  - `POST /api/posts` — Create a post (text and/or `image` upload)
  - `GET /api/posts/:id` — Fetch a single post
  - `PUT /api/posts/:id` — Edit own post
  - `DELETE /api/posts/:id` — Delete own post
  - `POST /api/posts/:id/like` & `DELETE /api/posts/:id/like` — Like or unlike a post
  - `GET /api/posts/:id/comments` & `POST /api/posts/:id/comments` — List or add comments
  - `DELETE /api/comments/:id` — Delete own comment
- **Users (`/api/users`)**
  - `GET /api/users` — List or search members
  - `GET /api/users/online` — List currently online members
  - `PUT /api/users/profile` — Update name, bio, and `profile_image`
  - `GET /api/users/:id` — View member profile and posts
  - `POST /api/users/:id/follow` & `DELETE /api/users/:id/follow` — Follow or unfollow a member
- **Notifications (`/api/notifications`)**
  - `GET /api/notifications` — Fetch notifications and unread count
  - `PUT /api/notifications/read-all` — Mark all notifications as read
  - `PUT /api/notifications/:id/read` — Mark a notification as read

---

## Mobile / LAN Access Troubleshooting

1. Ensure the host laptop and mobile devices are connected to the **same Wi-Fi network or mobile hotspot**.
2. On Windows, allow **Node.js** or inbound TCP port **3000** in **Windows Defender Firewall** on Private networks.
3. Make sure your router or hotspot does **not** have **AP / Client Isolation** enabled (which blocks device-to-device traffic).
