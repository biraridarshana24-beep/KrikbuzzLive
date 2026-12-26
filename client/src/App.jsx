import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

function App() {
  const [matches, setMatches] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [authMode, setAuthMode] = useState("login");
  const [prediction, setPrediction] = useState("");
  const [predictionMessage, setPredictionMessage] = useState("");

  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);
  const [connection, setConnection] = useState("Connecting...");
  const [error, setError] = useState("");

  // Fan Chat states
  const [chats, setChats] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatMessage, setChatMessage] = useState("");

  const [question, setQuestion] = useState("");
const [answer, setAnswer] = useState("");
const [askLoading, setAskLoading] = useState(false);

  // Leaderboard state
const [leaderboard, setLeaderboard] = useState([]);

  // Handle user login and signup
  async function handleAuth(e) {
    e.preventDefault();

    try {
      const endpoint = authMode === "login" ? "login" : "signup";

      const body =
        authMode === "login"
          ? { email, password }
          : { name, email, password };

      const response = await fetch(`${API}/api/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);

      alert("Login successful!");
    } catch (error) {
      alert(error.message);
    }
  }

  // Submit match prediction
  async function handlePrediction() {
    if (!token) {
      setPredictionMessage("Please login first.");
      return;
    }

    if (!prediction) {
      setPredictionMessage("Select a prediction.");
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/matches/${match.matchId}/predictions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            innings: match.innings,
            over: Math.floor((match.legalBalls || 0) / 6),
            bucket: prediction,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Prediction failed");
      }

      setPredictionMessage("Prediction submitted successfully!");
    } catch (error) {
      setPredictionMessage(error.message);
    }
  }

  // Send Fan Chat Message
const handleChatSubmit = async (e) => {
  e.preventDefault();

  if (!chatText.trim() || !token || !match) return;

  try {
      const matchId = match.matchId || match._id;

      const response = await fetch(
          `${API}/api/matches/${matchId}/chat`,
          {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                  text: chatText.trim()
              })
          }
      );

      const data = await response.json();

      if (!response.ok) {
          setChatMessage(data.message || "Failed to send message");
          return;
      }

      setChats((prev) => {
          const exists = prev.some(
              (chat) => chat._id === data.chat._id
          );

          return exists ? prev : [...prev, data.chat];
      });

      setChatText("");
      setChatMessage("Message sent!");

  } catch (error) {
      setChatMessage("Unable to send message");
  }
};

// Ask AI about the current match
async function handleAskMatch(e) {
  e.preventDefault();

  if (!question.trim() || !match) return;

  setAskLoading(true);
  setAnswer("");

  try {
    const response = await fetch(
      `${API}/api/matches/${match.matchId}/ask`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          question: question.trim()
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to get answer");
    }

    setAnswer(data.answer);
    setQuestion("");
  } catch (error) {
    setAnswer(error.message);
  } finally {
    setAskLoading(false);
  }
}

  // Load matches and refresh scoreboard every 3 seconds
  useEffect(() => {
    async function loadMatches() {
      try {
        const response = await fetch(`${API}/api/matches`);

        if (!response.ok) {
          throw new Error("Matches load झाले नाहीत.");
        }

        const data = await response.json();
        const matchList = data.matches || [];

        setMatches(matchList);

        // Preserve currently selected match
        setMatch((currentMatch) => {
          const selectedId = currentMatch?.matchId || "demo";

          return (
            matchList.find((item) => item.matchId === selectedId) ||
            matchList[0] ||
            null
          );
        });
      } catch (err) {
        setError(err.message);
      }
    }

    loadMatches();

    const interval = setInterval(loadMatches, 3000);

    return () => clearInterval(interval);
  }, []);

  // Connect WebSocket for live balls and AI commentary
  useEffect(() => {
    if (!match) return;

    const matchId = match.matchId || match._id;

    // Load previous Fan Chat messages
fetch(`${API}/api/matches/${matchId}/chat`)


.then((res) => res.json())
.then((data) => {
    setChats(data.chats || []);
})
.catch((error) => {
    console.error("Chat loading error:", error);
});

    if (!matchId) return;

    let socket;
    let cancelled = false;

    // Load Match Leaderboard
fetch(`${API}/api/matches/${matchId}/leaderboard`)
.then((res) => res.json())
.then((data) => {
    setLeaderboard(data.leaderboard || []);
})
.catch((error) => {
    console.error("Leaderboard loading error:", error);
});

    async function startLiveFeed() {
      try {
        // Load previously saved balls
        const response = await fetch(
          `${API}/api/matches/${matchId}/balls?since=0`
        );

        if (!response.ok) {
          throw new Error("Ball feed load झाला नाही.");
        }

        const data = await response.json();

        if (cancelled) return;

        const initialBalls = data.balls || [];

        setBalls(initialBalls);

        // Find latest saved ball sequence
        const lastSeq = initialBalls.reduce(
          (max, ball) => Math.max(max, Number(ball.seq) || 0),
          0
        );

        // Establish WebSocket connection
        socket = new WebSocket(
          `ws://localhost:5000/ws?matchId=${matchId}&since=${lastSeq}`
        );

        socket.onopen = () => {
          setConnection("Live");
        };

        socket.onclose = () => {
          setConnection("Disconnected");
        };

        socket.onerror = () => {
          setConnection("Connection error");
        };

        // Receive live ball and AI commentary events
        socket.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data);

            // Handle new ball event
            if (message.type === "ball") {
              const incomingBall = message.ball || message;

              setBalls((previous) => {
                const exists = previous.some(
                  (ball) =>
                    Number(ball.seq) === Number(incomingBall.seq)
                );

                // Update existing ball or add new ball
                if (exists) {
                  return previous.map((ball) =>
                    Number(ball.seq) === Number(incomingBall.seq)
                      ? { ...ball, ...incomingBall }
                      : ball
                  );
                }

                return [...previous, incomingBall];
              });
            }

            // Handle AI-generated commentary event
            if (message.type === "commentary") {
              setBalls((previous) =>
                previous.map((ball) =>
                  Number(ball.seq) === Number(message.seq)
                    ? {
                        ...ball,
                        commentary: message.commentary,
                      }
                    : ball
                )
              );
            }

            if (message.type === "chat") {
              setChats((prev) => {
                  const newChat = message.chat || message;
          
                  const exists = prev.some(
                      (chat) => chat._id === newChat._id
                  );
          
                  return exists ? prev : [...prev, newChat];
              });
          }
          } catch (error) {
            console.error("WebSocket Message Error:", error);
          }
        };
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      }
    }

    startLiveFeed();

    // Close WebSocket when match changes
    return () => {
      cancelled = true;

      if (socket) {
        socket.close();
      }
    };
  }, [match?.matchId]);

  // Display latest 20 balls
  const latestBalls = [...balls]
    .sort((a, b) => Number(b.seq) - Number(a.seq))
    .slice(0, 20);

  return (
    <main className="dashboard">

      {/* Login and Signup */}
      {!token && (
        <section className="auth-section">
          <h2>{authMode === "login" ? "Login" : "Sign Up"}</h2>

          <form onSubmit={handleAuth}>
            {authMode === "signup" && (
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">
              {authMode === "login" ? "Login" : "Sign Up"}
            </button>
          </form>

          <button
            type="button"
            onClick={() =>
              setAuthMode(authMode === "login" ? "signup" : "login")
            }
          >
            {authMode === "login"
              ? "Create Account"
              : "Already have an account? Login"}
          </button>
        </section>
      )}

      {/* Application Header */}
      <header className="topbar">
        <h1>🏏 Krikbuzz Live</h1>
        <span>● {connection}</span>
      </header>

      {/* Welcome Section */}
      <section className="welcome">
        <h2>Live Cricket Centre</h2>
        <p>Every ball. Every moment. Live.</p>
      </section>

      {/* Display errors */}
      {error && <p className="error">{error}</p>}

      {/* Match Selection */}
      <section className="match-section">
        <h2>Matches</h2>

        {matches.map((item) => (
          <button
            key={item._id || item.matchId}
            onClick={() => setMatch(item)}
            className="match-button"
          >
            {item.team1 || "INDIA"} vs {item.team2 || "AUSTRALIA"}
          </button>
        ))}
      </section>

      {/* Live Scoreboard */}
      <section className="score-card">
        <p>CURRENT MATCH</p>

        <h2>
          {match?.team1 || "INDIA"} vs {match?.team2 || "AUSTRALIA"}
        </h2>

        <div className="score">
          {match?.runs ?? 0}/{match?.wickets ?? 0}
        </div>

        <p>
          Overs: {Math.floor((match?.legalBalls || 0) / 6)}.
          {(match?.legalBalls || 0) % 6}
        </p>

        <p>
          Run Rate: {match?.scoreboard?.runRate ?? match?.runRate ?? 0}
        </p>
      </section>

      {/* Match Prediction */}
      <section className="prediction-section">
        <h2>Match Prediction</h2>

        <p>Predict total runs in this over:</p>

        <select
          value={prediction}
          onChange={(e) => setPrediction(e.target.value)}
        >
          <option value="">Select Runs</option>
          <option value="0-5">0–5 Runs</option>
          <option value="6-10">6–10 Runs</option>
          <option value="11+">11+ Runs</option>
        </select>

        <button
          onClick={handlePrediction}
          disabled={!token || !match}
        >
          Submit Prediction
        </button>

        <p>{predictionMessage}</p>
      </section>

      {/* Leaderboard */}
<section className="leaderboard-section">
    <h2>🏆 Match Leaderboard</h2>

    {leaderboard.length === 0 ? (
        <p>No leaderboard data yet.</p>
    ) : (
        <div>
            {leaderboard.map((player, index) => (
                <div key={index} className="leaderboard-item">
                    <strong>#{index + 1} {player.name}</strong>
                    <span>{player.totalPoints} Points</span>
                </div>
            ))}
        </div>
    )}
</section>

      {/* Fan Chat */}
<section className="chat-section">
    <h2>Fan Chat</h2>

    <div className="chat-messages">
        {chats.length === 0 ? (
            <p>No messages yet. Start the conversation!</p>
        ) : (
            chats.map((chat) => (
                <div key={chat._id} className="chat-message">
                    <strong>{chat.name}:</strong>
                    <span> {chat.text}</span>
                </div>
            ))
        )}
    </div>

    <form onSubmit={handleChatSubmit}>
        <input
            type="text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Write a message..."
            maxLength={300}
            disabled={!token}
        />

        <button type="submit" disabled={!token || !chatText.trim()}>
            Send
        </button>
    </form>

    {!token && <p>Please login to send messages.</p>}
    {chatMessage && <p>{chatMessage}</p>}
</section>

{/* Ask the Match */}
<section className="ask-section">
  <h2>Ask the Match</h2>

  <form onSubmit={handleAskMatch}>
    <input
      type="text"
      value={question}
      onChange={(e) => setQuestion(e.target.value)}
      placeholder="Ask about the current match..."
      maxLength={500}
    />

    <button
      type="submit"
      disabled={askLoading || !question.trim() || !match}
    >
      {askLoading ? "Asking..." : "Ask"}
    </button>
  </form>

  {answer && <p>{answer}</p>}
</section>

      {/* Ball-by-Ball Feed and AI Commentary */}
      <section className="feed-section">
        <h2>Ball-by-Ball Commentary</h2>

        {latestBalls.length === 0 && (
          <p>Waiting for deliveries...</p>
        )}

        {latestBalls.map((ball) => (
          <article className="ball-card" key={ball.seq}>
            <strong>Ball #{ball.seq}</strong>

            <span>{ball.totalRuns ?? 0} Runs</span>

            <p>
              {ball.commentary || "Waiting for AI commentary..."}
            </p>

            {ball.wicket && <strong>WICKET!</strong>}
          </article>
        ))}
      </section>

    </main>
  );
}

export default App;
