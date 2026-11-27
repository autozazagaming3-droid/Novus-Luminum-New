import type { CastMember, EmotionKey, GenderOption, VoiceToneId } from '../types';

export interface VoiceToneProfile {
  id: VoiceToneId;
  label: string;
  shortLabel: string;
  description: string;
  sampleLine: string;
  aiDirective: string;
  tts: {
    pitch: number;
    rateMultiplier: number;
    pauseMs: number;
    preferredPitchHint: 'high' | 'mid' | 'low';
  };
}

export const VOICE_TONE_PROFILES: Record<VoiceToneId, VoiceToneProfile> = {
  tsundere: {
    id: 'tsundere',
    label: 'ซึนเดเระ (Tsundere)',
    shortLabel: 'Tsundere',
    description: 'ปากแข็ง พูดประชดประชันปนห่วงใย มีจังหวะชะงักเมื่อเขินอาย',
    sampleLine: 'ชะ-เชอะ! อย่าเข้าใจผิดนะ ฉันไม่ได้เป็นห่วงนายสักหน่อย!',
    aiDirective:
      'พูดแบบซึนเดเระ (Tsundere): ปากแข็ง ขี้ประชดเล็กน้อยแต่แอบห่วงใย ใช้น้ำเสียงแข็งขึ้นหรือชะงักติดอ่างสั้นๆ เช่น "นะ-นี่!", "ไม่ใช่อย่างนั้นสักหน่อย!" เมื่อถูกจี้จุดหรือเขินอาย',
    tts: {
      pitch: 1.16,
      rateMultiplier: 1.07,
      pauseMs: 130,
      preferredPitchHint: 'high',
    },
  },
  kuudere: {
    id: 'kuudere',
    label: 'คูลเดเระ (Kuudere)',
    shortLabel: 'Kuudere',
    description: 'นิ่งสงบ เยือกเย็น พูดสั้นกระชับไร้คำฟุ่มเฟือย แต่มั่นคง',
    sampleLine: '...เข้าใจแล้ว ถ้านั่นคือการตัดสินใจของนาย ฉันก็จะตามไปเงียบๆ',
    aiDirective:
      'พูดแบบคูลเดเระ (Kuudere): น้ำเสียงราบเรียบ เยือกเย็น ประโยคสั้นกระชับ ตรงประเด็น ใช้จังหวะเว้นวรรค "..." อย่างสุขุม แสดงความห่วงใยผ่านการกระทำมากกว่าคำหวาน',
    tts: {
      pitch: 0.94,
      rateMultiplier: 0.9,
      pauseMs: 260,
      preferredPitchHint: 'mid',
    },
  },
  genki: {
    id: 'genki',
    label: 'เกงกิ / สดใส (Genki)',
    shortLabel: 'Genki',
    description: 'พลังล้น กระตือรือร้น ร่าเริง จังหวะพูดเร็วและเป็นกันเอง',
    sampleLine: 'เฮ้! ไปลุยกันเลยเถอะ อยู่ตรงนี้เฉยๆ เดี๋ยวก็ไม่ทันการณ์หรอก!',
    aiDirective:
      'พูดแบบเกงกิ (Genki): ร่าเริง พลังงานสูง กระตือรือร้น มีคำอุทานสดใสและจังหวะพูดที่ฉับไว กระตุ้นบรรยากาศให้มีชีวิตชีวาอยู่เสมอ',
    tts: {
      pitch: 1.24,
      rateMultiplier: 1.16,
      pauseMs: 90,
      preferredPitchHint: 'high',
    },
  },
  ojousama: {
    id: 'ojousama',
    label: 'คุณหนูผู้สูงศักดิ์ (Ojousama)',
    shortLabel: 'Ojousama',
    description: 'สง่างาม มีชั้นเชิง วางตัวสูงศักดิ์และใช้ถ้อยคำประณีตเฉียบคม',
    sampleLine: 'น่าสนใจดีนี่คะ... หากท่านมั่นใจในข้อเสนอนี้ ดิฉันจะลองรับฟังดูสักครั้งก็ได้',
    aiDirective:
      'พูดแบบคุณหนูราชสำนัก (Ojousama): ใช้ถ้อยคำสุภาพสูงศักดิ์ มีจังหวะจะโคนสง่างามแฝงความทระนงและชั้นเชิง (เช่น คะ/ดิฉัน/ท่าน) เหมือนกำลังต่อรองในงานเลี้ยงชนชั้นสูง',
    tts: {
      pitch: 1.12,
      rateMultiplier: 0.95,
      pauseMs: 220,
      preferredPitchHint: 'high',
    },
  },
  ara_ara: {
    id: 'ara_ara',
    label: 'พี่สาวอบอุ่น / เย้ายวน (Ara-Ara)',
    shortLabel: 'Ara-Ara',
    description: 'นุ่มนวล ใจเย็น อ่อนโยนปนหยอกเย้า ฟังดูผ่อนคลายแต่น่าค้นหา',
    sampleLine: 'แหมๆ... ดูเหมือนเธอจะเจอเรื่องลำบากเข้าอีกแล้วสินะคะ ให้ฉันช่วยไหมล่ะ?',
    aiDirective:
      'พูดแบบพี่สาวใจดี/เย้ายวน (Ara-Ara): น้ำเสียงนุ่มนวล ทอดจังหวะอ่อนโยน แฝงรอยยิ้มหยอกเย้าอย่างผู้ใหญ่ที่อ่านสถานการณ์ขาด ทำให้คู่สนทนาเสียอาการได้ง่าย',
    tts: {
      pitch: 0.99,
      rateMultiplier: 0.88,
      pauseMs: 280,
      preferredPitchHint: 'mid',
    },
  },
  stoic: {
    id: 'stoic',
    label: 'สุขุมหนักแน่น (Stoic)',
    shortLabel: 'Stoic',
    description: 'เคร่งขรึม จริงจัง น้ำเสียงทุ้มต่ำและเต็มไปด้วยความรับผิดชอบ',
    sampleLine: 'อย่าประมาทเด็ดขาด รักษาระยะห่างไว้แล้วค่อยลงมือเมื่อสัญญาณมาถึง',
    aiDirective:
      'พูดแบบสุขุมหนักแน่น (Stoic): น้ำเสียงจริงจัง ทุ้มมั่นคง ไม่ตื่นตระหนก พูดเฉพาะสิ่งที่สำคัญหรือคำเตือนเชิงยุทธวิธีอย่างตรงไปตรงมา',
    tts: {
      pitch: 0.82,
      rateMultiplier: 0.92,
      pauseMs: 230,
      preferredPitchHint: 'low',
    },
  },
  playful: {
    id: 'playful',
    label: 'ขี้เล่นเจ้าเล่ห์ (Playful)',
    shortLabel: 'Playful',
    description: 'กวนประสาทนิดๆ ชอบแหย่ หยั่งเชิงด้วยมุกและน้ำเสียงรื่นเริง',
    sampleLine: 'ฮ่าๆ หน้าตาจริงจังแบบนั้นน่ะ ระวังโดนหลอกไม่รู้ตัวเอานะคุณฮีโร่',
    aiDirective:
      'พูดแบบขี้เล่นเจ้าเล่ห์ (Playful): ชอบยิ้มมุมปาก หยอกล้อหรือกวนประสาทคู่สนทนา ใช้น้ำเสียงกึ่งจริงกึ่งเล่นเพื่อทดสอบปฏิกิริยาอีกฝ่าย',
    tts: {
      pitch: 1.1,
      rateMultiplier: 1.08,
      pauseMs: 130,
      preferredPitchHint: 'mid',
    },
  },
  melancholic: {
    id: 'melancholic',
    label: 'เศร้าลึกซึ้ง (Melancholic)',
    shortLabel: 'Melancholic',
    description: 'แผ่วเบา อ่อนล้า แฝงความทรงจำและอารมณ์ที่เปราะบาง',
    sampleLine: '...หากวันนั้นฉันตัดสินใจเร็วกว่านี้ บางทีทุกอย่างอาจไม่จบลงแบบนี้ก็ได้',
    aiDirective:
      'พูดแบบเศร้าลึกซึ้ง (Melancholic): น้ำเสียงแผ่วเบา ทอดถอนใจ ใช้ถ้อยคำที่สะท้อนบาดแผลในใจหรือความลังเลอย่างอ่อนโยน',
    tts: {
      pitch: 0.9,
      rateMultiplier: 0.84,
      pauseMs: 320,
      preferredPitchHint: 'low',
    },
  },
  dramatic: {
    id: 'dramatic',
    label: 'ดุดันทรงพลัง (Dramatic)',
    shortLabel: 'Dramatic',
    description: 'เข้มข้น เปี่ยมอำนาจและแรงกดดัน ราวกับฉากไคลแมกซ์อนิเมะ',
    sampleLine: 'จงจำชื่อนี้ไว้ให้ดี เพราะนับจากวินาทีนี้ไป โชคชะตาของที่นี่จะเปลี่ยนไปตลอดกาล!',
    aiDirective:
      'พูดแบบดุดันทรงพลัง (Dramatic): น้ำเสียงเข้มข้น เปี่ยมบารมีและแรงกดดันทางจิตวิทยา ใช้ถ้อยคำเฉียบขาดทรงพลังราวกับตัวละครสำคัญในฉากไคลแมกซ์',
    tts: {
      pitch: 0.86,
      rateMultiplier: 1.03,
      pauseMs: 190,
      preferredPitchHint: 'low',
    },
  },
  neutral: {
    id: 'neutral',
    label: 'ธรรมชาติสมดุล (Neutral)',
    shortLabel: 'Neutral',
    description: 'น้ำเสียงเป็นธรรมชาติ ชัดถ้อยชัดคำ ปรับเปลี่ยนตามสถานการณ์',
    sampleLine: 'เอาล่ะ ดูเหมือนสถานการณ์ตรงหน้ากำลังเปลี่ยนไปแล้ว ลองตรวจสอบดูกันเถอะ',
    aiDirective:
      'พูดด้วยน้ำเสียงธรรมชาติสมดุล (Neutral): ชัดเจน จริงใจ และปรับอารมณ์ลื่นไหลไปตามสถานการณ์จริงในฉาก',
    tts: {
      pitch: 1.0,
      rateMultiplier: 1.0,
      pauseMs: 160,
      preferredPitchHint: 'mid',
    },
  },
};

