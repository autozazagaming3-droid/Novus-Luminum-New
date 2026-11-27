export type GenderOption = 'ชาย' | 'หญิง' | 'ไม่ระบุ';

export type EmotionKey =
  | 'blush'
  | 'warm'
  | 'angry'
  | 'action'
  | 'shock'
  | 'sad'
  | 'smirk'
  | 'mystery'
  | 'neutral';

export type InputMode = 'ic' | 'ooc';

export type WorkspaceTab = 'history' | 'discover' | 'play' | 'settings';

export type StoryTab = 'stage' | 'character' | 'map' | 'economy_politics' | 'achievements';

export type PlayViewMode = 'stage' | 'novel' | 'manga' | 'feed';

export type TropeCategory = 'all' | 'isekai' | 'action' | 'rofan' | 'scifi' | 'custom' | 'favorites';

export type EndingRank = 'N' | 'R' | 'SR' | 'SSR';

export type StatRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'Transcendent';

export type SkillEvolutionStage = 'Basic' | 'Awakened' | 'Evolved' | 'Mythic' | 'Origin';

export type AchievementCategory =
  | 'dialogue'
  | 'combat_mastery'
  | 'exploration'
  | 'economy'
  | 'politics'
  | 'relationship'
  | 'chronicle';

export type AchievementRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

export type NarrativeDirectorStyle = 'balanced' | 'shonen' | 'rofan' | 'seinen';

export type ContentFilterMode = 'all' | 'sfw';

export type SceneVisualKey =
  | 'isekai_plaza'
  | 'hunter_rooftop'
  | 'royal_palace'
  | 'cyberpunk_bar'
  | 'mystic_shrine';

export type ProseLength = 'concise' | 'balanced' | 'rich';

export type ThemeMode = 'luminum' | 'emerald' | 'gold';

export type FreeAiMode = 'hybrid' | 'gemini' | 'community';

export type AiThinkingDepth = 'fast' | 'balanced' | 'deep';

export type VoiceToneId =
  | 'tsundere'
  | 'kuudere'
  | 'genki'
  | 'ojousama'
  | 'ara_ara'
  | 'stoic'
  | 'playful'
  | 'melancholic'
  | 'dramatic'
  | 'neutral';

export type MapIconKey =
  | 'citadel'
  | 'city'
  | 'harbor'
  | 'port'
  | 'market'
  | 'shrine'
  | 'academy'
  | 'tavern'
  | 'fortress'
  | 'guild'
  | 'ruins'
  | 'dungeon'
  | 'slum'
  | 'palace'
  | 'gate'
  | 'workshop'
  | 'landmark';

export type SubLocationDistrictType =
  | 'guild'
  | 'market'
  | 'palace'
  | 'tavern'
  | 'shrine'
  | 'slum'
  | 'academy'
  | 'dock'
  | 'gate'
  | 'workshop'
  | 'dungeon'
  | 'plaza'
  | 'sanctuary';

export type FactionDiplomaticStatus = 'Allied' | 'Neutral' | 'Tense' | 'Rival' | 'At War';

export interface SuggestedActionItem {
  id: string;
  emoji: string;
  emotionTag: string;
  emotionTone: EmotionKey;
  text: string;
  linkedStat?: keyof RpgStats;
  linkedSkillId?: string;
}

export type SuggestedActionInput =
  | SuggestedActionItem
  | (Omit<SuggestedActionItem, 'id'> & { id?: string })
  | string;

export interface ProtagonistConfig {
  name: string;
  gender: GenderOption;
  role: string;
  appearance: string;
  persona: string;
  voiceTone?: VoiceToneId;
  portraitUrl?: string;
}

export interface CompanionConfig {
  name: string;
  gender: GenderOption;
  role: string;
  appearance: string;
  personality: string;
  initialMood: string;
  voiceTone?: VoiceToneId;
  portraitUrl?: string;
}

