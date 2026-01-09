import fetch from "node-fetch";
import { extractSpecialist } from "./responseParser.js";

export async function analyzeSymptomsWithGoogle(symptoms, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: `You are a medical triage assistant. Given these symptoms: "${symptoms}", suggest ONLY the medical specialist the patient should consult (e.g., "Cardiologist", "Dermatologist", "Orthopedist", "General Practitioner"). Return just the specialist name in one or two words, nothing else.`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 100,
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Google API error details:", errorText);
    throw new Error(`Google API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return extractSpecialist(data);
}
