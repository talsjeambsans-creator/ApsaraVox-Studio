import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const VALID_PREBUILT_VOICES = new Set(["Kore", "Zephyr", "Puck", "Charon", "Fenrir"]);

function pickPrebuiltVoice(
  gender?: string,
  preset?: string,
  preferred?: string
): string {
  if (preferred && VALID_PREBUILT_VOICES.has(preferred)) {
    return preferred;
  }
  if (gender === "male") {
    if (preset === "short_reel") return "Puck";
    if (preset === "news_anchor") return "Fenrir";
    return "Charon";
  }
  if (preset === "storyteller" || preset === "short_reel") return "Zephyr";
  return "Kore";
}

function pickContrastingVoice(primaryVoice: string, gender?: string): string {
  if (gender === "male") {
    const males = ["Charon", "Puck", "Fenrir"];
    return males.find((v) => v !== primaryVoice) ?? "Puck";
  }
  const females = ["Zephyr", "Kore"];
  return females.find((v) => v !== primaryVoice) ?? (primaryVoice === "Zephyr" ? "Kore" : "Zephyr");
}

function buildConversationalStyle(params: {
  style?: string;
  persona?: string;
  conversationalMode?: boolean;
  mood?: string;
}): string {
  const parts: string[] = [];
  if (params.persona && params.persona.trim()) {
    parts.push(params.persona.trim());
  }
  if (params.style && params.style.trim()) {
    parts.push(params.style.trim());
  }
  if (params.mood && params.mood.trim()) {
    parts.push(params.mood.trim());
  }
  if (params.conversationalMode !== false) {
    parts.push(
      "Speak natural Cambodian Khmer with genuine human warmth, expressive melodic intonation (ទឹកដម), relaxed everyday pacing, natural micro-pauses between clauses, and soft lifelike breathing like real people conversing face-to-face—never robotic or monotone."
    );
  }
  return parts.join(". ").slice(0, 650);
}

function extractApiError(lastError: unknown): { message: string; statusCode: number } {
  let friendlyMessage = "Failed to synthesize Khmer audio.";
  let statusCode = 502;
  if (lastError instanceof Error) {
    friendlyMessage = lastError.message;
    try {
      const parsed = JSON.parse(lastError.message);
      if (parsed?.error?.message) {
        friendlyMessage = parsed.error.message;
      }
      if (parsed?.error?.code === 503 || parsed?.error?.code === 429) {
        statusCode = 503;
      }
    } catch {
      if (
        lastError.message.includes("503") ||
        lastError.message.includes("UNAVAILABLE")
      ) {
        statusCode = 503;
      }
    }
  }
  return { message: friendlyMessage, statusCode };
}

