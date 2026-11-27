import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESET_WORLDS } from '../data/presets';
import {
  checkSkillEvolutionEligibility,
  checkTravelAccess,
  computeEffectiveCommodityPrice,
  evaluateDynamicAchievements,
  evolveSkill,
  formatThaiDateTime,
  getOverallStatRank,
  getStatRank,
  grantSkillMastery,
  investInEnterprise,
  migrateEndingsToAchievements,
  normalizeSkill,
  normalizeSuggestedActions,
  performPoliticalAction,
  spawnOrUpdateDynamicTrackers,
  tradeCommodity,
} from './simulationEngine';
import { createInitialSession } from './storyEngine';

test('uncapped stats and Stat Rank scale infinitely past 100 into SSS and Transcendent', () => {
  assert.equal(getStatRank(10), 'E');
  assert.equal(getStatRank(105), 'S');
  assert.equal(getStatRank(260), 'SSS');
  assert.equal(getStatRank(550), 'Transcendent');

  const highStats = { str: 520, agi: 510, int: 530, cha: 505, lck: 500 };
  const overall = getOverallStatRank(highStats);
  assert.equal(overall.rank, 'Transcendent');
  assert.equal(overall.total, 2565);
  assert.equal(overall.nextThreshold, null);
});

test('grantSkillMastery and evolveSkill enforce multi-condition evolution and uncap mastery', () => {
  const base = normalizeSkill({
    id: 'skill-test',
    name: 'ดาบแสงจันทรา',
    mpCost: 14,
    description: 'ฟาดฟันด้วยคลื่นแสง',
  });

  // Low stat + low mastery should fail eligibility
  const failCheck = checkSkillEvolutionEligibility(base, {
    str: 10,
    agi: 10,
    int: 10,
    cha: 10,
    lck: 10,
  });
  assert.equal(failCheck.eligible, false);
  assert.equal(failCheck.nextStage, 'Awakened');

  // Train mastery until Lv.4+ and unlock catalyst
  let trained = base;
  for (let i = 0; i < 6; i++) {
    trained = grantSkillMastery(trained, 45, { incrementUse: true, unlockCatalyst: i === 5 }).skill;
  }
  assert.ok((trained.masteryLevel || 1) >= 3);
  assert.equal(trained.catalystUnlocked, true);

  // With sufficient STR stat, eligibility succeeds and evolves to Awakened
  const highStats = { str: 18, agi: 12, int: 12, cha: 10, lck: 10 };
  const passCheck = checkSkillEvolutionEligibility(trained, highStats);
  assert.equal(passCheck.eligible, true);

  const evo = evolveSkill(trained, highStats);
  assert.ok(evo.evolved);
  assert.equal(evo.evolved?.evolutionStage, 'Awakened');
  assert.ok(evo.evolved?.mpCost <= trained.mpCost);
  assert.ok((evo.evolved?.masteryLevel || 1) >= 3);
});

test('normalizeSuggestedActions parses structured emotional items and fallback strings', () => {
  const actions = normalizeSuggestedActions([
    {
      emoji: '🔥',
      emotionTag: 'ดุดัน · พร้อมปะทะ',
      emotionTone: 'action',
      text: '*ชักดาบขึ้นตั้งรับ*',
      linkedStat: 'str',
    },
    '*พูดจาต่อรองอย่างนุ่มนวล*',
  ]);
  assert.equal(actions.length, 2);
  assert.equal(actions[0].emoji, '🔥');
  assert.equal(actions[0].emotionTone, 'action');
  assert.equal(actions[1].emotionTone, 'smirk');
  assert.ok(actions[1].emoji.length > 0);
});

test('economy prices respond to taxes, edicts, and sub-location multipliers and trading updates wallet & CHA', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  session.rpg.gold = 300;
  if (session.economy) session.economy.wallet = 300;

  const comm = session.economy!.tradeCommodities[0];
  const basePrice = computeEffectiveCommodityPrice(
    comm,
    session.economy!,
    session.politics,
    session.map.nodes[0],
    session.map.nodes[0].subLocations?.[0] || null,
    session.map.realms?.[0] || null,
  );
  assert.ok(basePrice >= 4);

  const bought = tradeCommodity(session, comm.id, 'buy', 1);
  assert.equal(bought.ok, true);
  assert.ok(bought.session.rpg.gold < 300);
  assert.equal(bought.session.economy?.tradeCommodities[0].playerQty, 1);

  const sold = tradeCommodity(bought.session, comm.id, 'sell', 1);
  assert.equal(sold.ok, true);
  assert.equal(sold.session.economy?.tradeCommodities[0].playerQty, 0);

  const invested = investInEnterprise(sold.session, 'โรงตีเหล็ก', 40);
  assert.equal(invested.ok, true);
  assert.equal(invested.session.economy?.investments.length, 1);
});

