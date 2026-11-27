import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESET_WORLDS } from '../data/presets';
import {
  applyWorldMeterDeltas,
  buildLocalMemoryAnchor,
  checkEndingTriggers,
  evaluateSystemTitleUnlock,
  fuseSkills,
  parseStoryIntoMangaPanels,
  resolveDungeonMindCheck,
} from './gameSystems';
import { createInitialSession, generateLocalTurn } from './storyEngine';
import {
  extractStreamableNarration,
  parseDelimitedTurnOutput,
  resolveAiThinkingDepth,
  TURN_STATE_DELIMITER,
} from './streamParser';

test('fuseSkills combines two Basic skills into Awakened and upgrades Awakened to Mythic', () => {
  const s1 = { id: 'a', name: 'วิเคราะห์สถานการณ์', mpCost: 10, description: 'อ่านจุดอ่อน' };
  const s2 = { id: 'b', name: 'เร่งปฏิกิริยาฉับพลัน', mpCost: 16, description: 'พุ่งโจมตี' };

  const fused = fuseSkills(s1, s2);
  assert.equal(fused.awakened, true);
  assert.equal(fused.tier, 'Awakened');
  assert.ok(fused.mpCost <= 19);
  assert.deepEqual(fused.fusedFrom, [s1.name, s2.name]);

  const mythic = fuseSkills(fused, s2);
  assert.equal(mythic.tier, 'Mythic');
  assert.ok(mythic.name.startsWith('มหาศาสตร์:'));
});

test('resolveDungeonMindCheck resolves pass, crit success (20), and crit fail (1)', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  session.rpg.stats.str = 14; // +2 mod

  const passCheck = resolveDungeonMindCheck(session.rpg, 'str', 12, 'พังประตูลับ', 10);
  assert.equal(passCheck.modifier, 2);
  assert.equal(passCheck.total, 12);
  assert.equal(passCheck.passed, true);
  assert.equal(passCheck.isCritSuccess, false);

  const critWin = resolveDungeonMindCheck(session.rpg, 'str', 30, 'ทดสอบปาฏิหาริย์', 20);
  assert.equal(critWin.isCritSuccess, true);
  assert.equal(critWin.passed, true);

  const critFail = resolveDungeonMindCheck(session.rpg, 'str', 2, 'ก้าวพลาด', 1);
  assert.equal(critFail.isCritFail, true);
  assert.equal(critFail.passed, false);
});

test('applyWorldMeterDeltas updates meters and clamps within [min, max]', () => {
  const meters = PRESET_WORLDS[0].worldMeters!;
  const updated = applyWorldMeterDeltas(meters, {
    guild_rep: 200,
    rift_resonance: -50,
  });

  assert.equal(updated.find((m) => m.id === 'guild_rep')?.value, 100);
  assert.equal(updated.find((m) => m.id === 'rift_resonance')?.value, 0);
});

test('checkEndingTriggers prioritizes SSR over lower ranks when conditions match and ignores duplicates', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  session.turn = 10;
  session.cast[0].affinity = 90;
  session.worldMeters = applyWorldMeterDeltas(session.worldMeters, { rift_resonance: 50 }); // 30 + 50 = 80

  const unlockedSSR = checkEndingTriggers(session);
  assert.ok(unlockedSSR);
  assert.equal(unlockedSSR.rank, 'SSR');
  assert.equal(unlockedSSR.id, 'aetheria-ssr');

  session.unlockedEndings = [unlockedSSR];
  session.worldMeters = applyWorldMeterDeltas(session.worldMeters, { guild_rep: 40 }); // 20 + 40 = 60
  const unlockedSR = checkEndingTriggers(session);
  assert.ok(unlockedSR);
  assert.equal(unlockedSR.rank, 'SR');
});

test('evaluateSystemTitleUnlock grants milestone titles for level 2, skill fusion, and crit 20', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  session.rpg.level = 2;

  const lvTitle = evaluateSystemTitleUnlock(session.rpg, session);
  assert.equal(lvTitle?.name, 'ผู้ก้าวข้ามขีดจำกัด');

  session.rpg.titles = [...(session.rpg.titles || []), lvTitle!];
  session.rpg.skills.push(fuseSkills(session.rpg.skills[0], session.rpg.skills[1]));
  const fusionTitle = evaluateSystemTitleUnlock(session.rpg, session);
  assert.equal(fusionTitle?.name, 'ผู้หลอมรวมทักษะ');
});

