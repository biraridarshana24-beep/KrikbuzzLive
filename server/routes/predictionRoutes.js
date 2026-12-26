const express = require("express");
const router = express.Router();
const User = require("../models/User");

const Prediction = require("../models/Prediction");
const Match = require("../models/Match");
const protect = require("../middleware/authMiddleware");

// CREATE PREDICTION
router.post("/:id/predictions", protect, async (req, res) => {
    try {
        const { innings, over, bucket } = req.body;
        const matchId = req.params.id;

        // Validate input
        if (
            !Number.isInteger(innings) ||
            !Number.isInteger(over) ||
            innings < 1 ||
            over < 0 ||
            !["0-5", "6-10", "11+"].includes(bucket)
        ) {
            return res.status(400).json({
                message: "Invalid prediction data"
            });
        }

        // Check match
        const match = await Match.findOne({ matchId });

        if (!match || match.status !== "live") {
            return res.status(404).json({
                message: "Live match not found"
            });
        }

        if (innings !== match.innings) {
            return res.status(400).json({
                message: "Invalid innings"
            });
        }

        // Prediction must be submitted before the over starts
        const currentOver = Math.floor(match.legalBalls / 6);

        if (over !== currentOver || match.currentOverStarted) {
            return res.status(400).json({
                message: "Prediction is locked for this over"
            });
        }

        // Save prediction
        const prediction = await Prediction.create({
            matchId,
            userId: req.user._id,
            innings,
            over,
            bucket
        });

        res.status(201).json({
            message: "Prediction submitted successfully",
            prediction
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already predicted for this over"
            });
        }

        console.error("Prediction Error:", error.message);

        res.status(500).json({
            message: "Failed to submit prediction"
        });
    }
});

// Get Match Leaderboard
router.get("/:id/leaderboard", async (req, res) => {
    try {
        const leaderboard = await Prediction.aggregate([
            {
                $match: {
                    matchId: req.params.id
                }
            },
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    name: "$user.name",
                    totalPoints: 1
                }
            },
            {
                $sort: {
                    totalPoints: -1
                }
            }
        ]);

        res.status(200).json({
            leaderboard
        });

    } catch (error) {
        console.error("Leaderboard Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch leaderboard"
        });
    }
});

module.exports = router; 