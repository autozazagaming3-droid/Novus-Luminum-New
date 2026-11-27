import React, { useEffect, useState } from 'react';
import { ArrowUpCircle, Dices, Flame, Plus, Sparkles, Trophy, UserPlus, Zap } from 'lucide-react';
import {
  checkSkillEvolutionEligibility,
  getOverallStatRank,
} from '../utils/simulationEngine';
import { VOICE_TONE_OPTIONS } from '../utils/voiceTone';
import type { GenderOption, NpcStance, SessionState, VoiceToneId } from '../types';

interface SystemFusionPanelProps {
  session: SessionState;
  dungeonMindEnabled: boolean;
  onToggleDungeonMind: () => void;
  onSelectTitle: (titleId: string) => void;
  onFuseSkills: (skillIdA: string, skillIdB: string) => void;
  onTrainSkill: (skillId: string) => void;
  onEvolveSkill: (skillId: string) => void;
  onAddCastMember: (params: {
    name: string;
    gender: GenderOption;
    role: string;
    appearance: string;
    stance: NpcStance;
    voiceTone: VoiceToneId;
    secret?: string;
  }) => void;
  onOpenAchievements: () => void;
}

const METER_COLORS: Record<string, string> = {
  accent: 'var(--nl-accent)',
  rose: '#f43f5e',
  amber: '#f59e0b',
  emerald: '#10b981',
  sky: '#38bdf8',
};