test('buildLocalMemoryAnchor and parseStoryIntoMangaPanels produce structured outputs', () => {
  const session = createInitialSession(PRESET_WORLDS[5]); // Rosenheim Villainess
  const anchor = buildLocalMemoryAnchor(
    ['ตอนที่ 2: ยื่นสัญญาหมั้นปลอม', 'ตอนที่ 3: เปิดโปงรายชื่อสายลับ'],
    1,
    1,
    3,
  );
  assert.equal(anchor.pinned, true);
  assert.ok(anchor.summary.includes('ยื่นสัญญาหมั้นปลอม'));

  const panels = parseStoryIntoMangaPanels(
    '*เสียงถ้วยชาพอร์ซเลนกระทบจานรองดังกริ๊ก* "เปลี่ยนมาเป็นสัญญาหมั้นปลอมดีไหมคะ?"\n\n*ดยุกเซเวอรัสยิ้มบางๆ* "น่าสนใจดีนี่ครับ เลดี้อาเรีย"',
    'เซเวอรัส',
    'smirk',
    'กริ๊ก!',
  );
  assert.equal(panels.length, 2);
  assert.equal(panels[0].layout, 'wide');
  assert.equal(panels[0].sfx, 'กริ๊ก!');
  assert.ok(panels[0].dialogue?.includes('สัญญาหมั้นปลอม'));
  assert.ok(panels[1].dialogue?.includes('น่าสนใจดีนี่ครับ'));

  const localTurn = generateLocalTurn(session, 'โจมตีสายลับในเงามืด', 'ic', {
    dungeonMindEnabled: true,
  });
  assert.ok(localTurn.sfxCallout);
  assert.ok(localTurn.worldMeterDeltas);
  assert.ok(localTurn.dungeonMindCheck);
});

test('resolveAiThinkingDepth maps fast/balanced/deep and uses fallback when unset', () => {
  assert.equal(resolveAiThinkingDepth('fast', 'high'), 'low');
  assert.equal(resolveAiThinkingDepth('balanced', 'high'), 'medium');
  assert.equal(resolveAiThinkingDepth('deep', 'low'), 'high');
  assert.equal(resolveAiThinkingDepth(undefined, 'medium'), 'medium');
});

test('extractStreamableNarration holds back partial delimiter and strips metadata after delimiter', () => {
  const s1 = extractStreamableNarration('*สายฝนโปรยลงมา*\n---STA');
  assert.equal(s1.delimiterDetected, false);
  assert.equal(s1.visibleNarration, '*สายฝนโปรยลงมา*');

  const s2 = extractStreamableNarration(`*สายฝนโปรยลงมา*\n${TURN_STATE_DELIMITER}\n{"emotion":"mystery"}`);
  assert.equal(s2.delimiterDetected, true);
  assert.equal(s2.visibleNarration, '*สายฝนโปรยลงมา*');

  const jsonStream = extractStreamableNarration('{"narration":"*ไคร่าพยักหน้า* \\"ตกลง\\""');
  assert.equal(jsonStream.visibleNarration, '*ไคร่าพยักหน้า* "ตกลง"');
});

test('parseDelimitedTurnOutput parses delimited output and pure JSON output accurately', () => {
  const delimited = parseDelimitedTurnOutput(
    `*แสงจันทร์สาดส่อง*\n\n"ไปกันเถอะ"\n${TURN_STATE_DELIMITER}\n{"emotion":"action","tension":62,"sfxCallout":"วูบ!"}`,
  );
  assert.ok(delimited);
  assert.equal(delimited?.narration, '*แสงจันทร์สาดส่อง*\n\n"ไปกันเถอะ"');
  assert.equal(delimited?.emotion, 'action');
  assert.equal(delimited?.tension, 62);
  assert.equal(delimited?.sfxCallout, 'วูบ!');

  const pureJson = parseDelimitedTurnOutput(
    '```json\n{"narration":"*ประตูเปิดออก*","emotion":"shock","tension":50}\n```',
  );
  assert.ok(pureJson);
  assert.equal(pureJson?.narration, '*ประตูเปิดออก*');
  assert.equal(pureJson?.emotion, 'shock');
});

