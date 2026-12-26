# Krikbuzz Live – Architecture

## 1. Project Overview

Krikbuzz Live is a real-time cricket match centre with live scores, ball-by-ball updates, predictions, leaderboard, fan chat, and AI-powered features.

## 2. System Architecture

The application follows a client-server architecture.

```text
              React Frontend
                    |
          REST API / WebSocket
                    |
             Node.js + Express
                    |
        -------------------------
        |           |           |
   Authentication  Match     AI Services
        |           |           |
        -------------------------
                    |
                 MongoDB
```

## 3. Technology Stack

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
- JWT Authentication
- WebSocket

### AI Integration
- Groq AI for match commentary and Ask the Match.
- AI-based chat moderation.

## 4. Main Data Models

- Users: Stores user account information.
- Matches: Stores match information and status.
- Balls: Stores ball-by-ball match events.
- Predictions: Stores user predictions.
- Chat Messages: Stores fan chat messages.

## 5. Real-Time Communication

WebSockets are used to deliver live ball updates to connected clients.

The demo match simulator generates ball events at regular intervals. The server broadcasts these events to connected users.

## 6. Authentication and Security

- JWT-based authentication.
- Password hashing.
- Protected API routes.
- Chat moderation and rate limiting.

## 7. AI Features

- AI-generated match commentary.
- Ask the Match question-answering feature.
- AI-powered chat moderation.

## 8. Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 9. Future Improvements

- Support for multiple live matches.
- Improve scalability for more concurrent users.
- Improve real-time performance and reliability.
- Add more detailed cricket statistics.