export const SystemFusionPanel: React.FC<SystemFusionPanelProps> = ({
  session,
  dungeonMindEnabled,
  onToggleDungeonMind,
  onSelectTitle,
  onFuseSkills,
  onTrainSkill,
  onEvolveSkill,
  onAddCastMember,
  onOpenAchievements,
}) => {
  const [skillA, setSkillA] = useState<string>(session.rpg.skills[0]?.id || '');
  const [skillB, setSkillB] = useState<string>(session.rpg.skills[1]?.id || '');
  const [showAddNpc, setShowAddNpc] = useState(false);

  useEffect(() => {
    const skills = session.rpg.skills;
    if (!skills.some((s) => s.id === skillA)) {
      setSkillA(skills[0]?.id || '');
    }
    if (!skills.some((s) => s.id === skillB)) {
      setSkillB(skills[1]?.id || skills[0]?.id || '');
    }
  }, [session.rpg.skills, skillA, skillB]);

  const [npcName, setNpcName] = useState('');
  const [npcGender, setNpcGender] = useState<GenderOption>('หญิง');
  const [npcRole, setNpcRole] = useState('');
  const [npcAppearance, setNpcAppearance] = useState('');
  const [npcStance, setNpcStance] = useState<NpcStance>('พันธมิตร');
  const [npcVoiceTone, setNpcVoiceTone] = useState<VoiceToneId>('neutral');
  const [npcSecret, setNpcSecret] = useState('');

  const titles = session.rpg.titles || [];
  const activeTitle = titles.find((t) => t.id === session.rpg.activeTitleId) || titles[0];
  const worldMeters = session.worldMeters || [];
  const overallRank = getOverallStatRank(session.rpg.stats);

  const canFuse =
    session.rpg.skills.length >= 2 && skillA && skillB && skillA !== skillB;

  const handleCreateNpc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!npcName.trim() || !npcRole.trim()) return;
    onAddCastMember({
      name: npcName.trim(),
      gender: npcGender,
      role: npcRole.trim(),
      appearance: npcAppearance.trim(),
      stance: npcStance,
      voiceTone: npcVoiceTone,
      secret: npcSecret.trim() || undefined,
    });
    setNpcName('');
    setNpcRole('');
    setNpcAppearance('');
    setNpcVoiceTone('neutral');
    setNpcSecret('');
    setShowAddNpc(false);
  };

  return (
    <div className="space-y-6">
      {/* THE SYSTEM Window + Uncapped Skill Mastery & Evolution */}
      <section className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-border)] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--nl-secondary)]" />
              <span>หน้าต่างระบบ Uncapped (THE SYSTEM · Mastery & Evolution)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              สกิลและค่าพลังพัฒนาได้ไม่จำกัด (Uncap) · ระดับพลังรวมปัจจุบัน{' '}
              <span className="font-mono tabular-nums text-amber-300">
                Rank {overallRank.rank} ({overallRank.total} แต้มรวม)
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleDungeonMind}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors ${
                dungeonMindEnabled
                  ? 'bg-[var(--nl-secondary)]/15 border-[var(--nl-secondary)]/50 text-[var(--nl-secondary)]'
                  : 'bg-[var(--nl-bg)] border-white/12 text-slate-400 hover:text-white'
              }`}
            >
              <Dices className="w-3.5 h-3.5" />
              <span>Dungeon Mind: {dungeonMindEnabled ? 'เปิด' : 'ปิด'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAchievements}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--nl-bg)] hover:bg-white/10 border border-amber-400/40 text-xs font-medium text-amber-300 whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">
                ความสำเร็จ ({session.achievements?.length || 0})
              </span>
            </button>
          </div>
        </div>

        {/* Uncapped Skill Mastery & Multi-Condition Evolution Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              สกิลและความเชี่ยวชาญไม่จำกัดระดับ (Uncapped Mastery & Evolution)
            </span>
            <span className="font-mono tabular-nums text-slate-400">
              {session.rpg.skills.length} สกิล
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {session.rpg.skills.map((skill) => {
              const eligibility = checkSkillEvolutionEligibility(skill, session.rpg.stats);
              const masteryPct = Math.min(
                100,
                Math.round(((skill.masteryXp || 0) / Math.max(1, skill.masteryXpToNext || 60)) * 100),
              );
              const req = skill.evolutionRequirement;
              return (
                <div
                  key={skill.id}
                  className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white truncate">
                        {skill.name}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-amber-300 shrink-0">
                        {skill.evolutionStage || 'Basic'} · {skill.mpCost} MP
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{skill.description}</p>

                    <div className="space-y-1 pt-1">
                      <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                        <span>Mastery Lv.{skill.masteryLevel || 1} (Uncap)</span>
                        <span>
                          {skill.masteryXp || 0}/{skill.masteryXpToNext || 60} XP · ใช้แล้ว{' '}
                          {skill.useCount || 0} ครั้ง
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--nl-secondary)] transition-all duration-300"
                          style={{ width: `${masteryPct}%` }}
                        />
                      </div>
                    </div>

                    {eligibility.nextStage && req && (
                      <div className="text-[11px] text-slate-400 pt-1">
                        เงื่อนไขวิวัฒน์ →{' '}
                        <span className="text-white font-medium">{eligibility.nextStage}</span>:{' '}
                        <span className={eligibility.masteryMet ? 'text-emerald-300' : 'text-slate-400'}>
                          Mastery Lv.{req.minMasteryLevel}
                        </span>
                        {' · '}
                        <span className={eligibility.statMet ? 'text-emerald-300' : 'text-slate-400'}>
                          {req.minStatKey.toUpperCase()} {req.minStatValue}+
                        </span>
                        {' · '}
                        <span className={eligibility.catalystMet ? 'text-emerald-300' : 'text-slate-400'}>
                          {eligibility.catalystMet ? 'เงื่อนไขเรื่องพร้อม' : req.storyConditionLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/8">
                    <button
                      type="button"
                      onClick={() => onTrainSkill(skill.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200"
                    >
                      <Zap className="w-3.5 h-3.5 text-[var(--nl-secondary)]" />
                      <span>ฝึกใช้ (+Mastery)</span>
                    </button>

                    {eligibility.nextStage && (
                      <button
                        type="button"
                        disabled={!eligibility.eligible}
                        onClick={() => onEvolveSkill(skill.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-medium text-white disabled:opacity-35"
                      >
                        <ArrowUpCircle className="w-3.5 h-3.5" />
                        <span>วิวัฒนาการ → {eligibility.nextStage}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-white/10">
          {/* System Titles */}
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">ฉายาระบบ (System Titles)</span>
              {activeTitle && (
                <span className="text-[var(--nl-secondary)] font-mono">
                  ใช้งาน: {activeTitle.name}
                </span>
              )}
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {titles.map((title) => {
                const isEquipped = title.id === activeTitle?.id;
                return (
                  <button
                    key={title.id}
                    type="button"
                    onClick={() => onSelectTitle(title.id)}
                    className={`w-full text-left rounded-lg border p-2.5 transition-colors ${
                      isEquipped
                        ? 'bg-[var(--nl-accent)]/15 border-[var(--nl-accent)]/60 text-white'
                        : 'bg-[var(--nl-surface)] border-white/8 text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>[{title.name}]</span>
                      <span className="text-[11px] font-mono text-[var(--nl-secondary)]">
                        {title.bonusLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{title.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skill Fusion Lab */}
          <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                <span>ห้องหลอมรวมสกิล (Skill Awakening & Fusion)</span>
              </span>
              <span className="text-slate-400 font-mono tabular-nums">{session.rpg.skills.length} สกิล</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">สกิลหลัก</label>
                <select
                  value={skillA}
                  onChange={(e) => setSkillA(e.target.value)}
                  className="w-full rounded-lg bg-[var(--nl-surface)] border border-white/12 px-2.5 py-2 text-xs text-white"
                >
                  {session.rpg.skills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Lv.{s.masteryLevel || 1})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">สกิลผสาน</label>
                <select
                  value={skillB}
                  onChange={(e) => setSkillB(e.target.value)}
                  className="w-full rounded-lg bg-[var(--nl-surface)] border border-white/12 px-2.5 py-2 text-xs text-white"
                >
                  {session.rpg.skills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Lv.{s.masteryLevel || 1})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={!canFuse}
              onClick={() => {
                if (canFuse) onFuseSkills(skillA, skillB);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white disabled:opacity-45 transition-colors"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>หลอมรวมเป็นสกิลระดับ Awakened</span>
            </button>
            <p className="text-[11px] text-slate-400">
              หลอมรวม 2 สกิลเพื่อสร้างสกิลใหม่ที่สืบทอดระดับ Mastery และลดการใช้ MP
            </p>
          </div>
        </div>

        {/* Dynamic World Trackers */}
        {worldMeters.length > 0 && (
          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <div className="text-xs font-semibold text-slate-300">
              ตัวแปรชี้วัดของโลก (Dynamic World Trackers)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {worldMeters.map((meter) => {
                const pct = Math.max(
                  0,
                  Math.min(100, Math.round(((meter.value - meter.min) / Math.max(1, meter.max - meter.min)) * 100)),
                );
                return (
                  <div
                    key={meter.id}
                    className="rounded-xl bg-[var(--nl-bg)] border border-white/8 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-slate-200 font-medium truncate">
                        {meter.isDynamic ? '✦ ' : ''}
                        {meter.label}
                      </span>
                      <span className="font-mono tabular-nums text-white shrink-0">
                        {meter.value} / {meter.max}
                        {typeof meter.lastDelta === 'number' && meter.lastDelta !== 0 && (
                          <span className={`ml-1 ${meter.lastDelta > 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                            ({meter.lastDelta > 0 ? `+${meter.lastDelta}` : meter.lastDelta})
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: METER_COLORS[meter.tone] || 'var(--nl-accent)',
                        }}
                      />
                    </div>
                    {meter.originReason && (
                      <div className="text-[11px] text-slate-400 truncate">
                        ที่มา: {meter.originReason}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* OOC Multi-NPC Quick Roster Builder */}
      <section className="rounded-2xl bg-[var(--nl-surface)] border border-white/10 p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[var(--nl-secondary)]" />
              <span>เพิ่มตัวละคร NPC เข้าร่วมเรื่อง (OOC Roster)</span>
            </h3>
            <p className="text-xs text-slate-400">
              สร้างคู่แข่ง พันธมิตร หรือตัวละครลับใหม่เพื่อให้ AI นำเข้ามาในบทสนทนาได้ทันที
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddNpc((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-xs text-slate-200 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showAddNpc ? 'ซ่อนฟอร์ม' : 'เพิ่มตัวละคร'}</span>
          </button>
        </div>

        {showAddNpc && (
          <form onSubmit={handleCreateNpc} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <input
              type="text"
              required
              value={npcName}
              onChange={(e) => setNpcName(e.target.value)}
              placeholder="ชื่อตัวละคร *"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              value={npcRole}
              onChange={(e) => setNpcRole(e.target.value)}
              placeholder="บทบาท / อาชีพ (เช่น อัศวินปริศนา) *"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            />
            <select
              value={npcGender}
              onChange={(e) => setNpcGender(e.target.value as GenderOption)}
              aria-label="เพศ NPC"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            >
              <option value="หญิง">หญิง</option>
              <option value="ชาย">ชาย</option>
              <option value="ไม่ระบุ">ไม่ระบุ</option>
            </select>
            <select
              value={npcStance}
              onChange={(e) => setNpcStance(e.target.value as NpcStance)}
              aria-label="ท่าทีต่อผู้เล่น"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            >
              <option value="พันธมิตร">พันธมิตร</option>
              <option value="คู่แข่ง">คู่แข่ง</option>
              <option value="น่าสงสัย">น่าสงสัย</option>
              <option value="คนรัก">คนรัก</option>
              <option value="เป็นกลาง">เป็นกลาง</option>
            </select>
            <select
              value={npcVoiceTone}
              onChange={(e) => setNpcVoiceTone(e.target.value as VoiceToneId)}
              aria-label="โทนเสียงตัวละคร NPC"
              className="sm:col-span-2 rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            >
              {VOICE_TONE_OPTIONS.map((tone) => (
                <option key={tone.id} value={tone.id}>
                  โทนเสียง: {tone.label} — {tone.description}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={npcAppearance}
              onChange={(e) => setNpcAppearance(e.target.value)}
              placeholder="รูปลักษณ์ สีผม สีตา (ไม่บังคับ)"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={npcSecret}
              onChange={(e) => setNpcSecret(e.target.value)}
              placeholder="ความลับหรือแรงจูงใจที่ซ่อนอยู่ (ไม่บังคับ)"
              className="rounded-xl bg-[var(--nl-bg)] border border-white/12 px-3 py-2 text-xs text-white"
            />
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white"
              >
                เพิ่มเข้าสู่ตัวละครในเรื่อง
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
