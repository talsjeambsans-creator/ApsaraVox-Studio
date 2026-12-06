export type PrebuiltGeminiVoice = "Kore" | "Zephyr" | "Puck" | "Charon" | "Fenrir";

export interface ApsaraVoice {
  id: string;
  name: string;
  language: "Khmer" | "English";
  gender: "female" | "male";
  category: string;
  format: "mp3" | "wav";
  filePath: string;
  sampleUrl: string;
  refText: string;
  recommendedPreset: PresetKey;
  khmerRole: string;
  conversationalPersona: string;
  conversationalSample: string;
  prebuiltVoice: PrebuiltGeminiVoice;
}

export type PresetKey = "news_anchor" | "storyteller" | "short_reel" | "teacher";

export interface VoicePreset {
  key: PresetKey;
  label: string;
  khmerLabel: string;
  style: string;
  conversationalCue: string;
  cfg_value: number;
  inference_timesteps: number;
  sentence_pause_ms: number;
}

export type SynthesisEngine = "voxcpm2" | "gguf";

export interface StoryboardScene {
  id: string;
  media: string;
  text: string;
  voice: string;
  preset: PresetKey;
  clone_mode: "continuation" | "zeroshot" | "style_only";
  pause_ms: number;
  ken_burns: boolean;
  conversational?: boolean;
  customStyle?: string;
  localMediaUrl?: string;
  localMediaType?: "image" | "video";
  localAudioUrl?: string;
  measuredDurationSec?: number;
}

export interface StoryboardProject {
  title: string;
  resolution: string;
  fps: number;
  device: "auto" | "cuda" | "cpu";
  model: string;
  default_preset: PresetKey;
  default_voice: string;
  voices_manifest: string;
  reference_dir: string;
  bgm_path: string;
  bgm_volume: number;
  burn_subtitles: boolean;
  scenes: StoryboardScene[];
}

export const VOICE_PRESETS: Record<PresetKey, VoicePreset> = {
  news_anchor: {
    key: "news_anchor",
    label: "Podcast & Broadcast Host",
    khmerLabel: "ពិធីករផតខាស & សន្ទនាស៊ីជម្រៅ",
    style:
      "Warm, articulate, engaging conversational podcast host speaking natural Khmer with clear dynamic intonation, friendly human cadence, subtle breaths, and expressive emphasis rather than flat reading",
    conversationalCue:
      "Speak like a warm, attentive Cambodian podcast host having a thoughtful conversation with the listener—varied pitch, natural clause phrasing, never stiff or robotic.",
    cfg_value: 1.85,
    inference_timesteps: 14,
    sentence_pause_ms: 140,
  },
  storyteller: {
    key: "storyteller",
    label: "Conversational Storyteller",
    khmerLabel: "អ្នកនិទាន & សន្ទនាមានទឹកដម",
    style:
      "Warm, heartfelt, expressive Khmer conversational storyteller with rich melodic pitch contours, intimate natural pauses, gentle emotional warmth, and lifelike human breathing like speaking face-to-face",
    conversationalCue:
      "Speak as if sitting face-to-face sharing a touching story in natural Cambodian Khmer—soft rises and falls in tone, gentle emotional warmth, natural pauses and breaths.",
    cfg_value: 1.9,
    inference_timesteps: 16,
    sentence_pause_ms: 160,
  },
  short_reel: {
    key: "short_reel",
    label: "Lively Everyday Chat",
    khmerLabel: "សន្ទនារស់រវើក ធម្មជាតិ",
    style:
      "Spontaneous, lively, smiling everyday Khmer conversation, natural upbeat rhythm, expressive reactions, warm friendly inflection like chatting closely with a friend",
    conversationalCue:
      "Speak like an expressive, smiling young Cambodian chatting naturally with a close friend—energetic phrasing, natural reactions, lively everyday Khmer cadence.",
    cfg_value: 1.8,
    inference_timesteps: 14,
    sentence_pause_ms: 110,
  },
  teacher: {
    key: "teacher",
    label: "Friendly Mentor",
    khmerLabel: "គ្រូសន្ទនារួសរាយ & កក់ក្តៅ",
    style:
      "Calm, kind, approachable Khmer conversational mentor, relaxed everyday phrasing, encouraging warm smile in the voice, natural conversational rhythm without stiffness",
    conversationalCue:
      "Speak like a kind, patient Cambodian mentor talking one-on-one—warm, relaxed, reassuring, with natural conversational pauses and gentle emphasis.",
    cfg_value: 1.85,
    inference_timesteps: 14,
    sentence_pause_ms: 150,
  },
};

