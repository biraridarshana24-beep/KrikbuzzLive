const moderateMessage = async (message) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `You are a chat moderation AI.

Check this message:
"${message}"

Decide whether it contains abusive, hateful, threatening or harassing content.

Return ONLY JSON:
{"isAbusive": true} or {"isAbusive": false}`
                                }
                            ]
                        }
                    ],
                    generationConfig: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: "OBJECT",
                            properties: {
                                isAbusive: {
                                    type: "BOOLEAN"
                                }
                            },
                            required: ["isAbusive"]
                        }
                    }
                })
            }
        );

        if (!response.ok) {
            const errorDetails = await response.text();
            console.error("Gemini Error Details:", errorDetails);
            throw new Error(`Gemini API Error: ${response.status}`);
        }

        const data = await response.json();

        const result = JSON.parse(
            data.candidates[0].content.parts[0].text
        );

        return result.isAbusive === true;

    } catch (error) {
        console.error("AI Moderation Error:", error.message);
        console.warn("AI moderation unavailable. Allowing message without AI check.");

        return false;
    }
};

module.exports = moderateMessage;