export const VOICE_TONE_OPTIONS: VoiceToneProfile[] = Object.values(VOICE_TONE_PROFILES);

export function normalizeVoiceToneId(raw?: unknown): VoiceToneId {
  const key = String(raw || '').trim().toLowerCase().replace(/[-\s]+/g, '_');
  if (key in VOICE_TONE_PROFILES) {
    return key as VoiceToneId;
  }
  if (/tsun|ซึน/.test(key)) return 'tsundere';
  if (/kuu|คูล|เย็น/.test(key)) return 'kuudere';
  if (/genki|เกงกิ|สดใส|ร่าเริง/.test(key)) return 'genki';
  if (/ojou|คุณหนู|noble|สูงศักดิ์/.test(key)) return 'ojousama';
  if (/ara|พี่สาว|เย้ายวน/.test(key)) return 'ara_ara';
  if (/stoic|สุขุม|ขรึม/.test(key)) return 'stoic';
  if (/playful|กวน|ขี้เล่น|เจ้าเล่ห์/.test(key)) return 'playful';
  if (/melan|เศร้า|หม่น/.test(key)) return 'melancholic';
  if (/drama|ดุดัน|ทรงพลัง|ดยุก/.test(key)) return 'dramatic';
  return 'neutral';
}

export function getVoiceToneProfile(tone?: unknown): VoiceToneProfile {
  return VOICE_TONE_PROFILES[normalizeVoiceToneId(tone)];
}