export const APSARA_VOICES: ApsaraVoice[] = [
  {
    id: "91",
    name: "Maly",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Maly.mp3",
    sampleUrl: "/assets/aistudio/Maly_bc7fab0a.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "storyteller",
    khmerRole: "នារីនិទានរឿងទន់ភ្លន់ មានមនោសញ្ចេតនា",
    conversationalPersona:
      "Soft, lyrical Cambodian woman in her late 20s with warm, affectionate conversational melody and gentle smiling pauses",
    conversationalSample:
      "អូ៎ សួស្តីបង! <breath> ថ្ងៃនេះម៉េចដែរ សុខសប្បាយជាទេ? ខ្ញុំទើបតែរកឃើញរឿងល្អមួយ ចង់និយាយប្រាប់បងណា៎!",
    prebuiltVoice: "Zephyr",
  },
  {
    id: "93",
    name: "Arun",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Arun.mp3",
    sampleUrl: "/assets/aistudio/Arun_60bc7182.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍ នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ ដែលស័ក្តិសមបំផុត សម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "news_anchor",
    khmerRole: "ពិធីករប្រុសសំឡេងធ្ងន់កក់ក្តៅ",
    conversationalPersona:
      "Grounded, resonant Cambodian male host in his 30s, speaking with confident warmth, relaxed breathing, and natural conversational cadence",
    conversationalSample:
      "បាទ សួស្តីអ្នកទាំងអស់គ្នា! ថ្ងៃនេះយើងមកជជែកគ្នាលេងបន្តិចអំពីបច្ចេកវិទ្យាថ្មីៗ ដែលជួយការងារប្រចាំថ្ងៃរបស់យើងណា៎។",
    prebuiltVoice: "Charon",
  },
  {
    id: "94",
    name: "Bora",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Bora.mp3",
    sampleUrl: "/assets/aistudio/Bora_642cc570.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធដែលមានគុណភាពខ្ពស់ ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសម្លេង ការបញ្ចូលសម្លេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "បងប្រុសណែនាំចិត្តល្អ រួសរាយ",
    conversationalPersona:
      "Friendly, approachable older-brother Cambodian voice with patient, reassuring intonation and natural everyday phrasing",
    conversationalSample:
      "បាទ កុំបារម្ភអី! តាមពិតទៅរឿងនេះងាយយល់ណាស់ <breath> ចាំខ្ញុំជួយពន្យល់មួយជំហានម្តងៗឱ្យស្តាប់ណា៎។",
    prebuiltVoice: "Charon",
  },
  {
    id: "36",
    name: "Borey",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Borey.mp3",
    sampleUrl: "/assets/aistudio/Borey_24516e01.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលធ្វើឱ្យអ្នកស្តាប់ងាយស្រួលយល់ និងមានអារម្មណ៍ជឿជាក់ទៅលើបច្ចេកវិទ្យាថ្មីមួយនេះ។",
    recommendedPreset: "news_anchor",
    khmerRole: "បុរសសន្ទនាច្បាស់លាស់ គួរឱ្យទុកចិត្ត",
    conversationalPersona:
      "Crisp, trustworthy Cambodian male conversationalist with steady warm baritone and thoughtful conversational emphasis",
    conversationalSample:
      "មែនហើយបង! បើតាមខ្ញុំសាកល្បងផ្ទាល់ <breath> សំឡេងនេះស្តាប់ទៅពិតជាធម្មជាតិ ហើយស្រួលស្តាប់មែនទែន។",
    prebuiltVoice: "Fenrir",
  },
  {
    id: "40",
    name: "Bosba",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Bosba.mp3",
    sampleUrl: "/assets/aistudio/Bosba_2118e624.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលធ្វើឱ្យអ្នកស្តាប់ងាយស្រួលយល់ និងមានអារម្មណ៍ជឿជាក់ទៅលើបច្ចេកវិទ្យាថ្មីមួយនេះ។",
    recommendedPreset: "short_reel",
    khmerRole: "នារីវ័យក្មេងនិយាយលេងរស់រវើក",
    conversationalPersona:
      "Bright, youthful Phnom Penh woman with cheerful expressive rhythm, playful pitch rises, and warm natural laughter in her tone",
    conversationalSample:
      "ហ៊ើយ និយាយមែនណា៎! <laugh> ថ្ងៃនេះអាកាសធាតុស្រស់ស្រាយមែនទែន តោះយើងទៅញ៉ាំកាហ្វេជជែកគ្នាលេងអត់?",
    prebuiltVoice: "Zephyr",
  },
  {
    id: "95",
    name: "Chanda",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Chanda.mp3",
    sampleUrl: "/assets/aistudio/Chanda_6cbbcda0.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលសាកសមបំផុតសម្រាប់សៀវភៅសម្លេង ការបញ្ចូលសម្លេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "គ្រូសន្ទនាសុភាពរាបសារ",
    conversationalPersona:
      "Gentle, respectful, soft-spoken Cambodian man with calm conversational flow and caring, measured cadence",
    conversationalSample:
      "ចំណុចនេះល្អណាស់ប្អូន! <breath> ពេលយើងរៀបចំពាក្យពេចន៍ឱ្យត្រូវតាមរបៀបនិយាយធម្មតា សំឡេងនឹងកាន់តែមានទឹកដម។",
    prebuiltVoice: "Charon",
  },
  {
    id: "16985",
    name: "Dara",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Dara.mp3",
    sampleUrl: "/assets/aistudio/Dara_a7cf3c93.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "short_reel",
    khmerRole: "មិត្តភក្តិប្រុសស្វាហាប់ រហ័សរហួន",
    conversationalPersona:
      "Energetic, charismatic young Cambodian man speaking in an easygoing, conversational, humorous street-smart rhythm",
    conversationalSample:
      "អូយ បងប្រុស! កុំភ្លេចសាកមុខងារថ្មីនេះណា៎ វាជួយឱ្យសំឡេងនិយាយឆ្លើយឆ្លងគ្នាដូចមនុស្សពិតៗអ៊ីចឹង!",
    prebuiltVoice: "Puck",
  },
  {
    id: "18355",
    name: "Emma",
    language: "English",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Emma.mp3",
    sampleUrl: "/assets/aistudio/Emma_5b72ef2e.mp3",
    refText:
      "This is an example of how this voice speaks English, with high-quality, accurate pronunciation that is well suited for audiobooks, video voiceovers, advertisements, and many other projects.",
    recommendedPreset: "teacher",
    khmerRole: "សំឡេងអង់គ្លេសនារីសន្ទនាសុភាព",
    conversationalPersona:
      "Warm, natural English-speaking female mentor with relaxed conversational pacing, soft breaths, and empathetic cadence",
    conversationalSample:
      "Hey there! <breath> It is so nice to finally catch up—tell me, how has your project been coming along this week?",
    prebuiltVoice: "Kore",
  },
  {
    id: "18353",
    name: "Ethan",
    language: "English",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Ethan.mp3",
    sampleUrl: "/assets/aistudio/Ethan_959e95e5.mp3",
    refText:
      "This is an example of how this voice speaks English, with high-quality, accurate pronunciation that is well suited for audiobooks, video voiceovers, advertisements, and many other projects.",
    recommendedPreset: "news_anchor",
    khmerRole: "សំឡេងអង់គ្លេសពិធីករផតខាស",
    conversationalPersona:
      "Articulate, relaxed male English podcast host with engaging inflection and natural conversational flow",
    conversationalSample:
      "You know, that actually makes a lot of sense! <breath> Let's break down how that works in real life.",
    prebuiltVoice: "Fenrir",
  },
  {
    id: "18354",
    name: "James",
    language: "English",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "James.mp3",
    sampleUrl: "/assets/aistudio/James_a8b73e8f.mp3",
    refText:
      "This is an example of how this voice speaks English, with high-quality, accurate pronunciation that is well suited for audiobooks, video voiceovers, advertisements, and many other projects.",
    recommendedPreset: "storyteller",
    khmerRole: "សំឡេងអង់គ្លេសនិទានរឿងកក់ក្តៅ",
    conversationalPersona:
      "Deep, warm English storyteller with unhurried, intimate conversational rhythm and rich expressive phrasing",
    conversationalSample:
      "Listen closely for a second... <breath> because the best part of this story happens right after sunset.",
    prebuiltVoice: "Charon",
  },
  {
    id: "16987",
    name: "Mey",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "wav",
    filePath: "Mey.wav",
    sampleUrl: "/assets/aistudio/Mey_04d94724.wav",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "បងស្រីកក់ក្តៅ សន្ទនារួសរាយ",
    conversationalPersona:
      "Warm, caring Cambodian older-sister voice with gentle reassuring tone, crisp Khmer consonants, and natural friendly pauses",
    conversationalSample:
      "ចាស អត់អីទេអូន! <breath> ធ្វើតាមសម្រួលទៅ កុំប្រញាប់ពេក បើមានចម្ងល់សួរបងបានគ្រប់ពេលណា៎។",
    prebuiltVoice: "Kore",
  },
  {
    id: "90",
    name: "Neary",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Neary.mp3",
    sampleUrl: "/assets/aistudio/Neary_0948d00c.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធដែលមានគុណភាពខ្ពស់ ដែលសាកសមបំផុតសម្រាប់សៀវភៅសម្លេង ការបញ្ចូលសម្លេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងទម្រង់ផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "news_anchor",
    khmerRole: "ពិធីការិនីសន្ទនាសុភាព ឆ្លាតវៃ",
    conversationalPersona:
      "Poised, expressive Cambodian female host with natural conversational warmth, smooth phrasing, and engaging broadcast clarity",
    conversationalSample:
      "ចាស សូមស្វាគមន៍មកកាន់កម្មវិធីជជែកកម្សាន្តរបស់យើង! ថ្ងៃនេះយើងមានប្រធានបទពិសេសមួយចង់ចែករំលែកជូនប្រិយមិត្ត។",
    prebuiltVoice: "Kore",
  },
  {
    id: "12966",
    name: "Nita",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "wav",
    filePath: "Nita.wav",
    sampleUrl: "/assets/aistudio/Nita_486062b5.wav",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធដែលមានគុណភាពខ្ពស់ ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសម្លេង ការបញ្ចូលសម្លេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "short_reel",
    khmerRole: "នារីរួសរាយ សន្ទនារស់រវើក",
    conversationalPersona:
      "Lively, sweet-toned young Cambodian woman with expressive conversational curiosity, smiling delivery, and nimble natural pace",
    conversationalSample:
      "ពិតមែនហ្អីបង? <breath> ខ្ញុំស្មានមិនដល់សោះថាគ្រាន់តែសរសេរអក្សរខ្មែរធម្មតា អាចនិយាយបានរលូនបែបនេះ!",
    prebuiltVoice: "Zephyr",
  },
  {
    id: "18356",
    name: "Olivia",
    language: "English",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Olivia.mp3",
    sampleUrl: "/assets/aistudio/Olivia_bd0ee0cf.mp3",
    refText:
      "This is an example of how this voice speaks English, with high-quality, accurate pronunciation that is well suited for audiobooks, video voiceovers, advertisements, and many other projects.",
    recommendedPreset: "short_reel",
    khmerRole: "សំឡេងអង់គ្លេសនារីរស់រវើក",
    conversationalPersona:
      "Upbeat, conversational young English speaker with natural warmth, light humor, and effortless everyday flow",
    conversationalSample:
      "Oh, wait—have you actually tried that yet? <laugh> Honestly, it sounds way more natural than I expected!",
    prebuiltVoice: "Zephyr",
  },
  {
    id: "89",
    name: "Oudom",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Oudom.mp3",
    sampleUrl: "/assets/aistudio/Oudom_b71f48d6.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍ នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "news_anchor",
    khmerRole: "សុភាពបុរសមានទឹកដម ស៊ីជម្រៅ",
    conversationalPersona:
      "Composed, warm, mature Cambodian male voice with rich studio resonance and thoughtful, engaging conversational pacing",
    conversationalSample:
      "បាទ ត្រូវហើយ! នៅពេលដែលសំឡេងមានការឡើងចុះ និងការដកដង្ហើមធម្មតា អ្នកស្តាប់នឹងមានអារម្មណ៍ស្និទ្ធស្នាលភ្លាម។",
    prebuiltVoice: "Fenrir",
  },
  {
    id: "88",
    name: "Phanin",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Phanin.mp3",
    sampleUrl: "/assets/aistudio/Phanin_eaa3e58b.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍ នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ ដែលសាកសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "នារីពន្យល់ច្បាស់លាស់ ទន់ភ្លន់",
    conversationalPersona:
      "Gentle, clear, empathetic Cambodian female educator speaking like a thoughtful colleague over tea, never stiff",
    conversationalSample:
      "ចាស ដំបូងយើងគ្រាន់តែសាកស្តាប់របៀបនិយាយធម្មតាសិន <breath> រួចសឹមបន្ថែមមនោសញ្ចេតនាតាមក្រោយណា៎។",
    prebuiltVoice: "Kore",
  },
  {
    id: "87",
    name: "Rithy",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Rithy.mp3",
    sampleUrl: "/assets/aistudio/Rithy_f3851cf5.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ ដែលសាកសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "news_anchor",
    khmerRole: "ពិធីករប្រុសរហ័សរហួន ស្វាហាប់",
    conversationalPersona:
      "Crisp, attentive Cambodian male speaker with lively conversational agility and natural vocal warmth",
    conversationalSample:
      "ហ្នឹងហើយបង! បើយើងនិយាយបែបធម្មតាៗអ៊ីចឹង ស្តាប់ទៅដូចមិត្តភក្តិជជែកគ្នានៅហាងកាហ្វេអ៊ីចឹងណា៎!",
    prebuiltVoice: "Puck",
  },
  {
    id: "16989",
    name: "Seth",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "wav",
    filePath: "Seth.wav",
    sampleUrl: "/assets/aistudio/Seth_98eeb13e.wav",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "បុរសសន្ទនាសុភាព ស្ងប់ស្ងាត់",
    conversationalPersona:
      "Calm, thoughtful, reassuring Cambodian male speaker with unhurried conversational rhythm and sincere warmth",
    conversationalSample:
      "បាទ ខ្ញុំយល់ច្បាស់ហើយ... <breath> រឿងហ្នឹងយើងអាចដោះស្រាយបានស្រួលទេ កុំបារម្ភអីណា៎។",
    prebuiltVoice: "Charon",
  },
  {
    id: "86",
    name: "Setha",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "mp3",
    filePath: "Setha.mp3",
    sampleUrl: "/assets/aistudio/Setha_0b5b6acd.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធដែលមានគុណភាពខ្ពស់ ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត",
    recommendedPreset: "short_reel",
    khmerRole: "មិត្តប្រុសសន្ទនាសប្បាយរីករាយ",
    conversationalPersona:
      "Cheerful, spontaneous Cambodian young man with animated conversational tone and natural friendly banter",
    conversationalSample:
      "អូហូ! <laugh> ពិតមែនតើ! ឮសំឡេងបែបនេះហើយ ដូចមានមនុស្សនៅក្បែរនិយាយជាមួយអ៊ីចឹង!",
    prebuiltVoice: "Puck",
  },
  {
    id: "16991",
    name: "Soklin",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "wav",
    filePath: "Soklin.wav",
    sampleUrl: "/assets/aistudio/Soklin_01316a42.wav",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសំឡេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសំឡេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ ដែលមានគុណភាពខ្ពស់ដែលស័ក្តិសមបំផុតសម្រាប់សៀវភៅសំឡេង ការបញ្ចូលសំឡេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "news_anchor",
    khmerRole: "ពិធីការិនីសន្ទនាច្បាស់លាស់ ទាក់ទាញ",
    conversationalPersona:
      "Clear, confident Cambodian female conversationalist with polished yet approachable podcast warmth and expressive phrasing",
    conversationalSample:
      "ចាស អ្នកទាំងអស់គ្នាប្រហែលជាធ្លាប់ជួបបញ្ហានេះហើយមែនទេ? <breath> តោះ ថ្ងៃនេះយើងមកមើលវិធីដោះស្រាយទាំងអស់គ្នា!",
    prebuiltVoice: "Kore",
  },
  {
    id: "16993",
    name: "Sophon",
    language: "Khmer",
    gender: "male",
    category: "Standard",
    format: "wav",
    filePath: "Sophon.wav",
    sampleUrl: "/assets/aistudio/Sophon_784c3ae1.wav",
    refText:
      "នេះគឺជាគំរូសំឡេងនិទានរឿងជាភាសាខ្មែរ ដែលមានការបញ្ចេញសំឡេងច្បាស់លាស់ ត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ និងមានទឹកដមសំឡេងពីរោះ ទន់ភ្លន់ ប្រកបដោយមនោសញ្ចេតនា។ សំឡេងនេះអាចបង្ហាញពីអារម្មណ៍ និងបង្កើតភាពរស់រវើកក្នុងសាច់រឿង ធ្វើឱ្យអ្នកស្តាប់មានអារម្មណ៍ដូចជាកំពុងស្ថិតនៅក្នុងហេតុការណ៍ពិតៗ។",
    recommendedPreset: "storyteller",
    khmerRole: "អ្នកនិទាន & សន្ទនាទឹកដមជ្រាលជ្រៅ",
    conversationalPersona:
      "Deeply expressive, warm Cambodian male storyteller and conversationalist with rich emotional timbre, natural breaths, and heartfelt intonation",
    conversationalSample:
      "បាទ... ពេលខ្លះរឿងតូចតាចនៅក្នុងជីវិតប្រចាំថ្ងៃ <breath> បែរជាធ្វើឱ្យយើងចងចាំ និងមានអារម្មណ៍កក់ក្តៅបំផុតនៅក្នុងចិត្តណា៎។",
    prebuiltVoice: "Charon",
  },
  {
    id: "16994",
    name: "Sota",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "wav",
    filePath: "Sota.wav",
    sampleUrl: "/assets/aistudio/Sota_ecba1938.wav",
    refText:
      "នេះគឺជាគំរូសំឡេងនិទានរឿងជាភាសាខ្មែរ ដែលមានការបញ្ចេញសំឡេងច្បាស់លាស់ ត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធ និងមានទឹកដមសំឡេងពីរោះ ទន់ភ្លន់ ប្រកបដោយមនោសញ្ចេតនា។ សំឡេងនេះអាចបង្ហាញពីអារម្មណ៍ និងបង្កើតភាពរស់រវើកក្នុងសាច់រឿង ធ្វើឱ្យអ្នកស្តាប់មានអារម្មណ៍ដូចជាកំពុងស្ថិតនៅក្នុងហេតុការណ៍ពិតៗ។",
    recommendedPreset: "storyteller",
    khmerRole: "នារីនិទាន & សន្ទនាទឹកដមទន់ភ្លន់",
    conversationalPersona:
      "Tender, emotionally expressive Cambodian female storyteller with soulful Khmer intonation, soft smiling warmth, and natural breathing pauses",
    conversationalSample:
      "ចាស... និយាយតាមត្រង់ទៅ ពេលបានស្តាប់សំឡេងនិយាយបែបនេះ <breath> ខ្ញុំមានអារម្មណ៍ដូចមានមិត្តជិតស្និទ្ធកំពុងជជែកជាមួយពិតៗអ៊ីចឹងណា៎។",
    prebuiltVoice: "Zephyr",
  },
  {
    id: "85",
    name: "Theary",
    language: "Khmer",
    gender: "female",
    category: "Standard",
    format: "mp3",
    filePath: "Theary.mp3",
    sampleUrl: "/assets/aistudio/Theary_3f7de0ed.mp3",
    refText:
      "នេះគឺជាឧទាហរណ៍នៃរបៀបដែលសម្លេងនេះនិយាយភាសាខ្មែរ ជាមួយនឹងការបញ្ចេញសម្លេងត្រឹមត្រូវតាមអក្ខរាវិរុទ្ធដែលមានគុណភាពខ្ពស់ ដែលសាកសមបំផុតសម្រាប់សៀវភៅសម្លេង ការបញ្ចូលសម្លេងក្នុងវីដេអូ ការផ្សព្វផ្សាយពាណិជ្ជកម្ម និងគម្រោងផ្សេងៗជាច្រើនទៀត។",
    recommendedPreset: "teacher",
    khmerRole: "អ្នកគ្រូសន្ទនាស្លូតបូត កក់ក្តៅ",
    conversationalPersona:
      "Gentle, warm, patient Cambodian female teacher speaking with soft, encouraging conversational rhythm and clear natural tone",
    conversationalSample:
      "ចាស ល្អណាស់ប្អូន! <breath> ការអានដោយមានការឈប់សម្រាកដកដង្ហើមតាមឃ្លា ធ្វើឱ្យភាសាខ្មែរយើងកាន់តែពីរោះ។",
    prebuiltVoice: "Kore",
  },
];

