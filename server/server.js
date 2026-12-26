const express = require("express");
const cors = require("cors");
const http = require("http");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const chatRoutes = require("./routes/chatRoutes");
const askRoutes = require("./routes/askRoutes");

const generateBall = require("./services/ballSimulator");
const { initializeWebSocket } = require("./websocket/socketServer");


const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", predictionRoutes);
app.use("/api/matches", chatRoutes);
app.use("/api/matches", askRoutes);

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        initializeWebSocket(server);

        server.listen(PORT, () => {
            console.log(`Krikbuzz Server running on port ${PORT}`);

            console.log("Ball Simulator Started!");

            let isGenerating = false;

            setInterval(async () => {
                if (isGenerating) return;

                isGenerating = true;

                try {
                    await generateBall();
                } catch (error) {
                    console.error("Simulator Error:", error.message);
                } finally {
                    isGenerating = false;
                }
            }, 3000);
        });

    } catch (error) {
        console.error("Server Startup Error:", error.message);
        process.exit(1);
    }
};

startServer();