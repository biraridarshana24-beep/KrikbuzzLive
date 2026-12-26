import { useEffect, useState } from "react";
import "./App.css";

const API = "https://krikbuzzlive-api.onrender.com";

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

  // Toast Notification
  const [toast, setToast] = useState({
    message: "",
    type: "success",
  });

  // Fan Chat states
  const [chats, setChats] = useState([]);
  const [chatText, setChatText] = useState("");
  const [chatMessage, setChatMessage] = useState("");

  // Ask the Match states
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [askLoading, setAskLoading] = useState(false);

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState([]);

  // Auto-hide Toast
  useEffect(() => {
    if (!toast.message) return;

    const timer = setTimeout(() => {
      setToast({
        message: "",
        type: "success",
      });
    }, 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Login and Signup
  async function handleAuth(e) {
    e.preventDefault();

    try {
      const currentMode = authMode;

      const endpoint =
        currentMode === "login" ? "login" : "signup";

      const body =
        currentMode === "login"
          ? { email, password }
          : { name, email, password };

      const response = await fetch(
        `${API}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Authentication failed"
        );
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);

      setToast({
        message:
          currentMode === "login"
            ? "🏏 Welcome back! Get ready for live cricket action."
            : "🎉 Welcome to Krikbuzz Live! Your account has been created successfully.",
        type: "success",
      });

      setEmail("");
      setPassword("");
      setName("");
    } catch (error) {
      setToast({
        message: error.message,
        type: "error",
      });
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");

    setToken("");
    setAuthMode("login");
    setEmail("");
    setPassword("");
    setName("");

    setToast({
      message:
        "👋 You have been logged out successfully. See you again!",
      type: "success",
    });
  }

  // Match Prediction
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
            over: Math.floor(
              (match.legalBalls || 0) / 6
            ),
            bucket: prediction,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Prediction failed"
        );
      }

      setPredictionMessage(
        "Prediction submitted successfully!"
      );
    } catch (error) {
      setPredictionMessage(error.message);
    }
  }

  // Fan Chat
  async function handleChatSubmit(e) {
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
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            text: chatText.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setChatMessage(
          data.message || "Failed to send message"
        );
        return;
      }

      setChats((prev) => {
        const exists = prev.some(
          (chat) => chat._id === data.chat._id
        );

        return exists
          ? prev
          : [...prev, data.chat];
      });

      setChatText("");
      setChatMessage("Message sent!");
    } catch (error) {
      setChatMessage("Unable to send message");
    }
  }

  // Ask the Match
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
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to get answer"
        );
      }

      setAnswer(data.answer);
      setQuestion("");
    } catch (error) {
      setAnswer(error.message);
    } finally {
      setAskLoading(false);
    }
  }

  // Load Matches and refresh scoreboard
  useEffect(() => {
    async function loadMatches() {
      try {
        const response = await fetch(
          `${API}/api/matches`
        );

        if (!response.ok) {
          throw new Error("Matches load झाले नाहीत.");
        }

        const data = await response.json();
        const matchList = data.matches || [];

        setMatches(matchList);

        setMatch((currentMatch) => {
          const selectedId =
            currentMatch?.matchId || "demo";

          return (
            matchList.find(
              (item) => item.matchId === selectedId
            ) ||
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

  // WebSocket, Chat, Leaderboard and Live Ball Feed
  useEffect(() => {
    if (!match) return;

    const matchId = match.matchId || match._id;

    if (!matchId) return;

    let socket;
    let cancelled = false;
    let reconnectTimer;
    let lastSeq = 0;

    // Load previous Chat messages
    fetch(`${API}/api/matches/${matchId}/chat`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setChats(data.chats || []);
        }
      })
      .catch((error) => {
        console.error("Chat loading error:", error);
      });

    // Load Leaderboard
    async function loadLeaderboard() {
      try {
        const response = await fetch(
          `${API}/api/matches/${matchId}/leaderboard`
        );

        const data = await response.json();

        if (!cancelled) {
          setLeaderboard(data.leaderboard || []);
        }
      } catch (error) {
        console.error(
          "Leaderboard loading error:",
          error
        );
      }
    }

    loadLeaderboard();

    const leaderboardInterval = setInterval(
      loadLeaderboard,
      3000
    );

    // Handle WebSocket messages
    function handleSocketMessage(event) {
      try {
        const message = JSON.parse(event.data);

        // New Ball
        if (message.type === "ball") {
          const incomingBall = message;

          lastSeq = Math.max(
            lastSeq,
            Number(incomingBall.seq) || 0
          );

          setBalls((previous) => {
            const exists = previous.some(
              (ball) =>
                Number(ball.seq) ===
                Number(incomingBall.seq)
            );

            if (exists) {
              return previous.map((ball) =>
                Number(ball.seq) ===
                Number(incomingBall.seq)
                  ? { ...ball, ...incomingBall }
                  : ball
              );
            }

            return [...previous, incomingBall];
          });
        }

        // AI Commentary
        if (message.type === "commentary") {
          setBalls((previous) =>
            previous.map((ball) =>
              Number(ball.seq) ===
              Number(message.seq)
                ? {
                    ...ball,
                    commentary: message.commentary,
                  }
                : ball
            )
          );
        }

        // Fan Chat
        if (message.type === "chat") {
          setChats((previous) => {
            const newChat =
              message.chat || message;

            const exists = previous.some(
              (chat) => chat._id === newChat._id
            );

            return exists
              ? previous
              : [...previous, newChat];
          });
        }
      } catch (error) {
        console.error(
          "WebSocket Message Error:",
          error
        );
      }
    }

    // Connect WebSocket with automatic reconnection
    function connectSocket() {
      if (cancelled) return;

      console.log(
        "Connecting WebSocket from sequence:",
        lastSeq
      );

      socket = new WebSocket(
        `wss://krikbuzzlive-api.onrender.com/ws?matchId=${matchId}&since=${lastSeq}`
      );

      socket.onopen = () => {
        if (!cancelled) {
          console.log("WebSocket Connected");
          setConnection("Live");
        }
      };

      socket.onmessage = handleSocketMessage;

      socket.onclose = () => {
        if (cancelled) return;

        console.log("WebSocket Disconnected");
        setConnection("Disconnected");

        reconnectTimer = setTimeout(() => {
          if (!cancelled) {
            console.log(
              "Attempting WebSocket Reconnection..."
            );
            connectSocket();
          }
        }, 2000);
      };

      socket.onerror = (error) => {
        console.error("WebSocket Error:", error);
        setConnection("Connection error");
      };
    }

    // Load previously saved balls before connecting
    async function startLiveFeed() {
      try {
        const response = await fetch(
          `${API}/api/matches/${matchId}/balls?since=0`
        );

        if (!response.ok) {
          throw new Error(
            "Ball feed load झाला नाही."
          );
        }

        const data = await response.json();

        if (cancelled) return;

        const initialBalls = data.balls || [];

        setBalls(initialBalls);

        // Find latest sequence number
        lastSeq = initialBalls.reduce(
          (max, ball) =>
            Math.max(
              max,
              Number(ball.seq) || 0
            ),
          0
        );

        // Connect WebSocket
        connectSocket();
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      }
    }

    startLiveFeed();

    // Cleanup
    return () => {
      cancelled = true;

      clearInterval(leaderboardInterval);
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.close();
      }
    };
  }, [match?.matchId]);

  // Display latest 20 balls
  const latestBalls = [...balls]
    .sort(
      (a, b) => Number(b.seq) - Number(a.seq)
    )
    .slice(0, 20);

  return (
    <main className="dashboard">

      {/* Toast Notification */}
      {toast.message && (
        <div
          className={`toast-message ${toast.type}`}
          role={
            toast.type === "error"
              ? "alert"
              : "status"
          }
          aria-live="polite"
        >
          <span>{toast.message}</span>

          <button
            type="button"
            className="toast-close"
            aria-label="Close notification"
            onClick={() =>
              setToast({
                message: "",
                type: "success",
              })
            }
          >
            ×
          </button>
        </div>
      )}

      {/* Login and Signup */}
      {!token && (
        <section className="auth-section">
          <h2>
            {authMode === "login"
              ? "Login"
              : "Sign Up"}
          </h2>

          <form onSubmit={handleAuth}>
            {authMode === "signup" && (
              <input
                type="text"
                placeholder="Your Name"
                aria-label="Your Name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                required
              />
            )}

            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            <button type="submit">
              {authMode === "login"
                ? "Login"
                : "Sign Up"}
            </button>
          </form>

          <button
            type="button"
            onClick={() =>
              setAuthMode(
                authMode === "login"
                  ? "signup"
                  : "login"
              )
            }
          >
            {authMode === "login"
              ? "Create Account"
              : "Already have an account? Login"}
          </button>
        </section>
      )}

      {/* Header */}
      <header className="topbar">
        <h1>🏏 Krikbuzz Live</h1>

        <span>● {connection}</span>

        {token && (
          <button onClick={handleLogout}>
            Logout
          </button>
        )}
      </header>

      {/* Welcome */}
      <section className="welcome">
        <h2>Live Cricket Centre</h2>
        <p>Every ball. Every moment. Live.</p>
      </section>

      {/* Errors */}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {/* Match Selection */}
      <section className="match-section">
        <h2>Matches</h2>

        {matches.map((item) => (
          <button
            key={item._id || item.matchId}
            onClick={() => setMatch(item)}
            className="match-button"
          >
            {item.team1 || "INDIA"} vs{" "}
            {item.team2 || "AUSTRALIA"}
          </button>
        ))}
      </section>

      {/* Scoreboard */}
      <section className="score-card">
        <p>CURRENT MATCH</p>

        <h2>
          {match?.team1 || "INDIA"} vs{" "}
          {match?.team2 || "AUSTRALIA"}
        </h2>

        <div className="score">
          {match?.runs ?? 0}/{match?.wickets ?? 0}
        </div>

        <p>
          Overs:{" "}
          {Math.floor(
            (match?.legalBalls || 0) / 6
          )}
          .
          {(match?.legalBalls || 0) % 6}
        </p>

        <p>
          Run Rate:{" "}
          {match?.scoreboard?.runRate ??
            match?.runRate ??
            0}
        </p>
      </section>

      {/* Prediction */}
      <section className="prediction-section">
        <h2>Match Prediction</h2>

        <p>Predict total runs in this over:</p>

        <label htmlFor="predicted-runs">
          Select predicted runs
        </label>
              
        <select
          id="predicted-runs"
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

        <p role="status">{predictionMessage}</p>
      </section>

      {/* Leaderboard */}
      <section className="leaderboard-section">
        <h2>🏆 Match Leaderboard</h2>

        {leaderboard.length === 0 ? (
          <p>No leaderboard data yet.</p>
        ) : (
          <div>
            {leaderboard.map((player, index) => (
              <div
                key={index}
                className="leaderboard-item"
              >
                <strong>
                  #{index + 1} {player.name}
                </strong>

                <span>
                  {player.totalPoints} Points
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Fan Chat */}
      <section className="chat-section">
        <h2>Fan Chat</h2>

        <div
          className="chat-messages"
          aria-live="polite"
        >
          {chats.length === 0 ? (
            <p>
              No messages yet. Start the conversation!
            </p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat._id}
                className="chat-message"
              >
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
            onChange={(e) =>
              setChatText(e.target.value)
            }
            placeholder="Write a message..."
            aria-label="Write a chat message"
            maxLength={300}
            disabled={!token}
          />

          <button
            type="submit"
            disabled={!token || !chatText.trim()}
          >
            Send
          </button>
        </form>

        {!token && (
          <p>Please login to send messages.</p>
        )}

        {chatMessage && (
          <p role="status">{chatMessage}</p>
        )}
      </section>

      {/* Ask the Match */}
      <section className="ask-section">
        <h2>Ask the Match</h2>

        <form onSubmit={handleAskMatch}>
          <input
            type="text"
            value={question}
            onChange={(e) =>
              setQuestion(e.target.value)
            }
            placeholder="Ask about the current match..."
            aria-label="Ask a question about the match"
            maxLength={500}
          />

          <button
            type="submit"
            disabled={
              askLoading ||
              !question.trim() ||
              !match
            }
          >
            {askLoading ? "Asking..." : "Ask"}
          </button>
        </form>

        {answer && (
          <p role="status">{answer}</p>
        )}
      </section>

      {/* Ball-by-Ball Feed */}
      <section className="feed-section">
        <h2>Ball-by-Ball Commentary</h2>

        {latestBalls.length === 0 && (
          <p>Waiting for deliveries...</p>
        )}

        {latestBalls.map((ball) => (
          <article
            className="ball-card"
            key={ball.seq}
          >
            <strong>Ball #{ball.seq}</strong>

            <span>
              {" "}— {ball.runs ?? 0} Runs
            </span>

            <p>
              {ball.commentary ||
                "Waiting for AI commentary..."}
            </p>

            {ball.wicket && (
              <strong>WICKET!</strong>
            )}
          </article>
        ))}
      </section>

    </main>
  );
}

export default App;