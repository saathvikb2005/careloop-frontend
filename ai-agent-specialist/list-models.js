import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

console.log("Fetching available models...");

try {
  const response = await fetch(url);
  const data = await response.json();
  
  console.log("\nAvailable models:");
  if (data.models) {
    data.models.forEach((model) => {
      console.log(`- ${model.name}`);
      console.log(`  Display Name: ${model.displayName}`);
      console.log(`  Supported methods: ${model.supportedGenerationMethods?.join(", ")}`);
      console.log();
    });
  } else {
    console.log("No models found or error:", data);
  }
} catch (error) {
  console.error("Error:", error.message);
}