export interface WorldMeter {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  tone: 'accent' | 'rose' | 'amber' | 'emerald' | 'sky';
  category?: 'reputation' | 'threat' | 'economy' | 'politics' | 'arcane' | 'social' | 'world' | 'custom';
  isDynamic?: boolean;
  originReason?: string;
  lastDelta?: number;
  createdAtTurn?: number;
  linkedFactionId?: string;
  linkedRegionId?: string;
}

export type DynamicTracker = WorldMeter;

export interface EndingDefinition {
  id: string;
  rank: EndingRank;
  title: string;
  conditionSummary: string;
  minTurn?: number;
  minAffinity?: number;
  minTension?: number;
  maxTension?: number;
  requiredCompletedQuests?: number;
  meterCondition?: {
    meterId: string;
    min?: number;
    max?: number;
  };
  epilogueTemplate: string;
}

export interface UnlockedEnding {
  id: string;
  worldId: string;
  worldTitle: string;
  rank: EndingRank;
  title: string;
  epilogue: string;
  unlockedAt: string;
  turn: number;
  protagonistName: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  worldId: string;
  worldTitle: string;
  protagonistName: string;
  unlockedAt: string;
  turn: number;
  triggerContext: string;
  rewardSummary: string;
  isDynamic?: boolean;
}

export interface WorldConfig {
  id: string;
  title: string;
  badge?: string;
  synopsis?: string;
  tropeCategory?: Exclude<TropeCategory, 'all' | 'favorites'>;
  coverKey?: SceneVisualKey;
  isCustom?: boolean;
  isSandbox?: boolean;
  isMature?: boolean;
  hasCompanion?: boolean;
  accentHex?: string;
  genre: string;
  toneTags?: string[];
  worldRules: string;
  worldBoundaries: string;
  powerSystem: string;
  location: string;
  initialObjective: string;
  initialItems: string[];
  scenarioTag?: string;
  protagonist: ProtagonistConfig;
  companion: CompanionConfig | null;
  openingNarration: string;
  initialSuggestions: SuggestedActionInput[];
  worldMeters?: WorldMeter[];
  endingDefinitions?: EndingDefinition[];
}

export type NpcStance = 'พันธมิตร' | 'คู่แข่ง' | 'คนรัก' | 'น่าสงสัย' | 'เป็นกลาง';

export interface CastMember {
  id: string;
  name: string;
  gender: GenderOption;
  role: string;
  appearance: string;
  mood: string;
  affinity: number;
  relationshipTier: string;
  trustNotes: string[];
  isPrimary?: boolean;
  stance?: NpcStance;
  secret?: string;
  voiceTone?: VoiceToneId;
  portraitUrl?: string;
}

export interface RpgStats {
  str: number;
  agi: number;
  int: number;
  cha: number;
  lck: number;
}

export interface SkillEvolutionRequirement {
  minMasteryLevel: number;
  minStatKey: keyof RpgStats;
  minStatValue: number;
  storyConditionLabel: string;
}

export interface RpgSkill {
  id: string;
  name: string;
  mpCost: number;
  description: string;
  awakened?: boolean;
  fusedFrom?: string[];
  tier?: SkillEvolutionStage;
  masteryLevel?: number;
  masteryXp?: number;
  masteryXpToNext?: number;
  useCount?: number;
  evolutionStage?: SkillEvolutionStage;
  evolutionRequirement?: SkillEvolutionRequirement;
  evolvedName?: string;
  catalystUnlocked?: boolean;
}

export interface SystemTitle {
  id: string;
  name: string;
  description: string;
  bonusLabel: string;
  unlockedAt: string;
}

export interface RpgQuest {
  id: string;
  title: string;
  status: 'active' | 'completed';
}

export interface RpgState {
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  gold: number;
  unspentPoints: number;
  stats: RpgStats;
  skills: RpgSkill[];
  quests: RpgQuest[];
  titles?: SystemTitle[];
  activeTitleId?: string;
}

export interface WorldRealm {
  id: string;
  name: string;
  biome: string;
  controllingFactionId?: string;
  taxRate: number;
  stability: number;
  description: string;
  colorHex: string;
}

