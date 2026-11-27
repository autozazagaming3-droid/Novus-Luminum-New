import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESET_WORLDS } from '../data/presets';
import {
  buildInitialRpgState,
  buildLocalWorldFromPrompt,
  computeAutoNodeCoordinates,
  createInitialSession,
  createSnapshot,
  detectEmotionFromText,
  generateLocalDynamicOpening,
  generateLocalEpisodeRecap,
  generateLocalTurn,
  generateProceduralAnimePortraitDataUrl,
  generateProceduralSceneCgDataUrl,
  getRelationshipTier,
  inferSceneKeyForLocation,
  resolveSceneBackdrop,
  syncMapWithTurnLocation,
} from './storyEngine';

test('getRelationshipTier maps affinity thresholds and emotional tiers accurately', () => {
  assert.equal(getRelationshipTier(0), 'คนแปลกหน้า');
  assert.equal(getRelationshipTier(25), 'ระแวดระวัง');
  assert.equal(getRelationshipTier(45), 'เริ่มไว้ใจ');
  assert.equal(getRelationshipTier(65), 'สนิทสนม');
  assert.equal(getRelationshipTier(85, 'action'), 'คู่หูร่วมเป็นร่วมตาย');
  assert.equal(getRelationshipTier(85, 'blush'), 'คู่ใจ & หวั่นไหว');
  assert.equal(getRelationshipTier(120, 'warm'), 'คู่ใจ & หวั่นไหว');
});

test('detectEmotionFromText detects Thai and English emotion keywords', () => {
  assert.equal(detectEmotionFromText('เธอหน้าแดงและหวั่นไหวเล็กน้อย').key, 'blush');
  assert.equal(detectEmotionFromText('ศัตรูพุ่งเข้ามาฟันด้วยดาบ!').key, 'action');
  assert.equal(detectEmotionFromText('เธอขมวดคิ้วโกรธจัด').key, 'angry');
  assert.equal(detectEmotionFromText('บรรยากาศรอบตัวเงียบสงบและอบอุ่น').key, 'warm');
  assert.equal(detectEmotionFromText('ข้อความธรรมดา').key, 'neutral');
});

test('resolveSceneBackdrop resolves explicit sceneKey and keyword fallbacks', () => {
  assert.equal(resolveSceneBackdrop('cyberpunk_bar').key, 'cyberpunk_bar');
  assert.equal(resolveSceneBackdrop(undefined, undefined, 'ตรอกนีออน 2099').key, 'cyberpunk_bar');
  assert.equal(resolveSceneBackdrop(undefined, undefined, 'ระเบียงพระราชวัง').key, 'royal_palace');
  assert.equal(resolveSceneBackdrop(undefined, undefined, 'ศาลเจ้ากลางป่าหมอก').key, 'mystic_shrine');
});

test('createInitialSession initializes RPG state, cast, map, and opening message', () => {
  const world = PRESET_WORLDS[0];
  const session = createInitialSession(world);

  assert.equal(session.turn, 1);
  assert.equal(session.arcNumber, 1);
  assert.equal(session.episodeNumber, 1);
  assert.equal(session.turnsInEpisode, 1);
  assert.equal(session.messages.length, 1);
  assert.equal(session.messages[0].sender, 'narrator');
  assert.ok(session.map.nodes.length >= 3);
  assert.equal(session.map.currentNodeId, 'node-start');
  assert.ok((session.map.realms || []).length >= 2);
  assert.ok(session.economy && session.economy.tradeCommodities.length >= 3);
  assert.ok(session.politics && session.politics.factions.length >= 2);
  assert.ok(Array.isArray(session.achievements));
  assert.ok(session.suggestedActions.every((s) => typeof s === 'object' && s.emoji && s.emotionTag));
  assert.equal(session.rpg.level, 1);
  assert.ok(session.rpg.skills.length >= 2);
  if (world.companion) {
    assert.equal(session.cast.length, 1);
    assert.equal(session.cast[0].affinity, 35);
  }
});

test('buildLocalWorldFromPrompt creates valid solo and companion worlds', () => {
  const solo = buildLocalWorldFromPrompt({
    promptText: 'เมืองลอยฟ้าไซเบอร์พังก์',
    proName: 'เร็น',
    proGender: 'ชาย',
    hasCompanion: false,
    compName: '',
    compGender: 'หญิง',
    boundaries: 'ห้ามมีเวทมนตร์',
  });
  assert.equal(solo.hasCompanion, false);
  assert.equal(solo.companion, null);
  assert.equal(solo.protagonist.name, 'เร็น');

  const duo = buildLocalWorldFromPrompt({
    promptText: 'สถาบันจอมเวท',
    proName: 'ยูนะ',
    proGender: 'หญิง',
    hasCompanion: true,
    compName: 'ไคร่า',
    compGender: 'หญิง',
    boundaries: '',
  });
  assert.equal(duo.hasCompanion, true);
  assert.equal(duo.companion?.name, 'ไคร่า');
});

