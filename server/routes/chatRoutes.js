const express = require("express");
const router = express.Router();

const Chat = require("../models/Chat");
const protect = require("../middleware/authMiddleware");
const { broadcastChat } = require("../websocket/socketServer");
const moderateMessage = require("../services/moderationService");

// Store message timestamps for rate limiting
const messageLimits = new Map();

// Get previous chat messages
router.get("/:id/chat", async (req, res) => {
    try {
        const matchId = req.params.id;

        const chats = await Chat.find({ matchId })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        res.json({
            chats: chats.reverse()
        });

    } catch (error) {
        console.error("Get Chat Error:", error.message);

        res.status(500).json({
            message: "Failed to load chat messages"
        });
    }
});

// Send Chat Message
router.post("/:id/chat", protect, async (req, res) => {
    try {
        const matchId = req.params.id;
        const { text } = req.body;

        if (!text || !text.trim() || text.length > 300) {
            return res.status(400).json({
                message: "Message must be between 1 and 300 characters"
            });
        }

        // Rate limit: 5 messages per 10 seconds
        const now = Date.now();
        const userId = req.user._id.toString();
        const key = `${matchId}:${userId}`;

        const timestamps = (messageLimits.get(key) || [])
            .filter(time => now - time < 10000);

        if (timestamps.length >= 5) {
            return res.status(429).json({
                message: "Too many messages. Please wait."
            });
        }

        timestamps.push(now);
        messageLimits.set(key, timestamps);

        // AI Moderation
        const isAbusive = await moderateMessage(text.trim());

        if (isAbusive) {
             return res.status(422).json({
                message: "Message blocked by AI moderation"
            });
        }   

        // Save message
        const chat = await Chat.create({
            matchId,
            userId: req.user._id,
            name: req.user.name,
            text: text.trim()
        });

        // Broadcast to connected fans
        broadcastChat(matchId, chat.toObject());
        console.log("CHAT BROADCAST:", matchId); 

        res.status(201).json({
            message: "Chat message sent successfully",
            chat
        });

    } catch (error) {
        console.error("Chat Error:", error.message);

        res.status(500).json({
            message: "Failed to send chat message"
        });
    }
});

module.exports = router;