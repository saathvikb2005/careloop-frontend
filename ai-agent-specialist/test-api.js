import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;
console.log("API Key loaded:", apiKey ? "Yes" : "No");

const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

const payload = {
  contents: [
    {
      parts: [
        {
          text: "You are a medical triage assistant. Given these symptoms: headache, fever, suggest ONLY the medical specialist the patient should consult. Return just the specialist name in one or two words, nothing else.",
        },
      ],
    },
  ],
  generationConfig: {
    temperature: 0.2,
    maxOutputTokens: 50,
  },
};

console.log("Making request to:", url);

try {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  console.log("Response status:", response.status);
  console.log("Response statusText:", response.statusText);

  const responseText = await response.text();
  console.log("Response body:", responseText);

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = JSON.parse(responseText);
  console.log("Parsed data:", JSON.stringify(data, null, 2));
} catch (error) {
  console.error("Error:", error.message);
  console.error("Full error:", error);
}
