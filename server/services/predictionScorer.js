const Ball = require("../models/Ball");
const Prediction = require("../models/Prediction");

const scorePredictions = async (matchId, innings, over) => {
    try 
    {
        // Get all balls from the completed over
        const balls = await Ball.find({
            matchId,
            innings,
            over
        });

        // Calculate total runs in the over
        const totalRuns = balls.reduce((sum, ball) => {
            return sum + ball.totalRuns;
        }, 0);

        // Determine actual runs bucket
        let actualBucket;

        if (totalRuns <= 5) 
        {
            actualBucket = "0-5";
        } 
        else if (totalRuns <= 10) 
        {
            actualBucket = "6-10";
        } 
        else 
        {
            actualBucket = "11+";
        }

        // Find predictions for this over
        const predictions = await Prediction.find({
            matchId,
            innings,
            over,
            isScored: false
        });

        // Calculate points
        for (const prediction of predictions) {
            if (prediction.bucket === actualBucket) {
                prediction.points = 10;
            } else {
                const buckets = ["0-5", "6-10", "11+"];

                const predictedIndex = buckets.indexOf(prediction.bucket);
                const actualIndex = buckets.indexOf(actualBucket);

                prediction.points =
                    Math.abs(predictedIndex - actualIndex) === 1 ? 3 : 0;
            }

            prediction.isScored = true;

            await prediction.save();
        }

        console.log(
            `Over ${over} completed. Total Runs: ${totalRuns}. Predictions Scored: ${predictions.length}`
        );

    } 
    catch (error) 
    {
        console.error("Prediction Scoring Error:", error.message);
    }
};

module.exports = scorePredictions;