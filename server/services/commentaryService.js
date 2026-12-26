const generateCommentary = async (ball) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("Gemini API key missing");
        }

        const prompt = `
You are a professional cricket commentator.

Generate exactly ONE short commentary sentence for this delivery.

Delivery details:
Innings: ${ball.innings}
Over number: ${ball.over + 1}
Ball number: ${ball.ball}
Runs scored off bat: ${ball.runs}
Extras: ${ball.extras}
Total runs: ${ball.totalRuns}
Is legal delivery: ${ball.isLegal}
Wicket: ${ball.wicket}

STRICT RULES:
1. Never invent player names.
2. Never invent shots, field positions or match events.
3. If wicket is true, clearly mention a wicket.
4. If wicket is false, never mention a wicket or dismissal.
5. If isLegal is false, describe it as an extra delivery (wide).
6. Never call an extra delivery a legal ball.
7. Mention only the runs and events provided.
8. Do not invent over-ending events.
9. Return exactly one short sentence.
`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            }
        );

        if (!response.ok) {
            throw new Error(`Gemini API Error: ${response.status}`);
        }

        const data = await response.json();

        return (
            data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ""
        );

    } catch (error) {
        console.error("Commentary AI Error:", error.message);
        return "";
    }
};

module.exports = generateCommentary;