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

const EMOTION_DIRECTIONS: Record<string, string> = {
  natural:
    "Speak in a relaxed, genuine everyday conversational tone with warm human presence, natural Khmer pitch melody, and soft audible breaths between phrases",
  happy_laugh:
    "Speak with genuine joy, a bright audible smile in the voice, cheerful upbeat warmth, and natural light chuckles or laughter woven effortlessly into the speech",
  sad_tearful:
    "Speak with genuine deep sadness and heartache, low tender trembling tone, heavy audible sighs, slow fragile pauses, and quiet emotional vulnerability",
  crying_sobbing:
    "Speak with a breaking, tear-filled voice as if actively crying or fighting back sobs—quivering pitch, wet choked-up breath catches, trembling pauses, and raw heartfelt grief",
  angry_intense:
    "Speak with sharp, intense genuine anger and frustration—tense forceful delivery, sharp audible exhales, urgent firm emphasis, and heightened emotional edge",
  surprised_gasp:
    "Speak with sudden genuine astonishment—quick audible gasp, lifted expressive pitch, spontaneous breathless reaction, and lively disbelief",
  whisper_secret:
    "Speak in a close-mic, airy, breathy whisper as if sharing a secret right beside the listener—soft delicate consonants, gentle audible breathiness, and hushed intimacy",
  empathetic_comfort:
    "Speak with deep tenderness, gentle compassion, and soothing reassurance as if comforting a close friend in distress—soft warm breaths and heartfelt caring cadence",
};

const BREATH_DIRECTIONS: Record<string, string> = {
  subtle:
    "Include light, subtle natural breathing between sentences so speech sounds organic.",
  natural:
    "Include realistic, clearly audible human breathing—soft inhales before phrases, natural breath transitions, and micro-pauses just like a real person talking.",
  expressive:
    "Make human breath sounds vivid and emotionally expressive—audible inhales, sighs, breath catches, vocal airiness, and realistic throat/breath texture like intimate live conversation.",
};

function normalizeVocalTagsForGeminiTts(input: string): string {
  // Gemini 3.8 TTS supports <breath>, <laugh>, <gasp>; map <sigh>/<sob>/<cry> to <breath> so tags never get read aloud literally
  return input
    .replace(/<(?:sigh|sob|cry)>/gi, "<breath>")
    .replace(/\s{2,}/g, " ")
    .trim();
}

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
  emotion?: string;
  breathLevel?: string;
}): string {
  const parts: string[] = [];
  if (params.emotion && EMOTION_DIRECTIONS[params.emotion]) {
    parts.push(EMOTION_DIRECTIONS[params.emotion]);
  }
  if (params.breathLevel && BREATH_DIRECTIONS[params.breathLevel]) {
    parts.push(BREATH_DIRECTIONS[params.breathLevel]);
  } else if (params.conversationalMode !== false) {
    parts.push(BREATH_DIRECTIONS.natural);
  }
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
      "Speak authentic Cambodian Khmer with lifelike human intonation (ទឹកដម), natural emotional dynamics, and real conversational cadence—never robotic or monotone."
    );
  }
  return parts.join(". ").slice(0, 900);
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
      emotion = "natural",
      breathLevel = "natural",
    } = req.body ?? {};

    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Text is required for audio synthesis." });
      return;
    }

    const trimmedText = normalizeVocalTagsForGeminiTts(text.trim().slice(0, 1800));
    const voiceName = pickPrebuiltVoice(
      typeof gender === "string" ? gender : undefined,
      typeof preset === "string" ? preset : undefined,
      typeof prebuiltVoice === "string" ? prebuiltVoice : undefined
    );
    const cleanStyle = buildConversationalStyle({
      style: typeof style === "string" ? style : undefined,
      persona: typeof persona === "string" ? persona : undefined,
      conversationalMode: Boolean(conversationalMode),
      emotion: typeof emotion === "string" ? emotion : "natural",
      breathLevel: typeof breathLevel === "string" ? breathLevel : "natural",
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

    const { speakerA, speakerB, turns, mood, breathLevel = "natural" } = req.body ?? {};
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

    const parts = turns
      .filter((t: { text?: unknown }) => typeof t?.text === "string" && t.text.trim())
      .slice(0, 16)
      .map((turn: { speakerKey?: string; text: string; emotion?: string }) => {
        const isA = turn.speakerKey !== "B";
        const speakerLabel = isA ? nameA : nameB;
        const speakerObj = isA ? speakerA : speakerB;
        const turnStyle = buildConversationalStyle({
          persona: speakerObj?.persona,
          style: speakerObj?.style,
          mood: typeof mood === "string" ? mood : undefined,
          emotion: typeof turn.emotion === "string" ? turn.emotion : "natural",
          breathLevel: typeof breathLevel === "string" ? breathLevel : "natural",
          conversationalMode: true,
        });
        return {
          text: `${speakerLabel}: ${normalizeVocalTagsForGeminiTts(turn.text.trim().slice(0, 500))}`,
          speechMetadata: {
            speaker: speakerLabel,
            style: turnStyle,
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

    const {
      text,
      mode = "single",
      speakerAName = "Sota",
      speakerBName = "Sophon",
      emotion = "natural",
    } = req.body ?? {};
    if (typeof text !== "string" || !text.trim()) {
      res.status(400).json({ error: "Input text is required." });
      return;
    }

    const emotionHint =
      EMOTION_DIRECTIONS[emotion] ?? EMOTION_DIRECTIONS.natural;

    try {
      if (mode === "dialogue") {
        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `Convert this Khmer topic or script into a natural, deeply expressive 2-person spoken Cambodian conversation between ${speakerAName} (Speaker A) and ${speakerBName} (Speaker B). Target emotional tone: ${emotionHint}. Use authentic everyday spoken Cambodian Khmer phrasing and particles (ចាស, បាទ, ណា៎, អូ៎, ហ្នឹងហើយ, ហ៊ឹម..., អូយ!), convert numbers into Khmer words, and weave realistic breath/vocal cues (<breath>, <laugh>, <gasp>) where humans naturally breathe, laugh, gasp, or catch their breath. Return 4 to 6 natural turns and specify each turn's emotion from: natural, happy_laugh, sad_tearful, crying_sobbing, angry_intense, surprised_gasp, whisper_secret, empathetic_comfort.\n\nInput:\n${text.trim().slice(0, 1500)}`,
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
                      emotion: {
                        type: Type.STRING,
                        description: "Emotion key for this turn",
                      },
                      text: {
                        type: Type.STRING,
                        description: "Natural spoken Khmer dialogue line with breath/laugh/gasp cues",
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
        contents: `Rewrite this Khmer text so it sounds like a real human speaking naturally with genuine emotion and audible breathing. Target emotional delivery: ${emotionHint}. Use natural spoken Cambodian phrasing and particles (ចាស/បាទ, ណា៎, អូ៎, ហ៊ឹម...) where fitting, write numbers in Khmer words, and include 1-3 realistic vocal/breath cues (<breath>, <laugh>, <gasp>, or "..." pauses) matching the emotion. Return ONLY the rewritten Khmer text.\n\nInput:\n${text.trim().slice(0, 1500)}`,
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
