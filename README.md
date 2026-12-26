# 🏏 Krikbuzz Live

A real-time cricket match centre with live scores, ball-by-ball updates, match predictions, leaderboard, fan chat and AI-powered match assistance.

## 🚀 Features

- **Live Scoreboard:** View live runs, wickets, overs and run rate.
- **Real-Time Ball Feed:** Receive ball-by-ball updates through WebSockets.
- **Match Predictions:** Predict the total runs scored in an over.
- **Leaderboard:** View player rankings and prediction points.
- **Fan Chat:** Send and receive messages during a live match.
- **AI Chat Moderation:** Block inappropriate messages and apply rate limiting.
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
- WebSocket (`ws`)
- Socket.IO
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
│   └── .env.example
│
└── README.md