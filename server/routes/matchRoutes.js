const express = require("express");
const Match = require("../models/Match");
const Ball = require("../models/Ball");

const router = express.Router();

// GET ALL MATCHES WITH SCOREBOARD
router.get("/", async (req, res) => {
    try 
    {
        const matches = await Match.find().sort({
            createdAt: -1
        });

        const updatedMatches = matches.map((match) => {

            const legalBalls = match.legalBalls || 0;

            const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

            const runRate = legalBalls > 0
                ? Number((match.runs / (legalBalls / 6)).toFixed(2))
                : 0;

            return {
                ...match.toObject(),

                scoreboard: {
                    runs: match.runs,
                    wickets: match.wickets,
                    overs: overs,
                    legalBalls: legalBalls,
                    runRate: runRate
                }
            };
        });

        res.status(200).json({
            matches: updatedMatches
        });

    } 
    catch (error) 
    {
        console.error("Get Matches Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch matches"
        });
    }
});

// GET BALLS BY MATCH ID
router.get("/:id/balls", async (req, res) => {
    try 
    {
        const matchId = req.params.id;

        const since = Number(req.query.since) || 0;

        const balls = await Ball.find({
            matchId: matchId,
            seq: { $gt: since }
        }).sort({
            seq: 1
        });

        res.status(200).json({
            balls
        });

    } 
    catch (error) 
    {
        console.error("Get Balls Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch balls"
        });
    }
});

module.exports = router;