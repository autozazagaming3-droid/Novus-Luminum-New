import { EMOTION_PROFILES } from '../data/presets';
import type {
  AchievementEntry,
  CitySubLocation,
  EconomyInvestment,
  EconomyState,
  EmotionKey,
  FactionDiplomaticStatus,
  MapIconKey,
  MapNode,
  PlayHistoryItem,
  PoliticalEdict,
  PoliticalFaction,
  PoliticsState,
  RpgSkill,
  RpgState,
  RpgStats,
  SceneVisualKey,
  SessionState,
  SkillEvolutionRequirement,
  SkillEvolutionStage,
  StatRank,
  SubLocationDistrictType,
  SuggestedActionInput,
  SuggestedActionItem,
  TradeCommodity,
  TurnResult,
  UnlockedEnding,
  WorldConfig,
  WorldMapState,
  WorldMeter,
  WorldRealm,
} from '../types';

export const STAT_RANK_THRESHOLDS: Array<{ rank: StatRank; minAvg: number; color: string; label: string }> = [
  { rank: 'Transcendent', minAvg: 500, color: '#fbbf24', label: 'เหนือขีดจำกัดจักรวาล' },
  { rank: 'SSS', minAvg: 250, color: '#f43f5e', label: 'ตำนานไร้เทียมทาน' },
  { rank: 'SS', minAvg: 150, color: '#ec4899', label: 'มหาเทพแห่งยุค' },
  { rank: 'S', minAvg: 100, color: '#a78bfa', label: 'ระดับ S-Class' },
  { rank: 'A', minAvg: 65, color: '#38bdf8', label: 'ยอดฝีมือระดับสูง' },
  { rank: 'B', minAvg: 40, color: '#2dd4bf', label: 'แนวหน้ามากประสบการณ์' },
  { rank: 'C', minAvg: 25, color: '#34d399', label: 'ผู้เชี่ยวชาญ' },
  { rank: 'D', minAvg: 15, color: '#94a3b8', label: 'ผู้ฝึกหัดก้าวหน้า' },
  { rank: 'E', minAvg: 0, color: '#64748b', label: 'จุดเริ่มต้น' },
];

export function getStatRank(value: number): StatRank {
  for (const tier of STAT_RANK_THRESHOLDS) {
    if (value >= tier.minAvg) return tier.rank;
  }
  return 'E';
}

export function getOverallStatRank(stats: RpgStats): {
  rank: StatRank;
  total: number;
  average: number;
  nextThreshold: number | null;
  label: string;
  color: string;
} {
  const values = [stats.str || 0, stats.agi || 0, stats.int || 0, stats.cha || 0, stats.lck || 0];
  const total = values.reduce((acc, v) => acc + v, 0);
  const average = Math.round((total / 5) * 10) / 10;

  let matchedIdx = STAT_RANK_THRESHOLDS.length - 1;
  for (let i = 0; i < STAT_RANK_THRESHOLDS.length; i++) {
    if (average >= STAT_RANK_THRESHOLDS[i].minAvg) {
      matchedIdx = i;
      break;
    }
  }
  const matched = STAT_RANK_THRESHOLDS[matchedIdx];
  const nextTier = matchedIdx > 0 ? STAT_RANK_THRESHOLDS[matchedIdx - 1] : null;
  return {
    rank: matched.rank,
    total,
    average,
    nextThreshold: nextTier ? nextTier.minAvg : null,
    label: matched.label,
    color: matched.color,
  };
}

const EVOLUTION_ORDER: SkillEvolutionStage[] = [
  'Basic',
  'Awakened',
  'Evolved',
  'Mythic',
  'Origin',
];

const EVOLUTION_PREFIXES: Record<SkillEvolutionStage, string> = {
  Basic: '',
  Awakened: 'ตื่นรู้',
  Evolved: 'วิวัฒน์',
  Mythic: 'มหาศาสตร์',
  Origin: 'ปฐมบทนิรันดร์',
};

export function getNextEvolutionStage(stage: SkillEvolutionStage = 'Basic'): SkillEvolutionStage | null {
  const idx = EVOLUTION_ORDER.indexOf(stage);
  if (idx < 0 || idx >= EVOLUTION_ORDER.length - 1) return null;
  return EVOLUTION_ORDER[idx + 1];
}

export function buildDefaultEvolutionRequirement(
  stage: SkillEvolutionStage = 'Basic',
  skillName = '',
): SkillEvolutionRequirement {
  const statKey: keyof RpgStats =
    /(ดาบ|ฟัน|โจมตี|พละกำลัง|ระเบิด|ปะทะ)/.test(skillName)
      ? 'str'
      : /(หลบ|ปฏิกิริยา|พุ่ง|เงา|เคลื่อน)/.test(skillName)
        ? 'agi'
        : /(เจรจา|วาจา|เสน่ห์|ต่อรอง|นำ|ปลุกใจ)/.test(skillName)
          ? 'cha'
          : /(โชค|ชะตา|ทอย|เสี่ยง)/.test(skillName)
            ? 'lck'
            : 'int';

  switch (stage) {
    case 'Basic':
      return {
        minMasteryLevel: 3,
        minStatKey: statKey,
        minStatValue: 14,
        storyConditionLabel: 'ใช้งานจริงหรือผ่านเหตุการณ์ปลุกพลังในเนื้อเรื่อง',
      };
    case 'Awakened':
      return {
        minMasteryLevel: 6,
        minStatKey: statKey,
        minStatValue: 22,
        storyConditionLabel: 'ผ่านบททดสอบวิกฤตหรือปะทะตัวแปรสำคัญ',
      };
    case 'Evolved':
      return {
        minMasteryLevel: 10,
        minStatKey: statKey,
        minStatValue: 35,
        storyConditionLabel: 'บรรลุจุดเปลี่ยนสำคัญในเหตุการณ์หลักหรือการเมือง',
      };
    case 'Mythic':
      return {
        minMasteryLevel: 16,
        minStatKey: statKey,
        minStatValue: 55,
        storyConditionLabel: 'ปลดล็อกแก่นแท้ระดับตำนานในบทสนทนา',
      };
    default:
      return {
        minMasteryLevel: 25,
        minStatKey: statKey,
        minStatValue: 80,
        storyConditionLabel: 'หลอมรวมทุกขีดจำกัดสู่พลังต้นกำเนิด',
      };
  }
}

export function normalizeSkill(skill: RpgSkill): RpgSkill {
  const stage: SkillEvolutionStage =
    skill.evolutionStage ||
    (skill.tier === 'Origin' ||
    skill.tier === 'Mythic' ||
    skill.tier === 'Evolved' ||
    skill.tier === 'Awakened' ||
    skill.tier === 'Basic'
      ? skill.tier
      : skill.awakened
        ? 'Awakened'
        : 'Basic');
  const masteryLevel = Math.max(1, Math.round(skill.masteryLevel || 1));
  const masteryXp = Math.max(0, Math.round(skill.masteryXp || 0));
  const masteryXpToNext = Math.max(40, Math.round(skill.masteryXpToNext || 60));
  const useCount = Math.max(0, Math.round(skill.useCount || 0));

  return {
    ...skill,
    tier: stage,
    evolutionStage: stage,
    awakened: stage !== 'Basic',
    masteryLevel,
    masteryXp,
    masteryXpToNext,
    useCount,
    catalystUnlocked: Boolean(skill.catalystUnlocked || useCount >= 2 || masteryLevel >= 3),
    evolutionRequirement:
      skill.evolutionRequirement || buildDefaultEvolutionRequirement(stage, skill.name),
  };
}

export function grantSkillMastery(
  rawSkill: RpgSkill,
  xpGain: number,
  options: { unlockCatalyst?: boolean; incrementUse?: boolean } = {},
): { skill: RpgSkill; leveledUp: boolean; levelsGained: number } {
  const skill = normalizeSkill(rawSkill);
  const gain = Math.max(0, Math.round(xpGain));
  let masteryLevel = skill.masteryLevel || 1;
  let masteryXp = (skill.masteryXp || 0) + gain;
  let masteryXpToNext = skill.masteryXpToNext || 60;
  let levelsGained = 0;

  while (masteryXp >= masteryXpToNext) {
    masteryXp -= masteryXpToNext;
    masteryLevel += 1;
    levelsGained += 1;
    masteryXpToNext = Math.round(masteryXpToNext * 1.25 + 15);
  }

  const nextUseCount = (skill.useCount || 0) + (options.incrementUse ? 1 : 0);
  const nextCatalyst = Boolean(
    skill.catalystUnlocked || options.unlockCatalyst || nextUseCount >= 2 || masteryLevel >= 3,
  );

  return {
    skill: {
      ...skill,
      masteryLevel,
      masteryXp,
      masteryXpToNext,
      useCount: nextUseCount,
      catalystUnlocked: nextCatalyst,
    },
    leveledUp: levelsGained > 0,
    levelsGained,
  };
}

export function checkSkillEvolutionEligibility(
  rawSkill: RpgSkill,
  stats: RpgStats,
): {
  eligible: boolean;
  nextStage: SkillEvolutionStage | null;
  masteryMet: boolean;
  statMet: boolean;
  catalystMet: boolean;
  missingReasons: string[];
} {
  const skill = normalizeSkill(rawSkill);
  const currentStage = skill.evolutionStage || 'Basic';
  const nextStage = getNextEvolutionStage(currentStage);
  if (!nextStage) {
    return {
      eligible: false,
      nextStage: null,
      masteryMet: true,
      statMet: true,
      catalystMet: true,
      missingReasons: ['สกิลนี้บรรลุขั้น Origin สูงสุดแล้ว (ยังเพิ่มค่า Mastery ได้ไม่จำกัด)'],
    };
  }

  const req = skill.evolutionRequirement || buildDefaultEvolutionRequirement(currentStage, skill.name);
  const masteryLevel = skill.masteryLevel || 1;
  const statVal = stats[req.minStatKey] || 0;
  const masteryMet = masteryLevel >= req.minMasteryLevel;
  const statMet = statVal >= req.minStatValue;
  const catalystMet = Boolean(skill.catalystUnlocked || masteryLevel >= req.minMasteryLevel);

  const missingReasons: string[] = [];
  if (!masteryMet) {
    missingReasons.push(`Mastery Lv.${masteryLevel}/${req.minMasteryLevel}`);
  }
  if (!statMet) {
    missingReasons.push(`${req.minStatKey.toUpperCase()} ${statVal}/${req.minStatValue}`);
  }
  if (!catalystMet) {
    missingReasons.push(req.storyConditionLabel);
  }

  return {
    eligible: masteryMet && statMet && catalystMet,
    nextStage,
    masteryMet,
    statMet,
    catalystMet,
    missingReasons,
  };
}