test('generateLocalTurn and createSnapshot advance state deterministically', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  const snap = createSnapshot(session, session.messages.length);
  assert.equal(snap.turn, 1);
  assert.equal(snap.messageIndex, 1);

  const turnResult = generateLocalTurn(session, 'ช่วยปกป้องคู่หูจากอันตราย', 'ic');
  assert.ok(turnResult.narration.length > 10);
  assert.equal(turnResult.emotion, 'warm');
  assert.ok((turnResult.affinityDelta || 0) > 0);
  assert.equal(turnResult.rpgDelta?.xpDelta, 22);
  assert.ok(turnResult.achievementUnlocked);
});

test('generateLocalDynamicOpening and generateLocalEpisodeRecap return complete payloads', () => {
  const world = PRESET_WORLDS[0];
  const opening = generateLocalDynamicOpening(world);
  assert.ok(opening.scenarioTag.length > 0);
  assert.ok(opening.openingNarration.length > 0);
  assert.equal(opening.suggestedActions.length, 3);
  assert.ok(typeof opening.suggestedActions[0] === 'object' && 'emoji' in opening.suggestedActions[0]);

  const session = createInitialSession(world);
  const recap = generateLocalEpisodeRecap(session);
  assert.equal(recap.episodeNumber, 1);
  assert.ok(recap.title.length > 0);
  assert.ok(recap.recapBullets.length > 0);
});

test('authentic anime portrait resolver and scene CG generators emit valid assets', () => {
  const portrait = generateProceduralAnimePortraitDataUrl({
    name: 'ไคร่า',
    gender: 'หญิง',
    appearance: 'ผมสีเงิน ตาสีทอง',
    mood: 'สงบนิ่ง',
  });
  assert.ok(portrait.startsWith('/src/assets/images/anime_'));
  assert.ok(portrait.endsWith('.jpg'));

  const world = PRESET_WORLDS[0];
  const session = createInitialSession(world);
  assert.equal(session.cast[0].voiceTone, 'tsundere');
  assert.equal(session.cast[0].portraitUrl, '/src/assets/images/anime_portrait_kyra_1795765979620.jpg');

  const cg = generateProceduralSceneCgDataUrl({
    location: 'ตรอกนีออน 2099',
    mood: 'ตื่นตัว',
  });
  assert.ok(cg.startsWith('data:image/svg+xml;charset=utf-8,'));
  assert.ok(decodeURIComponent(cg).includes('<svg'));
});

test('inferSceneKeyForLocation and computeAutoNodeCoordinates sync scenes and stay in map bounds', () => {
  const world = PRESET_WORLDS[0];
  assert.equal(inferSceneKeyForLocation('ตรอกนีออนใต้ดิน', 'danger', world), 'cyberpunk_bar');
  assert.equal(inferSceneKeyForLocation('ศาลเจ้ากลางป่าหมอก', 'sanctuary', world), 'mystic_shrine');
  assert.equal(inferSceneKeyForLocation('ที่ไหนสักแห่ง', 'hub', world, 'royal_palace'), 'royal_palace');

  const base = createInitialSession(world).map.nodes;
  const coords = computeAutoNodeCoordinates(base);
  assert.ok(coords.x >= 46 && coords.x <= 274);
  assert.ok(coords.y >= 38 && coords.y <= 202);
});

test('syncMapWithTurnLocation creates new node when location changes and increments visitCount on revisit', () => {
  const session = createInitialSession(PRESET_WORLDS[0]);
  const initialCount = session.map.nodes.length;
  const initialName = session.map.nodes[0].name;

  // Move to a brand-new location
  const moved = syncMapWithTurnLocation({
    map: session.map,
    world: session.world,
    nextLocation: 'บาร์นีออนใต้ดิน — ยามดึก',
    turn: 2,
    tension: 75,
    mapNodeHint: {
      name: 'บาร์นีออนใต้ดิน',
      type: 'danger',
      description: 'แหล่งรวมข้อมูลตลาดมืด',
      dangerLevel: 4,
    },
  });
  assert.equal(moved.map.nodes.length, initialCount + 1);
  assert.equal(moved.activeNode.name, 'บาร์นีออนใต้ดิน');
  assert.equal(moved.activeNode.type, 'danger');
  assert.equal(moved.activeNode.visitCount, 1);
  assert.equal(moved.syncedSceneKey, 'cyberpunk_bar');
  assert.ok(moved.activeNode.connectedTo.includes('node-start'));

  // Revisit initial node
  const returned = syncMapWithTurnLocation({
    map: moved.map,
    world: session.world,
    nextLocation: initialName,
    turn: 3,
    tension: 30,
  });
  assert.equal(returned.map.nodes.length, initialCount + 1);
  assert.equal(returned.activeNode.id, 'node-start');
  assert.equal(returned.activeNode.visitCount, 2);
});