export interface CitySubLocation {
  id: string;
  name: string;
  iconKey: MapIconKey;
  districtType: SubLocationDistrictType;
  description: string;
  priceMultiplier: number;
  requiredStanding?: number;
  controllingFactionId?: string;
  npcNames: string[];
  sceneKey?: SceneVisualKey;
}

export interface MapNode {
  id: string;
  name: string;
  type: 'hub' | 'danger' | 'mystery' | 'sanctuary';
  x: number;
  y: number;
  connectedTo: string[];
  sceneKey?: SceneVisualKey;
  description?: string;
  biome?: string;
  dangerLevel?: number;
  discoveredAtTurn?: number;
  visitCount?: number;
  isCleared?: boolean;
  notes?: string;
  cgUrl?: string;
  realmId?: string;
  kingdomName?: string;
  iconKey?: MapIconKey;
  controllingFactionId?: string;
  marketModifier?: number;
  subLocations?: CitySubLocation[];
}

export interface WorldMapState {
  currentNodeId: string;
  currentSubLocationId?: string;
  realms?: WorldRealm[];
  nodes: MapNode[];
}

export interface TradeCommodity {
  id: string;
  name: string;
  category: 'provision' | 'arcane' | 'luxury' | 'contraband' | 'material';
  basePrice: number;
  currentPrice: number;
  supply: number;
  demand: number;
  playerQty: number;
  trend: 'up' | 'down' | 'stable';
  description: string;
}

export interface EconomyInvestment {
  id: string;
  name: string;
  realmId?: string;
  investedAmount: number;
  expectedReturnRate: number;
  incomePerTurn: number;
  status: 'active' | 'matured';
}

export interface EconomyLedgerEntry {
  id: string;
  turn: number;
  type: 'trade' | 'tax' | 'income' | 'investment' | 'quest' | 'bounty';
  label: string;
  amountDelta: number;
  balanceAfter: number;
}

export interface EconomyState {
  currencyName: string;
  wallet: number;
  netWorth: number;
  taxRatePercent: number;
  inflationIndex: number;
  tradeCommodities: TradeCommodity[];
  investments: EconomyInvestment[];
  debtsOrBounties: number;
  ledgerLogs: EconomyLedgerEntry[];
}

export interface PoliticalFaction {
  id: string;
  name: string;
  ideology: string;
  powerShare: number;
  playerStanding: number;
  diplomaticStatus: FactionDiplomaticStatus;
  leaderName: string;
  controlledRealms: string[];
  colorHex: string;
}

export interface PoliticalEdict {
  id: string;
  title: string;
  issuerFactionId: string;
  effectSummary: string;
  taxDelta: number;
  priceImpactPercent: number;
  restrictedSubTypes: SubLocationDistrictType[];
  active: boolean;
  enactedAtTurn: number;
}

export interface PoliticsState {
  factions: PoliticalFaction[];
  activeEdicts: PoliticalEdict[];
  politicalEvents: string[];
}

export interface LoreEntry {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
}

export interface MemoryAnchor {
  id: string;
  summary: string;
  pinned: boolean;
  arcEpisode: string;
  turnRange: string;
}

export interface EpisodeSummary {
  id: string;
  arcNumber: number;
  episodeNumber: number;
  title: string;
  recapBullets: string[];
  affinityHighlight: string;
  nextEpisodeHook: string;
  completedAtTurn: number;
}

export interface AffinityLogEntry {
  id: string;
  turn: number;
  arcNumber: number;
  episodeNumber: number;
  characterId: string;
  characterName: string;
  delta: number;
  previousAffinity: number;
  newAffinity: number;
  tier: string;
  description: string;
}

export interface DungeonMindCheck {
  id: string;
  stat: keyof RpgStats;
  dc: number;
  d20: number;
  modifier: number;
  total: number;
  passed: boolean;
  isCritSuccess: boolean;
  isCritFail: boolean;
  reason: string;
}

