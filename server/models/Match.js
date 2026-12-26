const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true,
            unique: true
        },

        team1: {
            type: String,
            required: true
        },

        team2: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["live", "completed"],
            default: "live"
        },

        innings: {
            type: Number,
            default: 1
        },

        runs: {
            type: Number,
            default: 0,
            min: 0
        },

        wickets: {
            type: Number,
            default: 0,
            min: 0,
            max: 10
        },

        legalBalls: {
            type: Number,
            default: 0,
            min: 0
        },

        innings1Runs: {
            type: Number,
            default: 0
        },

        innings1Wickets: {
            type: Number,
            default: 0
        },

        innings2Runs: {
            type: Number,
            default: 0
        },

        innings2Wickets: {
            type: Number,
            default: 0
        },

        currentOverStarted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Match", matchSchema);