function isTransientError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("high demand")
  );
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      mode: "local-zero-api-key",
      ttsPreviewReady: Boolean(
        process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"
      ),
    });
  });

  app.get("/api/catalog", (_req, res) => {
    try {
      const assetsDir = path.resolve(__dirname, "public", "assets", "aistudio");
      const voicesManifest = JSON.parse(
        fs.readFileSync(path.join(assetsDir, "voices-manifest_0c1e0dff.json"), "utf-8")
      );
      const voicePresets = JSON.parse(
        fs.readFileSync(path.join(assetsDir, "voice_presets_d9d76a60.json"), "utf-8")
      );
      const sampleStoryboard = JSON.parse(
        fs.readFileSync(path.join(assetsDir, "sample_storyboard_e156eaf0.json"), "utf-8")
      );

      res.json({
        voicesManifest,
        voicePresets,
        sampleStoryboard,
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : "Failed to load unified catalog.",
      });
    }
  });

  app.post("/api/tts/listen", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(503).json({
        error: "Server speech preview key is not available in this environment.",
      });
      return;
    }

    const {
      text,
      gender,
      preset,
      style,
      persona,
      prebuiltVoice,
      conversationalMode = true,
    } = req.body ?? {};

    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Text is required for audio synthesis." });
      return;
    }

    const trimmedText = text.trim().slice(0, 1800);
    const voiceName = pickPrebuiltVoice(
      typeof gender === "string" ? gender : undefined,
      typeof preset === "string" ? preset : undefined,
      typeof prebuiltVoice === "string" ? prebuiltVoice : undefined
    );
    const cleanStyle = buildConversationalStyle({
      style: typeof style === "string" ? style : undefined,
      persona: typeof persona === "string" ? persona : undefined,
      conversationalMode: Boolean(conversationalMode),
    });

    const attempts: Array<{ model: string; delayMs: number }> = [
      { model: "gemini-3.8-flash-tts", delayMs: 0 },
      { model: "gemini-3.8-flash-tts", delayMs: 450 },
      { model: "gemini-3.8-flash-lite-tts", delayMs: 300 },
      { model: "gemini-3.8-flash-lite-tts", delayMs: 700 },
    ];

    let lastError: unknown = null;

    for (const attempt of attempts) {
      if (attempt.delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
      }

      try {
        const response = await ttsAi.models.generateContent({
          model: attempt.model,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: trimmedText,
                  speechMetadata: {
                    style: cleanStyle,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find((p) => p.inlineData?.data);
        const base64Audio = audioPart?.inlineData?.data;
        if (!base64Audio) {
          lastError = new Error("No audio payload returned from speech synthesizer.");
          continue;
        }

        const wavBuffer = Buffer.from(base64Audio, "base64");
        if (wavBuffer.length === 0) {
          lastError = new Error("Empty WAV buffer returned from speech synthesizer.");
          continue;
        }

        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "no-store");
        res.send(wavBuffer);
        return;
      } catch (error) {
        lastError = error;
        if (!isTransientError(error)) {
          break;
        }
      }
    }

    const { message, statusCode } = extractApiError(lastError);
    res.status(statusCode).json({ error: message });
  });

  app.post("/api/tts/dialogue", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(503).json({
        error: "Server speech preview key is not available in this environment.",
      });
      return;
    }

    const { speakerA, speakerB, turns, mood } = req.body ?? {};
    if (!Array.isArray(turns) || turns.length === 0) {
      res.status(400).json({ error: "At least one dialogue turn is required." });
      return;
    }

    const nameA =
      typeof speakerA?.name === "string" && speakerA.name.trim()
        ? speakerA.name.trim()
        : "Sota";
    const nameB =
      typeof speakerB?.name === "string" && speakerB.name.trim() && speakerB.name.trim() !== nameA
        ? speakerB.name.trim()
        : nameA === "Sophon"
        ? "Sota"
        : "Sophon";

    const voiceA = pickPrebuiltVoice(
      speakerA?.gender,
      speakerA?.preset,
      speakerA?.prebuiltVoice
    );
    let voiceB = pickPrebuiltVoice(
      speakerB?.gender,
      speakerB?.preset,
      speakerB?.prebuiltVoice
    );
    if (voiceB === voiceA) {
      voiceB = pickContrastingVoice(voiceA, speakerB?.gender);
    }

    const styleA = buildConversationalStyle({
      persona: speakerA?.persona,
      style: speakerA?.style,
      mood: typeof mood === "string" ? mood : undefined,
      conversationalMode: true,
    });
    const styleB = buildConversationalStyle({
      persona: speakerB?.persona,
      style: speakerB?.style,
      mood: typeof mood === "string" ? mood : undefined,
      conversationalMode: true,
    });

    const parts = turns
      .filter((t: { text?: unknown }) => typeof t?.text === "string" && t.text.trim())
      .slice(0, 16)
      .map((turn: { speakerKey?: string; text: string }) => {
        const isA = turn.speakerKey !== "B";
        const speakerLabel = isA ? nameA : nameB;
        return {
          text: `${speakerLabel}: ${turn.text.trim().slice(0, 500)}`,
          speechMetadata: {
            speaker: speakerLabel,
            style: isA ? styleA : styleB,
          },
        };
      });

    if (parts.length === 0) {
      res.status(400).json({ error: "Dialogue turns must contain non-empty text." });
      return;
    }

    const attempts = [0, 450, 900];
    let lastError: unknown = null;

    for (const delayMs of attempts) {
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }

      try {
        const response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-tts",
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: nameA,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: voiceA },
                    },
                  },
                  {
                    speaker: nameB,
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: voiceB },
                    },
                  },
                ],
              },
            },
          },
        });

        const respParts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = respParts.find((p) => p.inlineData?.data);
        const base64Audio = audioPart?.inlineData?.data;
        if (!base64Audio) {
          lastError = new Error("No dialogue audio payload returned.");
          continue;
        }

        const wavBuffer = Buffer.from(base64Audio, "base64");
        if (wavBuffer.length === 0) {
          lastError = new Error("Empty dialogue WAV buffer returned.");
          continue;
        }

        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "no-store");
        res.send(wavBuffer);
        return;
      } catch (error) {
        lastError = error;
        if (!isTransientError(error)) {
          break;
        }
      }
    }

    const { message, statusCode } = extractApiError(lastError);
    res.status(statusCode).json({ error: message });
  });

  app.post("/api/khmer/conversationalize", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      res.status(503).json({
        error: "Server AI key is not configured in this environment.",
      });
      return;
    }

    const { text, mode = "single", speakerAName = "Sota", speakerBName = "Sophon" } =
      req.body ?? {};
    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Input text is required." });
      return;
    }

    try {
      if (mode === "dialogue") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Convert this Khmer topic or script into a natural, warm, lifelike 2-person spoken Cambodian conversation between ${speakerAName} (Speaker A) and ${speakerBName} (Speaker B). Use authentic everyday spoken Khmer words and gentle particles (like ចាស, បាទ, ណា៎, អូ៎, ហ្នឹងហើយ, មែនតើ!), convert numbers into Khmer words, and place occasional natural <breath> or <laugh> cues where humans naturally pause or chuckle. Keep it to 4 to 6 short natural turns.\n\nInput:\n${text.trim().slice(0, 1500)}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                turns: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      speakerKey: {
                        type: Type.STRING,
                        description: "Either 'A' or 'B'",
                      },
                      text: {
                        type: Type.STRING,
                        description: "Natural spoken Khmer dialogue line",
                      },
                    },
                  },
                },
              },
            },
          },
        });

        const parsed = JSON.parse((response.text ?? "{}").trim());
        res.json({ turns: Array.isArray(parsed.turns) ? parsed.turns : [] });
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Rewrite this Khmer text so it sounds warm, natural, expressive, and genuinely conversational—like a Cambodian person speaking face-to-face to a friend or listener (មានទឹកដម ដូចមនុស្សនិយាយគ្នាពិតៗ). Preserve the exact meaning, use natural spoken Cambodian phrasing and gentle particles (ចាស/បាទ, ណា៎, អូ៎) only where fitting, write numbers in Khmer words, and include 1-2 natural <breath> or "..." pauses for realistic human cadence. Return ONLY the rewritten Khmer text.\n\nInput:\n${text.trim().slice(0, 1500)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ text: (response.text ?? text).trim() });
    } catch (error) {
      const { message, statusCode } = extractApiError(error);
      res.status(statusCode).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ApsaraVox Studio running on http://0.0.0.0:${PORT}`);
  });
}

createApp();
