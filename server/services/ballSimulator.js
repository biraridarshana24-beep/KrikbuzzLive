const Ball = require("../models/Ball");
const Match = require("../models/Match");
const {broadcastBall,broadcastCommentary} = require("../websocket/socketServer");
const scorePredictions = require("./predictionScorer");
const generateCommentary = require("./commentaryService");

const MAX_OVERS = Number(process.env.DEMO_MAX_OVERS) || 20;

const generateBall = async () =>    {
    try {
        const match = await Match.findOne({ matchId: "demo" });

        if (!match) {
            console.error("Demo match not found!");
            return;
        }

        // Keep the demo match active.
        match.status = "live";

        // Check whether current innings has ended.
        const inningsFinished =
            match.wickets >= 10 ||
            match.legalBalls >= MAX_OVERS * 6 ||
            (match.innings === 2 &&
                match.runs > match.innings1Runs);

        // Handle innings transition.
        if (inningsFinished) {
            if (match.innings === 1) {
                match.innings1Runs = match.runs;
                match.innings1Wickets = match.wickets;

                match.innings = 2;
                match.runs = 0;
                match.wickets = 0;
                match.legalBalls = 0;
                match.currentOverStarted = false;

                await match.save();

                console.log("First innings completed. Second innings started.");
                return;
            }

            match.innings2Runs = match.runs;
            match.innings2Wickets = match.wickets;

            console.log(
                `Demo cycle completed. India: ${match.innings1Runs}, Australia: ${match.innings2Runs}`
            );

            // Start a fresh demo cycle.
            match.innings = 1;
            match.runs = 0;
            match.wickets = 0;
            match.legalBalls = 0;
            match.innings1Runs = 0;
            match.innings1Wickets = 0;
            match.innings2Runs = 0;
            match.innings2Wickets = 0;
            match.currentOverStarted = false;

            await match.save();

            console.log("New demo match cycle started.");
            return;
        }

        const innings = match.innings;
        const over = Math.floor(match.legalBalls / 6);
        const ball = (match.legalBalls % 6) + 1;

        let isLegal = true;
        let extras = 0;
        let runs = 0;

        const random = Math.random();

        if (random < 0.06) {
            isLegal = false;
            extras = 1;
        } else {
            const possibleRuns = [0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 6];
            runs = possibleRuns[
                Math.floor(Math.random() * possibleRuns.length)
            ];
        }

        const wicket = isLegal && runs === 0 && Math.random() < 0.04;
        const totalRuns = runs + extras;

        // Always continue sequence from existing ball history.
        const lastBall = await Ball.findOne({ matchId: "demo" })
            .sort({ seq: -1 })
            .select("seq");

        const seq = lastBall ? lastBall.seq + 1 : 1;

        match.currentOverStarted = true;

        const newBall = await Ball.create({
            matchId: "demo",
            seq,
            innings,
            over,
            ball,
            batsman: innings === 1 ? "India Batsman" : "Australia Batsman",
            bowler: innings === 1 ? "Australia Bowler" : "India Bowler",
            runs,
            extras,
            totalRuns,
            wicket,
            isLegal
        });

        match.runs += totalRuns;

        if (wicket) {
            match.wickets += 1;
        }

        if (isLegal) {
            match.legalBalls += 1;
        }

        const overCompleted =
            isLegal && match.legalBalls % 6 === 0;

        if (overCompleted) {
            match.currentOverStarted = false;
        }

        await match.save();

        if (overCompleted) {
            await scorePredictions("demo", innings, over);
        }

        // Broadcast every generated ball.
        broadcastBall(newBall);

        console.log("AI Commentary Status:", process.env.ENABLE_AI_COMMENTARY);

        // Generate AI commentary only when enabled.
        if (String(process.env.ENABLE_AI_COMMENTARY).toLowerCase() === "true") {
            console.log("Calling generateCommentary function...");

            generateCommentary(newBall.toObject())

                .then(async (commentary) => {
                    console.log("AI Commentary Response:", commentary);

                    if (!commentary) {
                        console.log("AI returned empty commentary");
                        return;
                    }
                    await Ball.updateOne(
                        { matchId: "demo", seq },
                        { $set: { commentary } }
                    );

                    broadcastCommentary("demo", seq, commentary);
                })
            .catch((error) => {
            console.error("Commentary background error:", error.message);
                });
        }

console.log(
    `Ball ${seq}: ${totalRuns} runs | Innings ${innings} | Score: ${match.runs}/${match.wickets} | Overs: ${Math.floor(match.legalBalls / 6)}.${match.legalBalls % 6}`
);

return newBall;

} catch (error) {
    console.error("Ball Simulator Error:", error.message);
}
};

module.exports = generateBall;