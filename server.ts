import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Helper to cleanly extract and parse JSON from Gemini model output
function safeJsonParse(rawText: string, fallback: any = {}): any {
  if (!rawText || typeof rawText !== "string") return fallback;
  try {
    let clean = rawText.trim();
    // Remove markdown code fences if present (e.g. ```json ... ``` or ``` ...)
    if (clean.includes("```")) {
      clean = clean.replace(/```(?:json)?\s*([\s\S]*?)\s*```/gi, "$1").trim();
    }
    return JSON.parse(clean);
  } catch (e) {
    console.warn("safeJsonParse error, using fallback text:", e);
    return fallback;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Chat & Problem Solving API
app.post("/api/assistant/chat", async (req, res) => {
  try {
    const {
      message,
      history = [],
      language = "hinglish", // hindi, hinglish, english
      persona = "mentor", // mentor, solver, assistant, brainstormer
      userContext = "",
    } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();

    let personaPrompt = "You are a warm, intelligent, and highly practical personal AI voice assistant.";
    if (persona === "mentor") {
      personaPrompt = "You are a supportive, wise personal mentor and problem solver who listens carefully, gives encouraging and realistic advice, and breaks down complex problems into simple actionable steps.";
    } else if (persona === "solver") {
      personaPrompt = "You are a sharp, analytical personal problem solver. You identify root causes immediately, offer direct step-by-step solutions, identify potential pitfalls, and provide a clear execution plan.";
    } else if (persona === "assistant") {
      personaPrompt = "You are an efficient, organized executive personal work assistant. You organize tasks, create to-do checklists, summarize information, and help the user execute their daily work smoothly.";
    } else if (persona === "brainstormer") {
      personaPrompt = "You are a creative brainstorming partner who offers innovative perspectives, alternative ideas, and structured approaches to any dilemma.";
    }

    let langInstruction = "";
    if (language === "hindi") {
      langInstruction = "Respond primarily in clear, natural Hindi (Devanagari script or conversational Hindi) suited for both reading and voice listening.";
    } else if (language === "hinglish") {
      langInstruction = "Respond in natural, conversational Hinglish (Roman script / Hindi-English mix as commonly spoken in India) so that the user feels completely comfortable and the audio TTS sounds friendly and natural.";
    } else {
      langInstruction = "Respond in fluent, clear, and professional English.";
    }

    const systemInstruction = `
${personaPrompt}
${langInstruction}

You are helping the user with their personal work, daily tasks, productivity, decision-making, and personal problem-solving.
When answering:
1. Always be direct, empathetic, and solution-focused.
2. Provide a conversational, voice-friendly response.
3. If the user describes a problem or task, suggest concrete action items (numbered/bulleted steps).
4. Provide your response in JSON format with the following fields:
   - "speechText": A clean, natural, spoken-friendly summary (2-4 sentences max) that will be read aloud through text-to-speech. Keep it engaging, clear, and easy to understand without Markdown symbols or weird characters.
   - "responseText": The detailed, nicely formatted text reply (can use markdown, bullet points, headers, bold text) for the user to read on screen.
   - "actionItems": An array of short, concrete task strings extracted from your advice (e.g. ["Call electrician at 10 AM", "Review project budget"]). Empty array if not applicable.
   - "summary": A 1-sentence quick summary of the advice.
   - "category": Suggested category like "Problem Solving", "Task Management", "Personal Work", "Learning", "Health & Routine", or "General".

User personal context (if provided): ${userContext || "None"}
`;

    // Construct conversation contents
    const contents: any[] = [];
    
    // Add recent history (up to last 10 messages)
    const recentHistory = Array.isArray(history) ? history.slice(-10) : [];
    for (const h of recentHistory) {
      if (h.role && h.text) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        });
      }
    }

    // Add current user prompt
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const responseTextRaw = response.text || "{}";
    const parsedData = safeJsonParse(responseTextRaw, {
      speechText: responseTextRaw.slice(0, 250),
      responseText: responseTextRaw,
      actionItems: [],
      summary: "Response generated",
      category: "General",
    });

    return res.json({
      success: true,
      data: {
        speechText: parsedData.speechText || parsedData.responseText?.slice(0, 200) || "Here is the solution for you.",
        responseText: parsedData.responseText || responseTextRaw || "Solution provided.",
        actionItems: Array.isArray(parsedData.actionItems) ? parsedData.actionItems : [],
        summary: parsedData.summary || "",
        category: parsedData.category || "General",
      },
    });
  } catch (error: any) {
    console.error("Error in /api/assistant/chat:", error);
    return res.status(500).json({
      error: error.message || "Failed to process assistant request",
      fallbackText: "I encountered an issue processing your request. Please try again.",
    });
  }
});

