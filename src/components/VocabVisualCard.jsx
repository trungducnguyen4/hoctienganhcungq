import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Check, Volume2, Maximize2, X } from 'lucide-react';
import { UNIT_METADATA } from '../data/vocabulary';
import { speakText } from '../utils/speech';

export default function VocabVisualCard({
  item,
  imageUrl,
  hideWord = false,
  compact = false,
  voiceSettings
}) {
  const [imgError, setImgError] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const resolvedImage = imageUrl || item.imageUrl || null;

  useEffect(() => {
    setImgError(false);
  }, [resolvedImage, item.id]);

  const unitMeta = UNIT_METADATA[item.unit] || {
    color: 'from-indigo-600 to-blue-600',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  };

  const hasValidImage = Boolean(resolvedImage) && !imgError;

  const visibleKeywords = (item.keywords || []).filter((kw) => {
    if (!kw) return false;
    if (hideWord && kw.toLowerCase().trim() === item.word.toLowerCase().trim()) return false;
    return true;
  });

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm">
        {hasValidImage ? (
          <div
            className={`relative w-full overflow-hidden bg-slate-900/5 ${
              compact ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[16/9]'
            }`}
          >
            <img
              src={resolvedImage}
              alt={hideWord ? 'Hình minh họa câu hỏi' : item.word}
              loading="lazy"
              onError={() => setImgError(true)}
              onClick={() => setZoomOpen(true)}
              className="h-full w-full object-cover transition duration-300 hover:scale-[1.02] cursor-zoom-in"
            />

            {/* Top badges */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-3 py-2.5">
              <span className="rounded-full bg-slate-950/65 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                {item.unit} • {item.partOfSpeech}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomOpen(true);
                }}
                className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur-sm transition hover:bg-slate-950/80 active:scale-95 cursor-pointer"
                title="Phóng to hình ảnh"
                aria-label="Phóng to hình ảnh"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Bottom keyword pills overlay */}
            {visibleKeywords.length > 0 && (
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-1.5 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-2.5 pt-7">
                {visibleKeywords.map((kw, idx) => (
                  <button
                    key={`${kw}-${idx}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakText(kw, voiceSettings);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur-sm transition hover:bg-amber-200 active:scale-95 cursor-pointer"
                    title={`Bấm để phát âm: ${kw}`}
                  >
                    <Volume2 className="h-3 w-3 text-indigo-600" />
                    {kw}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div
            className={`relative flex w-full flex-col justify-between bg-gradient-to-br ${unitMeta.color} p-4 sm:p-5 text-white ${
              compact ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[16/9]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                {item.unit} • {item.partOfSpeech}
              </span>
            </div>

            <div className="my-auto flex flex-col items-center text-center">
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <ImageIcon className="h-5 w-5 text-white" />
              </div>
              {!hideWord ? (
                <button
                  type="button"
                  onClick={() => speakText(item.word, voiceSettings)}
                  className="group inline-flex items-center gap-2 text-xl sm:text-2xl font-extrabold tracking-tight text-white hover:underline cursor-pointer"
                >
                  <span>{item.word}</span>
                  <Volume2 className="h-5 w-5 opacity-85" />
                </button>
              ) : (
                <div className="text-sm sm:text-base font-semibold text-white/95">
                  Hình minh họa ngữ cảnh ({item.partOfSpeech})
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {visibleKeywords.map((kw, idx) => (
                <button
                  key={`${kw}-${idx}`}
                  type="button"
                  onClick={() => speakText(kw, voiceSettings)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-black/40 transition cursor-pointer"
                >
                  <Check className="h-3 w-3 text-amber-300" />
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Image Lightbox */}
      {zoomOpen && hasValidImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            className="max-h-[85vh] max-w-4xl overflow-hidden rounded-2xl bg-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={resolvedImage}
              alt={hideWord ? 'Hình minh họa' : item.word}
              className="max-h-[75vh] w-full object-contain"
            />
            {!hideWord && (
              <div className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-3 text-white">
                <div>
                  <div className="text-base font-extrabold">{item.word}</div>
                  <div className="text-xs text-slate-300">{item.meaning}</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(item.word, voiceSettings)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  Phát âm
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