export function evolveSkill(
  rawSkill: RpgSkill,
  stats: RpgStats,
): { evolved: RpgSkill | null; nextStage: SkillEvolutionStage | null; reason?: string } {
  const skill = normalizeSkill(rawSkill);
  const check = checkSkillEvolutionEligibility(skill, stats);
  if (!check.eligible || !check.nextStage) {
    return {
      evolved: null,
      nextStage: check.nextStage,
      reason: check.missingReasons.join(' · '),
    };
  }

  const cleanBase = skill.name
    .replace(/^(ตื่นรู้|วิวัฒน์|มหาศาสตร์|ปฐมบทนิรันดร์):\s*/i, '')
    .trim();
  const prefix = EVOLUTION_PREFIXES[check.nextStage];
  const evolvedName = skill.evolvedName || (prefix ? `${prefix}: ${cleanBase}` : cleanBase);

  return {
    nextStage: check.nextStage,
    evolved: {
      ...skill,
      name: evolvedName,
      mpCost: Math.max(4, Math.round(skill.mpCost * 0.88)),
      description: `${skill.description} [วิวัฒนาการขั้น ${check.nextStage} · Mastery Lv.${skill.masteryLevel} เพิ่มอานุภาพและลด MP]`,
      awakened: true,
      tier: check.nextStage,
      evolutionStage: check.nextStage,
      catalystUnlocked: false,
      evolvedName: undefined,
      evolutionRequirement: buildDefaultEvolutionRequirement(check.nextStage, cleanBase),
    },
  };
}

export function detectEmotionTonePresentation(
  text = '',
  explicitEmotion?: EmotionKey,
): { emoji: string; emotionTag: string; emotionTone: EmotionKey; linkedStat?: keyof RpgStats } {
  const lower = `${text}`.toLowerCase();
  if (explicitEmotion === 'action' || /(โจมตี|บุก|ฟัน|ยิง|ปะทะ|ท้าทาย|สกิล|ระเบิด|ต่อสู้)/.test(lower)) {
    return { emoji: '🔥', emotionTag: 'ดุดัน · พร้อมปะทะ', emotionTone: 'action', linkedStat: 'str' };
  }
  if (explicitEmotion === 'blush' || /(เขิน|ใกล้ชิด|สบตา|หวั่นไหว|กุมมือ|โอบ|หัวใจ)/.test(lower)) {
    return { emoji: '💕', emotionTag: 'หวั่นไหว · ใกล้ชิด', emotionTone: 'blush', linkedStat: 'cha' };
  }
  if (explicitEmotion === 'warm' || /(ช่วย|ปกป้อง|ปลอบ|ขอบคุณ|ไว้ใจ|อบอุ่น|ยิ้ม|ชวน)/.test(lower)) {
    return { emoji: '🌿', emotionTag: 'อ่อนโยน · เปิดใจ', emotionTone: 'warm', linkedStat: 'cha' };
  }
  if (explicitEmotion === 'angry' || /(ขู่|ตวาด|ปฏิเสธ|แข็งกร้าว|เผชิญหน้า|ขัดขวาง)/.test(lower)) {
    return { emoji: '⚡', emotionTag: 'เกรี้ยวกราด · กดดัน', emotionTone: 'angry', linkedStat: 'str' };
  }
  if (explicitEmotion === 'smirk' || /(ต่อรอง|เจ้าเล่ห์|ยื่นข้อเสนอ|ล้วงความลับ|สืบ|เจรจา|ยิ้มมุมปาก|ซื้อ|ขาย|ค่าตอบแทน|ลงทะเบียน|ดีล)/.test(lower)) {
    return { emoji: '😏', emotionTag: 'เจ้าเล่ห์ · ต่อรอง', emotionTone: 'smirk', linkedStat: 'cha' };
  }
  if (explicitEmotion === 'mystery' || /(ตรวจ|สำรวจ|แกะรอย|วิเคราะห์|สังเกต|ซุ่ม|สแกน|ถอดรหัส|เบาะแส|รู้จัก|เข็มทิศ|ชิ้นนี้)/.test(lower)) {
    return { emoji: '🔍', emotionTag: 'สุขุม · วิเคราะห์', emotionTone: 'mystery', linkedStat: 'int' };
  }
  if (explicitEmotion === 'sad' || /(ถอนหายใจ|เงียบงัน|อดีต|ปลีกตัว|ครุ่นคิด)/.test(lower)) {
    return { emoji: '🌧️', emotionTag: 'ลุ่มลึก · ครุ่นคิด', emotionTone: 'sad', linkedStat: 'int' };
  }
  if (explicitEmotion === 'shock' || /(ชะงัก|ตะลึง|รีบ|หลบ|ถอย|ฉุกเฉิน|จับตามอง|ระแวดระวัง)/.test(lower)) {
    return { emoji: '⚡', emotionTag: 'ระแวดระวัง · ไหวพริบ', emotionTone: 'shock', linkedStat: 'agi' };
  }
  return { emoji: '🧭', emotionTag: 'รอบคอบ · เชิงรุก', emotionTone: 'neutral', linkedStat: 'agi' };
}

export function normalizeSuggestedActions(
  rawList?: SuggestedActionInput[] | null,
  skills: RpgSkill[] = [],
): SuggestedActionItem[] {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  const primarySkill = skills[0];

  return rawList
    .slice(0, 4)
    .map((item, idx): SuggestedActionItem | null => {
      if (typeof item === 'string') {
        const clean = item.trim();
        if (!clean) return null;
        const meta = detectEmotionTonePresentation(clean);
        return {
          id: `sug-${idx}-${clean.slice(0, 12)}`,
          emoji: meta.emoji,
          emotionTag: meta.emotionTag,
          emotionTone: meta.emotionTone,
          text: clean,
          linkedStat: meta.linkedStat,
          linkedSkillId:
            /(สกิล|วิเคราะห์|พลัง|เร่ง)/.test(clean) && primarySkill ? primarySkill.id : undefined,
        };
      }
      if (item && typeof item === 'object' && typeof item.text === 'string') {
        const cleanText = item.text.trim();
        if (!cleanText) return null;
        const validEmotion: EmotionKey =
          item.emotionTone && EMOTION_PROFILES[item.emotionTone]
            ? item.emotionTone
            : detectEmotionTonePresentation(cleanText).emotionTone;
        const fallbackMeta = detectEmotionTonePresentation(cleanText, validEmotion);
        return {
          id: item.id || `sug-${idx}-${cleanText.slice(0, 12)}`,
          emoji: (item.emoji || fallbackMeta.emoji).trim(),
          emotionTag: (item.emotionTag || fallbackMeta.emotionTag).trim(),
          emotionTone: validEmotion,
          text: cleanText,
          linkedStat: item.linkedStat || fallbackMeta.linkedStat,
          linkedSkillId: item.linkedSkillId,
        };
      }
      return null;
    })
    .filter((v): v is SuggestedActionItem => Boolean(v));
}

export function buildEmotionalSuggestion(
  text: string,
  emotionTone: EmotionKey,
  emoji: string,
  emotionTag: string,
  linkedStat?: keyof RpgStats,
  linkedSkillId?: string,
  idx = 0,
): SuggestedActionItem {
  return {
    id: `sug-${Date.now()}-${idx}`,
    emoji,
    emotionTag,
    emotionTone,
    text,
    linkedStat,
    linkedSkillId,
  };
}