export interface TurnSnapshot {
  id: string;
  messageIndex: number;
  turn: number;
  arcNumber: number;
  episodeNumber: number;
  turnsInEpisode: number;
  location: string;
  objective: string;
  mood: string;
  tension: number;
  sceneKey: SceneVisualKey;
  sceneCgUrl?: string;
  matureMode?: boolean;
  protagonist?: ProtagonistConfig;
  items: string[];
  cast: CastMember[];
  memories: string[];
  memoryAnchors?: MemoryAnchor[];
  worldMeters?: WorldMeter[];
  lorebook: LoreEntry[];
  rpg: RpgState;
  map: WorldMapState;
  economy?: EconomyState;
  politics?: PoliticsState;
  achievements?: AchievementEntry[];
  affinityHistory?: AffinityLogEntry[];
  suggestedActions: SuggestedActionItem[];
}

export interface StoryMessage {
  id: string;
  sender: 'narrator' | 'player' | 'system';
  mode?: InputMode;
  turn: number;
  text: string;
  emotion?: EmotionKey;
  scenarioTag?: string;
  engineLabel?: string;
  isOpeningLoading?: boolean;
  snapshotId?: string;
  affinityDelta?: number;
  sfxCallout?: string;
  dungeonMindCheck?: DungeonMindCheck;
}

export interface SessionState {
  sessionId: string;
  world: WorldConfig;
  turn: number;
  arcNumber: number;
  episodeNumber: number;
  turnsInEpisode: number;
  createdAt?: string;
  lastPlayedAt?: string;
  currentChapterTitle?: string;
  totalTurnsPlayed?: number;
  episodeArchive: EpisodeSummary[];
  location: string;
  objective: string;
  mood: string;
  tension: number;
  sceneKey: SceneVisualKey;
  sceneCgUrl?: string;
  matureMode?: boolean;
  items: string[];
  cast: CastMember[];
  memories: string[];
  memoryAnchors: MemoryAnchor[];
  worldMeters: WorldMeter[];
  unlockedEndings?: UnlockedEnding[];
  achievements: AchievementEntry[];
  economy?: EconomyState;
  politics?: PoliticsState;
  lorebook: LoreEntry[];
  rpg: RpgState;
  map: WorldMapState;
  messages: StoryMessage[];
  turnSnapshots: TurnSnapshot[];
  affinityHistory: AffinityLogEntry[];
  suggestedActions: SuggestedActionItem[];
}

export interface PlayHistoryItem {
  sessionId: string;
  worldId: string;
  worldTitle: string;
  coverKey: SceneVisualKey;
  protagonistName: string;
  companionName?: string;
  chapterLabel: string;
  currentChapterTitle: string;
  turn: number;
  realmName: string;
  locationLabel: string;
  subLocationName?: string;
  statRank: StatRank;
  wealth: number;
  currencyName: string;
  achievementsCount: number;
  lastPlayedAt: string;
  createdAt: string;
  matureMode?: boolean;
  session: SessionState;
}

export interface AppSettings {
  aiEnabled: boolean;
  freeAiMode: FreeAiMode;
  geminiModel: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
  aiThinkingDepth: AiThinkingDepth;
  proseLength: ProseLength;
  dramaIntensity: 'grounded' | 'dramatic' | 'intense';
  narrativeDirectorStyle: NarrativeDirectorStyle;
  dungeonMindEnabled: boolean;
  contentFilter: ContentFilterMode;
  ttsAutoPlay: boolean;
  ttsRate: number;
  themeMode: ThemeMode;
  typewriterEnabled: boolean;
  sfxEnabled: boolean;
  ambientEnabled: boolean;
}

export interface StudioCredits {
  mana: number;
  arcane: number;
  totalTurnsPlayed: number;
}

export interface SaveSlot {
  id: string;
  label: string;
  savedAt: string;
  session: SessionState;
}

export interface EmotionProfile {
  key: EmotionKey;
  label: string;
  accentHex: string;
  badgeClass: string;
}

export interface DynamicOpeningResult {
  scenarioTag: string;
  location: string;
  mood: string;
  emotion: EmotionKey;
  objective: string;
  openingNarration: string;
  suggestedActions: SuggestedActionInput[];
  engineLabel: string;
}

