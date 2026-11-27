import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Expand, Heart, Paintbrush, Upload, Volume2, X } from 'lucide-react';
import { EMOTION_PROFILES } from '../data/presets';
import type { EmotionKey, VoiceToneId } from '../types';
import { getVoiceToneProfile, resolveCharacterAnimePortrait } from '../utils/voiceTone';

const AFFINITY_MILESTONES = [50, 75, 90] as const;

interface AnimePortraitProps {
  name: string;
  appearance?: string;
  role?: string;
  gender?: string;
  mood?: string;
  genre?: string;
  voiceTone?: VoiceToneId;
  portraitUrl?: string;
  emotionKey?: EmotionKey;
  tension?: number;
  customImageUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  affinity?: number;
  relationshipTier?: string;
  milestoneEvent?: { milestone: number | null; tier: string; key: number } | null;
  shakeTrigger?: string | number;
  isPainting?: boolean;
  allowLightbox?: boolean;
  onAiPaint?: () => void;
  onUploadImage?: (dataUrl: string) => void;
  onClearImage?: () => void;
}

export const AnimePortrait: React.FC<AnimePortraitProps> = ({
  name,
  appearance = '',
  role = '',
  gender = '',
  mood = '',
  genre = '',
  voiceTone,
  portraitUrl,
  emotionKey = 'neutral',
  tension = 25,
  customImageUrl,
  size = 'md',
  affinity,
  relationshipTier,
  milestoneEvent = null,
  shakeTrigger,
  isPainting = false,
  allowLightbox = true,
  onAiPaint,
  onUploadImage,
  onClearImage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevRef = useRef<{ name: string; affinity: number; tier: string } | null>(null);
  const lastExternalKeyRef = useRef<number | null>(null);
  const [milestoneAlert, setMilestoneAlert] = useState<{
    milestone: number | null;
    tier: string;
    key: number;
  } | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [fallbackTier, setFallbackTier] = useState(0);

  useEffect(() => {
    setFallbackTier(0);
  }, [name, customImageUrl, portraitUrl, gender, role, appearance]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen]);

  useEffect(() => {
    if (milestoneEvent && milestoneEvent.key !== lastExternalKeyRef.current) {
      lastExternalKeyRef.current = milestoneEvent.key;
      setMilestoneAlert(milestoneEvent);
    }
  }, [milestoneEvent]);

  useEffect(() => {
    if (typeof affinity !== 'number') {
      prevRef.current = null;
      return;
    }

    const currentTier = relationshipTier || '';
    const prev = prevRef.current;

    if (!prev || prev.name !== name) {
      prevRef.current = { name, affinity, tier: currentTier };
      return;
    }

    if (affinity > prev.affinity) {
      const crossedMilestone =
        [...AFFINITY_MILESTONES].reverse().find((m) => prev.affinity < m && affinity >= m) ?? null;
      const tierChanged = Boolean(currentTier && prev.tier && currentTier !== prev.tier);

      if (crossedMilestone !== null || tierChanged) {
        setMilestoneAlert((existing) =>
          existing && existing.milestone === crossedMilestone && existing.tier === currentTier
            ? existing
            : {
                milestone: crossedMilestone,
                tier: currentTier,
                key: Date.now(),
              },
        );
      }
    }

    prevRef.current = { name, affinity, tier: currentTier };
  }, [name, affinity, relationshipTier]);

  useEffect(() => {
    if (!milestoneAlert) return;
    const timer = window.setTimeout(() => setMilestoneAlert(null), 3100);
    return () => window.clearTimeout(timer);
  }, [milestoneAlert]);

  const uid = useMemo(
    () =>
      `nl-${(name || 'c').replace(/[^a-zA-Z0-9]/g, '')}-${Math.abs(
        (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0),
      )}`,
    [name],
  );

  const curatedAnimeSrc = useMemo(
    () =>
      resolveCharacterAnimePortrait({
        name,
        gender,
        role,
        appearance,
        mood,
        genre,
        explicitUrl: portraitUrl,
      }),
    [name, gender, role, appearance, mood, genre, portraitUrl],
  );

  const cleanCustomUrl =
    customImageUrl && !customImageUrl.startsWith('data:image/svg+xml') ? customImageUrl : undefined;
  const archetypeFallback = useMemo(
    () =>
      resolveCharacterAnimePortrait({
        name: `archetype-${name}`,
        gender,
        role,
        appearance,
        genre,
      }),
    [name, gender, role, appearance, genre],
  );

  const effectiveSrc =
    fallbackTier === 0
      ? cleanCustomUrl || curatedAnimeSrc
      : fallbackTier === 1
        ? curatedAnimeSrc
        : archetypeFallback;

  const emotion = EMOTION_PROFILES[emotionKey] || EMOTION_PROFILES.neutral;
  const voiceProfile = voiceTone ? getVoiceToneProfile(voiceTone) : null;

  const sizeClass =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
        ? 'w-28 h-36 sm:w-32 sm:h-40 rounded-2xl'
        : 'w-16 h-20 rounded-xl';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const isBlush = emotionKey === 'blush';
  const isAngryOrAction = emotionKey === 'angry' || emotionKey === 'action';
  const isSmirk = emotionKey === 'smirk';
  const isShock = emotionKey === 'shock';
  const isSad = emotionKey === 'sad';

  const emotionMotionClass =
    shakeTrigger !== undefined && size === 'lg'
      ? isAngryOrAction || isShock
        ? 'animate-nl-emotion-shake'
        : isBlush || isSmirk
          ? 'animate-nl-emotion-pop'
          : ''
      : '';

  const canOpenLightbox = allowLightbox && size !== 'sm';

  const rimBackground = isBlush
    ? 'radial-gradient(circle at 50% 85%, rgba(244,63,94,0.34), transparent 62%)'
    : isAngryOrAction
      ? 'linear-gradient(155deg, rgba(239,68,68,0.28) 0%, transparent 45%, rgba(245,158,11,0.25) 100%)'
      : isShock
        ? 'radial-gradient(circle at 50% 35%, rgba(56,189,248,0.32), transparent 65%)'
        : isSad
          ? 'linear-gradient(180deg, rgba(30,58,138,0.25) 0%, rgba(15,23,42,0.42) 100%)'
          : `radial-gradient(circle at 80% 15%, ${emotion.accentHex}26, transparent 58%)`;

  const portraitFrameContent = (
    <>
      <img
        src={effectiveSrc}
        alt={`Anime portrait of ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setFallbackTier((prev) => Math.min(2, prev + 1))}
        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
      />
      {/* Dynamic anime mood rim lighting & bottom vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: rimBackground }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
      />
      {canOpenLightbox && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1.5 left-1.5 w-5 h-5 rounded-md bg-black/55 border border-white/15 text-slate-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Expand className="w-3 h-3" />
        </span>
      )}
      {isPainting && (
        <div className="absolute inset-0 z-10 bg-black/65 backdrop-blur-[1px] flex flex-col items-center justify-center gap-1">
          <Paintbrush className="w-4 h-4 text-[var(--nl-secondary)] animate-spin" />
          {size === 'lg' && <span className="text-[10px] font-mono text-white">กำลังวาด...</span>}
        </div>
      )}
    </>
  );

  const frameBoxClass = `${sizeClass} relative overflow-hidden border ${
    milestoneAlert
      ? 'border-rose-400/75'
      : tension >= 60
        ? 'border-white/25'
        : 'border-white/15'
  } bg-[#0e1320] shadow-xl transition-colors block p-0`;

  const frameBoxStyle = {
    boxShadow: milestoneAlert
      ? '0 0 22px rgba(244, 63, 94, 0.45)'
      : tension >= 60
        ? `0 0 20px ${emotion.accentHex}38`
        : '0 8px 22px rgba(0,0,0,0.52)',
  };

  return (
    <>
      <div
        key={shakeTrigger !== undefined ? `${uid}-${shakeTrigger}` : uid}
        className={`relative group shrink-0 ${emotionMotionClass}`}
      >
        {/* Affinity Milestone Toast (md / lg) */}
        {milestoneAlert && size !== 'sm' && (
          <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-30">
            <div
              key={milestoneAlert.key}
              role="status"
              aria-live="polite"
              className="animate-nl-milestone-toast inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#191124]/95 border border-rose-400/55 text-xs font-medium text-rose-100 shadow-xl whitespace-nowrap"
            >
              <Heart className="w-3 h-3 fill-rose-400 text-rose-300 shrink-0" />
              <span className="font-mono tabular-nums text-rose-200">
                {milestoneAlert.milestone !== null
                  ? `${milestoneAlert.milestone}%`
                  : `${affinity}%`}
              </span>
              {milestoneAlert.tier && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{milestoneAlert.tier}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Expanding Heart-Pulse Ring */}
        {milestoneAlert && (
          <span
            key={`ring-${milestoneAlert.key}`}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${
              size === 'lg' ? 'rounded-2xl' : 'rounded-xl'
            } border-2 border-rose-400/80 animate-nl-heart-ring z-10`}
          />
        )}

        {canOpenLightbox ? (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`ขยายดูภาพตัวละคร ${name}`}
            title={`คลิกเพื่อดูภาพอนิเมะขนาดเต็มของ ${name}`}
            className={`${frameBoxClass} cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-[var(--nl-secondary)]`}
            style={frameBoxStyle}
          >
            {portraitFrameContent}
          </button>
        ) : (
          <div className={frameBoxClass} style={frameBoxStyle}>
            {portraitFrameContent}
          </div>
        )}

        {/* Heart-Pulse Corner Indicator */}
        {milestoneAlert && (
          <span
            key={`heart-${milestoneAlert.key}`}
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 w-6 h-6 rounded-full bg-rose-500/95 border border-rose-200/70 shadow-lg flex items-center justify-center animate-nl-heart-beat"
          >
            <Heart className="w-3.5 h-3.5 fill-white text-white" />
          </span>
        )}

        {(onUploadImage || onAiPaint) && (
          <>
            {onUploadImage && (
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            )}
            <div className="absolute -bottom-1.5 -right-1.5 z-20 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
              {onAiPaint && (
                <button
                  type="button"
                  disabled={isPainting}
                  onClick={onAiPaint}
                  title="วาดภาพอนิเมะตัวละครด้วย AI"
                  aria-label={`วาดภาพอนิเมะตัวละคร ${name}`}
                  className="w-7 h-7 rounded-lg bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] border border-white/25 text-white flex items-center justify-center shadow-md cursor-pointer disabled:opacity-60"
                >
                  <Paintbrush className={`w-3.5 h-3.5 ${isPainting ? 'animate-spin' : ''}`} />
                </button>
              )}
              {onUploadImage && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="อัปโหลดรูปโปรไฟล์ตัวละคร"
                  aria-label={`อัปโหลดรูปโปรไฟล์ ${name}`}
                  className="w-7 h-7 rounded-lg bg-[#161b28] hover:bg-[var(--nl-accent)] border border-white/20 text-slate-200 hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                </button>
              )}
              {cleanCustomUrl && onClearImage && (
                <button
                  type="button"
                  onClick={onClearImage}
                  title="กลับไปใช้ภาพอนิเมะหลัก"
                  aria-label={`รีเซ็ตภาพตัวละคร ${name}`}
                  className="w-7 h-7 rounded-lg bg-[#161b28] hover:bg-rose-600 border border-white/20 text-slate-200 hover:text-white flex items-center justify-center shadow-md cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* High-Resolution Portrait Lightbox Modal (portaled above stage stacking contexts) */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`ภาพตัวละคร ${name}`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[120] bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[var(--nl-surface)] border border-white/15 overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-square bg-[#090d16]">
                <img
                  src={effectiveSrc}
                  alt={`Full anime portrait of ${name}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: rimBackground }}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="ปิดหน้าต่างดูภาพตัวละคร"
                  className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-black/70 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">{name}</h3>
                    <div className="text-xs text-slate-300 mt-0.5">
                      {role || 'ตัวละครในเรื่อง'}
                      {gender ? ` · ${gender}` : ''}
                      {mood ? ` · ${mood}` : ''}
                    </div>
                  </div>
                  {voiceProfile && (
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--nl-secondary)] shrink-0">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{voiceProfile.shortLabel}</span>
                    </span>
                  )}
                </div>

                {appearance && (
                  <p className="text-xs text-slate-400 leading-relaxed">{appearance}</p>
                )}

                {(onAiPaint || onUploadImage || (cleanCustomUrl && onClearImage)) && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                    {onAiPaint && (
                      <button
                        type="button"
                        disabled={isPainting}
                        onClick={onAiPaint}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--nl-accent)] hover:bg-[var(--nl-accent-hover)] text-xs font-medium text-white disabled:opacity-50"
                      >
                        <Paintbrush className={`w-3.5 h-3.5 ${isPainting ? 'animate-spin' : ''}`} />
                        <span>{isPainting ? 'กำลังวาด...' : 'วาดภาพใหม่'}</span>
                      </button>
                    )}
                    {onUploadImage && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>อัปโหลดรูป</span>
                      </button>
                    )}
                    {cleanCustomUrl && onClearImage && (
                      <button
                        type="button"
                        onClick={onClearImage}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-xs text-rose-200"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>ใช้ภาพหลัก</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