export function buildInitialRealmsAndNodes(
  world: WorldConfig,
  startLocation: string,
  initialSceneKey: SceneVisualKey,
): { realms: WorldRealm[]; nodes: MapNode[]; currentSubLocationId: string } {
  const g = `${world.genre || ''} ${world.title || ''} ${startLocation}`.toLowerCase();
  const compName = world.companion?.name;
  const startBaseName = startLocation.split('—')[0].trim() || world.title;

  if (/(cyber|sci-fi|neon|2099|ชิบุยะ)/.test(g)) {
    const realms: WorldRealm[] = [
      {
        id: 'realm-undercity',
        name: 'เขตชิบุยะล่าง (Neon Undercity)',
        biome: 'เขตนีออนใต้ดิน',
        controllingFactionId: 'fac-syndicate',
        taxRate: 8,
        stability: 54,
        description: 'แหล่งรวมบาร์ใต้ดิน ตลาดมืดไซเบอร์ และเครือข่ายแฮกเกอร์อิสระ',
        colorHex: '#06b6d4',
      },
      {
        id: 'realm-spire',
        name: 'เขตหอคอยชั้นบน (Chronos Spire)',
        biome: 'มหานครเทคโนโลยีสูง',
        controllingFactionId: 'fac-chronos',
        taxRate: 22,
        stability: 82,
        description: 'ศูนย์บัญชาการบริษัทข้ามชาติ โซนรักษาความปลอดภัยสูงสุด',
        colorHex: '#f43f5e',
      },
      {
        id: 'realm-transit',
        name: 'ท่าเรือขนส่งอ่าวโตเกียว (Free Port)',
        biome: 'อ่าวอุตสาหกรรม',
        controllingFactionId: 'fac-brokers',
        taxRate: 12,
        stability: 66,
        description: 'จุดขนถ่ายฮาร์ดแวร์เถื่อนและสินค้านำเข้าปลอดภาษี',
        colorHex: '#a78bfa',
      },
    ];

    const startSubs: CitySubLocation[] = [
      {
        id: 'sub-neon-bar',
        name: 'บาร์นีออนโกสต์ (จุดนัดพบ)',
        iconKey: 'tavern',
        districtType: 'tavern',
        description: 'มุมอับที่ Fixer และสายข่าวแลกเปลี่ยนงานลับปลอดการดักฟัง',
        priceMultiplier: 1.0,
        npcNames: compName ? [compName, 'บาร์เทนเดอร์ไร้นาม'] : ['บาร์เทนเดอร์ไร้นาม'],
        sceneKey: 'cyberpunk_bar',
      },
      {
        id: 'sub-black-market',
        name: 'ตลาดชิปมืดซอย 7',
        iconKey: 'market',
        districtType: 'market',
        description: 'แผงค้าชิ้นส่วนไซเบอร์และข้อมูลเข้ารหัส ราคาลดลงหากเป็นมิตรกับซินดิเคต',
        priceMultiplier: 0.92,
        npcNames: ['พ่อค้าไซเบอร์คิจิ'],
        sceneKey: 'cyberpunk_bar',
      },
      {
        id: 'sub-ripper-lab',
        name: 'คลินิกดัดแปลงใต้ดิน',
        iconKey: 'workshop',
        districtType: 'workshop',
        description: 'จุดอัปเกรดอิมแพลนต์และซ่อมอุปกรณ์สื่อสารความเร็วสูง',
        priceMultiplier: 1.08,
        npcNames: ['ด็อกเตอร์เคย์'],
        sceneKey: 'cyberpunk_bar',
      },
    ];

    const nodes: MapNode[] = [
      {
        id: 'node-start',
        name: startBaseName,
        type: 'hub',
        x: 160,
        y: 125,
        connectedTo: ['node-2', 'node-3'],
        sceneKey: initialSceneKey,
        realmId: 'realm-undercity',
        kingdomName: realms[0].name,
        biome: 'เขตนีออนใต้ดิน',
        iconKey: 'tavern',
        controllingFactionId: 'fac-syndicate',
        marketModifier: 1.0,
        description: world.synopsis || 'ศูนย์กลางเขตชิบุยะล่างที่เต็มไปด้วยสัญญาณลับและเงาแฮกเกอร์',
        dangerLevel: 2,
        discoveredAtTurn: 1,
        visitCount: 1,
        subLocations: startSubs,
      },
      {
        id: 'node-2',
        name: 'เขตหอคอยโครนอสชั้นกลาง',
        type: 'danger',
        x: 245,
        y: 72,
        connectedTo: ['node-start'],
        sceneKey: 'hunter_rooftop',
        realmId: 'realm-spire',
        kingdomName: realms[1].name,
        biome: 'มหานครเทคโนโลยีสูง',
        iconKey: 'fortress',
        controllingFactionId: 'fac-chronos',
        marketModifier: 1.25,
        description: 'ด่านตรวจระดับสูงและศูนย์ข้อมูลหลักขององค์กรยักษ์ใหญ่',
        dangerLevel: 4,
        discoveredAtTurn: 1,
        visitCount: 0,
        subLocations: [
          {
            id: 'sub-lobby',
            name: 'โถงต้อนรับโครนอส',
            iconKey: 'palace',
            districtType: 'palace',
            description: 'พื้นที่ต้องมีบัตรผ่านหรือค่าความสัมพันธ์กับองค์กรไม่ติดลบหนัก',
            priceMultiplier: 1.3,
            requiredStanding: -20,
            npcNames: ['หัวหน้าหน่วยรักษาการณ์'],
            sceneKey: 'hunter_rooftop',
          },
          {
            id: 'sub-data-vault',
            name: 'ทางซ่อมบำรุงเซิร์ฟเวอร์',
            iconKey: 'slum',
            districtType: 'slum',
            description: 'ช่องทางลอบเร้นเข้าสู่ท่อระบายอากาศหลัก',
            priceMultiplier: 1.0,
            npcNames: ['โดรนลาดตระเวน'],
            sceneKey: 'cyberpunk_bar',
          },
        ],
      },
      {
        id: 'node-3',
        name: 'ท่าเรือสินค้า Free Port',
        type: 'sanctuary',
        x: 78,
        y: 162,
        connectedTo: ['node-start'],
        sceneKey: 'cyberpunk_bar',
        realmId: 'realm-transit',
        kingdomName: realms[2].name,
        biome: 'อ่าวอุตสาหกรรม',
        iconKey: 'harbor',
        controllingFactionId: 'fac-brokers',
        marketModifier: 0.88,
        description: 'โกดังสินค้าขนาดมหึมาที่ราคาสินค้าพื้นฐานถูกกว่าในเมือง',
        dangerLevel: 2,
        discoveredAtTurn: 1,
        visitCount: 0,
        subLocations: [
          {
            id: 'sub-cargo-pier',
            name: 'ท่าเทียบเรือตู้คอนเทนเนอร์',
            iconKey: 'harbor',
            districtType: 'dock',
            description: 'จุดรับ-ส่งสินค้านำเข้าราคาส่ง',
            priceMultiplier: 0.84,
            npcNames: ['ผู้คุมท่าเรือนิโค'],
            sceneKey: 'cyberpunk_bar',
          },
        ],
      },
    ];
    return { realms, nodes, currentSubLocationId: startSubs[0].id };
  }

  if (/(royal|palace|political|rofan|regression|court|valtheria|rosenheim)/.test(g)) {
    const realms: WorldRealm[] = [
      {
        id: 'realm-capital',
        name: 'ราชธานีวัลเทอเรีย (Imperial Capital)',
        biome: 'มหานครหลวง & พระราชวัง',
        controllingFactionId: 'fac-crown',
        taxRate: 14,
        stability: 74,
        description: 'ศูนย์กลางอำนาจราชสำนัก งานเต้นรำขุนนาง และธนาคารหลวง',
        colorHex: '#f43f5e',
      },
      {
        id: 'realm-rosenberg',
        name: 'เขตดยุกตอนเหนือ (Northern Duchy)',
        biome: 'ที่ราบสูงเหมันต์',
        controllingFactionId: 'fac-dukes',
        taxRate: 10,
        stability: 68,
        description: 'ดินแดนป้อมปราการชายแดนและเหมืองแร่มานา',
        colorHex: '#a78bfa',
      },
      {
        id: 'realm-guild-port',
        name: 'นครการค้าเสรีลูเมน (Merchant Free City)',
        biome: 'เมืองท่าการค้า',
        controllingFactionId: 'fac-merchants',
        taxRate: 7,
        stability: 80,
        description: 'แหล่งรวมสมาคมพ่อค้า ธนาคารเอกชน และท่าเรือสินค้าราคาส่ง',
        colorHex: '#f59e0b',
      },
    ];

    const startSubs: CitySubLocation[] = [
      {
        id: 'sub-palace-balcony',
        name: 'ระเบียงสวนกุหลาบ & ห้องโถง',
        iconKey: 'palace',
        districtType: 'palace',
        description: 'พื้นที่เจรจาลับของชนชั้นสูงและการสังเกตท่าทีขุนนาง',
        priceMultiplier: 1.2,
        requiredStanding: -25,
        npcNames: compName ? [compName, 'ราชเลขาธิการ'] : ['ราชเลขาธิการ'],
        sceneKey: 'royal_palace',
      },
      {
        id: 'sub-noble-arcade',
        name: 'ย่านการค้าขุนนางแกรนด์อาร์เคด',
        iconKey: 'market',
        districtType: 'market',
        description: 'แหล่งซื้อขายอัญมณี ผ้าไหม และข่าวลือทางการเมือง',
        priceMultiplier: 0.98,
        npcNames: ['หัวหน้าสมาคมพ่อค้า'],
        sceneKey: 'royal_palace',
      },
      {
        id: 'sub-velvet-salon',
        name: 'ซาลอนน้ำชาเงามืด',
        iconKey: 'tavern',
        districtType: 'tavern',
        description: 'ร้านน้ำชาสำหรับนัดพบสายข่าวและแลกเปลี่ยนเอกสารลับ',
        priceMultiplier: 0.94,
        npcNames: ['นายหน้าข่าวสาร'],
        sceneKey: 'royal_palace',
      },
    ];

    const nodes: MapNode[] = [
      {
        id: 'node-start',
        name: startBaseName,
        type: 'hub',
        x: 160,
        y: 120,
        connectedTo: ['node-2', 'node-3'],
        sceneKey: initialSceneKey,
        realmId: 'realm-capital',
        kingdomName: realms[0].name,
        biome: 'มหานครหลวง & พระราชวัง',
        iconKey: 'palace',
        controllingFactionId: 'fac-crown',
        marketModifier: 1.1,
        description: world.synopsis || 'ใจกลางราชสำนักที่ทุกคำพูดกำหนดความเป็นตายของตระกูล',
        dangerLevel: 2,
        discoveredAtTurn: 1,
        visitCount: 1,
        subLocations: startSubs,
      },
      {
        id: 'node-2',
        name: 'นครการค้าเสรีลูเมน',
        type: 'sanctuary',
        x: 75,
        y: 168,
        connectedTo: ['node-start'],
        sceneKey: 'isekai_plaza',
        realmId: 'realm-guild-port',
        kingdomName: realms[2].name,
        biome: 'เมืองท่าการค้า',
        iconKey: 'harbor',
        controllingFactionId: 'fac-merchants',
        marketModifier: 0.86,
        description: 'ท่าเรือสินค้าและสมาคมการค้าที่ปลอดอิทธิพลขุนนาง',
        dangerLevel: 1,
        discoveredAtTurn: 1,
        visitCount: 0,
        subLocations: [
          {
            id: 'sub-exchange-hall',
            name: 'หอแลกเปลี่ยนสินค้าหลวง',
            iconKey: 'market',
            districtType: 'market',
            description: 'ตลาดซื้อขายวัตถุดิบและสินค้าราคาต้นน้ำ',
            priceMultiplier: 0.85,
            npcNames: ['มาสเตอร์สมาคมการค้า'],
            sceneKey: 'isekai_plaza',
          },
          {
            id: 'sub-harbor-gate',
            name: 'ท่าเรือตะวันออก',
            iconKey: 'harbor',
            districtType: 'dock',
            description: 'เส้นทางเดินเรือค้าขายข้ามทวีป',
            priceMultiplier: 0.9,
            npcNames: ['กัปตันกองเรือ'],
            sceneKey: 'isekai_plaza',
          },
        ],
      },
      {
        id: 'node-3',
        name: 'ป้อมปราการชายแดนเหนือ',
        type: 'danger',
        x: 244,
        y: 68,
        connectedTo: ['node-start'],
        sceneKey: 'mystic_shrine',
        realmId: 'realm-rosenberg',
        kingdomName: realms[1].name,
        biome: 'ที่ราบสูงเหมันต์',
        iconKey: 'fortress',
        controllingFactionId: 'fac-dukes',
        marketModifier: 1.15,
        description: 'ป้อมยุทธศาสตร์ตระกูลดยุกที่คุมเหมืองหินเวท',
        dangerLevel: 4,
        discoveredAtTurn: 1,
        visitCount: 0,
        subLocations: [
          {
            id: 'sub-duke-keep',
            name: 'โถงบัญชาการดยุก',
            iconKey: 'fortress',
            districtType: 'guild',
            description: 'จุดประชุมแผนการทหารและการค้าชายแดน',
            priceMultiplier: 1.05,
            npcNames: ['ผู้บัญชาการชายแดน'],
            sceneKey: 'royal_palace',
          },
        ],
      },
    ];
    return { realms, nodes, currentSubLocationId: startSubs[0].id };
  }

  // Default Fantasy / Hunter / Shrine Realms
  const isAcademy = /(hunter|academy|สถาบัน|อาร์คาเดีย)/.test(g);
  const realms: WorldRealm[] = [
    {
      id: 'realm-core',
      name: isAcademy ? 'เขตสถาบันอาร์คาเดีย' : 'อาณาจักรโอริออน (Borderlands)',
      biome: isAcademy ? 'เขตนครสถาบัน' : 'เมืองชายแดน & ทุ่งศิลาจารึก',
      controllingFactionId: 'fac-vanguard',
      taxRate: 10,
      stability: 76,
      description: isAcademy
        ? 'ศูนย์รวมฮันเตอร์ สภาวินัย และตลาดยุทโธปกรณ์เวทมนตร์'
        : 'เมืองชายแดนยุทธศาสตร์ จุดเชื่อมต่อรอยแยกมิติและกองคาราวาน',
      colorHex: '#38bdf8',
    },
    {
      id: 'realm-sanctum',
      name: isAcademy ? 'เขตเมืองเก่าต้องห้าม' : 'เขตป่าหมอก & ศาลเจ้าโบราณ',
      biome: 'ป่าลึกลับโบราณ',
      controllingFactionId: 'fac-keepers',
      taxRate: 5,
      stability: 52,
      description: 'ดินแดนพลังเวทเข้มข้นและสมุนไพรหายาก เต็มไปด้วยปริศนา',
      colorHex: '#2dd4bf',
    },
    {
      id: 'realm-citadel',
      name: 'นครหลวงการค้าเอเธอร์',
      biome: 'มหานครป้อมปราการ',
      controllingFactionId: 'fac-guild-union',
      taxRate: 15,
      stability: 84,
      description: 'เมืองหลวงศูนย์กลางกิลด์ใหญ่ กฎหมายเข้มงวดและสินค้าหรูหราครบครัน',
      colorHex: '#7c5cff',
    },
  ];

  const startSubs: CitySubLocation[] = [
    {
      id: 'sub-main-plaza',
      name: isAcademy ? 'ดาดฟ้า & ลานรวมพล' : 'จัตุรัสศิลาจารึกกลางเมือง',
      iconKey: isAcademy ? 'academy' : 'citadel',
      districtType: isAcademy ? 'academy' : 'gate',
      description: 'ศูนย์รวมข่าวสาร เควสฉุกเฉิน และจุดนัดพบหลักของตัวละคร',
      priceMultiplier: 1.0,
      npcNames: compName ? [compName, 'ผู้ประกาศข่าวกิลด์'] : ['ผู้ประกาศข่าวกิลด์'],
      sceneKey: initialSceneKey,
    },
    {
      id: 'sub-guild-hall',
      name: isAcademy ? 'หอสภาวินัยฮันเตอร์' : 'สมาคมกิลด์นักผจญภัย',
      iconKey: 'citadel',
      districtType: 'guild',
      description: 'รับภารกิจ ตรวจสอบค่าหัว และเจรจาอิทธิพลกับผู้บริหารกิลด์',
      priceMultiplier: 0.96,
      npcNames: ['หัวหน้ากิลด์'],
      sceneKey: initialSceneKey,
    },
    {
      id: 'sub-grand-bazaar',
      name: 'ตลาดกลาง & โรงตีเหล็ก',
      iconKey: 'market',
      districtType: 'market',
      description: 'แลกเปลี่ยนวัตถุดิบ อาวุธ และสินค้าประจำถิ่นแบบเรียลไทม์',
      priceMultiplier: 0.9,
      npcNames: ['แม่ค้ามาริน', 'ช่างตีเหล็กดอรัน'],
      sceneKey: 'isekai_plaza',
    },
    {
      id: 'sub-moon-tavern',
      name: 'โรงเตี๊ยมจันทรา & ตรอกลับ',
      iconKey: 'tavern',
      districtType: 'tavern',
      description: 'จุดพักฟื้น แลกเปลี่ยนข่าวลือ และค้าขายสินค้าตลาดมืด',
      priceMultiplier: 1.04,
      npcNames: ['เจ้าของโรงเตี๊ยม'],
      sceneKey: 'isekai_plaza',
    },
  ];

  const nodes: MapNode[] = [
    {
      id: 'node-start',
      name: startBaseName,
      type: 'hub',
      x: 160,
      y: 120,
      connectedTo: ['node-2', 'node-3'],
      sceneKey: initialSceneKey,
      realmId: 'realm-core',
      kingdomName: realms[0].name,
      biome: realms[0].biome,
      iconKey: isAcademy ? 'academy' : 'citadel',
      controllingFactionId: 'fac-vanguard',
      marketModifier: 1.0,
      description: world.synopsis || `จุดเริ่มต้นการผจญภัยใน ${world.title}`,
      dangerLevel: 1,
      discoveredAtTurn: 1,
      visitCount: 1,
      subLocations: startSubs,
    },
    {
      id: 'node-2',
      name: isAcademy ? 'เขตเมืองเก่าต้องห้าม' : 'ศาลเจ้าป่าหมอกโบราณ',
      type: 'mystery',
      x: 242,
      y: 74,
      connectedTo: ['node-start'],
      sceneKey: 'mystic_shrine',
      realmId: 'realm-sanctum',
      kingdomName: realms[1].name,
      biome: realms[1].biome,
      iconKey: 'shrine',
      controllingFactionId: 'fac-keepers',
      marketModifier: 0.92,
      description: 'พื้นที่ที่พลังงานวิญญาณและหินอักขระรวมตัวหนาแน่น เหมาะแก่การปลุกพลังสกิล',
      dangerLevel: 3,
      discoveredAtTurn: 1,
      visitCount: 0,
      subLocations: [
        {
          id: 'sub-shrine-altar',
          name: 'แท่นบูชาศิลาเรืองแสง',
          iconKey: 'shrine',
          districtType: 'shrine',
          description: 'สถานที่ฟื้นฟูพลังจิตและเพิ่ม Catalyst สำหรับการวิวัฒนาการสกิล',
          priceMultiplier: 0.9,
          npcNames: ['ผู้พิทักษ์ศาลเจ้า'],
          sceneKey: 'mystic_shrine',
        },
        {
          id: 'sub-mist-trail',
          name: 'เส้นทางร่องรอยโบราณ',
          iconKey: 'ruins',
          districtType: 'gate',
          description: 'เส้นทางเก็บเกี่ยวสมุนไพรวิญญาณและแร่ดิบ',
          priceMultiplier: 0.85,
          npcNames: ['นักพรตพเนจร'],
          sceneKey: 'mystic_shrine',
        },
      ],
    },
    {
      id: 'node-3',
      name: 'นครหลวงการค้าเอเธอร์',
      type: 'sanctuary',
      x: 78,
      y: 162,
      connectedTo: ['node-start'],
      sceneKey: 'royal_palace',
      realmId: 'realm-citadel',
      kingdomName: realms[2].name,
      biome: realms[2].biome,
      iconKey: 'palace',
      controllingFactionId: 'fac-guild-union',
      marketModifier: 1.12,
      description: 'ศูนย์กลางสภาขุนนางและสมาคมพ่อค้าที่กำหนดอัตราภาษีทั้งภูมิภาค',
      dangerLevel: 2,
      discoveredAtTurn: 1,
      visitCount: 0,
      subLocations: [
        {
          id: 'sub-citadel-council',
          name: 'สภาขุนนางและกิลด์กลาง',
          iconKey: 'palace',
          districtType: 'palace',
          description: 'หอประชุมออกกฎหมายและเจรจาพันธมิตรระดับอาณาจักร',
          priceMultiplier: 1.18,
          requiredStanding: -25,
          npcNames: ['มุขมนตรีอาณาจักร'],
          sceneKey: 'royal_palace',
        },
        {
          id: 'sub-grand-exchange',
          name: 'ตลาดประมูลนครหลวง',
          iconKey: 'market',
          districtType: 'market',
          description: 'ตลาดสินค้าหรูและผลึกเวทราคาสูง',
          priceMultiplier: 1.08,
          npcNames: ['ผู้ประมูลใหญ่'],
          sceneKey: 'isekai_plaza',
        },
      ],
    },
  ];

  return { realms, nodes, currentSubLocationId: startSubs[0].id };
}

