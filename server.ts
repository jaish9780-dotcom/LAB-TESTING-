import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Interpretation & Quality Compliance Endpoint using Gemini API
  app.post("/api/ai/interpret", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({
          error: "GEMINI_API_KEY environment variable is not configured.",
        });
        return;
      }

      const { testName, category, standardCode, sampleMeta, calculatedResults, rawData } = req.body;

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `You are a Senior Civil & Materials Testing Engineer and Quality Assurance Expert.
Please review the following laboratory test data for compliance, structural engineering implications, and quality feedback.

Test Details:
- Test Name: ${testName}
- Discipline/Category: ${category}
- Relevant Standard Code: ${standardCode || "Standard IS / ASTM / BS specifications"}
- Sample Information: ${JSON.stringify(sampleMeta || {})}

Calculated Results:
${JSON.stringify(calculatedResults, null, 2)}

Raw Laboratory Input Data:
${JSON.stringify(rawData, null, 2)}

Please provide a structured technical review in HTML/Markdown format with:
1. **Compliance Summary**: Explicit statement whether the test result meets typical standard thresholds (e.g. IS 456, IS 2720, ASTM C39, ASTM D698, IS 73).
2. **Engineering Interpretation**: What do these results mean for field construction, subgrade performance, concrete mix design, or pavement life?
3. **Quality & Anomaly Check**: Are there potential lab errors, outlier data points, or moisture/compaction issues indicated by these numbers?
4. **Actionable Recommendations**: Specific steps for site engineers or concrete batching plants.

Keep the tone technical, professional, clear, and easy to read with bullet points and bold highlights.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
      });

      res.json({
        interpretation: response.text || "No response generated.",
      });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({
        error: error.message || "Failed to process AI analysis.",
      });
    }
  });

  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Civil Eng Lab Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