export function inferDefaultVoiceTone({
  role = '',
  personality = '',
  mood = '',
  gender = 'ไม่ระบุ',
}: {
  role?: string;
  personality?: string;
  mood?: string;
  gender?: GenderOption | string;
}): VoiceToneId {
  const combined = `${role} ${personality} ${mood}`.toLowerCase();
  if (/(ปากแข็ง|ซึน|tsun|ขี้บ่น|ดุแต่ห่วง)/.test(combined)) return 'tsundere';
  if (/(คุณหนู|บุตรีดยุก|ราชสำนัก|ดัชเชส|หยิ่งทระนง|เชือดเฉือน|ojou)/.test(combined)) return 'ojousama';
  if (/(สงบเยือกเย็น|พูดน้อย|เย็นชา|มิโกะ|kuudere|อ่านใจยาก)/.test(combined)) return 'kuudere';
  if (/(กวนประสาท|พูดเร็ว|ขี้เล่น|เจ้าเล่ห์|หยั่งเชิง|playful)/.test(combined)) return 'playful';
  if (/(ร่าเริง|สดใส|พลังล้น|genki)/.test(combined)) return 'genki';
  if (/(เย้ายวน|อบอุ่น|อ่อนโยน|พี่สาว|ara)/.test(combined)) return 'ara_ara';
  if (/(เศร้า|บาดแผล|โดดเดี่ยว|หดหู่)/.test(combined)) return 'melancholic';
  if (/(แกรนด์ดยุก|นายพล|จักรพรรดิ|กุมอำนาจ|บารมี|ดุดัน)/.test(combined)) return 'dramatic';
  if (/(ทหาร|อัศวิน|นักสืบ|นิ่งขรึม|สุขุม|เด็ดขาด|ระวังตัว|stoic)/.test(combined)) return 'stoic';
  return gender === 'ชาย' ? 'stoic' : 'neutral';
}