export function buildInitialPolitics(world: WorldConfig, realms: WorldRealm[]): PoliticsState {
  const g = `${world.genre || ''} ${world.title || ''}`.toLowerCase();

  if (/(cyber|sci-fi|neon|2099)/.test(g)) {
    const factions: PoliticalFaction[] = [
      {
        id: 'fac-chronos',
        name: 'โครนอสคอร์ป (Chronos Corp)',
        ideology: 'ผูกขาดข้อมูลและความมั่นคงองค์กร',
        powerShare: 46,
        playerStanding: -15,
        diplomaticStatus: 'Tense',
        leaderName: 'ผอ.คุโรซาวะ',
        controlledRealms: [realms[1]?.id || 'realm-spire'],
        colorHex: '#f43f5e',
      },
      {
        id: 'fac-syndicate',
        name: 'เครือข่ายเงาชิบุยะ (Net Syndicate)',
        ideology: 'เสรีภาพข้อมูลและการค้าใต้ดิน',
        powerShare: 32,
        playerStanding: 25,
        diplomaticStatus: 'Allied',
        leaderName: 'ซิโร่ คอนเนกเตอร์',
        controlledRealms: [realms[0]?.id || 'realm-undercity'],
        colorHex: '#06b6d4',
      },
      {
        id: 'fac-brokers',
        name: 'สมาพันธ์ท่าเรืออิสระ (Free Port Brokers)',
        ideology: 'การค้าปลอดภาษีและความเป็นกลาง',
        powerShare: 22,
        playerStanding: 10,
        diplomaticStatus: 'Neutral',
        leaderName: 'มาดามเอเลน่า',
        controlledRealms: [realms[2]?.id || 'realm-transit'],
        colorHex: '#a78bfa',
      },
    ];
    const activeEdicts: PoliticalEdict[] = [
      {
        id: 'edict-curfew',
        title: 'คำสั่งตรวจค้นชิปเข้ารหัส (Data Lockdown)',
        issuerFactionId: 'fac-chronos',
        effectSummary: '+8% ภาษีซื้อขาย & ดันราคาอุปกรณ์ไอทีสูงขึ้น +12%',
        taxDelta: 8,
        priceImpactPercent: 12,
        restrictedSubTypes: [],
        active: true,
        enactedAtTurn: 1,
      },
    ];
    return {
      factions,
      activeEdicts,
      politicalEvents: ['โครนอสคอร์ปประกาศตรวจเข้มเครือข่ายชิบุยะล่าง'],
    };
  }

  if (/(royal|palace|political|rofan|regression|court|valtheria|rosenheim)/.test(g)) {
    const factions: PoliticalFaction[] = [
      {
        id: 'fac-crown',
        name: 'ราชสำนักและฝ่ายองค์รัชทายาท',
        ideology: 'รวมศูนย์อำนาจราชบัลลังก์',
        powerShare: 42,
        playerStanding: 5,
        diplomaticStatus: 'Neutral',
        leaderName: 'องค์รัชทายาทอเล็กซานเดอร์',
        controlledRealms: [realms[0]?.id || 'realm-capital'],
        colorHex: '#f43f5e',
      },
      {
        id: 'fac-dukes',
        name: 'พันธมิตรตระกูลดยุกเหมันต์',
        ideology: 'รักษาสิทธิ์ขุนนางเก่าและความมั่นคงชายแดน',
        powerShare: 34,
        playerStanding: 20,
        diplomaticStatus: 'Allied',
        leaderName: 'ดยุกเดอ โรเซนเบิร์ก',
        controlledRealms: [realms[1]?.id || 'realm-rosenberg'],
        colorHex: '#a78bfa',
      },
      {
        id: 'fac-merchants',
        name: 'สมาคมพ่อค้าอิสระลูเมน',
        ideology: 'ลดภาษีขุนนางและเปิดเสรีเส้นทางเดินเรือ',
        powerShare: 24,
        playerStanding: 15,
        diplomaticStatus: 'Neutral',
        leaderName: 'กิลด์มาสเตอร์แวนซ์',
        controlledRealms: [realms[2]?.id || 'realm-guild-port'],
        colorHex: '#f59e0b',
      },
    ];
    const activeEdicts: PoliticalEdict[] = [
      {
        id: 'edict-winter-tariff',
        title: 'ภาษีงานเลี้ยงฤดูหนาว (Winter Banquet Tariff)',
        issuerFactionId: 'fac-crown',
        effectSummary: '+6% ภาษีการค้า และเพิ่มราคาสินค้าหรูหรา +10%',
        taxDelta: 6,
        priceImpactPercent: 10,
        restrictedSubTypes: [],
        active: true,
        enactedAtTurn: 1,
      },
    ];
    return {
      factions,
      activeEdicts,
      politicalEvents: ['5 ตระกูลดยุกเปิดเจรจาเรื่องภาษีการค้าประจำฤดูหนาว'],
    };
  }

  const factions: PoliticalFaction[] = [
    {
      id: 'fac-vanguard',
      name: 'สมาพันธ์กิลด์แนวหน้า (Vanguard Guild)',
      ideology: 'คุ้มครองเมืองชายแดนและปราบปรามรอยแยกมิติ',
      powerShare: 40,
      playerStanding: 20,
      diplomaticStatus: 'Allied',
      leaderName: 'ผู้บัญชาการกาเรน',
      controlledRealms: [realms[0]?.id || 'realm-core'],
      colorHex: '#38bdf8',
    },
    {
      id: 'fac-guild-union',
      name: 'สภานครหลวง & พันธมิตรพ่อค้า',
      ideology: 'เสถียรภาพทางการเงินและการจัดเก็บภาษี',
      powerShare: 36,
      playerStanding: 5,
      diplomaticStatus: 'Neutral',
      leaderName: 'มุขมนตรีอัลเดน',
      controlledRealms: [realms[2]?.id || 'realm-citadel'],
      colorHex: '#7c5cff',
    },
    {
      id: 'fac-keepers',
      name: 'ภาคีผู้พิทักษ์อักขระโบราณ',
      ideology: 'ควบคุมพลังต้องห้ามและรักษาสมดุลป่าหมอก',
      powerShare: 24,
      playerStanding: 10,
      diplomaticStatus: 'Neutral',
      leaderName: 'มหาปุโรหิตเซริส',
      controlledRealms: [realms[1]?.id || 'realm-sanctum'],
      colorHex: '#2dd4bf',
    },
  ];
  const activeEdicts: PoliticalEdict[] = [
    {
      id: 'edict-border-levy',
      title: 'กฎอัยการศึกชายแดน (Border Defense Levy)',
      issuerFactionId: 'fac-guild-union',
      effectSummary: '+5% ภาษีคุ้มกันเส้นทาง และปรับราคาตลาด +8%',
      taxDelta: 5,
      priceImpactPercent: 8,
      restrictedSubTypes: [],
      active: true,
      enactedAtTurn: 1,
    },
  ];

  return {
    factions,
    activeEdicts,
    politicalEvents: ['สภานครหลวงประกาศใช้ภาษีคุ้มกันชายแดนชั่วคราว'],
  };
}

