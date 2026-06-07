import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let Express parse JSON bodies
  app.use(express.json());

  // Initialize server-side Gemini client lazily to prevent start-up crashes if API key is missing
  let ai: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not configured on the server. Please add it in Settings > Secrets.");
      }
      ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return ai;
  }

  // Health check API
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Express backend holds strong." });
  });

  // Proxy Endpoint for Gemini generation
  app.post("/api/gemini/generate", async (req, res) => {
    try {
      const { prompt, systemInstruction, temperature, model } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
      }

      let client;
      try {
        client = getGeminiClient();
      } catch (err: any) {
        return res.status(500).json({
          error: err.message
        });
      }

      const modelName = model || "gemini-3.5-flash";

      // Build generative config context
      const config: any = {};
      if (systemInstruction) {
        config.systemInstruction = systemInstruction;
      }
      if (typeof temperature === "number") {
        config.temperature = temperature;
      }

      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config,
      });

      res.json({
        text: response.text,
      });
    } catch (error: any) {
      console.error("Gemini API server-side failure:", error);
      res.status(500).json({ error: error.message || "Unknown error during text generation." });
    }
  });

  // Integrate Vite middleware for assets serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serving built files in production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Prompting Lab Companion running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal startup error in custom Express server:", err);
});
