import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set higher limits to accept large base64 files (PDFs and Images)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini API Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Main AI analysis API endpoint
app.post("/api/analyze", async (req, res) => {
  try {
    const { fileData, mimeType, customNotes } = req.body;

    if (!fileData || !mimeType) {
      return res.status(400).json({ error: "Missing fileData or mimeType" });
    }

    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.status(500).json({
        error: "Gemini API key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    // Construct media part for the Gemini API call
    const medicalDocumentPart = {
      inlineData: {
        mimeType: mimeType,
        data: fileData, // RAW Base64 content
      },
    };

    const promptText = `
You are an expert, empathetic Medical Information Translator and AI Physician Assistant. Your primary goal is to translate the attached medical report, prescription, or laboratory result into plain, highly understandable, and comforting English for a standard layperson with zero medical training.

Please analyze the attached document and provide a structured breakdown. Translate all complex jargon (e.g., erythrocytes, hyperlipidemia, creatinine clearance) into everyday equivalents.

Follow these rules:
1. Be medically accurate but write in the tone of a friendly, reassuring, clear family doctor.
2. Maintain objectivity; do not diagnose or state things that are not supported by the document.
3. Call out high/low and abnormal values and explain clearly what they signify, but keep the tone calm and educational.
4. Separate the output into specific sections representing key findings, values, prescriptions, actionable steps, suggested doctor questions, and a full narrative translated report in plain language.

You MUST respond strictly in the following JSON format:
{
  "summary": "Short 2-3 sentence overview of what this report is",
  "keyFindings": [
    {
      "term": "The medical jargon/term (e.g. Lipase)",
      "explanation": "Simple equivalent in plain English (e.g. digestive enzyme that digests fats)"
    }
  ],
  "simplifiedValues": [
    {
      "testName": "Name of test or biomarker (e.g. HbA1c)",
      "value": "Value with units (e.g. 6.8%)",
      "status": "One of: normal, high, low, abnormal",
      "interpretation": "What this specific score means for the patient in plain English."
    }
  ],
  "prescriptions": [
    {
      "medicine": "Name of medicine (e.g. Metformin)",
      "dosage": "Dosage if clear (e.g. 500mg twice daily)",
      "purpose": "What this drug is typically prescribed for",
      "instructions": "Any clear timing or special instructions specified, or standard precautions (e.g., take with meals)"
    }
  ],
  "actionableSteps": [
    "Practical advice list items (e.g., stay hydrated, repeat lab test in 3 months as referenced)"
  ],
  "suggestedQuestions": [
    "Specific high-quality questions for their primary care doctor based on results"
  ],
  "laymanTranslation": "A full, beautiful, and easy-to-read translation narrative of the report in friendly, empathetic plain English. Use standard Markdown for formatting highlights."
}

User's custom concerns or symptoms added: ${customNotes || "None"}
`;

    // We use gemini-3.5-flash for fast and reliable medical translation as per system instructions
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [medicalDocumentPart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyFindings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: ["term", "explanation"],
              },
            },
            simplifiedValues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  testName: { type: Type.STRING },
                  value: { type: Type.STRING },
                  status: { type: Type.STRING },
                  interpretation: { type: Type.STRING },
                },
                required: ["testName", "value", "status", "interpretation"],
              },
            },
            prescriptions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  medicine: { type: Type.STRING },
                  dosage: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  instructions: { type: Type.STRING },
                },
                required: ["medicine", "dosage", "purpose", "instructions"],
              },
            },
            actionableSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestedQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            laymanTranslation: { type: Type.STRING },
          },
          required: [
            "summary",
            "keyFindings",
            "simplifiedValues",
            "prescriptions",
            "actionableSteps",
            "suggestedQuestions",
            "laymanTranslation",
          ],
        },
      },
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error("No response received from Gemini.");
    }

    // Parse back the JSON structure to send directly to client
    const jsonResponse = JSON.parse(textResult.trim());
    return res.json(jsonResponse);
  } catch (error: any) {
    console.error("Analysis API Error:", error);
    return res.status(500).json({
      error: error.message || "Failed to analyze the medical document. Please try again.",
    });
  }
});

// Follow-up chat API route: assists patient with their report
app.post("/api/chat", async (req, res) => {
  try {
    const { reportContext, chatHistory, userMessage } = req.body;

    if (!reportContext || !userMessage) {
      return res.status(400).json({ error: "Missing context or message." });
    }

    const systemPrompt = `
You are a warm, supportive, and knowledgeable AI Medical Translator. The user is asking a follow-up question regarding their translated medical report.

Context of Translated Report:
${JSON.stringify(reportContext)}

Guidelines:
1. Answer the user's questions clearly in plain English, avoiding complex medical jargon where possible.
2. DO NOT formulate a final diagnostic conclusion, prescribe medicines, or replace their family doctor.
3. Be reassuring, educational, and patient-centric.
4. Keep answers relatively concise and highly readable.
5. Remind the user to seek professional clinical advice for medical decisions.
`;

    // Map chatHistory to Gemini API expected parts or keep it simple
    const chatParts = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const turn of chatHistory) {
        chatParts.push({ text: `${turn.role === "user" ? "Patient" : "Doctor Assistant"}: ${turn.content}` });
      }
    }
    chatParts.push({ text: `Patient's new question: ${userMessage}` });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatParts,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    return res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate a chat response." });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite HMR integration...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI_MediReport full-stack service running at http://localhost:${PORT}`);
  });
}

startServer();
