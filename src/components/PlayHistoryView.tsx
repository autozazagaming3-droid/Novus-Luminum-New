import React, { useMemo, useState } from 'react';
import {
  Clock,
  GitBranch,
  History,
  MapPin,
  Play,
  Plus,
  Search,
  Trash2,
  Trophy,
} from 'lucide-react';
import { formatThaiDateTime } from '../utils/simulationEngine';
import { resolveSceneBackdrop } from '../utils/storyEngine';
import type { PlayHistoryItem, SessionState } from '../types';

interface PlayHistoryViewProps {
  historyItems: PlayHistoryItem[];
  activeSession: SessionState;
  onResumeHistory: (item: PlayHistoryItem) => void;
  onResumeActive: () => void;
  onBranchHistory: (item: PlayHistoryItem) => void;
  onDeleteHistory: (sessionId: string) => void;
  onExploreWorlds: () => void;
  onCreateNew: () => void;
}

export const PlayHistoryView: React.FC<PlayHistoryViewProps> = ({
  historyItems,
  activeSession,
  onResumeHistory,
  onResumeActive,
  onBranchHistory,
  onDeleteHistory,
  onExploreWorlds,
  onCreateNew,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'turns' | 'achievements'>('recent');

  const sortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = historyItems.filter((item) => {
      if (!q) return true;
      const hay = `${item.worldTitle} ${item.protagonistName} ${item.companionName || ''} ${item.locationLabel} ${item.realmName}`.toLowerCase();
      return hay.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'turns') return b.turn - a.turn;
      if (sortBy === 'achievements') return b.achievementsCount - a.achievementsCount;
      return new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime();
    });
  }, [historyItems, searchQuery, sortBy]);

  return (
    <div className="max-w-6xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <History className="w-6 h-6 text-[var(--nl-secondary)]" />
            <span>ประวัติการเล่น (Play History)</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            ติดตามเส้นทางทุกไทม์ไลน์พร้อมวันเวลาที่เล่นล่าสุด เล่นต่อได้ทันทีหรือแยกไทม์ไลน์ใหม่โดยไม่ทับเซสชันเดิม
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResumeActive}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs sm:text-sm font-semibold text-white whitespace-nowrap transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>เล่นต่อเซสชันล่าสุด</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 text-xs sm:text-sm font-medium text-slate-200 whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างเรื่องใหม่</span>
          </button>
        </div>
      </div>

      {/* Active Session Quick Resume Strip */}
      <div className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-accent)]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-[var(--nl-secondary)]">
            <span>กำลังเปิดใช้งาน</span>
            <span className="text-slate-600">·</span>
            <span>บทที่ {activeSession.arcNumber}.{activeSession.episodeNumber} (จังหวะ {activeSession.turn})</span>
            <span className="text-slate-600">·</span>
            <span>เล่นล่าสุด {formatThaiDateTime(activeSession.lastPlayedAt)}</span>
          </div>
          <h2 className="text-base font-semibold text-white truncate">
            {activeSession.world.title} — {activeSession.world.protagonist.name}
          </h2>
          <p className="text-xs text-slate-400 truncate">
            {activeSession.location} · ความสำเร็จ {activeSession.achievements?.length || 0} รายการ · มูลค่าสุทธิ{' '}
            <span className="font-mono tabular-nums text-amber-300">
              {activeSession.economy?.netWorth ?? activeSession.rpg.gold} {activeSession.economy?.currencyName || 'G'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onResumeActive}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <Play className="w-3.5 h-3.5" />
          <span>เล่นต่อทันที</span>
        </button>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--nl-surface)] border border-white/10">
          {(
            [
              { id: 'recent', label: 'เล่นล่าสุด' },
              { id: 'turns', label: 'จังหวะสูงสุด' },
              { id: 'achievements', label: 'ความสำเร็จสูงสุด' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                sortBy === opt.id
                  ? 'bg-[var(--nl-accent)] text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อเรื่อง ตัวละคร หรืออาณาจักร..."
            className="w-full rounded-xl bg-[var(--nl-surface)] border border-white/12 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[var(--nl-accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* History List */}
      {sortedItems.length === 0 ? (
        <div className="rounded-2xl bg-[var(--nl-surface)] border border-white/10 p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">
            {searchQuery.trim() ? 'ไม่พบประวัติการเล่นที่ตรงกับคำค้นหา' : 'ยังไม่มีประวัติการเล่นที่บันทึกไว้'}
          </p>
          <button
            type="button"
            onClick={onExploreWorlds}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white"
          >
            <Play className="w-3.5 h-3.5" />
            <span>ไปหน้าค้นพบเรื่องราว</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedItems.map((item) => {
            const backdrop = resolveSceneBackdrop(item.coverKey, item.session.world, item.locationLabel);
            const isCurrent = item.sessionId === activeSession.sessionId;
            return (
              <article
                key={item.sessionId}
                className={`rounded-2xl bg-[var(--nl-surface)] border overflow-hidden flex flex-col transition-colors ${
                  isCurrent ? 'border-[var(--nl-accent)]/65' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="relative h-28 bg-[var(--nl-bg)] overflow-hidden">
                  <img
                    src={backdrop.imagePath}
                    alt={item.worldTitle}
                    className="w-full h-full object-cover opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--nl-surface)] via-black/45 to-transparent" />
                  <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono tabular-nums text-slate-300 truncate">
                        {item.chapterLabel}
                        {isCurrent ? ' · เซสชันปัจจุบัน' : ''}
                      </div>
                      <h3 className="text-base font-semibold text-white truncate">{item.worldTitle}</h3>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-amber-300 shrink-0">
                      Rank {item.statRank}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5 text-slate-200 font-medium truncate">
                      <Clock className="w-3.5 h-3.5 text-[var(--nl-secondary)] shrink-0" />
                      <span className="font-mono tabular-nums">
                        เล่นล่าสุด: {formatThaiDateTime(item.lastPlayedAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 truncate">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">
                        {item.realmName} · {item.locationLabel}
                        {item.subLocationName ? ` (${item.subLocationName})` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums pt-0.5">
                      <span>ตัวเอก: {item.protagonistName}</span>
                      {item.companionName && (
                        <>
                          <span>·</span>
                          <span>คู่หู: {item.companionName}</span>
                        </>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Trophy className="w-3 h-3" />
                        {item.achievementsCount}
                      </span>
                      <span>·</span>
                      <span className="text-emerald-300">
                        {item.wealth} {item.currencyName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/8">
                    <button
                      type="button"
                      onClick={() => onResumeHistory(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-semibold text-white whitespace-nowrap transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isCurrent ? 'กลับเข้าเล่น' : 'เล่นต่อ'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onBranchHistory(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 whitespace-nowrap transition-colors"
                        title="สร้างไทม์ไลน์แยกจากจุดนี้โดยไม่ทับประวัติเดิม"
                      >
                        <GitBranch className="w-3.5 h-3.5 text-[var(--nl-secondary)]" />
                        <span>แยกไทม์ไลน์</span>
                      </button>

                      {historyItems.length > 1 && !isCurrent && (
                        <button
                          type="button"
                          onClick={() => onDeleteHistory(item.sessionId)}
                          aria-label="ลบประวัติการเล่น"
                          className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/40 text-slate-400 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