export function buildInitialEconomy(world: WorldConfig, initialGold = 25): EconomyState {
  const g = `${world.genre || ''} ${world.title || ''}`.toLowerCase();
  const isCyber = /(cyber|sci-fi|neon|2099)/.test(g);
  const isCourt = /(royal|palace|political|rofan|regression|court)/.test(g);

  const currencyName = isCyber ? 'Creds (₵)' : isCourt ? 'Crown Gold (G)' : 'Gold (G)';
  const commodities: TradeCommodity[] = isCyber
    ? [
        {
          id: 'comm-neural-chip',
          name: 'ชิปประมวลผลประสาท MK-II',
          category: 'arcane',
          basePrice: 45,
          currentPrice: 45,
          supply: 40,
          demand: 62,
          playerQty: 0,
          trend: 'up',
          description: 'ชิปเสริมความเร็วการตอบสนอง ต้องการสูงในเขตใต้ดิน',
        },
        {
          id: 'comm-med-stim',
          name: 'นาโนสติมฟื้นฟู',
          category: 'provision',
          basePrice: 18,
          currentPrice: 18,
          supply: 75,
          demand: 55,
          playerQty: 1,
          trend: 'stable',
          description: 'ชุดปฐมพยาบาลเร่งด่วนสำหรับปฏิบัติการเสี่ยงภัย',
        },
        {
          id: 'comm-encrypted-drive',
          name: 'ข้อมูลองค์กรเข้ารหัส',
          category: 'contraband',
          basePrice: 80,
          currentPrice: 82,
          supply: 18,
          demand: 70,
          playerQty: 0,
          trend: 'up',
          description: 'ข่าวกรองความลับระดับองค์กร ทำกำไรงามในตลาดมืด',
        },
        {
          id: 'comm-synth-alloy',
          name: 'โลหะผสมเกราะเบา',
          category: 'material',
          basePrice: 28,
          currentPrice: 28,
          supply: 60,
          demand: 48,
          playerQty: 0,
          trend: 'stable',
          description: 'วัตถุดิบผลิตอาวุธและซ่อมบำรุงไซเบอร์เนติกส์',
        },
      ]
    : isCourt
      ? [
          {
            id: 'comm-royal-silk',
            name: 'ผ้าไหมทอทองคำวัลเทอเรีย',
            category: 'luxury',
            basePrice: 40,
            currentPrice: 42,
            supply: 42,
            demand: 64,
            playerQty: 0,
            trend: 'up',
            description: 'สินค้าฟุ่มเฟือยยอดนิยมในงานเต้นรำราชสำนัก',
          },
          {
            id: 'comm-mana-wine',
            name: 'ไวน์องุ่นเหมันต์อายุร้อยปี',
            category: 'provision',
            basePrice: 24,
            currentPrice: 24,
            supply: 65,
            demand: 58,
            playerQty: 1,
            trend: 'stable',
            description: 'ของขวัญเจรจาชั้นดีสำหรับผูกมิตรกับตระกูลขุนนาง',
          },
          {
            id: 'comm-seal-intel',
            name: 'ข่าวกรองการทูตลับ',
            category: 'contraband',
            basePrice: 75,
            currentPrice: 78,
            supply: 20,
            demand: 68,
            playerQty: 0,
            trend: 'up',
            description: 'เอกสารลับที่ใช้พลิกสมดุลอำนาจในสภาขุนนาง',
          },
          {
            id: 'comm-frost-gem',
            name: 'อัญมณีผลึกน้ำแข็ง',
            category: 'arcane',
            basePrice: 55,
            currentPrice: 55,
            supply: 32,
            demand: 52,
            playerQty: 0,
            trend: 'stable',
            description: 'แร่เวทมนตร์จากภาคเหนือ ใช้เป็นหลักประกันพันธสัญญา',
          },
        ]
      : [
          {
            id: 'comm-mana-crystal',
            name: 'ผลึกมานาบริสุทธิ์',
            category: 'arcane',
            basePrice: 35,
            currentPrice: 36,
            supply: 45,
            demand: 62,
            playerQty: 0,
            trend: 'up',
            description: 'แหล่งพลังงานหลักสำหรับปลุกพลังสกิลและตีบวกอุปกรณ์',
          },
          {
            id: 'comm-healing-herb',
            name: 'สมุนไพรแสงจันทร์',
            category: 'provision',
            basePrice: 14,
            currentPrice: 14,
            supply: 80,
            demand: 56,
            playerQty: 2,
            trend: 'stable',
            description: 'วัตถุดิบปรุงยาฟื้นฟูที่กิลด์นักผจญภัยรับซื้อตลอดเวลา',
          },
          {
            id: 'comm-rift-relic',
            name: 'ชิ้นส่วนโบราณรอยแยกมิติ',
            category: 'contraband',
            basePrice: 68,
            currentPrice: 70,
            supply: 22,
            demand: 66,
            playerQty: 0,
            trend: 'up',
            description: 'วัตถุหายากจากเขตอันตราย มูลค่าสูงในเมืองหลวง',
          },
          {
            id: 'comm-mythril-ore',
            name: 'แร่เหล็กมิธริลดิบ',
            category: 'material',
            basePrice: 26,
            currentPrice: 26,
            supply: 60,
            demand: 50,
            playerQty: 0,
            trend: 'stable',
            description: 'แร่หลอมศาสตราวุธคุณภาพสูงสำหรับโรงตีเหล็ก',
          },
        ];

  const wallet = Math.max(0, Math.round(initialGold));
  const commodityAssetVal = commodities.reduce((s, c) => s + c.playerQty * c.currentPrice, 0);

  return {
    currencyName,
    wallet,
    netWorth: wallet + commodityAssetVal,
    taxRatePercent: 10,
    inflationIndex: 1.0,
    tradeCommodities: commodities,
    investments: [],
    debtsOrBounties: 0,
    ledgerLogs: [
      {
        id: 'ledger-init',
        turn: 1,
        type: 'income',
        label: 'ทุนเริ่มต้นการผจญภัย',
        amountDelta: wallet,
        balanceAfter: wallet,
      },
    ],
  };
}

export function getCurrentRealmAndSubLocation(session: SessionState): {
  currentNode: MapNode | null;
  currentRealm: WorldRealm | null;
  currentSubLocation: CitySubLocation | null;
} {
  const nodes = session.map?.nodes || [];
  const currentNode = nodes.find((n) => n.id === session.map?.currentNodeId) || nodes[0] || null;
  const realms = session.map?.realms || [];
  const currentRealm =
    (currentNode?.realmId ? realms.find((r) => r.id === currentNode.realmId) : realms[0]) || null;
  const subs = currentNode?.subLocations || [];
  const currentSubLocation =
    (session.map?.currentSubLocationId
      ? subs.find((s) => s.id === session.map?.currentSubLocationId)
      : subs[0]) || null;
  return { currentNode, currentRealm, currentSubLocation };
}

export function getEffectiveTaxRate(
  economy?: EconomyState,
  politics?: PoliticsState,
  activeRealm?: WorldRealm | null,
): number {
  const baseRealmTax = typeof activeRealm?.taxRate === 'number' ? activeRealm.taxRate : economy?.taxRatePercent ?? 10;
  const edictTaxDelta = (politics?.activeEdicts || [])
    .filter((e) => e.active)
    .reduce((acc, e) => acc + (e.taxDelta || 0), 0);
  const warCount = (politics?.factions || []).filter((f) => f.diplomaticStatus === 'At War').length;
  return Math.max(0, Math.min(60, Math.round(baseRealmTax + edictTaxDelta + warCount * 4)));
}

export function computeEffectiveCommodityPrice(
  commodity: TradeCommodity,
  economy: EconomyState,
  politics?: PoliticsState,
  activeNode?: MapNode | null,
  activeSubLocation?: CitySubLocation | null,
  activeRealm?: WorldRealm | null,
): number {
  const ratio = Math.max(0.55, Math.min(1.9, (commodity.demand + 15) / Math.max(15, commodity.supply + 15)));
  const nodeMod = activeNode?.marketModifier || 1.0;
  const subMod = activeSubLocation?.priceMultiplier || 1.0;
  const edictImpact = (politics?.activeEdicts || [])
    .filter((e) => e.active)
    .reduce((acc, e) => acc + (e.priceImpactPercent || 0), 0);
  const taxRate = getEffectiveTaxRate(economy, politics, activeRealm);
  const totalMultiplier =
    ratio * nodeMod * subMod * (1 + edictImpact / 100) * (1 + taxRate / 220) * (economy.inflationIndex || 1);

  return Math.max(4, Math.round(commodity.basePrice * totalMultiplier));
}

export function checkTravelAccess(
  targetNode: MapNode | null,
  targetSub: CitySubLocation | null,
  politics?: PoliticsState,
): { allowed: boolean; reason?: string } {
  if (!politics) return { allowed: true };

  if (targetSub) {
    const blockedByEdict = (politics.activeEdicts || []).find(
      (e) => e.active && e.restrictedSubTypes.includes(targetSub.districtType),
    );
    if (blockedByEdict) {
      return {
        allowed: false,
        reason: `ถูกระงับชั่วคราวตามประกาศ "${blockedByEdict.title}"`,
      };
    }

    const reqStanding = targetSub.requiredStanding;
    const ownerFactionId = targetSub.controllingFactionId || targetNode?.controllingFactionId;
    if (typeof reqStanding === 'number' && ownerFactionId) {
      const faction = politics.factions.find((f) => f.id === ownerFactionId);
      if (faction && faction.playerStanding < reqStanding) {
        return {
          allowed: false,
          reason: `ต้องมีความสัมพันธ์กับ "${faction.name}" อย่างน้อย ${reqStanding} (ปัจจุบัน ${faction.playerStanding})`,
        };
      }
    }
  }

  return { allowed: true };
}