// Deep Problem Solver API
app.post("/api/assistant/solve-problem", async (req, res) => {
  try {
    const { problemTitle, problemDetails, category = "General", language = "hinglish" } = req.body;
    if (!problemTitle && !problemDetails) {
      return res.status(400).json({ error: "Problem details required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
You are an elite personal problem-solving expert and advisor.
Language instruction: ${language === "hindi" ? "Respond in Hindi" : language === "hinglish" ? "Respond in natural Hinglish" : "Respond in English"}.

Analyze the user's personal/work problem and return a structured JSON breakdown:
{
  "problemSummary": "Clear 1-sentence restatement of the core problem",
  "rootCauseAnalysis": "Why this problem usually happens and what the key bottleneck is",
  "solutionSteps": [
    {
      "step": 1,
      "title": "Immediate First Step",
      "description": "What to do in the first 15 minutes",
      "actionableTask": "Short task name"
    },
    {
      "step": 2,
      "title": "Core Action",
      "description": "Main execution step",
      "actionableTask": "Short task name"
    },
    {
      "step": 3,
      "title": "Follow-up & Prevention",
      "description": "How to prevent this from repeating",
      "actionableTask": "Short task name"
    }
  ],
  "proTips": ["Tip 1", "Tip 2"],
  "pitfallsToAvoid": ["Mistake to avoid 1", "Mistake to avoid 2"],
  "speechSummary": "Spoken friendly 2-3 sentence overview ready for text-to-speech audio"
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: `Problem: ${problemTitle || 'General Issue'}\nDetails: ${problemDetails || ''}\nCategory: ${category}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.6,
      },
    });

    const parsed = safeJsonParse(response.text || "{}", {
      problemSummary: problemTitle || "Problem Analysis",
      rootCauseAnalysis: "Identified key priorities requiring focused execution.",
      solutionSteps: [
        {
          step: 1,
          title: "Immediate Action",
          description: "Focus on the highest leverage sub-task first.",
          actionableTask: "Start initial step",
        },
      ],
      proTips: ["Break large tasks into 20-minute chunks"],
      pitfallsToAvoid: ["Avoid multitasking"],
      speechSummary: "Maine aapki samasya ka step-by-step solution prepare kiya hai.",
    });

    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error in /api/assistant/solve-problem:", error);
    return res.status(500).json({ error: error.message || "Failed to analyze problem" });
  }
});

// Audio Transcription (Transcribe voice recordings via Gemini)
app.post("/api/assistant/transcribe-audio", async (req, res) => {
  try {
    const { audioData, mimeType = "audio/webm", language = "hinglish" } = req.body;
    if (!audioData) {
      return res.status(400).json({ error: "audioData base64 is required" });
    }

    const ai = getGeminiClient();

    const prompt = `Transcribe this user voice audio recording accurately into text.
Language context: User may speak Hindi, English, or conversational Hinglish.
Return JSON:
{
  "transcript": "Exact transcription text",
  "detectedLanguage": "Hindi / Hinglish / English",
  "intent": "Brief intent like 'Asking a question', 'Giving a task', 'Expressing a problem'"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "audio/webm",
            data: audioData,
          },
        },
        {
          text: prompt,
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = safeJsonParse(response.text || "{}", { transcript: "" });
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Error in /api/assistant/transcribe-audio:", error);
    return res.status(500).json({ error: error.message || "Failed to transcribe audio" });
  }
});

// TTS Speech Generation via Gemini TTS
app.post("/api/assistant/tts", async (req, res) => {
  try {
    const { text, voice = "Zephyr" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required" });
    }

    const ai = getGeminiClient();
    // Use gemini-3.1-flash-tts-preview for speech synthesis
    // Clean text of markdown and weird chars for clean voice
    const cleanText = text
      .replace(/[*_#`~\[\]\(\)]/g, " ")
      .replace(/\s+/g, " ")
      .slice(0, 500);

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: cleanText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
            prebuiltVoiceConfig: { voiceName: voice || "Zephyr" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return res.json({ success: true, audio: base64Audio, format: "pcm", sampleRate: 24000 });
    }

    return res.json({ success: false, message: "No audio generated" });
  } catch (error: any) {
    console.error("Error in /api/assistant/tts:", error);
    return res.status(500).json({ error: error.message || "TTS error", useClientFallback: true });
  }
});

// Vite & Static file handler
async function startServer() {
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
    console.log(`AI Voice Assistant Server running on http://localhost:${PORT}`);
  });
}

startServer();
