import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { analyzeSymptomsWithGoogle } from "./googleApi/index.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8484;

app.use(cors());
app.use(express.json());

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.error("Missing GOOGLE_API_KEY in .env");
  process.exit(1);
}

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ status: "OK", message: "AI Specialist Service is running", port });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy", service: "ai-specialist", timestamp: new Date() });
});

app.post("/analyze-symptoms", async (req, res) => {
  const { symptoms } = req.body;
  if (!symptoms) {
    return res.status(400).json({ error: "Symptoms input is required" });
  }
  try {
    console.log(`Analyzing symptoms: ${symptoms}`);
    const specialist = await analyzeSymptomsWithGoogle(symptoms, apiKey);
    console.log(`Recommended specialist: ${specialist}`);
    res.json({ specialist });
  } catch (err) {
    console.error("Error analyzing symptoms:", err.message);
    
    // Check if it's an API key error
    if (err.message.includes("API key") || err.message.includes("400")) {
      return res.status(503).json({ 
        error: "Google API key expired or invalid",
        message: "Please get a new API key from https://aistudio.google.com/app/apikey and update the .env file",
        specialist: "General Practitioner" // Fallback recommendation
      });
    }
    
    res.status(500).json({ 
      error: err.message,
      specialist: "General Practitioner" // Fallback recommendation
    });
  }
});
  
app.listen(port, "0.0.0.0", () => {
  console.log(`\n${"=".repeat(50)}`);
  console.log(`🤖 AI Specialist Service Started`);
  console.log(`${"=".repeat(50)}`);
  console.log(`✅ Server running on: http://localhost:${port}`);
  console.log(`✅ Health check: http://localhost:${port}/health`);
  console.log(`✅ API endpoint: POST http://localhost:${port}/analyze-symptoms`);
  console.log(`${"=".repeat(50)}\n`);
});