export function recalculateEconomyNetWorth(
  economy: EconomyState,
  politics?: PoliticsState,
  activeNode?: MapNode | null,
  activeSub?: CitySubLocation | null,
  activeRealm?: WorldRealm | null,
): EconomyState {
  const updatedCommodities = economy.tradeCommodities.map((c) => {
    const nextPrice = computeEffectiveCommodityPrice(
      c,
      economy,
      politics,
      activeNode,
      activeSub,
      activeRealm,
    );
    const trend: TradeCommodity['trend'] =
      nextPrice > c.currentPrice ? 'up' : nextPrice < c.currentPrice ? 'down' : c.trend;
    return { ...c, currentPrice: nextPrice, trend };
  });

  const holdingsVal = updatedCommodities.reduce((s, c) => s + c.playerQty * c.currentPrice, 0);
  const investedVal = (economy.investments || []).reduce((s, inv) => s + inv.investedAmount, 0);
  const effectiveTax = getEffectiveTaxRate(economy, politics, activeRealm);

  return {
    ...economy,
    taxRatePercent: effectiveTax,
    tradeCommodities: updatedCommodities,
    netWorth: Math.max(0, economy.wallet + holdingsVal + investedVal - (economy.debtsOrBounties || 0)),
  };
}

export function tradeCommodity(
  session: SessionState,
  commodityId: string,
  action: 'buy' | 'sell',
  qty = 1,
): { session: SessionState; ok: boolean; message: string; profitOrSpent: number } {
  const cleanQty = Math.max(1, Math.round(qty));
  const baseEconomy = session.economy || buildInitialEconomy(session.world, session.rpg.gold);
  const basePolitics =
    session.politics || buildInitialPolitics(session.world, session.map.realms || []);
  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);

  const comm = baseEconomy.tradeCommodities.find((c) => c.id === commodityId);
  if (!comm) {
    return { session, ok: false, message: 'ไม่พบสินค้าในตลาดท้องถิ่น', profitOrSpent: 0 };
  }

  const unitPrice = computeEffectiveCommodityPrice(
    comm,
    baseEconomy,
    basePolitics,
    currentNode,
    currentSubLocation,
    currentRealm,
  );
  const wallet = session.rpg.gold;

  if (action === 'buy') {
    const totalCost = unitPrice * cleanQty;
    if (wallet < totalCost) {
      return {
        session,
        ok: false,
        message: `เงินไม่พอสำหรับซื้อ ${comm.name} x${cleanQty} (ต้องการ ${totalCost} · มี ${wallet})`,
        profitOrSpent: 0,
      };
    }
    if (comm.supply < cleanQty) {
      return {
        session,
        ok: false,
        message: `สินค้าในตลาดมีไม่พอ (คงเหลือ ${comm.supply})`,
        profitOrSpent: 0,
      };
    }

    const nextWallet = wallet - totalCost;
    const updatedCommodities = baseEconomy.tradeCommodities.map((c) =>
      c.id === comm.id
        ? {
            ...c,
            playerQty: c.playerQty + cleanQty,
            supply: Math.max(1, c.supply - cleanQty),
            demand: c.demand + Math.max(1, Math.round(cleanQty * 1.5)),
            currentPrice: unitPrice,
          }
        : c,
    );

    const nextEconomy = recalculateEconomyNetWorth(
      {
        ...baseEconomy,
        wallet: nextWallet,
        tradeCommodities: updatedCommodities,
        ledgerLogs: [
          {
            id: `led-${Date.now()}`,
            turn: session.turn,
            type: 'trade' as const,
            label: `ซื้อ ${comm.name} x${cleanQty} @${currentSubLocation?.name || currentNode?.name || 'ตลาด'}`,
            amountDelta: -totalCost,
            balanceAfter: nextWallet,
          },
          ...baseEconomy.ledgerLogs,
        ].slice(0, 20),
      },
      basePolitics,
      currentNode,
      currentSubLocation,
      currentRealm,
    );

    const nextSession: SessionState = {
      ...session,
      rpg: {
        ...session.rpg,
        gold: nextWallet,
        stats: {
          ...session.rpg.stats,
          cha: session.rpg.stats.cha + (cleanQty >= 3 ? 1 : 0),
        },
      },
      economy: nextEconomy,
      memories: [
        ...session.memories,
        `ซื้อขายสินค้า: ซื้อ ${comm.name} x${cleanQty} (-${totalCost} ${baseEconomy.currencyName})`,
      ],
    };

    return {
      session: nextSession,
      ok: true,
      message: `ซื้อ ${comm.name} x${cleanQty} สำเร็จ (-${totalCost})`,
      profitOrSpent: -totalCost,
    };
  }

  // Sell
  if (comm.playerQty < cleanQty) {
    return {
      session,
      ok: false,
      message: `คุณมี ${comm.name} เพียง ${comm.playerQty} ชิ้น`,
      profitOrSpent: 0,
    };
  }

  const taxRate = getEffectiveTaxRate(baseEconomy, basePolitics, currentRealm);
  const gross = unitPrice * cleanQty;
  const taxCut = Math.floor((gross * taxRate) / 100);
  const netGain = Math.max(1, gross - taxCut);
  const nextWallet = wallet + netGain;

  const updatedCommodities = baseEconomy.tradeCommodities.map((c) =>
    c.id === comm.id
      ? {
          ...c,
          playerQty: Math.max(0, c.playerQty - cleanQty),
          supply: c.supply + cleanQty,
          demand: Math.max(5, c.demand - cleanQty),
          currentPrice: unitPrice,
        }
      : c,
  );

  const nextEconomy = recalculateEconomyNetWorth(
    {
      ...baseEconomy,
      wallet: nextWallet,
      tradeCommodities: updatedCommodities,
      ledgerLogs: [
        {
          id: `led-${Date.now()}`,
          turn: session.turn,
          type: 'trade' as const,
          label: `ขาย ${comm.name} x${cleanQty} (หักภาษี ${taxRate}%: -${taxCut})`,
          amountDelta: netGain,
          balanceAfter: nextWallet,
        },
        ...baseEconomy.ledgerLogs,
      ].slice(0, 20),
    },
    basePolitics,
    currentNode,
    currentSubLocation,
    currentRealm,
  );

  const nextSession: SessionState = {
    ...session,
    rpg: {
      ...session.rpg,
      gold: nextWallet,
      stats: {
        ...session.rpg.stats,
        cha: session.rpg.stats.cha + 1,
      },
    },
    economy: nextEconomy,
    memories: [
      ...session.memories,
      `ทำกำไรการค้า: ขาย ${comm.name} x${cleanQty} (+${netGain} สุทธิหลังภาษี ${taxRate}%)`,
    ],
  };

  return {
    session: nextSession,
    ok: true,
    message: `ขาย ${comm.name} x${cleanQty} สำเร็จ +${netGain} (ภาษี ${taxRate}%)`,
    profitOrSpent: netGain,
  };
}

export function investInEnterprise(
  session: SessionState,
  enterpriseName: string,
  amount: number,
): { session: SessionState; ok: boolean; message: string } {
  const stake = Math.max(10, Math.round(amount));
  if (session.rpg.gold < stake) {
    return {
      session,
      ok: false,
      message: `ทุนไม่เพียงพอสำหรับลงทุน (ต้องการ ${stake} · มี ${session.rpg.gold})`,
    };
  }
  const baseEconomy = session.economy || buildInitialEconomy(session.world, session.rpg.gold);
  const basePolitics =
    session.politics || buildInitialPolitics(session.world, session.map.realms || []);
  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);
  const nextWallet = session.rpg.gold - stake;
  const incomePerTurn = Math.max(3, Math.round(stake * 0.14));

  const newInv: EconomyInvestment = {
    id: `inv-${Date.now()}`,
    name: enterpriseName.trim() || `กองทุนการค้า ${currentRealm?.name || 'ชายแดน'}`,
    realmId: currentRealm?.id,
    investedAmount: stake,
    expectedReturnRate: 14,
    incomePerTurn,
    status: 'active',
  };

  const nextEconomy = recalculateEconomyNetWorth(
    {
      ...baseEconomy,
      wallet: nextWallet,
      investments: [newInv, ...(baseEconomy.investments || [])],
      ledgerLogs: [
        {
          id: `led-${Date.now()}`,
          turn: session.turn,
          type: 'investment' as const,
          label: `ลงทุนใน "${newInv.name}" (ปันผล +${incomePerTurn}/เทิร์น)`,
          amountDelta: -stake,
          balanceAfter: nextWallet,
        },
        ...baseEconomy.ledgerLogs,
      ].slice(0, 20),
    },
    basePolitics,
    currentNode,
    currentSubLocation,
    currentRealm,
  );

  return {
    session: {
      ...session,
      rpg: {
        ...session.rpg,
        gold: nextWallet,
        stats: { ...session.rpg.stats, int: session.rpg.stats.int + 1 },
      },
      economy: nextEconomy,
      memories: [...session.memories, `ลงทุน ${stake} ใน "${newInv.name}" (+${incomePerTurn}/เทิร์น)`],
    },
    ok: true,
    message: `ลงทุนใน "${newInv.name}" สำเร็จ! รับปันผล +${incomePerTurn} ทุกเทิร์น`,
  };
}

