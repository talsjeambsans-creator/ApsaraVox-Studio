import React, { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Trash2,
  User,
  Users,
  Volume2,
  Wand2,
  Wind,
} from "lucide-react";
import {
  EMOTION_MODES,
  VOICE_PRESETS,
  type ApsaraVoice,
  type BreathLevel,
  type EmotionKey,
  type PresetKey,
} from "../data/unifiedCatalog";
import { normalizeKhmerText } from "../utils/khmerUtils";
import {
  conversationalizeKhmerText,
  synthesizeKhmerDialogue,
  synthesizeKhmerPreview,
  type DialogueTurn,
} from "../utils/ttsClient";
import { KhmerAudioPlayer } from "./KhmerAudioPlayer";

interface KhmerListeningViewProps {
  voices: ApsaraVoice[];
}

interface ListenClip {
  id: string;
  voiceName: string;
  presetLabel: string;
  text: string;
  url: string;
  downloadName: string;
  durationSec?: number;
  createdAt: string;
}

const TEST_PHRASES: Array<{
  id: string;
  label: string;
  preset: PresetKey;
  emotion: EmotionKey;
  breath: BreathLevel;
  text: string;
}> = [
  {
    id: "happy",
    label: "សើចសប្បាយ",
    preset: "short_reel",
    emotion: "happy_laugh",
    breath: "natural",
    text: "អូហូ! <laugh> <breath> ពិតមែនហ្អីបង? ឮហើយសប្បាយចិត្តចង់ហោះហ្មង! <laugh> តោះយើងទៅញ៉ាំអីឆ្ងាញ់ៗអបអរទាំងអស់គ្នា!",
  },
  {
    id: "sad",
    label: "សោកសៅ",
    preset: "storyteller",
    emotion: "sad_tearful",
    breath: "expressive",
    text: "ហ៊ឹម... <breath> ថ្ងៃនេះមេឃស្រទុំ ហើយខ្ញុំក៏នឹកដល់រឿងកន្លងមកដែរ... <breath> ពេលខ្លះគ្រាន់តែចង់ឱ្យពេលវេលាត្រឡប់ក្រោយវិញណាស់។",
  },
  {
    id: "cry",
    label: "យំខ្សឹកខ្សួល",
    preset: "storyteller",
    emotion: "crying_sobbing",
    breath: "expressive",
    text: "ហ្អឺ... <breath> ហេតុអ្វីបានជាទៅជាបែបនេះ? <breath> ខ្ញុំខំប្រឹងអស់ពីចិត្តហើយ... <breath> តែចុងក្រោយនៅតែបាត់បង់គ្រប់យ៉ាង...",
  },
  {
    id: "angry",
    label: "ខឹង",
    preset: "news_anchor",
    emotion: "angry_intense",
    breath: "expressive",
    text: "បានហើយ! <breath> ខ្ញុំទ្រាំស្តាប់យូរណាស់ហើយ! ហេតុអ្វីមិននិយាយការពិតតាំងពីដំបូងមក? <breath> កុំមកដោះសាទៀតអី!",
  },
  {
    id: "surprise",
    label: "ភ្ញាក់ផ្អើល",
    preset: "short_reel",
    emotion: "surprised_gasp",
    breath: "expressive",
    text: "អ្ហា៎! <gasp> <breath> មែនឬអត់ហ្នឹង?! ខ្ញុំស្មានមិនដល់សោះថាបងមកដល់ទីនេះដោយមិនប្រាប់មុនអ៊ីចឹង!",
  },
  {
    id: "whisper",
    label: "ខ្សឹប",
    preset: "storyteller",
    emotion: "whisper_secret",
    breath: "expressive",
    text: "ស៊ូ... កុំនិយាយឮពេកណា៎... <breath> ខ្ញុំប្រាប់អាថ៌កំបាំងមួយឱ្យដឹង តែកុំប្រាប់អ្នកណាផ្សេងឱ្យសោះ!",
  },
];

