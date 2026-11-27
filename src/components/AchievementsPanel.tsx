import React, { useMemo, useState } from 'react';
import { Award, Sparkles, Trophy, X } from 'lucide-react';
import type { AchievementCategory, AchievementEntry, AchievementRarity } from '../types';

const RARITY_COLOR: Record<AchievementRarity, string> = {
  Common: 'text-slate-300',
  Rare: 'text-sky-300',
  Epic: 'text-purple-300',
  Legendary: 'text-amber-300',
  Mythic: 'text-rose-300',
};

const CATEGORY_LABEL: Record<'all' | AchievementCategory, string> = {
  all: 'ทั้งหมด',
  dialogue: 'บทสนทนา',
  combat_mastery: 'ทักษะ & พลัง',
  economy: 'เศรษฐกิจ',
  politics: 'การเมือง',
  exploration: 'สำรวจโลก',
  relationship: 'สายสัมพันธ์',
  chronicle: 'บันทึกตำนาน',
};

interface AchievementsPanelProps {
  achievements: AchievementEntry[];
  worldTitle: string;
}

export const AchievementsPanel: React.FC<AchievementsPanelProps> = ({
  achievements,
  worldTitle,
}) => {
  const [filterCat, setFilterCat] = useState<'all' | AchievementCategory>('all');
  const [onlyDynamic, setOnlyDynamic] = useState(false);

  const filtered = useMemo(() => {
    return achievements.filter((a) => {
      if (filterCat !== 'all' && a.category !== filterCat) return false;
      if (onlyDynamic && !a.isDynamic) return false;
      return true;
    });
  }, [achievements, filterCat, onlyDynamic]);

  const dynamicCount = achievements.filter((a) => a.isDynamic).length;

  return (
    <section className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-border)] p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-300" />
            <span>ความสำเร็จในเรื่องราว (Dynamic Achievements)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            ปลดล็อกอัตโนมัติจากการบรรลุเหตุการณ์สำคัญในบทสนทนา การพัฒนาสกิล เศรษฐกิจ และการเมืองใน "{worldTitle}"
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-300">
          <span>ทั้งหมด: {achievements.length}</span>
          <span>·</span>
          <span className="text-[var(--nl-secondary)]">Dynamic จากเรื่อง: {dynamicCount}</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--nl-bg)] border border-white/10 overflow-x-auto max-w-full">
          {(Object.keys(CATEGORY_LABEL) as Array<'all' | AchievementCategory>).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filterCat === cat
                  ? 'bg-[var(--nl-accent)] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {CATEGORY_LABEL[cat]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOnlyDynamic((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors ${
            onlyDynamic
              ? 'bg-[var(--nl-secondary)]/15 border-[var(--nl-secondary)]/50 text-[var(--nl-secondary)]'
              : 'bg-[var(--nl-bg)] border-white/12 text-slate-300 hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>เฉพาะ Dynamic Story</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-8 text-center space-y-2">
          <Award className="w-7 h-7 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-300">ยังไม่มีความสำเร็จในหมวดนี้</p>
          <p className="text-xs text-slate-500">
            ลองตัดสินใจครั้งสำคัญในบทสนทนา วิวัฒนาการสกิล หรือเจรจาการค้าการเมืองเพื่อปลดล็อกความสำเร็จใหม่
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((ach) => (
            <article
              key={ach.id}
              className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className={RARITY_COLOR[ach.rarity] || 'text-amber-300'}>
                    {ach.rarity} · {CATEGORY_LABEL[ach.category] || ach.category}
                  </span>
                  <span className="text-slate-500">
                    {ach.isDynamic ? 'Dynamic บทสนทนา' : 'Milestone'} · จังหวะ #{ach.turn}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-white">{ach.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{ach.description}</p>
              </div>

              <div className="pt-2 border-t border-white/8 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400 truncate max-w-[65%]">
                  ที่มา: {ach.triggerContext || ach.unlockedAt}
                </span>
                {ach.rewardSummary && (
                  <span className="font-mono tabular-nums text-emerald-300 shrink-0">
                    รางวัล: {ach.rewardSummary}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

interface AchievementUnlockModalProps {
  achievement: AchievementEntry | null;
  onContinue: () => void;
  onViewAll: () => void;
}

export const AchievementUnlockModal: React.FC<AchievementUnlockModalProps> = ({
  achievement,
  onContinue,
  onViewAll,
}) => {
  if (!achievement) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[var(--nl-surface)] border border-amber-400/50 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-mono uppercase tracking-wider">
            <Trophy className="w-4 h-4" />
            <span>ปลดล็อกความสำเร็จ · {achievement.rarity}</span>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white">{achievement.title}</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{achievement.description}</p>
          <div className="text-xs text-slate-400 pt-1">
            เงื่อนไขที่บรรลุ: <span className="text-slate-200">{achievement.triggerContext}</span>
          </div>
          {achievement.rewardSummary && (
            <div className="text-xs font-mono tabular-nums text-emerald-300">
              รางวัลที่ได้รับ: {achievement.rewardSummary}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onViewAll}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-xs font-medium text-slate-200"
          >
            ดูคลังความสำเร็จ
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="px-4 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white"
          >
            เล่นเนื้อเรื่องต่อ
          </button>
        </div>
      </div>
    </div>
  );
};

interface GlobalAchievementsModalProps {
  open: boolean;
  achievements: AchievementEntry[];
  onClose: () => void;
}

export const GlobalAchievementsModal: React.FC<GlobalAchievementsModalProps> = ({
  open,
  achievements,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[85vh] rounded-2xl bg-[var(--nl-surface)] border border-white/15 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>คลังความสำเร็จรวมทุกโลก (Global Achievements)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              รวบรวมความสำเร็จจากทุกเส้นเรื่องแบบ Open-End · ทั้งหมด {achievements.length} รายการ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3">
          {achievements.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-400">
              ยังไม่มีความสำเร็จที่ปลดล็อก ลองเข้าเล่นและสร้างจุดเปลี่ยนในบทสนทนาได้เลย!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="rounded-xl bg-[var(--nl-bg)] border border-white/10 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className={RARITY_COLOR[ach.rarity] || 'text-amber-300'}>
                      {ach.rarity} · {ach.worldTitle}
                    </span>
                    <span className="text-slate-500">{ach.unlockedAt}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{ach.title}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{ach.description}</p>
                  {ach.rewardSummary && (
                    <div className="text-[11px] font-mono tabular-nums text-emerald-300">
                      {ach.rewardSummary}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