export function performPoliticalAction(
  session: SessionState,
  factionId: string,
  actionType: 'patronage' | 'negotiate' | 'intel_leak' | 'repeal_edict',
  edictId?: string,
): { session: SessionState; ok: boolean; message: string } {
  const basePolitics =
    session.politics || buildInitialPolitics(session.world, session.map.realms || []);
  const baseEconomy = session.economy || buildInitialEconomy(session.world, session.rpg.gold);
  const faction = basePolitics.factions.find((f) => f.id === factionId);
  if (!faction) {
    return { session, ok: false, message: 'ไม่พบฝ่ายการเมืองเป้าหมาย' };
  }

  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);
  let wallet = session.rpg.gold;
  let standingDelta = 0;
  let powerDelta = 0;
  let eventLabel = '';
  let nextEdicts = [...basePolitics.activeEdicts];
  let spawnedTracker: WorldMeter | null = null;

  if (actionType === 'patronage') {
    const cost = 20;
    if (wallet < cost) {
      return {
        session,
        ok: false,
        message: `ต้องใช้งบสนับสนุน ${cost} (ปัจจุบันมี ${wallet})`,
      };
    }
    wallet -= cost;
    standingDelta = 15;
    powerDelta = 4;
    eventLabel = `สนับสนุนทุนให้ "${faction.name}" (+15 Standing · +4% อำนาจ)`;
  } else if (actionType === 'negotiate') {
    standingDelta = 8 + Math.floor((session.rpg.stats.cha || 10) / 8);
    powerDelta = 2;
    eventLabel = `เจรจาการทูตกับ "${faction.name}" (+${standingDelta} Standing)`;
  } else if (actionType === 'intel_leak') {
    standingDelta = -12;
    powerDelta = -7;
    eventLabel = `ปล่อยข่าวกรองกดดัน "${faction.name}" (-7% อำนาจฝ่ายตรงข้าม)`;
    spawnedTracker = {
      id: `trk-pol-${faction.id}`,
      label: `กระแสต่อต้าน ${faction.name.split('(')[0].trim()}`,
      value: 35,
      min: 0,
      max: 100,
      tone: 'rose',
      category: 'politics',
      isDynamic: true,
      originReason: `เกิดจากการเปิดโปงข้อมูลลับของ ${faction.name}`,
      lastDelta: 35,
      createdAtTurn: session.turn,
      linkedFactionId: faction.id,
    };
  } else if (actionType === 'repeal_edict' && edictId) {
    const targetEdict = nextEdicts.find((e) => e.id === edictId && e.active);
    if (!targetEdict) {
      return { session, ok: false, message: 'ไม่พบกฎหมายที่ต้องการยื่นยกเลิก' };
    }
    const cost = 25;
    if (wallet < cost && session.rpg.stats.cha < 15) {
      return {
        session,
        ok: false,
        message: `ต้องใช้ ${cost} หรือค่า CHA 15+ เพื่อผลักดันการยกเลิกกฎหมาย`,
      };
    }
    if (wallet >= cost) wallet -= cost;
    nextEdicts = nextEdicts.map((e) => (e.id === edictId ? { ...e, active: false } : e));
    standingDelta = 10;
    eventLabel = `ผลักดันยกเลิกกฎหมาย "${targetEdict.title}" สำเร็จ! อัตราภาษีและราคาตลาดปรับตัวทันที`;
  }

  // Update factions & normalize powerShare to 100%
  const rawFactions = basePolitics.factions.map((f) => {
    if (f.id !== faction.id) {
      return {
        ...f,
        powerShare: Math.max(5, f.powerShare - Math.round(powerDelta / Math.max(1, basePolitics.factions.length - 1))),
      };
    }
    const nextStanding = Math.max(-100, Math.min(100, f.playerStanding + standingDelta));
    const nextStatus: FactionDiplomaticStatus =
      nextStanding >= 20
        ? 'Allied'
        : nextStanding <= -45
          ? 'At War'
          : nextStanding <= -20
            ? 'Rival'
            : nextStanding < 0
              ? 'Tense'
              : 'Neutral';
    return {
      ...f,
      playerStanding: nextStanding,
      powerShare: Math.max(5, Math.min(85, f.powerShare + powerDelta)),
      diplomaticStatus: nextStatus,
    };
  });

  const sumPower = rawFactions.reduce((s, f) => s + f.powerShare, 0) || 100;
  const normalizedFactions = rawFactions.map((f) => ({
    ...f,
    powerShare: Math.max(5, Math.round((f.powerShare / sumPower) * 100)),
  }));

  const nextPolitics: PoliticsState = {
    factions: normalizedFactions,
    activeEdicts: nextEdicts,
    politicalEvents: [eventLabel, ...(basePolitics.politicalEvents || [])].slice(0, 12),
  };

  const nextEconomy = recalculateEconomyNetWorth(
    {
      ...baseEconomy,
      wallet,
      ledgerLogs:
        wallet !== session.rpg.gold
          ? [
              {
                id: `led-${Date.now()}`,
                turn: session.turn,
                type: 'tax' as const,
                label: eventLabel,
                amountDelta: wallet - session.rpg.gold,
                balanceAfter: wallet,
              },
              ...baseEconomy.ledgerLogs,
            ].slice(0, 20)
          : baseEconomy.ledgerLogs,
    },
    nextPolitics,
    currentNode,
    currentSubLocation,
    currentRealm,
  );

  const nextTrackers = spawnedTracker
    ? spawnOrUpdateDynamicTrackers(session.worldMeters || [], {}, [spawnedTracker], session.turn)
    : session.worldMeters || [];

  return {
    session: {
      ...session,
      rpg: {
        ...session.rpg,
        gold: wallet,
        stats: {
          ...session.rpg.stats,
          cha: session.rpg.stats.cha + 1,
        },
      },
      economy: nextEconomy,
      politics: nextPolitics,
      worldMeters: nextTrackers,
      memories: [...session.memories, `การเมือง: ${eventLabel}`],
    },
    ok: true,
    message: eventLabel,
  };
}

export function spawnOrUpdateDynamicTrackers(
  trackers: WorldMeter[],
  deltas?: Record<string, number>,
  newTrackers?: Array<{
    id?: string;
    label: string;
    value?: number;
    min?: number;
    max?: number;
    tone?: WorldMeter['tone'];
    category?: WorldMeter['category'];
    originReason?: string;
    linkedFactionId?: string;
    linkedRegionId?: string;
    createdAtTurn?: number;
    isDynamic?: boolean;
  }>,
  turn = 1,
): WorldMeter[] {
  const next: WorldMeter[] = (trackers || []).map((m) => {
    const delta = deltas && typeof deltas[m.id] === 'number' ? Math.round(deltas[m.id]) : 0;
    if (delta === 0) return { ...m, lastDelta: 0 };
    const nextVal = Math.max(m.min, Math.min(m.max, Math.round(m.value + delta)));
    return { ...m, value: nextVal, lastDelta: delta };
  });

  if (Array.isArray(newTrackers)) {
    for (const nt of newTrackers) {
      if (!nt || !nt.label || !nt.label.trim()) continue;
      const cleanLabel = nt.label.trim();
      const synthId =
        (nt.id || `trk-${cleanLabel.slice(0, 12).replace(/\s+/g, '-').toLowerCase()}-${turn}`).trim();
      const existingIdx = next.findIndex(
        (m) => m.id === synthId || m.label.toLowerCase() === cleanLabel.toLowerCase(),
      );
      if (existingIdx >= 0) {
        const existing = next[existingIdx];
        const inc = typeof nt.value === 'number' ? Math.round(nt.value) : 10;
        next[existingIdx] = {
          ...existing,
          value: Math.max(existing.min, Math.min(existing.max, existing.value + inc)),
          lastDelta: inc,
          originReason: nt.originReason || existing.originReason,
        };
      } else {
        const min = typeof nt.min === 'number' ? nt.min : 0;
        const max = typeof nt.max === 'number' ? nt.max : 100;
        const initVal = typeof nt.value === 'number' ? Math.max(min, Math.min(max, Math.round(nt.value))) : 25;
        next.push({
          id: synthId,
          label: cleanLabel,
          value: initVal,
          min,
          max,
          tone: nt.tone || 'amber',
          category: nt.category || 'custom',
          isDynamic: true,
          originReason: nt.originReason || `เกิดขึ้นจากการกระทำในจังหวะที่ ${turn}`,
          lastDelta: initVal,
          createdAtTurn: nt.createdAtTurn || turn,
          linkedFactionId: nt.linkedFactionId,
          linkedRegionId: nt.linkedRegionId,
        });
      }
    }
  }

  return next;
}

export function applyTurnEconomyAndPolitics(
  session: SessionState,
  result: TurnResult,
  nextTurn: number,
): { economy: EconomyState; politics: PoliticsState; goldAfterPassive: number } {
  const baseEconomy = session.economy || buildInitialEconomy(session.world, session.rpg.gold);
  const basePolitics =
    session.politics || buildInitialPolitics(session.world, session.map.realms || []);
  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);

  let nextFactions = [...basePolitics.factions];
  let nextEdicts = [...basePolitics.activeEdicts];
  const nextEvents = [...(basePolitics.politicalEvents || [])];

  if (result.politicsDeltas) {
    const pd = result.politicsDeltas;
    if (pd.standingDeltas) {
      nextFactions = nextFactions.map((f) => {
        const d = pd.standingDeltas?.[f.id] ?? 0;
        if (d === 0) return f;
        const standing = Math.max(-100, Math.min(100, f.playerStanding + d));
        return {
          ...f,
          playerStanding: standing,
          diplomaticStatus:
            standing >= 45 ? 'Allied' : standing <= -45 ? 'At War' : standing <= -18 ? 'Rival' : f.diplomaticStatus,
        };
      });
    }
    if (pd.powerDeltas) {
      nextFactions = nextFactions.map((f) => {
        const d = pd.powerDeltas?.[f.id] ?? 0;
        return d === 0 ? f : { ...f, powerShare: Math.max(5, Math.min(85, f.powerShare + d)) };
      });
      const sumP = nextFactions.reduce((s, f) => s + f.powerShare, 0) || 100;
      nextFactions = nextFactions.map((f) => ({
        ...f,
        powerShare: Math.max(5, Math.round((f.powerShare / sumP) * 100)),
      }));
    }
    if (pd.diplomaticShifts) {
      nextFactions = nextFactions.map((f) =>
        pd.diplomaticShifts?.[f.id] ? { ...f, diplomaticStatus: pd.diplomaticShifts[f.id] } : f,
      );
    }
    if (pd.newEdict && pd.newEdict.title) {
      nextEdicts = [
        {
          id: `edict-${Date.now()}`,
          title: pd.newEdict.title,
          issuerFactionId: pd.newEdict.issuerFactionId || nextFactions[0]?.id || 'fac-crown',
          effectSummary: pd.newEdict.effectSummary || 'ส่งผลต่อภาษีและการค้าท้องถิ่น',
          taxDelta: pd.newEdict.taxDelta || 3,
          priceImpactPercent: pd.newEdict.priceImpactPercent || 5,
          restrictedSubTypes: pd.newEdict.restrictedSubTypes || [],
          active: true,
          enactedAtTurn: nextTurn,
        },
        ...nextEdicts,
      ];
      nextEvents.unshift(`ประกาศใช้กฎหมายใหม่: "${pd.newEdict.title}"`);
    }
    if (Array.isArray(pd.repealedEdictIds) && pd.repealedEdictIds.length > 0) {
      nextEdicts = nextEdicts.map((e) =>
        pd.repealedEdictIds?.includes(e.id) ? { ...e, active: false } : e,
      );
    }
    if (pd.eventNote) {
      nextEvents.unshift(pd.eventNote);
    }
  }

  const nextPolitics: PoliticsState = {
    factions: nextFactions,
    activeEdicts: nextEdicts.slice(0, 8),
    politicalEvents: nextEvents.slice(0, 14),
  };

  // Passive investment income per turn
  const passiveIncome = (baseEconomy.investments || []).reduce(
    (sum, inv) => sum + (inv.status === 'active' ? inv.incomePerTurn : 0),
    0,
  );
  const edWalletDelta = result.economyDeltas?.walletDelta || 0;
  let nextWallet = Math.max(0, session.rpg.gold + passiveIncome + edWalletDelta);
  const nextLedger = [...baseEconomy.ledgerLogs];

  if (passiveIncome > 0) {
    nextLedger.unshift({
      id: `led-inc-${nextTurn}-${Date.now()}`,
      turn: nextTurn,
      type: 'income',
      label: 'รายได้ปันผลจากการลงทุน',
      amountDelta: passiveIncome,
      balanceAfter: nextWallet,
    });
  }
  if (edWalletDelta !== 0 || result.economyDeltas?.ledgerNote) {
    nextLedger.unshift({
      id: `led-turn-${nextTurn}-${Date.now()}`,
      turn: nextTurn,
      type: 'quest',
      label: result.economyDeltas?.ledgerNote || 'รายรับ/รายจ่ายจากเหตุการณ์ในเรื่อง',
      amountDelta: edWalletDelta,
      balanceAfter: nextWallet,
    });
  }

  const updatedCommodities = baseEconomy.tradeCommodities.map((c) => {
    const shock = result.economyDeltas?.priceShocks?.[c.id] || 0;
    const qtyReward = result.economyDeltas?.commodityRewards?.[c.id] || 0;
    return {
      ...c,
      basePrice: Math.max(4, c.basePrice + shock),
      playerQty: Math.max(0, c.playerQty + qtyReward),
    };
  });

  const nextEconomy = recalculateEconomyNetWorth(
    {
      ...baseEconomy,
      wallet: nextWallet,
      tradeCommodities: updatedCommodities,
      ledgerLogs: nextLedger.slice(0, 20),
    },
    nextPolitics,
    currentNode,
    currentSubLocation,
    currentRealm,
  );

  return { economy: nextEconomy, politics: nextPolitics, goldAfterPassive: nextWallet };
}