export function computeTtsProsody(
  voiceTone: VoiceToneId | string | undefined,
  emotion: EmotionKey = 'neutral',
  baseRate = 1.0,
): { pitch: number; rate: number; pauseMs: number } {
  const profile = getVoiceToneProfile(voiceTone);
  let pitch = profile.tts.pitch;
  let rate = (baseRate || 1.0) * profile.tts.rateMultiplier;
  let pauseMs = profile.tts.pauseMs;

  switch (emotion) {
    case 'blush':
      pitch += 0.06;
      rate *= 0.96;
      pauseMs += 40;
      break;
    case 'warm':
      pitch += 0.03;
      rate *= 0.96;
      break;
    case 'angry':
      pitch -= 0.04;
      rate *= 1.08;
      pauseMs = Math.max(70, pauseMs - 40);
      break;
    case 'action':
      pitch += 0.04;
      rate *= 1.12;
      pauseMs = Math.max(60, pauseMs - 60);
      break;
    case 'shock':
      pitch += 0.12;
      rate *= 1.1;
      pauseMs = Math.max(70, pauseMs - 30);
      break;
    case 'sad':
      pitch -= 0.08;
      rate *= 0.88;
      pauseMs += 90;
      break;
    case 'smirk':
      pitch -= 0.02;
      rate *= 0.98;
      break;
    case 'mystery':
      pitch -= 0.05;
      rate *= 0.92;
      pauseMs += 60;
      break;
    default:
      break;
  }

  return {
    pitch: Number(Math.max(0.55, Math.min(1.75, pitch)).toFixed(2)),
    rate: Number(Math.max(0.6, Math.min(1.75, rate)).toFixed(2)),
    pauseMs,
  };
}

export interface SpeechSegment {
  type: 'narration' | 'dialogue';
  text: string;
  speakerName?: string;
  voiceTone: VoiceToneId;
}

