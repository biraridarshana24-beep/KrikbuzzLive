require("dotenv").config();
const mongoose = require("mongoose");
const Match = require("./models/Match");

async function seedDemo() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Atlas Connected");

        const match = await Match.findOneAndUpdate(
            { matchId: "demo" },
            {
                $setOnInsert: {
                    matchId: "demo",
                    team1: "INDIA",
                    team2: "AUSTRALIA",
                    status: "live"
                }
            },
            { upsert: true, new: true }
        );

        console.log("Demo Match Ready:", match);

    } catch (error) {
        console.error("Seed Error:", error);
    } finally {
        await mongoose.disconnect();
    }
}

seedDemo();
