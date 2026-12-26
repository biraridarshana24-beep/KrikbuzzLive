# 🏏 Krikbuzz Live

Krikbuzz Live is a real-time cricket match centre that provides live scores, ball-by-ball updates, match predictions, leaderboard, fan chat, and AI-powered match assistance in one platform.

## 🚀 Features

- **Live Scoreboard:** View live runs, wickets, overs, and run rate.
- **Real-Time Ball Feed:** Receive ball-by-ball updates using WebSockets.
- **Match Predictions:** Predict the total runs scored in an over.
- **Leaderboard:** View player rankings and prediction points.
- **Fan Chat:** Send and receive messages during a live match.
- **AI Chat Moderation:** Detect inappropriate messages and apply rate limiting.
- **Ask the Match:** Ask questions about the ongoing match using AI.
- **Authentication:** User registration and login using JWT authentication.
- **Persistent Data:** Store users, matches, balls, predictions, and chat messages in MongoDB.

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
- JWT Authentication
- Groq AI

## 🌐 Live Demo

- **Frontend:** https://krikbuzz-live-two-zeta.vercel.app
- **Backend:** https://krikbuzzlive-api.onrender.com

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
├── ARCHITECTURE.md
└── README.md
```

## ⚙️ Local Setup Instructions

### Prerequisites

- Node.js
- MongoDB Atlas account or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/biraridarshana24-beep/KrikbuzzLive.git
```

```bash
cd KrikbuzzLive
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
GROQ_API_KEY=your_groq_api_key
ENABLE_AI_COMMENTARY=true
```

Add your own valid credentials. Never upload your actual `.env` file or API keys to GitHub.

Start the backend:

```bash
node server.js
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🧪 Testing the Application

- Register a new account using the signup page.
- Log in using your registered credentials.
- Open the live match to view the scoreboard.
- Check the real-time ball feed.
- Submit match predictions.
- View the leaderboard.
- Test fan chat and message moderation.
- Use Ask the Match to ask questions about the ongoing match.

**Test Account:** No shared demo credentials are provided. Evaluators can create their own account using the signup feature.

## 🤖 AI Integration and Usage

Krikbuzz Live includes AI-powered functionality for match assistance and chat moderation.

- AI is integrated for match-related questions.
- AI-powered commentary is supported.
- Chat moderation helps prevent inappropriate messages.
- AI assistance was also used during development for learning, debugging, and implementation support.

## 📊 Feature Status

| Feature | Status |
|---|---|
| User Signup and Login | Implemented |
| Live Scoreboard | Implemented |
| Real-Time Ball Feed | Implemented |
| Match Predictions | Implemented |
| Leaderboard | Implemented |
| Fan Chat | Implemented |
| AI Chat Moderation | Implemented |
| Ask the Match | Implemented |
| MongoDB Persistence | Implemented |
| Mobile Responsive UI | Implemented |

## 🏗️ Architecture

For the system architecture, application workflow, database models, and technical decisions, see [ARCHITECTURE.md](ARCHITECTURE.md).

## 🔮 Future Improvements

- Support for multiple live matches.
- Improve scalability for more concurrent users.
- Enhance real-time performance.
- Improve AI-powered cricket insights.
- Add more prediction features.

## 👩‍💻 Author

**Krikbuzz Live**  
Built as part of the India AI Open – Round 2 Full Stack Developer challenge.