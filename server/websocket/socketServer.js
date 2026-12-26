const WebSocket = require("ws");
const Ball = require("../models/Ball");


let wss;

const clients = new Map();

const initializeWebSocket = (server) => {
    wss = new WebSocket.Server({
        noServer: true
    });

    console.log("WebSocket Server Initialized");

    server.on("upgrade", (request, socket, head) => {
        const url = new URL(
            request.url,
            `http://${request.headers.host}`
        );

        console.log("UPGRADE REQUEST:", request.url);

        if (url.pathname !== "/ws") 
        {
            socket.destroy();
            return;
        }

        const matchId = url.searchParams.get("matchId");
        const sinceValue = url.searchParams.get("since");
        const since = sinceValue === null ? 0 : Number(sinceValue);

        if (!matchId || !Number.isSafeInteger(since) || since < 0) 
        {
            socket.destroy();
            return;
        }

        wss.handleUpgrade(request, socket, head, (ws) => {
            wss.emit("connection", ws, matchId, since);
        });
    });

    wss.on("connection", async (ws, matchId, since) => {
        const client = {
            ws,
            ready: false,
            pending: []
        };

        if (!clients.has(matchId)) 
        {
            clients.set(matchId, new Set());
        }

        clients.get(matchId).add(client);

        ws.on("close", () => {
            clients.get(matchId)?.delete(client);
        });

        ws.on("error", (error) => {
            console.error("WebSocket Client Error:", error.message);
        });

        try 
        {
            // Find latest saved ball
            const latestBall = await Ball.findOne({
                matchId
            }).sort({ seq: -1 });

            const highWatermark = latestBall
                ? latestBall.seq
                : 0;

            // Fetch missed balls in correct order
            const missedBalls = await Ball.find({
                matchId,
                seq: {
                    $gt: since,
                    $lte: highWatermark
                }
            }).sort({ seq: 1 });

            // Send historical balls first
            missedBalls.forEach((ball) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({
                        type: "ball",
                        ...ball.toObject()
                    }));
                }
            });

            // Send live balls received during history loading
            const pendingBalls = client.pending
                .filter((ball) => ball.seq > highWatermark)
                .sort((a, b) => a.seq - b.seq);

            pendingBalls.forEach((ball) => {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify({
                        type: "ball",
                        ...ball.toObject()
                    }));
                }
            });

            client.pending = [];
            client.ready = true;

            console.log(`WebSocket connected: ${matchId}`);

        } 
        catch (error) 
        {
            console.error("WebSocket Error:", error.message);
            clients.get(matchId)?.delete(client);
            ws.close();
        }
    });

    console.log("WebSocket Server Initialized!");
};

const broadcastBall = (ball) => {
    const matchClients = clients.get(ball.matchId);

    console.log("BROADCAST BALL:", ball.seq);
    console.log("CONNECTED CLIENTS:", matchClients?.size ?? 0);

    if (!matchClients) return;

    matchClients.forEach((client) => {
        if (client.ws.readyState !== WebSocket.OPEN) return;

        if (!client.ready) {
            client.pending.push(ball);
            return;
        }

        client.ws.send(JSON.stringify({
            type: "ball",
            ...ball.toObject()
        }));
    });
};

const broadcastChat = (matchId, chat) => {
    const matchClients = clients.get(matchId);

    console.log("CHAT DEBUG - clients:", matchClients?.size ?? 0);

    if (!matchClients) return;

    matchClients.forEach((client) => {
        console.log(
            "CHAT DEBUG - ready:",
            client.ready,
            "state:",
            client.ws.readyState
        );

        if (client.ready && client.ws.readyState === WebSocket.OPEN) {
            client.ws.send(JSON.stringify({ type: "chat", chat }));
            console.log("CHAT EVENT SENT");
        }
    });
};

const broadcastCommentary = (matchId, seq, commentary) => {
    const matchClients = clients.get(matchId);

    if (!matchClients) return;

    matchClients.forEach((client) => {
        if (client.ready && client.ws.readyState === WebSocket.OPEN) {
            client.ws.send(JSON.stringify({
                type: "commentary",
                seq,
                commentary
            }));
        }
    });
};

module.exports = {
    initializeWebSocket,
    broadcastBall,
    broadcastChat,
    broadcastCommentary
};