export const DEFAULT_STORYBOARD: StoryboardProject = {
  title: "ApsaraVox Conversational Khmer Studio",
  resolution: "1920x1080",
  fps: 30,
  device: "auto",
  model: "ravuthz/VoxCPM2-khmer",
  default_preset: "storyteller",
  default_voice: "Sophon",
  voices_manifest: "resources/unified_voices.json",
  reference_dir: "voices",
  bgm_path: "",
  bgm_volume: 0.12,
  burn_subtitles: false,
  scenes: [
    {
      id: "scene_01",
      media: "assets/slide1.png",
      text: "អូ៎ សួស្តីបងសុផុន! <breath> ថ្ងៃនេះម៉េចដែរ? ឮថាយើងអាចឱ្យសំឡេងខ្មែរនិយាយឆ្លើយឆ្លងគ្នាដូចមនុស្សពិតៗហើយមែនទេ?",
      voice: "Sota",
      preset: "short_reel",
      clone_mode: "continuation",
      pause_ms: 180,
      ken_burns: true,
      conversational: true,
    },
    {
      id: "scene_02",
      media: "assets/clip2.mp4",
      text: "បាទ ពិតមែនហើយសុតា! <breath> ជាមួយសំឡេងគំរូទាំងម្ភៃបី និង VoxCPM2 កម្រិតសែសិបប្រាំបីគីឡូហឺត សំឡេងខ្មែរឥឡូវមានទឹកដម និងភាពធម្មជាតិដូចជជែកគ្នាពិតៗអ៊ីចឹងណា៎។",
      voice: "Sophon",
      preset: "storyteller",
      clone_mode: "continuation",
      pause_ms: 220,
      ken_burns: false,
      conversational: true,
    },
  ],
};