export interface TurnResult {
  narration: string;
  emotion: EmotionKey;
  mood: string;
  tension: number;
  location?: string;
  objective?: string;
  sceneKey?: SceneVisualKey;
  affinityDelta?: number;
  relationshipNote?: string;
  sfxCallout?: string;
  protagonistUpdate?: {
    role?: string;
    persona?: string;
  } | null;
  rpgDelta?: {
    hpDelta?: number;
    mpDelta?: number;
    xpDelta?: number;
    goldDelta?: number;
    statGains?: Partial<RpgStats>;
    newSkill?: { name: string; mpCost: number; description: string } | null;
    questUpdates?: Array<{ title: string; status: 'active' | 'completed' }>;
  };
  worldMeterDeltas?: Record<string, number>;
  trackerDeltas?: Record<string, number>;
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
  }>;
  skillMasteryGains?: Array<{
    skillId?: string;
    skillName?: string;
    xp: number;
    unlockCatalyst?: boolean;
  }>;
  economyDeltas?: {
    walletDelta?: number;
    taxDelta?: number;
    priceShocks?: Record<string, number>;
    commodityRewards?: Record<string, number>;
    ledgerNote?: string;
  } | null;
  politicsDeltas?: {
    standingDeltas?: Record<string, number>;
    powerDeltas?: Record<string, number>;
    newEdict?: {
      title: string;
      issuerFactionId?: string;
      effectSummary: string;
      taxDelta?: number;
      priceImpactPercent?: number;
      restrictedSubTypes?: SubLocationDistrictType[];
    } | null;
    repealedEdictIds?: string[];
    diplomaticShifts?: Record<string, FactionDiplomaticStatus>;
    eventNote?: string;
  } | null;
  newSubLocations?: Array<{
    nodeId?: string;
    name: string;
    districtType: SubLocationDistrictType;
    iconKey?: MapIconKey;
    description: string;
    priceMultiplier?: number;
    requiredStanding?: number;
    npcNames?: string[];
  }>;
  achievementUnlocked?: {
    id?: string;
    title: string;
    description: string;
    category?: AchievementCategory;
    rarity?: AchievementRarity;
    triggerContext?: string;
    rewardSummary?: string;
    rewardGold?: number;
    rewardXp?: number;
    rewardStat?: Partial<RpgStats>;
  } | null;
  dungeonMindCheck?: DungeonMindCheck | null;
  dungeonMindTrigger?: {
    stat: keyof RpgStats;
    dc: number;
    reason: string;
  } | null;
  systemTitleUnlocked?: {
    name: string;
    description: string;
    bonusLabel: string;
  } | null;
  endingTrigger?: {
    rank?: EndingRank;
    title: string;
    epilogue: string;
  } | null;
  newItems?: string[];
  removedItems?: string[];
  newCharacters?: Array<{
    name: string;
    gender: GenderOption;
    role: string;
    appearance: string;
    mood: string;
    stance?: NpcStance;
    secret?: string;
    voiceTone?: VoiceToneId;
    portraitUrl?: string;
  }>;
  newMemory?: string;
  newLore?: { title: string; detail: string } | null;
  mapNode?: {
    name: string;
    type: 'hub' | 'danger' | 'mystery' | 'sanctuary';
    description?: string;
    dangerLevel?: number;
    realmId?: string;
    iconKey?: MapIconKey;
  } | null;
  suggestedActions: SuggestedActionInput[];
  engineLabel: string;
}

export interface DiceCheckResult {
  id: string;
  stat: keyof RpgStats;
  d20: number;
  modifier: number;
  total: number;
  isCritSuccess: boolean;
  isCritFail: boolean;
  label: string;
}

export interface FloatingStatPopup {
  id: string;
  label: string;
  tone: 'positive' | 'negative' | 'accent' | 'level';
}

export interface StoryCardFile {
  type: 'novus-luminum-story-card';
  version: 1;
  exportedAt: string;
  world: WorldConfig;
}

export interface MangaPanel {
  id: string;
  panelNumber: number;
  layout: 'wide' | 'split';
  narratorBox?: string;
  dialogue?: string;
  speaker?: string;
  sfx?: string;
  emotion: EmotionKey;
}