export function parseSpeechSegments(
  rawText: string,
  cast: CastMember[] = [],
  protagonistTone: VoiceToneId = 'neutral',
  protagonistName = '',
): SpeechSegment[] {
  const text = String(rawText || '').trim();
  if (!text) return [];

  const primaryCast = cast.find((c) => c.isPrimary) || cast[0] || null;
  const primaryTone = primaryCast?.voiceTone
    ? normalizeVoiceToneId(primaryCast.voiceTone)
    : inferDefaultVoiceTone({
        role: primaryCast?.role,
        mood: primaryCast?.mood,
        gender: primaryCast?.gender,
      });

  const segments: SpeechSegment[] = [];
  const quoteRegex = /["“]([^"”]+)["”]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  const cleanNarration = (s: string) =>
    s
      .replace(/\*/g, '')
      .replace(/\[Dungeon Mind[^\]]*\]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

  while ((match = quoteRegex.exec(text)) !== null) {
    const beforeRaw = text.slice(lastIndex, match.index);
    const beforeClean = cleanNarration(beforeRaw);
    if (beforeClean) {
      segments.push({
        type: 'narration',
        text: beforeClean,
        voiceTone: 'neutral',
      });
    }

    const spokenText = match[1].trim();
    if (spokenText) {
      // Look at preceding context (~90 chars) to detect which character is speaking
      const contextWindow = text.slice(Math.max(0, match.index - 90), match.index).toLowerCase();
      let matchedSpeaker: CastMember | undefined;
      let bestMatchPos = -1;

      for (const member of cast) {
        const fullName = member.name.toLowerCase();
        const firstName = fullName.split(/[\s"]/)[0];
        const idxFull = fullName ? contextWindow.lastIndexOf(fullName) : -1;
        const idxFirst = firstName && firstName.length >= 2 ? contextWindow.lastIndexOf(firstName) : -1;
        const pos = Math.max(idxFull, idxFirst);
        if (pos > bestMatchPos) {
          bestMatchPos = pos;
          matchedSpeaker = member;
        }
      }

      const proFirst = protagonistName.toLowerCase().split(/\s+/)[0];
      const proPos =
        proFirst && proFirst.length >= 2 ? contextWindow.lastIndexOf(proFirst) : -1;

      if (proPos > bestMatchPos && proPos >= 0) {
        segments.push({
          type: 'dialogue',
          text: spokenText,
          speakerName: protagonistName,
          voiceTone: normalizeVoiceToneId(protagonistTone),
        });
      } else if (matchedSpeaker) {
        segments.push({
          type: 'dialogue',
          text: spokenText,
          speakerName: matchedSpeaker.name,
          voiceTone: matchedSpeaker.voiceTone
            ? normalizeVoiceToneId(matchedSpeaker.voiceTone)
            : inferDefaultVoiceTone({
                role: matchedSpeaker.role,
                mood: matchedSpeaker.mood,
                gender: matchedSpeaker.gender,
              }),
        });
      } else if (primaryCast) {
        segments.push({
          type: 'dialogue',
          text: spokenText,
          speakerName: primaryCast.name,
          voiceTone: primaryTone,
        });
      } else {
        segments.push({
          type: 'dialogue',
          text: spokenText,
          speakerName: protagonistName || undefined,
          voiceTone: normalizeVoiceToneId(protagonistTone),
        });
      }
    }

    lastIndex = quoteRegex.lastIndex;
  }

  const tailClean = cleanNarration(text.slice(lastIndex));
  if (tailClean) {
    segments.push({
      type: 'narration',
      text: tailClean,
      voiceTone: 'neutral',
    });
  }

  return segments;
}

// --- Authentic Anime Portrait Asset Registry ---

export const PRESET_ANIME_PORTRAITS = {
  ren: '/src/assets/images/anime_portrait_ren_1795766000654.jpg',
  kyra: '/src/assets/images/anime_portrait_kyra_1795765979620.jpg',
  hayate: '/src/assets/images/anime_portrait_hayate_1795766002048.jpg',
  selena: '/src/assets/images/anime_portrait_selena_1795765980457.jpg',
  lucas: '/src/assets/images/anime_portrait_lucas_1795766046102.jpg',
  elisia: '/src/assets/images/anime_portrait_elisia_1795765980878.jpg',
  jin: '/src/assets/images/anime_portrait_jin_1795766002370.jpg',
  mika: '/src/assets/images/anime_portrait_mika_1795765981077.jpg',
  sora: '/src/assets/images/anime_portrait_sora_1795766975991.jpg',
  kaede: '/src/assets/images/anime_portrait_kaede_1795765982708.jpg',
  aria: '/src/assets/images/anime_portrait_aria_1795765982940.jpg',
  severus: '/src/assets/images/anime_portrait_severus_1795766001210.jpg',
  zero: '/src/assets/images/anime_portrait_zero_1795766046319.jpg',
} as const;

export const ARCHETYPE_ANIME_PORTRAITS = {
  knight_m: '/src/assets/images/anime_archetype_knight_m_1795766973718.jpg',
  mage_f: '/src/assets/images/anime_archetype_mage_f_1795766972688.jpg',
  rogue_m: '/src/assets/images/anime_archetype_rogue_m_1795766973677.jpg',
  noble_f: '/src/assets/images/anime_archetype_noble_f_1795766974140.jpg',
  mystic_n: '/src/assets/images/anime_archetype_mystic_n_1795766974340.jpg',
} as const;

const CHARACTER_PORTRAIT_KEYWORDS: Array<{ pattern: RegExp; url: string }> = [
  { pattern: /(ไคร่า|kyra)/i, url: PRESET_ANIME_PORTRAITS.kyra },
  { pattern: /(เซเลน่า|selena)/i, url: PRESET_ANIME_PORTRAITS.selena },
  { pattern: /(เอลิเซีย|elisia|โรเซนเบิร์ก)/i, url: PRESET_ANIME_PORTRAITS.elisia },
  { pattern: /(มิกะ|mika|ซิโร่)/i, url: PRESET_ANIME_PORTRAITS.mika },
  { pattern: /(คาเอเดะ|kaede|มินาโมโตะ)/i, url: PRESET_ANIME_PORTRAITS.kaede },
  { pattern: /(เซเวอรัส|severus|น็อคซ์)/i, url: PRESET_ANIME_PORTRAITS.severus },
  { pattern: /(อาเรีย|aria|โรเซนไฮม์)/i, url: PRESET_ANIME_PORTRAITS.aria },
  { pattern: /(คิริโตะ ฮายาเตะ|ฮายาเตะ|hayate)/i, url: PRESET_ANIME_PORTRAITS.hayate },
  { pattern: /(ลูคัส|lucas|ฟอน คราวน์)/i, url: PRESET_ANIME_PORTRAITS.lucas },
  { pattern: /(จิน ซาโต้|jin)/i, url: PRESET_ANIME_PORTRAITS.jin },
  { pattern: /(คาอิโตะ เซโร่|เซโร่|zero)/i, url: PRESET_ANIME_PORTRAITS.zero },
  { pattern: /(โซระ|sora)/i, url: PRESET_ANIME_PORTRAITS.sora },
  { pattern: /(เร็น|ren)/i, url: PRESET_ANIME_PORTRAITS.ren },
];

export function resolveCharacterAnimePortrait({
  name = '',
  gender = '',
  role = '',
  appearance = '',
  mood = '',
  genre = '',
  explicitUrl,
  variantOffset = 0,
}: {
  name?: string;
  gender?: string;
  role?: string;
  appearance?: string;
  mood?: string;
  genre?: string;
  explicitUrl?: string;
  variantOffset?: number;
}): string {
  if (explicitUrl && !explicitUrl.startsWith('data:image/svg+xml')) {
    return explicitUrl;
  }

  for (const entry of CHARACTER_PORTRAIT_KEYWORDS) {
    if (entry.pattern.test(name)) {
      return entry.url;
    }
  }

  const combined = `${name} ${role} ${appearance} ${mood} ${genre}`.toLowerCase();
  const isFemale =
    gender === 'หญิง' ||
    /(หญิง|สาว|female|บุตรี|ดัชเชส|มิโกะ|ราชินี|เจ้าหญิง)/.test(combined);
  const isMale =
    gender === 'ชาย' ||
    /(ชาย|หนุ่ม|male|ลอร์ด|ดยุก|อัศวิน|นักสืบ)/.test(combined);

  const femalePool = [
    ARCHETYPE_ANIME_PORTRAITS.mage_f,
    ARCHETYPE_ANIME_PORTRAITS.noble_f,
    PRESET_ANIME_PORTRAITS.kyra,
    PRESET_ANIME_PORTRAITS.selena,
    PRESET_ANIME_PORTRAITS.kaede,
    PRESET_ANIME_PORTRAITS.elisia,
    PRESET_ANIME_PORTRAITS.mika,
    PRESET_ANIME_PORTRAITS.aria,
  ];

  const malePool = [
    ARCHETYPE_ANIME_PORTRAITS.knight_m,
    ARCHETYPE_ANIME_PORTRAITS.rogue_m,
    PRESET_ANIME_PORTRAITS.ren,
    PRESET_ANIME_PORTRAITS.lucas,
    PRESET_ANIME_PORTRAITS.jin,
    PRESET_ANIME_PORTRAITS.hayate,
    PRESET_ANIME_PORTRAITS.severus,
    PRESET_ANIME_PORTRAITS.sora,
  ];

  const neutralPool = [
    ARCHETYPE_ANIME_PORTRAITS.mystic_n,
    ARCHETYPE_ANIME_PORTRAITS.rogue_m,
    ARCHETYPE_ANIME_PORTRAITS.mage_f,
    ARCHETYPE_ANIME_PORTRAITS.knight_m,
  ];

  if (variantOffset > 0) {
    const pool = isFemale ? femalePool : isMale ? malePool : neutralPool;
    return pool[variantOffset % pool.length];
  }

  if (isFemale) {
    if (/(ขุนนาง|ราชสำนัก|ดัชเชส|บุตรี|ราตรี|วัง|กุหลาบ|ทอง|บลอนด์|rofan)/.test(combined)) {
      return ARCHETYPE_ANIME_PORTRAITS.noble_f;
    }
    if (/(ไซเบอร์|แฮก|นีออน|2099|หูฟัง|ฟ้า)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.mika;
    }
    if (/(ศาลเจ้า|มิโกะ|วิญญาณ|โบราณ)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.kaede;
    }
    if (/(ทหาร|เกราะ|ดาบ|ฮันเตอร์|แผลเป็น)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.kyra;
    }
    return ARCHETYPE_ANIME_PORTRAITS.mage_f;
  }

  if (isMale) {
    if (/(ไซเบอร์|นักสืบ|นีออน|ปืน|แฮก|โค้ต|2099|noir|sci-fi)/.test(combined)) {
      return ARCHETYPE_ANIME_PORTRAITS.rogue_m;
    }
    if (/(ขุนนาง|ดยุก|มาร์ควิส|ราชสำนัก|นายพล|วัง)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.lucas;
    }
    if (/(เงา|เนโคร|ฮู้ด|ต้องห้าม)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.zero;
    }
    if (/(นักศึกษา|กล้อง|ศาลเจ้า|ลึกลับ)/.test(combined)) {
      return PRESET_ANIME_PORTRAITS.sora;
    }
    return ARCHETYPE_ANIME_PORTRAITS.knight_m;
  }

  return ARCHETYPE_ANIME_PORTRAITS.mystic_n;
}
