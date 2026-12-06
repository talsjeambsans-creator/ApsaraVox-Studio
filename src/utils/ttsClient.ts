import {
  VOICE_PRESETS,
  type ApsaraVoice,
  type BreathLevel,
  type EmotionKey,
  type PresetKey,
} from "../data/unifiedCatalog";

export interface DialogueTurn {
  id: string;
  speakerKey: "A" | "B";
  emotion?: EmotionKey;
  text: string;
}

export async function synthesizeKhmerPreview(params: {
  text: string;
  voice?: ApsaraVoice;
  preset?: PresetKey;
  emotion?: EmotionKey;
  breathLevel?: BreathLevel;
  styleOverride?: string;
  conversationalMode?: boolean;
}): Promise<{ url: string; blob: Blob }> {
  const effectivePreset =
    params.preset ?? params.voice?.recommendedPreset ?? "storyteller";
  const presetObj = VOICE_PRESETS[effectivePreset];

  const res = await fetch("/api/tts/listen", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: params.text,
      voiceName: params.voice?.name,
      gender: params.voice?.gender ?? "female",
      preset: effectivePreset,
      emotion: params.emotion ?? "natural",
      breathLevel: params.breathLevel ?? "natural",
      style: params.styleOverride ?? presetObj?.style,
      persona: params.voice?.conversationalPersona,
      prebuiltVoice: params.voice?.prebuiltVoice,
      conversationalMode: params.conversationalMode ?? true,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      errBody.error || `Speech preview failed (HTTP ${res.status})`
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.startsWith("audio/")) {
    throw new Error("Unexpected response format from speech preview endpoint.");
  }

  const blob = await res.blob();
  if (blob.size === 0) {
    throw new Error("Received empty audio buffer.");
  }

  return {
    url: URL.createObjectURL(blob),
    blob,
  };
}

export async function synthesizeKhmerDialogue(params: {
  speakerA: ApsaraVoice;
  speakerB: ApsaraVoice;
  presetA?: PresetKey;
  presetB?: PresetKey;
  breathLevel?: BreathLevel;
  turns: DialogueTurn[];
  mood?: string;
}): Promise<{ url: string; blob: Blob }> {
  const pA = VOICE_PRESETS[params.presetA ?? params.speakerA.recommendedPreset];
  const pB = VOICE_PRESETS[params.presetB ?? params.speakerB.recommendedPreset];

  const res = await fetch("/api/tts/dialogue", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      speakerA: {
        name: params.speakerA.name,
        gender: params.speakerA.gender,
        preset: pA.key,
        style: pA.style,
        persona: params.speakerA.conversationalPersona,
        prebuiltVoice: params.speakerA.prebuiltVoice,
      },
      speakerB: {
        name: params.speakerB.name,
        gender: params.speakerB.gender,
        preset: pB.key,
        style: pB.style,
        persona: params.speakerB.conversationalPersona,
        prebuiltVoice: params.speakerB.prebuiltVoice,
      },
      breathLevel: params.breathLevel ?? "natural",
      turns: params.turns.map((t) => ({
        speakerKey: t.speakerKey,
        emotion: t.emotion ?? "natural",
        text: t.text,
      })),
      mood: params.mood,
    }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      errBody.error || `Dialogue synthesis failed (HTTP ${res.status})`
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.startsWith("audio/")) {
    throw new Error("Unexpected response format from dialogue endpoint.");
  }

  const blob = await res.blob();
  if (blob.size === 0) {
    throw new Error("Received empty dialogue audio buffer.");
  }

  return {
    url: URL.createObjectURL(blob),
    blob,
  };
}

export async function conversationalizeKhmerText(params: {
  text: string;
  mode: "single" | "dialogue";
  speakerAName?: string;
  speakerBName?: string;
  emotion?: EmotionKey;
}): Promise<{
  text?: string;
  turns?: Array<{ speakerKey: "A" | "B"; emotion?: EmotionKey; text: string }>;
}> {
  const res = await fetch("/api/khmer/conversationalize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      errBody.error || `Failed to conversationalize Khmer text (HTTP ${res.status})`
    );
  }

  return res.json();
}