export function migrateEndingsToAchievements(endings: UnlockedEnding[] = []): AchievementEntry[] {
  return endings.map((e) => ({
    id: `ach-migrated-${e.id}`,
    title: e.title,
    description: e.epilogue,
    category: 'chronicle',
    rarity:
      e.rank === 'SSR'
        ? 'Mythic'
        : e.rank === 'SR'
          ? 'Epic'
          : e.rank === 'R'
            ? 'Rare'
            : 'Common',
    worldId: e.worldId,
    worldTitle: e.worldTitle,
    protagonistName: e.protagonistName,
    unlockedAt: e.unlockedAt,
    turn: e.turn,
    triggerContext: `บันทึกเกียรติยศ (${e.rank})`,
    rewardSummary: '+150 XP · +25 Mana',
    isDynamic: true,
  }));
}

export function evaluateDynamicAchievements(
  session: SessionState,
  globalAchievements: AchievementEntry[],
  turnResult?: TurnResult,
): { unlocked: AchievementEntry[]; statBonuses: Partial<RpgStats>; goldBonus: number; xpBonus: number } {
  const existingKeys = new Set(
    [...(session.achievements || []), ...globalAchievements]
      .filter((a) => a.worldId === session.world.id)
      .map((a) => a.title.toLowerCase()),
  );
  const stamp = formatThaiDateTime(new Date().toISOString());
  const unlocked: AchievementEntry[] = [];
  const statBonuses: Partial<RpgStats> = {};
  let goldBonus = 0;
  let xpBonus = 0;

  const tryPush = (
    entry: Omit<AchievementEntry, 'worldId' | 'worldTitle' | 'protagonistName' | 'unlockedAt' | 'turn'>,
    rewards?: { gold?: number; xp?: number; stat?: Partial<RpgStats> },
  ) => {
    if (existingKeys.has(entry.title.toLowerCase())) return;
    existingKeys.add(entry.title.toLowerCase());
    unlocked.push({
      ...entry,
      worldId: session.world.id,
      worldTitle: session.world.title,
      protagonistName: session.world.protagonist.name,
      unlockedAt: stamp,
      turn: session.turn,
    });
    if (rewards?.gold) goldBonus += rewards.gold;
    if (rewards?.xp) xpBonus += rewards.xp;
    if (rewards?.stat) {
      for (const k of ['str', 'agi', 'int', 'cha', 'lck'] as const) {
        if (typeof rewards.stat[k] === 'number') {
          statBonuses[k] = (statBonuses[k] || 0) + (rewards.stat[k] || 0);
        }
      }
    }
  };

  // 1. Dynamic Achievement generated directly from AI/Dialogue
  if (turnResult?.achievementUnlocked?.title) {
    const a = turnResult.achievementUnlocked;
    const rewardGold = typeof a.rewardGold === 'number' ? a.rewardGold : 30;
    const rewardXp = typeof a.rewardXp === 'number' ? a.rewardXp : 45;
    tryPush(
      {
        id: a.id || `ach-dyn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        title: a.title.trim(),
        description: a.description?.trim() || 'ความสำเร็จสำคัญที่เกิดขึ้นจากบทสนทนาและการตัดสินใจของคุณ',
        category: a.category || 'dialogue',
        rarity: a.rarity || 'Rare',
        triggerContext: a.triggerContext || `เหตุการณ์สำคัญในจังหวะที่ ${session.turn}`,
        rewardSummary: a.rewardSummary || `+${rewardXp} XP · +${rewardGold} ${session.economy?.currencyName || 'G'}`,
        isDynamic: true,
      },
      { gold: rewardGold, xp: rewardXp, stat: a.rewardStat },
    );
  }

  // 2. Deterministic Simulation Achievements (Multi-System Milestones)
  if (session.turn >= 2 && session.messages.some((m) => m.sender === 'player')) {
    tryPush(
      {
        id: `ach-first-step-${session.world.id}`,
        title: 'ก้าวแรกเหนือเส้นชะตา',
        description: `ตัดสินใจลงมือและสร้างร่องรอยแรกในโลก "${session.world.title}"`,
        category: 'dialogue',
        rarity: 'Common',
        triggerContext: `จังหวะที่ ${session.turn}`,
        rewardSummary: '+25 XP · +10 G',
        isDynamic: false,
      },
      { gold: 10, xp: 25 },
    );
  }

  if (session.rpg.skills.some((s) => (s.masteryLevel || 1) >= 3)) {
    tryPush(
      {
        id: `ach-mastery-3-${session.world.id}`,
        title: 'ผู้เชี่ยวชาญแห่งการฝึกฝน',
        description: 'พัฒนาค่า Mastery ของสกิลจนทะลุ Lv.3 ขึ้นไปจากการใช้งานจริง',
        category: 'combat_mastery',
        rarity: 'Rare',
        triggerContext: 'พัฒนา Skill Mastery',
        rewardSummary: '+40 XP · +1 INT',
        isDynamic: false,
      },
      { xp: 40, stat: { int: 1 } },
    );
  }

  if (session.rpg.skills.some((s) => s.evolutionStage && s.evolutionStage !== 'Basic')) {
    tryPush(
      {
        id: `ach-skill-evo-${session.world.id}`,
        title: 'ผู้ปลุกการวิวัฒนาการทักษะ',
        description: 'บรรลุเงื่อนไข Stat + Mastery และวิวัฒนาการสกิลสู่ระดับที่สูงขึ้นสำเร็จ',
        category: 'combat_mastery',
        rarity: 'Epic',
        triggerContext: 'วิวัฒนาการสกิล (Skill Evolution)',
        rewardSummary: '+75 XP · +2 STR · +2 INT',
        isDynamic: true,
      },
      { xp: 75, stat: { str: 2, int: 2 } },
    );
  }

  const statRank = getOverallStatRank(session.rpg.stats);
  if (['A', 'S', 'SS', 'SSS', 'Transcendent'].includes(statRank.rank)) {
    tryPush(
      {
        id: `ach-uncap-rank-${statRank.rank}-${session.world.id}`,
        title: `ก้าวข้ามขีดจำกัด (Rank ${statRank.rank})`,
        description: `พัฒนาค่าพลังรวมทะลุ Rank ${statRank.rank} แบบ Uncap (${statRank.total} แต้มรวม)`,
        category: 'combat_mastery',
        rarity: statRank.rank === 'Transcendent' || statRank.rank === 'SSS' ? 'Mythic' : 'Legendary',
        triggerContext: `Stat Rank ${statRank.rank}`,
        rewardSummary: '+100 XP · +50 G',
        isDynamic: true,
      },
      { gold: 50, xp: 100 },
    );
  }

  if ((session.economy?.netWorth || 0) >= 120) {
    tryPush(
      {
        id: `ach-tycoon-${session.world.id}`,
        title: 'นายทุนผู้กุมตลาดชายแดน',
        description: 'สั่งสมมูลค่าทรัพย์สินสุทธิเกิน 120 หน่วยจากการค้าและลงทุนในโลก',
        category: 'economy',
        rarity: 'Rare',
        triggerContext: `Net Worth ${session.economy?.netWorth}`,
        rewardSummary: '+2 CHA · +30 XP',
        isDynamic: true,
      },
      { xp: 30, stat: { cha: 2 } },
    );
  }

  if ((session.politics?.factions || []).some((f) => f.playerStanding >= 45)) {
    tryPush(
      {
        id: `ach-statesman-${session.world.id}`,
        title: 'พันธมิตรผู้ทรงอิทธิพลทางการเมือง',
        description: 'สร้างจุดยืนจนกลุ่มอำนาจในโลกยอมรับเป็นพันธมิตรอย่างเป็นทางการ',
        category: 'politics',
        rarity: 'Epic',
        triggerContext: 'การทูตระหว่างฝ่ายอำนาจ',
        rewardSummary: '+3 CHA · +60 XP',
        isDynamic: true,
      },
      { xp: 60, stat: { cha: 3 } },
    );
  }

  if ((session.worldMeters || []).some((m) => m.isDynamic)) {
    tryPush(
      {
        id: `ach-ripple-${session.world.id}`,
        title: 'ผู้ก่อคลื่นความเปลี่ยนแปลงของโลก',
        description: 'การกระทำของคุณทำให้เกิด World Tracker ใหม่ขึ้นกลางเนื้อเรื่องอย่างแท้จริง',
        category: 'chronicle',
        rarity: 'Rare',
        triggerContext: 'Dynamic World Tracker',
        rewardSummary: '+2 LCK · +40 XP',
        isDynamic: true,
      },
      { xp: 40, stat: { lck: 2 } },
    );
  }

  if ((session.cast[0]?.affinity ?? 0) >= 75) {
    tryPush(
      {
        id: `ach-deep-bond-${session.world.id}`,
        title: `สายสัมพันธ์แนบแน่นกับ ${session.cast[0]?.name || 'คู่หู'}`,
        description: 'ความไว้ใจและความผูกพันในเรื่องราวพุ่งทะลุ 75%',
        category: 'relationship',
        rarity: 'Epic',
        triggerContext: `Affinity ${session.cast[0]?.affinity}%`,
        rewardSummary: '+2 CHA · +60 XP',
        isDynamic: true,
      },
      { xp: 60, stat: { cha: 2 } },
    );
  }

  return { unlocked, statBonuses, goldBonus, xpBonus };
}

export function formatThaiDateTime(isoOrDate?: string): string {
  const date = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return isoOrDate || new Date().toLocaleString('th-TH');
  }
  try {
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString('th-TH');
  }
}

export function buildPlayHistoryItem(session: SessionState): PlayHistoryItem {
  const { currentNode, currentRealm, currentSubLocation } = getCurrentRealmAndSubLocation(session);
  const statRank = getOverallStatRank(session.rpg?.stats || { str: 10, agi: 10, int: 10, cha: 10, lck: 10 }).rank;
  const nowIso = new Date().toISOString();

  return {
    sessionId: session.sessionId,
    worldId: session.world.id,
    worldTitle: session.world.title,
    coverKey: session.sceneKey || session.world.coverKey || 'isekai_plaza',
    protagonistName: session.world.protagonist?.name || 'ตัวเอก',
    companionName: session.cast?.[0]?.name,
    chapterLabel: `บทที่ ${session.arcNumber}.${session.episodeNumber} · จังหวะ ${session.turn}`,
    currentChapterTitle:
      session.currentChapterTitle ||
      `บทที่ ${session.episodeNumber}: ${currentNode?.name || session.location.split('—')[0].trim()}`,
    turn: session.turn,
    realmName: currentRealm?.name || currentNode?.kingdomName || session.world.title,
    locationLabel: currentNode?.name || session.location.split('—')[0].trim(),
    subLocationName: currentSubLocation?.name,
    statRank,
    wealth: session.economy?.netWorth ?? session.rpg?.gold ?? 0,
    currencyName: session.economy?.currencyName || 'G',
    achievementsCount: session.achievements?.length || 0,
    lastPlayedAt: session.lastPlayedAt || nowIso,
    createdAt: session.createdAt || nowIso,
    matureMode: Boolean(session.matureMode),
    session,
  };
}