const DIALOGUE_MOODS = [
  {
    id: "emotional_comfort",
    label: "សោកសៅ យំ & លួងលោម",
    prompt:
      "Deeply emotional Cambodian conversation where one friend cries softly with trembling breaths and the other gently comforts them with warm empathy",
  },
  {
    id: "friends_laugh",
    label: "សើចសប្បាយ ជជែកលេង",
    prompt:
      "Joyful, lively Cambodian friends laughing together naturally over coffee with bright smiles and audible breaths",
  },
  {
    id: "intense_argument",
    label: "ប្រកែកគ្នា (ខឹង & ពន្យល់)",
    prompt:
      "Dramatic tense Cambodian conversation with genuine anger, sharp exhales, emotional confrontation, and honest reaction",
  },
  {
    id: "podcast_hosts",
    label: "ផតខាសមានទឹកដមធម្មជាតិ",
    prompt:
      "Engaging, warm Cambodian podcast co-hosts having an authentic lively conversation with natural breathing",
  },
];

const DIALOGUE_PRESETS: Array<{
  id: string;
  label: string;
  moodId: string;
  speakerA: string;
  speakerB: string;
  turns: Array<{ speakerKey: "A" | "B"; emotion: EmotionKey; text: string }>;
}> = [
  {
    id: "comfort",
    label: "យំសោកសៅ & លួងលោម",
    moodId: "emotional_comfort",
    speakerA: "Sota",
    speakerB: "Sophon",
    turns: [
      {
        speakerKey: "A",
        emotion: "crying_sobbing",
        text: "បងសុផុន... <breath> ថ្ងៃនេះខ្ញុំទ្រាំលែងបានហើយ... ការងារបរាជ័យទៀតហើយ <breath> ខ្ញុំមិនដឹងត្រូវធ្វើម៉េចទៀតទេ...",
      },
      {
        speakerKey: "B",
        emotion: "empathetic_comfort",
        text: "កុំយំអីសុតា... <breath> ដកដង្ហើមឱ្យស្រួលសិនណា៎។ បងនៅទីនេះស្តាប់អូនគ្រប់យ៉ាង ការបរាជ័យម្តងនេះមិនមែនជាទីបញ្ចប់ទេ។",
      },
      {
        speakerKey: "A",
        emotion: "sad_tearful",
        text: "ចាស... <breath> អរគុណបងណាស់ដែលនៅក្បែរលួងលោមខ្ញុំ... ពេលបាននិយាយចេញមក ខ្ញុំធូរចិត្តបន្តិចហើយ។",
      },
      {
        speakerKey: "B",
        emotion: "happy_laugh",
        text: "ហ្នឹងហើយ! <laugh> <breath> តោះ ជូតទឹកភ្នែកចេញ រួចទៅរកអីក្តៅៗញ៉ាំជាមួយបងណា៎!",
      },
    ],
  },
  {
    id: "happy_chat",
    label: "សើចសប្បាយនៅហាងកាហ្វេ",
    moodId: "friends_laugh",
    speakerA: "Bosba",
    speakerB: "Dara",
    turns: [
      {
        speakerKey: "A",
        emotion: "surprised_gasp",
        text: "អ្ហា៎ តារា! <gasp> <breath> ឯងទើបមកពីណាហ្នឹង ស្មានមិនដល់សោះថាជួបគ្នានៅទីនេះ!",
      },
      {
        speakerKey: "B",
        emotion: "happy_laugh",
        text: "ហាសហា <laugh> <breath> មែនតើ! ខ្ញុំទើបចេញពីប្រជុំហើយឃ្លានកាហ្វេពេក ចៃដន្យជួបឯងតែម្តង!",
      },
      {
        speakerKey: "A",
        emotion: "happy_laugh",
        text: "សំណាងល្អមែន! <laugh> មកអង្គុយទីនេះមក យើងមានរឿងកំប្លែងចង់និយាយប្រាប់ឯងច្រើនណាស់!",
      },
    ],
  },
  {
    id: "angry_drama",
    label: "ឈ្លោះប្រកែក (ខឹង & ភ្ញាក់ផ្អើល)",
    moodId: "intense_argument",
    speakerA: "Arun",
    speakerB: "Neary",
    turns: [
      {
        speakerKey: "A",
        emotion: "angry_intense",
        text: "នារី! <breath> ហេតុអ្វីបានជាអូនលុបឯកសារនោះចោលដោយមិនសួរបងមួយម៉ាត់អ៊ីចឹង?! បងខំធ្វើពេញមួយសប្តាហ៍ណា៎!",
      },
      {
        speakerKey: "B",
        emotion: "surprised_gasp",
        text: "អ្ហា៎! <gasp> <breath> មិនមែនអូនលុបទេបង! ព្រឹកមិញកុំព្យូទ័រគាំង រួចអូនបាន Save ទុកក្នុង Folder ផ្សេងតើ!",
      },
      {
        speakerKey: "A",
        emotion: "empathetic_comfort",
        text: "អូ៎... <breath> អ៊ីចឹងទេហ្អី? សុំទោសផងណា៎នារី... មិញបងភ័យហើយខឹងជ្រុលពេក...",
      },
    ],
  },
];

