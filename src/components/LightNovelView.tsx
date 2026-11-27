import React from 'react';
import { BookOpen, Dices, RefreshCw, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { EMOTION_PROFILES } from '../data/presets';
import { resolveSceneBackdrop } from '../utils/storyEngine';
import type { SessionState, StoryMessage } from '../types';

interface LightNovelViewProps {
  session: SessionState;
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
  renderFormattedText: (text: string) => React.ReactNode;
}

export const LightNovelView: React.FC<LightNovelViewProps> = ({
  session,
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
  renderFormattedText,
}) => {
  const backdrop = resolveSceneBackdrop(session.sceneKey, session.world, session.location);

  return (
    <article className="rounded-2xl bg-[var(--nl-surface)] border border-[var(--nl-border)] overflow-hidden shadow-xl">
      {/* Chapter Illustration Banner */}
      <div className="relative h-44 sm:h-52 overflow-hidden bg-[var(--nl-bg)] border-b border-white/10">
        <img
          src={session.sceneCgUrl || backdrop.imagePath}
          alt={session.location}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--nl-surface)] via-black/45 to-black/25" />
        <div className="absolute bottom-4 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-[var(--nl-secondary)]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                LIGHT NOVEL · ARC {session.arcNumber} · CHAPTER {session.episodeNumber}
              </span>
            </div>
            <h2 className="font-['Outfit'] text-lg sm:text-2xl font-bold text-white mt-0.5">
              {session.world.title}
            </h2>
          </div>
          <div className="text-xs text-slate-300">{session.location}</div>
        </div>
      </div>

      {/* Editorial Novel Body */}
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-6 sm:py-8 space-y-6">
        {session.messages.map((msg, idx) => {
          const prevMsg = idx > 0 ? session.messages[idx - 1] : null;
          if (msg.sender === 'player') {
            return (
              <div
                key={msg.id}
                className="py-2.5 px-4 rounded-xl bg-[var(--nl-bg)]/80 border border-white/8 text-sm text-violet-200 italic"
              >
                <span className="font-mono not-italic text-[11px] text-slate-500 mr-2">
                  [{session.world.protagonist.name}]
                </span>
                {msg.text}
              </div>
            );
          }

          const emo = EMOTION_PROFILES[msg.emotion || 'neutral'] || EMOTION_PROFILES.neutral;
          const canReroll = !msg.isOpeningLoading && Boolean(msg.snapshotId) && prevMsg?.sender === 'player';

          return (
            <section key={msg.id} className="space-y-3 pb-6 border-b border-white/8 last:border-b-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="text-slate-300">ตอนย่อยที่ {msg.turn}</span>
                  <span aria-hidden="true">·</span>
                  <span style={{ color: emo.accentHex }}>{emo.label}</span>
                  {msg.sfxCallout && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--nl-secondary)]">{msg.sfxCallout}</span>
                    </>
                  )}
                </div>

                {!msg.isOpeningLoading && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSpeakThai(msg)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300"
                    >
                      {speakingMsgId === msg.id ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>{speakingMsgId === msg.id ? 'หยุด' : 'ฟังเสียง'}</span>
                    </button>
                    {canReroll && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onRerollMessage(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 disabled:opacity-40"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>สุ่มใหม่</span>
                      </button>
                    )}
                    {msg.snapshotId && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onRewindToSnapshot(msg.snapshotId!)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-rose-500/15 text-xs text-slate-300 hover:text-rose-200 disabled:opacity-40"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>ย้อน</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {msg.dungeonMindCheck && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--nl-bg)] border border-white/12 text-xs text-slate-200 font-mono tabular-nums">
                  <Dices className="w-3.5 h-3.5 text-[var(--nl-secondary)]" />
                  <span>
                    Dungeon Mind ({msg.dungeonMindCheck.stat.toUpperCase()}): {msg.dungeonMindCheck.total} vs DC{' '}
                    {msg.dungeonMindCheck.dc} · {msg.dungeonMindCheck.passed ? 'ผ่าน' : 'ไม่ผ่าน'}
                  </span>
                </div>
              )}

              <div className="space-y-3.5 text-[15.5px] leading-[1.85] text-slate-100">
                {renderFormattedText(msg.text)}
              </div>
            </section>
          );
        })}

        {isStreaming && (
          <section className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono tabular-nums text-[var(--nl-secondary)]">
                {streamStatusLabel || 'กำลังเขียนตอนต่อไป...'} · {elapsedSeconds}s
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
            <div className="space-y-3.5 text-[15.5px] leading-[1.85] text-slate-100">
              {streamingText ? (
                renderFormattedText(streamingText)
              ) : (
                <p className="text-sm text-slate-400 italic">
                  {streamStatusLabel || 'กำลังเชื่อมต่อ AI...'}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
