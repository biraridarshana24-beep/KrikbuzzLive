require("dotenv").config();
const mongoose = require("mongoose");

const Ball = require("./models/Ball");
const Match = require("./models/Match");

async function resetDemo() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const deleted = await Ball.deleteMany({ matchId: "demo" });

        const updated = await Match.updateOne(
            { matchId: "demo" },
            {
                $set: {
                    status: "live",
                    innings: 1,
                    runs: 0,
                    wickets: 0,
                    legalBalls: 0,
                    innings1Runs: 0,
                    innings1Wickets: 0,
                    innings2Runs: 0,
                    innings2Wickets: 0,
                    currentOverStarted: false
                }
            }
        );

        console.log("Deleted balls:", deleted.deletedCount);
        console.log("Match reset:", updated.modifiedCount);

    } catch (error) {
        console.error("Reset Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

resetDemo();