export const KhmerListeningView: React.FC<KhmerListeningViewProps> = ({
  voices,
}) => {
  const [mode, setMode] = useState<"single" | "dialogue">("single");

  // Single-speaker state
  const [text, setText] = useState(TEST_PHRASES[0].text);
  const [selectedVoiceName, setSelectedVoiceName] = useState("Sota");
  const [selectedPreset, setSelectedPreset] = useState<PresetKey>("storyteller");
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionKey>("happy_laugh");
  const [breathLevel, setBreathLevel] = useState<BreathLevel>("natural");
  const [autoNormalize, setAutoNormalize] = useState(true);
  const [conversationalMode, setConversationalMode] = useState(true);
  const [rewriting, setRewriting] = useState(false);

  // 2-person dialogue state
  const [speakerAName, setSpeakerAName] = useState("Sota");
  const [speakerBName, setSpeakerBName] = useState("Sophon");
  const [moodId, setMoodId] = useState(DIALOGUE_MOODS[0].id);
  const [turns, setTurns] = useState<DialogueTurn[]>(() =>
    DIALOGUE_PRESETS[0].turns.map((t, i) => ({
      id: `turn_${i + 1}`,
      speakerKey: t.speakerKey,
      emotion: t.emotion,
      text: t.text,
    }))
  );
  const [dialogueTopic, setDialogueTopic] = useState("");
  const [generatingDialogue, setGeneratingDialogue] = useState(false);

  // Playback & history state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clips, setClips] = useState<ListenClip[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [copiedCloneCmd, setCopiedCloneCmd] = useState(false);

  const selectedVoice = useMemo(
    () => voices.find((v) => v.name === selectedVoiceName) ?? voices[0],
    [voices, selectedVoiceName]
  );

  const speakerAVoice = useMemo(
    () => voices.find((v) => v.name === speakerAName) ?? voices[0],
    [voices, speakerAName]
  );

  const speakerBVoice = useMemo(
    () =>
      voices.find((v) => v.name === speakerBName) ??
      voices.find((v) => v.name !== speakerAVoice?.name) ??
      voices[0],
    [voices, speakerBName, speakerAVoice]
  );

  const spokenText = useMemo(
    () => (autoNormalize ? normalizeKhmerText(text) : text),
    [text, autoNormalize]
  );

  const activeClip = useMemo(
    () => clips.find((c) => c.id === activeClipId) ?? clips[0] ?? null,
    [clips, activeClipId]
  );

  const localCloneCommand = useMemo(() => {
    if (mode === "dialogue") {
      return `python scripts/khmer_tts.py --dialogue-json dialogue.json --breath-level ${breathLevel} --output conversation_48khz.wav`;
    }
    const voiceName = selectedVoice?.name ?? "Sota";
    const safeText = spokenText.trim().replace(/"/g, '\\"');
    return `python scripts/khmer_tts.py --voice "${voiceName}" --preset "${selectedPreset}" --emotion "${selectedEmotion}" --breath-level "${breathLevel}" --text "${safeText}" --output "${voiceName.toLowerCase()}_${selectedEmotion}.wav"`;
  }, [mode, selectedVoice, selectedPreset, selectedEmotion, breathLevel, spokenText]);

  const handleCopyCloneCmd = async () => {
    await navigator.clipboard.writeText(localCloneCommand);
    setCopiedCloneCmd(true);
    setTimeout(() => setCopiedCloneCmd(false), 1800);
  };

  const handleInsertTag = (tag: string) => {
    setText((prev) => `${prev.trimEnd()} ${tag} `);
  };

  const handleMakeConversational = async () => {
    if (!text.trim()) return;
    setRewriting(true);
    setError(null);
    try {
      const res = await conversationalizeKhmerText({
        text: text.trim(),
        mode: "single",
        speakerAName: selectedVoice?.name,
        emotion: selectedEmotion,
      });
      if (res.text) {
        setText(res.text);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to rewrite Khmer text."
      );
    } finally {
      setRewriting(false);
    }
  };

  const handleGenerateDialogueScript = async () => {
    const seed =
      dialogueTopic.trim() ||
      "មិត្តភក្តិពីរនាក់ជជែកគ្នាដោយមានការសើចសប្បាយ ការព្រួយបារម្ភ និងការលួងលោមគ្នា។";
    setGeneratingDialogue(true);
    setError(null);
    try {
      const res = await conversationalizeKhmerText({
        text: seed,
        mode: "dialogue",
        speakerAName: speakerAVoice?.name ?? "Sota",
        speakerBName: speakerBVoice?.name ?? "Sophon",
        emotion: selectedEmotion,
      });
      if (Array.isArray(res.turns) && res.turns.length > 0) {
        setTurns(
          res.turns.map((t, i) => ({
            id: `turn_${Date.now()}_${i}`,
            speakerKey: t.speakerKey === "B" ? "B" : "A",
            emotion:
              t.emotion && t.emotion in EMOTION_MODES
                ? t.emotion
                : "natural",
            text: t.text,
          }))
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate conversational script."
      );
    } finally {
      setGeneratingDialogue(false);
    }
  };

  const handleSynthesizeSingle = async () => {
    const clean = spokenText.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const { url } = await synthesizeKhmerPreview({
        text: clean,
        voice: selectedVoice,
        preset: selectedPreset,
        emotion: selectedEmotion,
        breathLevel,
        conversationalMode,
      });
      const id = `clip_${Date.now()}`;
      const newClip: ListenClip = {
        id,
        voiceName: `${selectedVoice?.name ?? "Khmer"} · ${EMOTION_MODES[selectedEmotion].khmerLabel}`,
        presetLabel: VOICE_PRESETS[selectedPreset].khmerLabel,
        text: clean,
        url,
        downloadName: `${(selectedVoice?.name ?? "khmer").toLowerCase()}_${selectedEmotion}.wav`,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      setClips((prev) => [newClip, ...prev].slice(0, 12));
      setActiveClipId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate audio.");
    } finally {
      setLoading(false);
    }
  };

  const handleSynthesizeDialogue = async () => {
    if (!speakerAVoice || !speakerBVoice) return;
    const cleanedTurns = turns
      .map((t) => ({
        ...t,
        text: autoNormalize ? normalizeKhmerText(t.text).trim() : t.text.trim(),
      }))
      .filter((t) => t.text.length > 0);

    if (cleanedTurns.length === 0) return;

    setLoading(true);
    setError(null);
    const moodObj = DIALOGUE_MOODS.find((m) => m.id === moodId) ?? DIALOGUE_MOODS[0];

    try {
      const { url } = await synthesizeKhmerDialogue({
        speakerA: speakerAVoice,
        speakerB: speakerBVoice,
        breathLevel,
        turns: cleanedTurns,
        mood: moodObj.prompt,
      });
      const id = `dlg_${Date.now()}`;
      const summary = cleanedTurns
        .map((t) => `${t.speakerKey === "A" ? speakerAVoice.name : speakerBVoice.name}: ${t.text}`)
        .join(" / ");
      const newClip: ListenClip = {
        id,
        voiceName: `${speakerAVoice.name} × ${speakerBVoice.name}`,
        presetLabel: moodObj.label,
        text: summary,
        url,
        downloadName: `dialogue_${speakerAVoice.name.toLowerCase()}_${speakerBVoice.name.toLowerCase()}.wav`,
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };
      setClips((prev) => [newClip, ...prev].slice(0, 12));
      setActiveClipId(id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to synthesize 2-person dialogue."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePlayOriginalApsara = () => {
    if (!selectedVoice?.sampleUrl) return;
    setError(null);
    const id = `orig_${selectedVoice.id}_${Date.now()}`;
    const newClip: ListenClip = {
      id,
      voiceName: selectedVoice.name,
      presetLabel: "សំឡេងដើម Apsara",
      text: selectedVoice.refText,
      url: selectedVoice.sampleUrl,
      downloadName: selectedVoice.filePath,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };
    setClips((prev) => [newClip, ...prev].slice(0, 12));
    setActiveClipId(id);
  };

  const handleSelectVoice = (name: string) => {
    setSelectedVoiceName(name);
    const v = voices.find((item) => item.name === name);
    if (v) setSelectedPreset(v.recommendedPreset);
  };

  const handleLoadDialoguePreset = (presetId: string) => {
    const found = DIALOGUE_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setSpeakerAName(found.speakerA);
    setSpeakerBName(found.speakerB);
    setMoodId(found.moodId);
    setTurns(
      found.turns.map((t, idx) => ({
        id: `turn_${Date.now()}_${idx}`,
        speakerKey: t.speakerKey,
        emotion: t.emotion,
        text: t.text,
      }))
    );
  };

  const handleDownloadDialogueJson = () => {
    const payload = turns
      .filter((t) => t.text.trim())
      .map((t) => {
        const v = t.speakerKey === "A" ? speakerAVoice : speakerBVoice;
        return {
          voice: v.name,
          preset: v.recommendedPreset,
          emotion: t.emotion ?? "natural",
          breath_level: breathLevel,
          text: autoNormalize ? normalizeKhmerText(t.text) : t.text,
        };
      });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dialogue.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteClip = (id: string) => {
    setClips((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target && target.url.startsWith("blob:")) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((c) => c.id !== id);
    });
    if (activeClipId === id) {
      setActiveClipId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Emotional & Conversational Khmer Studio */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                ស្ទូឌីយោសំឡេងខ្មែរ សម្តែងអារម្មណ៍ &amp; ខ្យល់ដង្ហើមពិតៗ
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                សើចសប្បាយ · សោកសៅ · យំខ្សឹកខ្សួល · ខឹង · ភ្ញាក់ផ្អើល · ខ្សឹប · មានខ្យល់ដង្ហើមដូចមនុស្សពិត
              </p>
            </div>

            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode("single")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === "single"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <User className="w-3.5 h-3.5" />
                និយាយទោលមានអារម្មណ៍
              </button>
              <button
                type="button"
                onClick={() => setMode("dialogue")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === "dialogue"
                    ? "bg-white text-blue-800 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                សន្ទនា ២ នាក់ ពិតៗ
              </button>
            </div>
          </div>

          {/* Audible Breath Control Bar (Shared) */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <Wind className="w-4 h-4 text-blue-700" />
              <span style={{ fontFamily: "var(--font-khmer)" }}>
                សំឡេងខ្យល់ដង្ហើម (Breathiness)៖
              </span>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded-lg">
              {(
                [
                  { id: "subtle", label: "តិចៗ" },
                  { id: "natural", label: "ធម្មជាតិ" },
                  { id: "expressive", label: "ច្បាស់មានអារម្មណ៍" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBreathLevel(b.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    breathLevel === b.id
                      ? "bg-blue-700 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  style={{ fontFamily: "var(--font-khmer)" }}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {mode === "single" ? (
            <>
              {/* 8 Emotion Modes */}
              <div>
                <label
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                  style={{ fontFamily: "var(--font-khmer)" }}
                >
                  ជ្រើសរើសអារម្មណ៍សម្តែង (Emotion &amp; Vocal Expression)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(Object.keys(EMOTION_MODES) as EmotionKey[]).map((key) => {
                    const em = EMOTION_MODES[key];
                    const active = selectedEmotion === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedEmotion(key)}
                        className={`px-2.5 py-2 text-left rounded-lg border text-xs transition-colors ${
                          active
                            ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <div className="truncate" style={{ fontFamily: "var(--font-khmer)" }}>
                          {em.khmerLabel}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate mt-0.5">
                          {em.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Emotional Phrase Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                {TEST_PHRASES.map((phrase) => (
                  <button
                    key={phrase.id}
                    type="button"
                    onClick={() => {
                      setText(phrase.text);
                      setSelectedPreset(phrase.preset);
                      setSelectedEmotion(phrase.emotion);
                      setBreathLevel(phrase.breath);
                    }}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                    style={{ fontFamily: "var(--font-khmer)" }}
                  >
                    គំរូ៖ {phrase.label}
                  </button>
                ))}
                {selectedVoice && (
                  <button
                    type="button"
                    onClick={() => {
                      setText(selectedVoice.conversationalSample);
                      setSelectedEmotion("natural");
                    }}
                    className="px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-800 rounded-md hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
                    style={{ fontFamily: "var(--font-khmer)" }}
                  >
                    សន្ទនា {selectedVoice.name}
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="បញ្ចូលអត្ថបទភាសាខ្មែរនៅទីនេះ..."
                  className="w-full px-4 py-3 text-base leading-relaxed bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  style={{ fontFamily: "var(--font-khmer)" }}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-slate-500">បញ្ចូលសំឡេង៖</span>
                    <button
                      type="button"
                      onClick={() => handleInsertTag("<breath>")}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      + ខ្យល់ដង្ហើម &lt;breath&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertTag("<laugh>")}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      + សើច &lt;laugh&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertTag("<gasp>")}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      + ភ្ញាក់ &lt;gasp&gt;
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertTag("...")}
                      className="px-2 py-1 text-[11px] font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                    >
                      + ដកដង្ហើម (...)
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={rewriting || !text.trim()}
                    onClick={handleMakeConversational}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-50 border border-amber-200 text-amber-900 rounded-lg hover:bg-amber-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {rewriting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    {rewriting
                      ? "កំពុងសម្រួល..."
                      : `សម្រួលតាមអារម្មណ៍ (${EMOTION_MODES[selectedEmotion].khmerLabel})`}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Voice Profile (23 Apsara Voices)
                  </label>
                  <select
                    value={selectedVoiceName}
                    onChange={(e) => handleSelectVoice(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name} — {v.khmerRole} ({v.language})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    VoxCPM2 Conversational Preset (4 Presets)
                  </label>
                  <select
                    value={selectedPreset}
                    onChange={(e) => setSelectedPreset(e.target.value as PresetKey)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {(Object.keys(VOICE_PRESETS) as PresetKey[]).map((key) => (
                      <option key={key} value={key}>
                        {VOICE_PRESETS[key].khmerLabel} ({VOICE_PRESETS[key].label})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={conversationalMode}
                      onChange={(e) => setConversationalMode(e.target.checked)}
                      className="accent-blue-700"
                    />
                    ទឹកដមសន្ទនាធម្មជាតិ (Natural Conversational Prosody)
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoNormalize}
                      onChange={(e) => setAutoNormalize(e.target.checked)}
                      className="accent-blue-700"
                    />
                    <Sparkles className="w-3.5 h-3.5 text-blue-700" />
                    បម្លែងលេខ &amp; ភាគរយជាអក្សរខ្មែរមុនពេលអាន
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedVoice?.sampleUrl && (
                    <button
                      type="button"
                      onClick={handlePlayOriginalApsara}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      ស្តាប់សំឡេងដើម {selectedVoice.name}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={loading || !spokenText.trim()}
                    onClick={handleSynthesizeSingle}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    {loading
                      ? "កំពុងបង្កើតសំឡេង..."
                      : `ស្តាប់ (${EMOTION_MODES[selectedEmotion].khmerLabel})`}
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* 2-Person Emotional Dialogue Mode */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {DIALOGUE_PRESETS.map((dp) => (
                  <button
                    key={dp.id}
                    type="button"
                    onClick={() => handleLoadDialoguePreset(dp.id)}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                    style={{ fontFamily: "var(--font-khmer)" }}
                  >
                    {dp.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    អ្នកនិយាយទី ១ (Speaker A)
                  </label>
                  <select
                    value={speakerAName}
                    onChange={(e) => setSpeakerAName(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name} ({v.gender === "female" ? "ស្រី" : "ប្រុស"} · {v.language})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    អ្នកនិយាយទី ២ (Speaker B)
                  </label>
                  <select
                    value={speakerBName}
                    onChange={(e) => setSpeakerBName(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.name}>
                        {v.name} ({v.gender === "female" ? "ស្រី" : "ប្រុស"} · {v.language})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    បរិយាកាសសន្ទនា (Mood)
                  </label>
                  <select
                    value={moodId}
                    onChange={(e) => setMoodId(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {DIALOGUE_MOODS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* AI Topic -> Natural Emotional Khmer Dialogue */}
              <div className="flex flex-col sm:flex-row gap-2 bg-amber-50/70 border border-amber-200/80 rounded-lg p-3">
                <input
                  type="text"
                  value={dialogueTopic}
                  onChange={(e) => setDialogueTopic(e.target.value)}
                  placeholder="បញ្ចូលសាច់រឿង ឬអារម្មណ៍ (ឧ. មិត្តភក្តិកំពុងយំសោកសៅ ហើយម្នាក់ទៀតលួងលោម)..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  style={{ fontFamily: "var(--font-khmer)" }}
                />
                <button
                  type="button"
                  disabled={generatingDialogue}
                  onClick={handleGenerateDialogueScript}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-700 text-white rounded-md hover:bg-amber-800 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {generatingDialogue ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  {generatingDialogue ? "កំពុងតែង..." : "បង្កើតសន្ទនាមានអារម្មណ៍ (AI)"}
                </button>
              </div>

              {/* Per-turn Editor with Emotion Selector */}
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {turns.map((turn, idx) => {
                  const isA = turn.speakerKey === "A";
                  const activeSpeaker = isA ? speakerAVoice : speakerBVoice;
                  return (
                    <div
                      key={turn.id}
                      className={`p-3 rounded-lg border space-y-2 ${
                        isA
                          ? "bg-blue-50/50 border-blue-200/80"
                          : "bg-emerald-50/50 border-emerald-200/80"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                            #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setTurns((prev) =>
                                prev.map((item) =>
                                  item.id === turn.id
                                    ? {
                                        ...item,
                                        speakerKey: item.speakerKey === "A" ? "B" : "A",
                                      }
                                    : item
                                )
                              )
                            }
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                              isA
                                ? "bg-blue-700 text-white"
                                : "bg-emerald-700 text-white"
                            }`}
                          >
                            {activeSpeaker?.name ?? (isA ? "Speaker A" : "Speaker B")}
                          </button>

                          <select
                            value={turn.emotion ?? "natural"}
                            onChange={(e) =>
                              setTurns((prev) =>
                                prev.map((item) =>
                                  item.id === turn.id
                                    ? { ...item, emotion: e.target.value as EmotionKey }
                                    : item
                                )
                              )
                            }
                            className="px-2 py-1 text-xs bg-white border border-slate-200 rounded-md"
                            style={{ fontFamily: "var(--font-khmer)" }}
                          >
                            {(Object.keys(EMOTION_MODES) as EmotionKey[]).map((ek) => (
                              <option key={ek} value={ek}>
                                {EMOTION_MODES[ek].khmerLabel}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="button"
                          disabled={turns.length <= 1}
                          onClick={() =>
                            setTurns((prev) => prev.filter((item) => item.id !== turn.id))
                          }
                          aria-label="Remove dialogue turn"
                          className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <textarea
                        rows={2}
                        value={turn.text}
                        onChange={(e) =>
                          setTurns((prev) =>
                            prev.map((item) =>
                              item.id === turn.id
                                ? { ...item, text: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                        style={{ fontFamily: "var(--font-khmer)" }}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTurns((prev) => [
                        ...prev,
                        {
                          id: `turn_${Date.now()}`,
                          speakerKey:
                            prev[prev.length - 1]?.speakerKey === "A" ? "B" : "A",
                          emotion: "natural",
                          text: "",
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    បន្ថែមវេននិយាយ
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDialogueJson}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    dialogue.json
                  </button>
                </div>

                <button
                  type="button"
                  disabled={loading || turns.every((t) => !t.text.trim())}
                  onClick={handleSynthesizeDialogue}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Users className="w-4 h-4" />
                  )}
                  {loading
                    ? "កំពុងបង្កើតការសន្ទនា..."
                    : "ស្តាប់ការសន្ទនា ២ នាក់ (Live Dialogue)"}
                </button>
              </div>
            </div>
          )}

          {/* Local Offline Command */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
            <div className="text-xs text-slate-600 leading-relaxed" style={{ fontFamily: "var(--font-khmer)" }}>
              <span className="font-semibold text-slate-800">Zero-API Offline VoxCPM2៖</span>{" "}
              ប្រើ Command ខាងក្រោមដើម្បី Clone សំឡេងពិតៗលើកុំព្យូទ័រ 48 kHz ជាមួយអារម្មណ៍ និងខ្យល់ដង្ហើម៖
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 min-w-0 truncate text-[11px] font-mono bg-slate-950 text-slate-100 px-3 py-1.5 rounded-md">
                {localCloneCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyCloneCmd}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                {copiedCloneCmd ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedCloneCmd ? "Copied" : "Copy CMD"}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}
        </div>

        {/* Active Player Bar */}
        <div className="p-6">
          {activeClip ? (
            <KhmerAudioPlayer
              src={activeClip.url}
              title={`${activeClip.voiceName} · ${activeClip.presetLabel}`}
              subtitle={activeClip.text}
              downloadName={activeClip.downloadName}
              autoPlay
              onDurationMeasured={(dur) => {
                setClips((prev) =>
                  prev.map((c) =>
                    c.id === activeClip.id ? { ...c, durationSec: dur } : c
                  )
                );
              }}
              onError={(msg) => setError(msg)}
            />
          ) : (
            <div className="text-center py-6 text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-xl">
              ជ្រើសរើសអារម្មណ៍ (សើច សោកសៅ យំ ខឹង...) រួចចុចប៊ូតុង <span className="font-semibold text-blue-700">ស្តាប់</span> ដើម្បីសាកល្បង។
            </div>
          )}
        </div>
      </div>

      {/* Right: Listening History & A/B Comparison */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            ប្រវត្តិសំឡេងសាកល្បង ({clips.length})
          </h3>
          <span className="text-xs text-slate-500">Click any clip to replay</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
          {clips.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No audio clips tested in this session yet.
            </div>
          ) : (
            clips.map((clip) => {
              const isCurrent = activeClip?.id === clip.id;
              return (
                <div
                  key={clip.id}
                  className={`p-4 flex items-start justify-between gap-3 transition-colors ${
                    isCurrent ? "bg-blue-50/60" : "hover:bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveClipId(clip.id)}
                    className="flex-1 min-w-0 text-left space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <Play
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isCurrent ? "text-blue-700" : "text-slate-400"
                        }`}
                      />
                      <span className="font-semibold text-slate-900 truncate">
                        {clip.voiceName}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 truncate">{clip.presetLabel}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono text-slate-500 tabular-nums shrink-0">
                        {clip.durationSec ? `${clip.durationSec.toFixed(1)}s` : clip.createdAt}
                      </span>
                    </div>
                    <p
                      className="text-xs text-slate-600 line-clamp-2 leading-relaxed"
                      style={{ fontFamily: "var(--font-khmer)" }}
                    >
                      {clip.text}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteClip(clip.id)}
                    aria-label="Delete clip"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