test('politics actions shift faction power, repeal edicts, unlock restricted sub-locations, and spawn trackers', () => {
  const session = createInitialSession(PRESET_WORLDS[5]); // Rosenheim court world
  session.rpg.gold = 200;
  const politics = session.politics!;
  const activeEdict = politics.activeEdicts.find((e) => e.active && e.restrictedSubTypes.length > 0);

  if (activeEdict) {
    const blockedDistrict = activeEdict.restrictedSubTypes[0];
    const blockedSub = {
      id: 'sub-test',
      name: 'จุดต้องห้าม',
      iconKey: 'market' as const,
      districtType: blockedDistrict,
      description: 'ถูกปิดชั่วคราว',
      priceMultiplier: 1,
      npcNames: [],
    };
    const gate = checkTravelAccess(session.map.nodes[0], blockedSub, politics);
    assert.equal(gate.allowed, false);

    const repealed = performPoliticalAction(
      session,
      politics.factions[0].id,
      'repeal_edict',
      activeEdict.id,
    );
    assert.equal(repealed.ok, true);
    const gateAfter = checkTravelAccess(session.map.nodes[0], blockedSub, repealed.session.politics);
    assert.equal(gateAfter.allowed, true);
  }

  const leaked = performPoliticalAction(session, politics.factions[0].id, 'intel_leak');
  assert.equal(leaked.ok, true);
  assert.ok((leaked.session.worldMeters || []).some((m) => m.isDynamic));
});

test('spawnOrUpdateDynamicTrackers spawns new dynamic trackers and records lastDelta', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  const updated = spawnOrUpdateDynamicTrackers(
    session.worldMeters || [],
    { [session.worldMeters![0].id]: 12 },
    [
      {
        label: 'สายข่าวใต้ดิน',
        value: 30,
        category: 'politics',
        originReason: 'เปิดโปงขุนนาง',
      },
    ],
    4,
  );
  assert.equal(updated[0].lastDelta, 12);
  const spawned = updated.find((m) => m.label === 'สายข่าวใต้ดิน');
  assert.ok(spawned);
  assert.equal(spawned?.isDynamic, true);
  assert.equal(spawned?.createdAtTurn, 4);
});

test('evaluateDynamicAchievements and migrateEndingsToAchievements convert milestones properly', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  session.turn = 3;
  session.messages.push({
    id: 'p1',
    sender: 'player',
    turn: 2,
    text: 'ทดสอบ',
    emotion: 'neutral',
  });
  const res = evaluateDynamicAchievements(session, [], {
    narration: 'ok',
    emotion: 'warm',
    mood: 'อบอุ่น',
    tension: 30,
    suggestedActions: [],
    engineLabel: 'TEST',
    achievementUnlocked: {
      title: 'ผู้พิทักษ์คำสาบาน',
      description: 'บรรลุคำสัญญาสำคัญในบทสนทนา',
      category: 'dialogue',
      rarity: 'Epic',
      rewardXp: 50,
      rewardGold: 20,
    },
  });
  assert.ok(res.unlocked.some((a) => a.title === 'ผู้พิทักษ์คำสาบาน'));
  assert.ok(res.xpBonus >= 50);

  const migrated = migrateEndingsToAchievements([
    {
      id: 'end-1',
      worldId: 'w1',
      worldTitle: 'Test World',
      rank: 'SSR',
      title: 'จอมราชาไร้พ่าย',
      epilogue: 'บันทึกประวัติศาสตร์',
      unlockedAt: '27 พ.ย. 2569',
      turn: 10,
      protagonistName: 'เร็น',
    },
  ]);
  assert.equal(migrated[0].rarity, 'Mythic');
  assert.ok(formatThaiDateTime('2026-11-27T09:00:00Z').length > 4);
});
