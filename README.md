# 🏏 Krikbuzz Live

A real-time cricket match centre with live scores, ball-by-ball updates, match predictions, leaderboard, fan chat and AI-powered match assistance.

## 🚀 Features

- **Live Scoreboard:** View live runs, wickets, overs and run rate.
- **Real-Time Ball Feed:** Receive ball-by-ball updates through WebSockets.
- **Match Predictions:** Predict the total runs scored in an over.
- **Leaderboard:** View player rankings and prediction points.
- **Fan Chat:** Send and receive messages during a live match.
- **Ask the Match:** Ask questions about the current match using AI.
- **Authentication:** User signup and login using JWT.
- **Persistent Data:** Store users, matches, balls, predictions and chat messages in MongoDB.

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON WebSocket
- JWT Authentication
- Gemini API

## 📁 Project Structure

```text
KrikbuzzLive/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── websocket/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- MongoDB
- npm

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd KrikbuzzLive
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
ENABLE_AI_COMMENTARY=false
```

Add your actual environment variable values locally. Never upload API keys or secrets to GitHub.

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Login |
| GET | /api/matches | Get available matches |
| GET | /api/matches/:id/balls | Get ball history |
| POST | /api/matches/:id/predictions | Submit prediction |
| GET | /api/matches/:id/leaderboard | Get leaderboard |
| GET | /api/matches/:id/chat | Get chat messages |
| POST | /api/matches/:id/chat | Send chat message |
| POST | /api/matches/:id/ask | Ask AI about the match |

## 🔴 WebSocket

WebSocket endpoint:

```text
ws://localhost:5000/ws?matchId=demo&since=0
```

The live feed provides ball updates and supports sequence-based replay.

## 🏏 Demo Match

The application uses a continuously running demo cricket match with:

- India vs Australia
- Live scoreboard updates
- Ball-by-ball simulation
- Prediction and leaderboard functionality

## 🔐 Environment Variables

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | JWT authentication secret |
| GEMINI_API_KEY | Gemini API key |
| ENABLE_AI_COMMENTARY | Enable or disable AI commentary |

## 👩‍💻 Developer

Developed as part of the AccioJob India AI Open project.

**Project:** Krikbuzz Live  
**Category:** Full Stack Development