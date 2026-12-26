let lastAIRequest = 0;
let groqCooldownUntil = 0;

const generateFallbackCommentary = (ball) => {
    if (ball.wicket) {
        return "A wicket falls in this delivery.";
    }

    if (ball.isLegal === false) {
        return "An extra delivery is added to the total.";
    }

    const runs = Number(ball.runs) || 0;

    if (runs === 0) return "A dot ball, no runs scored.";
    if (runs === 1) return "A single run added to the total.";
    if (runs === 4) return "Four runs added to the total.";
    if (runs === 6) return "Six runs added to the total.";

    return `${runs} runs added to the total.`;
};

const generateCommentary = async (ball) => {
    try {
        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            return generateFallbackCommentary(ball);
        }

        const now = Date.now();

        if (now < groqCooldownUntil) {
            return generateFallbackCommentary(ball);
        }

        // Maximum one AI request every 15 minutes
        if (now - lastAIRequest < 15 * 60 * 1000) {
            return generateFallbackCommentary(ball);
        }

        lastAIRequest = now;

        const prompt = `
You are a cricket commentary generator.

Generate exactly ONE short sentence using ONLY these verified facts.

Innings: ${ball.innings}
Over number: ${Number(ball.over) + 1}
Ball number: ${ball.ball}
Runs on this delivery: ${ball.runs}
Extras: ${JSON.stringify(ball.extras)}
Legal delivery: ${ball.isLegal}
Wicket: ${ball.wicket}

STRICT RULES:
1. Never invent player names.
2. Never invent shots or player actions.
3. Never invent boundaries or wickets.
4. Mention a wicket only when Wicket is true.
5. Never mention total match score.
6. Describe only the current delivery.
7. Return exactly ONE short sentence.
8. Use only verified facts.
`;

        const response = await fetch(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "openai/gpt-oss-20b",
                    messages: [
                        {
                            role: "system",
                            content: "You generate accurate, short cricket commentary."
                        },
                        {
                            role: "user",
                            content: prompt
                        }
                    ],
                    max_completion_tokens: 200,
                    temperature: 0.3
                })
            }
        );

        if (response.status === 429) {
            groqCooldownUntil = Date.now() + 15 * 60 * 1000;
            console.log("Groq quota reached. Using fallback commentary.");
            return generateFallbackCommentary(ball);
        }

        if (!response.ok) {
            console.error("Groq API Error:", response.status);
            return generateFallbackCommentary(ball);
        }

        const data = await response.json();

        const commentary =
            data.choices?.[0]?.message?.content?.trim();

        if (
            !commentary ||
            commentary.length < 10 ||
            commentary.length > 180 ||
            commentary.includes("\n")
        ) {
            return generateFallbackCommentary(ball);
        }
        
        console.log("GROQ AI COMMENTARY GENERATED:", commentary);
        return commentary;

    } catch (error) {
        console.error("Commentary AI Error:", error.message);
        return generateFallbackCommentary(ball);
    }
};

module.exports = generateCommentary;