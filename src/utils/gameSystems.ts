import type {
  DungeonMindCheck,
  EmotionKey,
  EndingDefinition,
  MangaPanel,
  MemoryAnchor,
  RpgSkill,
  RpgState,
  RpgStats,
  SessionState,
  SystemTitle,
  TurnResult,
  UnlockedEnding,
  WorldMeter,
} from '../types';
import { normalizeSkill } from './simulationEngine';

export function buildDefaultWorldMeters(genre = ''): WorldMeter[] {
  const g = genre.toLowerCase();
  if (/(romance|political|court|regression)/.test(g)) {
    return [
      { id: 'influence', label: 'อิทธิพลและอำนาจต่อรอง', value: 25, min: 0, max: 100, tone: 'amber' },
      { id: 'destiny', label: 'การพลิกผันของโชคชะตา', value: 20, min: 0, max: 100, tone: 'rose' },
    ];
  }
  if (/(cyber|sci-fi|neon)/.test(g)) {
    return [
      { id: 'intel', label: 'ข้อมูลลับที่ถอดรหัสแล้ว', value: 20, min: 0, max: 100, tone: 'sky' },
      { id: 'alert', label: 'ระดับสัญญาณเตือนองค์กร', value: 30, min: 0, max: 100, tone: 'rose' },
    ];
  }
  return [
    { id: 'reputation', label: 'ชื่อเสียงและแรงศรัทธา', value: 25, min: 0, max: 100, tone: 'sky' },
    { id: 'awakening', label: 'ค่าการตื่นรู้ของพลัง', value: 20, min: 0, max: 100, tone: 'accent' },
  ];
}

export function buildDefaultEndings(worldTitle: string, companionName?: string): EndingDefinition[] {
  return [
    {
      id: 'default-n',
      rank: 'N',
      title: `ผู้รอดชีวิตแห่ง ${worldTitle}`,
      conditionSummary: 'ดำเนินเรื่องครบ 6 จังหวะโดยรักษาความสงบ',
      minTurn: 6,
      maxTension: 48,
      epilogueTemplate: `คุณผ่านพ้นบททดสอบแรกในโลก "${worldTitle}" มาได้ด้วยสติและความรอบคอบ เรื่องราวบทใหม่กำลังรออยู่ข้างหน้า`,
    },
    {
      id: 'default-r',
      rank: 'R',
      title: 'ผู้จารึกตำนานบทแรก',
      conditionSummary: 'ดำเนินเรื่องถึงจังหวะที่ 7 และทำเควสสำเร็จหรือเพิ่มมิเตอร์ถึง 60+',
      minTurn: 7,
      epilogueTemplate: `วีรกรรมของคุณใน "${worldTitle}" เริ่มเป็นที่กล่าวขาน ชื่อของตัวเอกกลายเป็นที่ยอมรับในวงกว้าง`,
    },
    {
      id: 'default-sr',
      rank: 'SR',
      title: companionName ? `คำสาบานเคียงข้าง ${companionName}` : 'ผู้พิชิตเส้นทางอิสระ',
      conditionSummary: companionName
        ? `ความสัมพันธ์กับ ${companionName} 75%+ หลังจังหวะที่ 8`
        : 'ดำเนินเรื่องถึงจังหวะที่ 8 พร้อมค่าความตึงเครียด 65%+',
      minTurn: 8,
      minAffinity: companionName ? 75 : undefined,
      minTension: companionName ? undefined : 65,
      epilogueTemplate: companionName
        ? `ความไว้วางใจระหว่างคุณและ ${companionName} แน่นแฟ้นเกินกว่าใครจะสั่นคลอน ทั้งสองก้าวข้ามวิกฤตใหญ่ไปด้วยกัน`
        : `คุณยืนหยัดเหนือวิกฤตครั้งสำคัญใน "${worldTitle}" ได้อย่างสง่างามด้วยพลังของตัวเอง`,
    },
    {
      id: 'default-ssr',
      rank: 'SSR',
      title: `ผู้ลิขิตชะตาเหนือ ${worldTitle} (True Ending)`,
      conditionSummary: 'ถึงจังหวะที่ 10+ และบรรลุเงื่อนไขสูงสุดของโลก',
      minTurn: 10,
      minAffinity: companionName ? 85 : undefined,
      epilogueTemplate: `ทุกปมปริศนาและชะตากรรมของ "${worldTitle}" ถูกคลี่คลายอย่างสมบูรณ์ คุณคือผู้เปิดศักราชใหม่ของโลกใบนี้อย่างแท้จริง`,
    },
  ];
}

