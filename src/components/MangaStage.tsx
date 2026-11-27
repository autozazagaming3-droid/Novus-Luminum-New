import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Dices,
  Pencil,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EMOTION_PROFILES } from '../data/presets';
import { parseStoryIntoMangaPanels } from '../utils/gameSystems';
import { resolveSceneBackdrop } from '../utils/storyEngine';
import type { SessionState, StoryMessage } from '../types';
import { AnimePortrait } from './AnimePortrait';

interface MangaStageProps {
  session: SessionState;
  portraitImages: Record<string, string>;
  speakingMsgId: string | null;
  isBusy: boolean;
  isStreaming?: boolean;
  streamingText?: string;
  streamStatusLabel?: string;
  elapsedSeconds?: number;
  onCancelAi?: () => void;
  onSpeakThai: (msg: StoryMessage) => void;
  onRerollMessage: (msg: StoryMessage) => void;
  onRewindToSnapshot: (snapshotId: string) => void;
  onEditPlayerTurn: (playerMsg: StoryMessage, updatedText: string) => void;
}

export const MangaStage: React.FC<MangaStageProps> = ({
  session,
  portraitImages,
  speakingMsgId,
  isBusy,
  isStreaming = false,
  streamingText = '',
  streamStatusLabel = '',
  elapsedSeconds = 0,
  onCancelAi,
  onSpeakThai,
  onRerollMessage,
  onRewindToSnapshot,
  onEditPlayerTurn,
}) => {
  const narratorMessages = session.messages.filter((m) => m.sender === 'narrator');
  const [pageOffset, setPageOffset] = useState(0);
  const [monochromeInk, setMonochromeInk] = useState(true);
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const clampedOffset = Math.min(pageOffset, Math.max(0, narratorMessages.length - 1));
  const activeNarratorIndex = Math.max(0, narratorMessages.length - 1 - clampedOffset);
  const activeMsg = narratorMessages[activeNarratorIndex] || session.messages[0];

  const activeMsgGlobalIndex = session.messages.findIndex((m) => m.id === activeMsg?.id);
  const precedingPlayerMsg =
    activeMsgGlobalIndex > 0 && session.messages[activeMsgGlobalIndex - 1]?.sender === 'player'
      ? session.messages[activeMsgGlobalIndex - 1]
      : null;

  const primaryCast = session.cast[0] || null;
  const speakerName = primaryCast ? primaryCast.name : session.world.protagonist.name;
  const backdrop = resolveSceneBackdrop(session.sceneKey, session.world, session.location);
  const emotion = EMOTION_PROFILES[activeMsg?.emotion || 'neutral'] || EMOTION_PROFILES.neutral;

  const panels = parseStoryIntoMangaPanels(
    activeMsg?.text || '',
    speakerName,
    emotion.key,
    activeMsg?.sfxCallout,
  );

  return (
    <div className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-border)] p-4 sm:p-5 space-y-4">
      {/* Manga Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="font-mono tabular-nums font-semibold text-white">
              MANGA PAGE · CH.{session.episodeNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--nl-secondary)]">{session.location}</span>
          </div>
          {precedingPlayerMsg && (
            <div className="text-xs text-slate-400 line-clamp-1">
              แอ็กชันของคุณ: {precedingPlayerMsg.text}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMonochromeInk((v) => !v)}
          className="px-3 py-1.5 rounded-lg bg-[var(--nl-bg)] hover:bg-white/10 border border-white/12 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors"
        >
          {monochromeInk ? 'หมึกมังงะ (B&W)' : 'มังงะสี (Color)'}
        </button>
      </div>

      {/* Inline Edit Player Action */}
      {editingPlayerId && precedingPlayerMsg?.id === editingPlayerId && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!editDraft.trim()) return;
            onEditPlayerTurn(precedingPlayerMsg, editDraft.trim());
            setEditingPlayerId(null);
            setPageOffset(0);
          }}
          className="space-y-2 p-3 rounded-xl bg-[var(--nl-bg)] border border-white/12"
        >
          <div className="text-xs text-[var(--nl-secondary)]">
            แก้ไขคำสั่งของคุณแล้ววาดหน้ามังงะนี้ใหม่:
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              className="flex-1 rounded-lg bg-[var(--nl-surface)] border border-white/15 px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[var(--nl-secondary)]"
            />
            <button
              type="submit"
              disabled={isBusy || !editDraft.trim()}
              className="px-3.5 py-2 rounded-lg bg-[var(--nl-accent)] text-xs font-medium text-white disabled:opacity-50"
            >
              บันทึก
            </button>
            <button
              type="button"
              onClick={() => setEditingPlayerId(null)}
              className="px-3 py-2 rounded-lg bg-white/5 text-xs text-slate-300"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      )}

      {/* Dungeon Mind Auto Roll Banner if present */}
      {activeMsg?.dungeonMindCheck && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-xs ${
            activeMsg.dungeonMindCheck.passed
              ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-100'
              : 'bg-rose-950/60 border-rose-400/40 text-rose-100'
          }`}
        >
          <div className="flex items-center gap-2">
            <Dices className="w-4 h-4 shrink-0" />
            <span className="font-semibold">DUNGEON MIND:</span>
            <span>{activeMsg.dungeonMindCheck.reason}</span>
          </div>
          <span className="font-mono tabular-nums font-semibold">
            {activeMsg.dungeonMindCheck.stat.toUpperCase()} {activeMsg.dungeonMindCheck.d20}
            {activeMsg.dungeonMindCheck.modifier >= 0 ? '+' : ''}
            {activeMsg.dungeonMindCheck.modifier} = {activeMsg.dungeonMindCheck.total} vs DC{' '}
            {activeMsg.dungeonMindCheck.dc} ·{' '}
            {activeMsg.dungeonMindCheck.passed ? 'สำเร็จ' : 'พลาด'}
          </span>
        </div>
      )}

      {/* Multi-Panel Manga Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#050608] p-3 rounded-xl border-2 border-white/80">
        {panels.map((panel, idx) => {
          const isWide = panel.layout === 'wide' || panels.length === 1;
          return (
            <div
              key={panel.id}
              className={`relative overflow-hidden rounded-lg border-2 border-slate-100/90 bg-[#0d1017] min-h-[190px] flex flex-col justify-between p-3.5 ${
                isWide ? 'md:col-span-2 min-h-[220px]' : ''
              }`}
            >
              {/* Panel Artwork Layer */}
              <img
                src={session.sceneCgUrl || backdrop.imagePath}
                alt={`Manga panel ${panel.panelNumber}`}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover opacity-55 transition-all ${
                  monochromeInk ? 'grayscale contrast-125' : ''
                }`}
              />
              {/* Manga screentone subtle gradient */}
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/65" />

              {/* Top Row: Panel Number + Narrator Box + SFX */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                {panel.narratorBox ? (
                  <div className="max-w-lg bg-slate-950/90 border border-white/75 px-3 py-2 text-xs sm:text-[13px] text-slate-100 leading-relaxed shadow-md">
                    {panel.narratorBox}
                  </div>
                ) : (
                  <span className="font-mono text-[10px] text-slate-400 bg-black/70 px-1.5 py-0.5 border border-white/25">
                    #{panel.panelNumber}
                  </span>
                )}

                {panel.sfx && (
                  <div
                    className="font-['Outfit'] font-black text-base sm:text-xl tracking-wider text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] -rotate-6 select-none shrink-0 px-2 py-0.5 border border-white/50 bg-[var(--nl-accent)]/80"
                  >
                    {panel.sfx}
                  </div>
                )}
              </div>

              {/* Bottom Row: Character Cut-in & Comic Speech Bubble */}
              <div className="relative z-10 flex items-end justify-between gap-3 pt-4">
                {idx === 0 && (
                  <div className={`shrink-0 ${monochromeInk ? 'grayscale contrast-125' : ''}`}>
                    <AnimePortrait
                      size="sm"
                      name={speakerName}
                      appearance={
                        primaryCast ? primaryCast.appearance : session.world.protagonist.appearance
                      }
                      role={primaryCast ? primaryCast.role : session.world.protagonist.role}
                      gender={primaryCast ? primaryCast.gender : session.world.protagonist.gender}
                      mood={session.mood}
                      genre={session.world.genre}
                      voiceTone={
                        primaryCast ? primaryCast.voiceTone : session.world.protagonist.voiceTone
                      }
                      portraitUrl={
                        primaryCast ? primaryCast.portraitUrl : session.world.protagonist.portraitUrl
                      }
                      emotionKey={emotion.key}
                      customImageUrl={
                        portraitImages[primaryCast ? primaryCast.id : 'protagonist']
                      }
                    />
                  </div>
                )}

                {panel.dialogue ? (
                  <div className="ml-auto max-w-md bg-white text-slate-950 rounded-2xl rounded-br-sm border-2 border-slate-950 px-3.5 py-2.5 shadow-xl space-y-0.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                      {panel.speaker}
                    </div>
                    <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                      “{panel.dialogue}”
                    </p>
                  </div>
                ) : (
                  <div className="ml-auto text-[11px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded">
                    PANEL {panel.panelNumber} · {emotion.label}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isStreaming && (
        <div className="rounded-xl bg-[var(--nl-bg)] border border-white/15 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-[var(--nl-secondary)]">
              {streamStatusLabel || 'กำลังวาดและเขียนหน้าถัดไป...'} · {elapsedSeconds}s
            </span>
            {onCancelAi && (
              <button
                type="button"
                onClick={onCancelAi}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-xs font-medium text-rose-200 whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>ยกเลิก</span>
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
            {streamingText || streamStatusLabel || 'กำลังเชื่อมต่อ AI...'}
          </p>
        </div>
      )}

      {/* Bottom Manga Page Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <button
            type="button"
            disabled={activeNarratorIndex <= 0}
            onClick={() => setPageOffset((p) => p + 1)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-200"
            title="หน้าก่อนหน้า"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono tabular-nums px-1">
            หน้า {activeNarratorIndex + 1} / {narratorMessages.length}
          </span>
          <button
            type="button"
            disabled={clampedOffset <= 0}
            onClick={() => setPageOffset((p) => Math.max(0, p - 1))}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 text-slate-200"
            title="หน้าถัดไป"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeMsg && !activeMsg.isOpeningLoading && (
            <button
              type="button"
              onClick={() => onSpeakThai(activeMsg)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs whitespace-nowrap transition-colors ${
                speakingMsgId === activeMsg.id
                  ? 'bg-[var(--nl-secondary)]/15 border-[var(--nl-secondary)]/50 text-[var(--nl-secondary)]'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {speakingMsgId === activeMsg.id ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              <span>{speakingMsgId === activeMsg.id ? 'หยุด' : 'พากย์ไทย'}</span>
            </button>
          )}

          {precedingPlayerMsg && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setEditingPlayerId(precedingPlayerMsg.id);
                setEditDraft(precedingPlayerMsg.text);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white disabled:opacity-40 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>แก้ไขคำสั่ง</span>
            </button>
          )}

          {activeMsg?.snapshotId && precedingPlayerMsg && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setPageOffset(0);
                onRerollMessage(activeMsg);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-300 hover:text-white disabled:opacity-40 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>วาดซีนใหม่</span>
            </button>
          )}

          {activeMsg?.snapshotId && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                setPageOffset(0);
                onRewindToSnapshot(activeMsg.snapshotId!);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-400/40 text-xs text-slate-300 hover:text-rose-200 disabled:opacity-40 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ย้อนจุดนี้</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
