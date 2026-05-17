import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { Resend } from "resend";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY || "dummy_key");

let aiClient: GoogleGenAI | null = null;
function getAi() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY') {
      throw new Error("API key not valid. Please configure your Gemini API Key in the Settings > Secrets panel.");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API constraints check
  app.post("/api/ai/reframe-message", async (req, res) => {
    try {
      const { text, context } = req.body;
      if (!text) return res.status(400).json({ error: "Text required" });
      
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Reframe this message to be more constructive, following DBT/non-violent communication principles. Focus on "I feel" statements and valid needs, removing attacks or blame. Do not analyze, just provide the reframed message, or if it's fine, return it somewhat unchanged but softer.\nContext: ${context || "None"}\nMessage: ${text}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reframedText: {
                type: Type.STRING
              },
              explanation: {
                type: Type.STRING
              }
            },
            required: ["reframedText", "explanation"]
          }
        }
      });
      const data = JSON.parse(response.text || "{}");
      res.json(data);
    } catch (e) {
      console.error(e);
      if (e instanceof Error && e.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Invalid API Key. Please configure your Gemini API Key in the Settings > Secrets panel." });
      }
      res.status(500).json({ error: "AI error" });
    }
  });

  app.post("/api/ai/generate-prompt", async (req, res) => {
    try {
      const { category, intensity } = req.body;
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Generate a daily couple's prompt. Category: ${category}, Intensity: ${intensity}. Do not use diagnosing language. It should be warm and curious.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING }
            },
            required: ["question"]
          }
        }
      });
      const data = JSON.parse(response.text || "{}");
      res.json(data);
    } catch (e) {
      console.error(e);
      if (e instanceof Error && e.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Invalid API Key. Please configure your Gemini API Key in the Settings > Secrets panel." });
      }
      res.status(500).json({ error: "AI error" });
    }
  });

  app.post("/api/ai/checkin-insight", async (req, res) => {
    try {
      const { emotion, trigger, need, intensity } = req.body;
      const ai = getAi();
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Provide a short, validating insight for this emotional check-in. Emotion: ${emotion}, Intensity: ${intensity}/10, Trigger: ${trigger}, Need: ${need}. Keep it under 2 sentences, supportive, non-clinical.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              insight: { type: Type.STRING }
            },
            required: ["insight"]
          }
        }
      });
      const data = JSON.parse(response.text || "{}");
      res.json(data);
    } catch (e) {
      console.error(e);
      if (e instanceof Error && e.message?.includes("API key not valid")) {
        return res.status(400).json({ error: "Invalid API Key. Please configure your Gemini API Key in the Settings > Secrets panel." });
      }
      res.status(500).json({ error: "AI error" });
    }
  });

  app.post("/api/ai/weekly-insight", async (req, res) => {
    res.json({ insight: "This is a placeholder for weekly insights." });
  });

  app.post("/api/feedback/email", async (req, res) => {
    try {
      const { type, content, userId, userEmail } = req.body;
      
      if (!process.env.RESEND_API_KEY) {
        return res.status(400).json({ error: "RESEND_API_KEY is missing. Configure it in Settings > Secrets." });
      }

      await resend.emails.send({
        from: 'SyncCycle App <onboarding@resend.dev>', // Resend sandbox domain, goes only to verified emails
        to: 'bryan060807@gmail.com',
        subject: `New Feedback: ${type.toUpperCase()}`,
        html: `
          <h3>New SyncCycle Feedback</h3>
          <p><strong>Type:</strong> ${type}</p>
          <p><strong>User ID:</strong> ${userId || 'Unknown'}</p>
          <p><strong>Sender Email:</strong> ${userEmail || 'Unknown'}</p>
          <p><strong>Content:</strong></p>
          <blockquote>${content}</blockquote>
        `
      });

      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to send email notification" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