export function fuseSkills(skillA: RpgSkill, skillB: RpgSkill): RpgSkill {
  const cleanA = skillA.name.split('[')[0].trim();
  const cleanB = skillB.name.split('[')[0].trim();
  const isAlreadyAwakened = Boolean(skillA.awakened || skillB.awakened);
  const tier: RpgSkill['tier'] = isAlreadyAwakened ? 'Mythic' : 'Awakened';
  const combinedCost = Math.max(8, Math.round((skillA.mpCost + skillB.mpCost) * 0.72));
  const prefix = tier === 'Mythic' ? 'มหาศาสตร์' : 'ตื่นรู้';

  return normalizeSkill({
    id: `skill-fused-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: `${prefix}: ${cleanA.slice(0, 14)} × ${cleanB.slice(0, 14)}`,
    mpCost: combinedCost,
    description: `หลอมรวม "${skillA.name}" เข้ากับ "${skillB.name}" ปลดปล่อยอานุภาพระดับ ${tier} และชิงความได้เปรียบเด็ดขาดในฉาก`,
    awakened: true,
    tier,
    evolutionStage: tier === 'Mythic' ? 'Mythic' : 'Awakened',
    fusedFrom: [skillA.name, skillB.name],
    masteryLevel: Math.max(1, Math.round(((skillA.masteryLevel || 1) + (skillB.masteryLevel || 1)) * 0.6)),
  });
}

export function resolveDungeonMindCheck(
  rpg: RpgState,
  stat: keyof RpgStats,
  dc: number,
  reason: string,
  rollOverride?: number,
): DungeonMindCheck {
  const statVal = rpg.stats[stat] || 10;
  const modifier = Math.floor((statVal - 10) / 2);
  const clampedRoll =
    typeof rollOverride === 'number'
      ? Math.max(1, Math.min(20, Math.round(rollOverride)))
      : Math.floor(Math.random() * 20) + 1;
  const total = clampedRoll + modifier;
  const isCritSuccess = clampedRoll === 20;
  const isCritFail = clampedRoll === 1;
  const passed = isCritSuccess ? true : isCritFail ? false : total >= dc;

  return {
    id: `dm-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    stat,
    dc,
    d20: clampedRoll,
    modifier,
    total,
    passed,
    isCritSuccess,
    isCritFail,
    reason: reason || `ทดสอบค่า ${stat.toUpperCase()}`,
  };
}

export function applyWorldMeterDeltas(
  meters: WorldMeter[],
  deltas?: Record<string, number>,
): WorldMeter[] {
  if (!Array.isArray(meters) || meters.length === 0) return [];
  if (!deltas || typeof deltas !== 'object') return meters.map((m) => ({ ...m }));

  return meters.map((m) => {
    const delta = typeof deltas[m.id] === 'number' ? deltas[m.id] : 0;
    if (delta === 0) return { ...m, lastDelta: 0 };
    const nextVal = Math.max(m.min, Math.min(m.max, Math.round(m.value + delta)));
    return { ...m, value: nextVal, lastDelta: delta };
  });
}

const RANK_PRIORITY: Record<EndingDefinition['rank'], number> = {
  SSR: 4,
  SR: 3,
  R: 2,
  N: 1,
};

export function checkEndingTriggers(
  session: SessionState,
  explicitTrigger?: TurnResult['endingTrigger'],
): UnlockedEnding | null {
  const alreadyIds = new Set((session.unlockedEndings || []).map((e) => e.id));

  if (explicitTrigger && explicitTrigger.title && explicitTrigger.epilogue) {
    const rank = explicitTrigger.rank || 'SR';
    const syntheticId = `ai-end-${session.world.id}-${rank}`;
    if (!alreadyIds.has(syntheticId)) {
      return {
        id: syntheticId,
        worldId: session.world.id,
        worldTitle: session.world.title,
        rank,
        title: explicitTrigger.title.trim(),
        epilogue: explicitTrigger.epilogue.trim(),
        unlockedAt: new Date().toLocaleDateString('th-TH'),
        turn: session.turn,
        protagonistName: session.world.protagonist.name,
      };
    }
  }

  const defs = session.world.endingDefinitions || [];
  if (defs.length === 0) return null;

  const primaryAffinity = session.cast[0]?.affinity ?? 0;
  const completedQuests = session.rpg.quests.filter((q) => q.status === 'completed').length;

  const sortedDefs = [...defs].sort((a, b) => RANK_PRIORITY[b.rank] - RANK_PRIORITY[a.rank]);

  for (const def of sortedDefs) {
    if (alreadyIds.has(def.id)) continue;
    if (typeof def.minTurn === 'number' && session.turn < def.minTurn) continue;
    if (typeof def.minAffinity === 'number' && primaryAffinity < def.minAffinity) continue;
    if (typeof def.minTension === 'number' && session.tension < def.minTension) continue;
    if (typeof def.maxTension === 'number' && session.tension > def.maxTension) continue;
    if (
      typeof def.requiredCompletedQuests === 'number' &&
      completedQuests < def.requiredCompletedQuests
    ) {
      continue;
    }
    if (def.meterCondition) {
      const meter = (session.worldMeters || []).find((m) => m.id === def.meterCondition?.meterId);
      if (!meter) continue;
      if (typeof def.meterCondition.min === 'number' && meter.value < def.meterCondition.min) {
        continue;
      }
      if (typeof def.meterCondition.max === 'number' && meter.value > def.meterCondition.max) {
        continue;
      }
    }

    return {
      id: def.id,
      worldId: session.world.id,
      worldTitle: session.world.title,
      rank: def.rank,
      title: def.title,
      epilogue: def.epilogueTemplate,
      unlockedAt: new Date().toLocaleDateString('th-TH'),
      turn: session.turn,
      protagonistName: session.world.protagonist.name,
    };
  }

  return null;
}

export function evaluateSystemTitleUnlock(
  rpg: RpgState,
  session: SessionState,
  turnResult?: Pick<TurnResult, 'systemTitleUnlocked' | 'dungeonMindCheck'>,
): SystemTitle | null {
  const existingTitles = rpg.titles || [];
  const hasTitle = (name: string) => existingTitles.some((t) => t.name === name);
  const stamp = `ARC ${session.arcNumber} · EP.${session.episodeNumber}`;

  if (turnResult?.systemTitleUnlocked?.name && !hasTitle(turnResult.systemTitleUnlocked.name)) {
    return {
      id: `title-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: turnResult.systemTitleUnlocked.name.trim(),
      description:
        turnResult.systemTitleUnlocked.description?.trim() || 'ฉายาพิเศษที่ระบบมอบให้จากการกระทำในเรื่อง',
      bonusLabel: turnResult.systemTitleUnlocked.bonusLabel?.trim() || 'ชื่อเสียง +1',
      unlockedAt: stamp,
    };
  }

  if (rpg.level >= 2 && !hasTitle('ผู้ก้าวข้ามขีดจำกัด')) {
    return {
      id: 'title-level-2',
      name: 'ผู้ก้าวข้ามขีดจำกัด',
      description: 'เลื่อนระดับสเตตัสในโลกต่างมิติเป็นครั้งแรก',
      bonusLabel: 'Max HP/MP เติบโตเร็วขึ้น',
      unlockedAt: stamp,
    };
  }

  if (rpg.skills.some((s) => s.awakened) && !hasTitle('ผู้หลอมรวมทักษะ')) {
    return {
      id: 'title-skill-fusion',
      name: 'ผู้หลอมรวมทักษะ',
      description: 'ปลุกพลังและหลอมรวมสกิลใหม่สำเร็จในหน้าต่าง System',
      bonusLabel: 'MP Cost ลดลง 28% สำหรับสกิลผสาน',
      unlockedAt: stamp,
    };
  }

  if (turnResult?.dungeonMindCheck?.isCritSuccess && !hasTitle('ผู้เป็นที่รักแห่งโชคชะตา')) {
    return {
      id: 'title-crit-20',
      name: 'ผู้เป็นที่รักแห่งโชคชะตา',
      description: 'ทอยได้ Natural 20 ในการทดสอบ Dungeon Mind',
      bonusLabel: 'LCK Aura · โชคเข้าข้างในวิกฤต',
      unlockedAt: stamp,
    };
  }

  if ((session.cast[0]?.affinity ?? 0) >= 65 && !hasTitle('ผู้เชื่อมสายสัมพันธ์')) {
    return {
      id: 'title-bond-65',
      name: 'ผู้เชื่อมสายสัมพันธ์',
      description: 'ได้รับความไว้วางใจระดับสูงจากคู่บทบาทในโลก',
      bonusLabel: 'CHA Resonance +1',
      unlockedAt: stamp,
    };
  }

  return null;
}

export function buildLocalMemoryAnchor(
  memories: string[],
  arcNumber: number,
  episodeNumber: number,
  turn: number,
): MemoryAnchor {
  const recent = memories.slice(-5).filter(Boolean);
  const summary =
    recent.length > 0
      ? recent.map((m) => m.replace(/^ตอนที่\s*\d+:\s*/i, '').trim()).join(' → ')
      : `สรุปเหตุการณ์ช่วง ARC ${arcNumber} EP.${episodeNumber} ถึงจังหวะที่ ${turn}`;

  return {
    id: `anchor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    summary: summary.slice(0, 260),
    pinned: true,
    arcEpisode: `ARC ${arcNumber} · EP.${episodeNumber}`,
    turnRange: `ถึงจังหวะ ${turn}`,
  };
}

export function parseStoryIntoMangaPanels(
  text: string,
  speakerName: string,
  emotion: EmotionKey,
  sfxCallout?: string,
): MangaPanel[] {
  const paragraphs = (text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return [
      {
        id: 'panel-1',
        panelNumber: 1,
        layout: 'wide',
        narratorBox: 'กำลังดำเนินเรื่อง...',
        emotion,
        sfx: sfxCallout,
      },
    ];
  }

  const panels: MangaPanel[] = [];
  paragraphs.forEach((para, idx) => {
    const dialogueMatches = [...para.matchAll(/"([^"]+)"/g)].map((m) => m[1].trim());
    const strippedNarrator = para
      .replace(/"[^"]+"/g, '')
      .replace(/\*/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (dialogueMatches.length > 1) {
      dialogueMatches.forEach((dlg, dIdx) => {
        panels.push({
          id: `panel-${idx}-${dIdx}`,
          panelNumber: panels.length + 1,
          layout: dIdx === 0 && idx === 0 ? 'wide' : 'split',
          narratorBox: dIdx === 0 && strippedNarrator ? strippedNarrator : undefined,
          dialogue: dlg,
          speaker: speakerName,
          sfx: idx === 0 && dIdx === 0 ? sfxCallout : undefined,
          emotion,
        });
      });
    } else {
      panels.push({
        id: `panel-${idx}`,
        panelNumber: panels.length + 1,
        layout: idx === 0 || dialogueMatches.length === 0 ? 'wide' : 'split',
        narratorBox: strippedNarrator || undefined,
        dialogue: dialogueMatches[0],
        speaker: dialogueMatches[0] ? speakerName : undefined,
        sfx: idx === 0 ? sfxCallout : undefined,
        emotion,
      });
    }
  });

  return panels.slice(0, 6);
}
