import React, { useState } from 'react';
import { Sparkles, Image as ImageIcon, Loader2, Check, Volume2 } from 'lucide-react';
import { UNIT_METADATA } from '../data/vocabulary';
import { speakText } from '../utils/speech';

export default function VocabVisualCard({
  item,
  imageUrl,
  hideWord = false,
  onGenerateImage,
  generating = false,
  voiceSettings
}) {
  const [imgError, setImgError] = useState(false);
  const unitMeta = UNIT_METADATA[item.unit] || {
    color: 'from-indigo-600 to-blue-600',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  };

  const hasValidImage = Boolean(imageUrl) && !imgError;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {hasValidImage ? (
        <div className="relative aspect-[16/9] w-full bg-slate-100">
          <img
            src={imageUrl}
            alt={hideWord ? 'Hình minh họa câu hỏi' : item.word}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span className="rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {item.unit}
            </span>
            <span className="rounded-full bg-emerald-600/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Gemini Image
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`relative flex aspect-[16/9] w-full flex-col justify-between bg-gradient-to-br ${unitMeta.color} p-5 text-white`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {item.unit} • {item.partOfSpeech}
            </span>
            {onGenerateImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onGenerateImage(item);
                }}
                disabled={generating}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/30 disabled:opacity-60 cursor-pointer"
                title="Tạo hình ảnh minh họa bằng Gemini Browser"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Tạo ảnh Gemini
                  </>
                )}
              </button>
            )}
          </div>

          <div className="my-auto flex flex-col items-center text-center">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <ImageIcon className="h-6 w-6 text-white" />
            </div>
            {!hideWord ? (
              <button
                type="button"
                onClick={() => speakText(item.word, voiceSettings)}
                className="group inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight text-white hover:underline cursor-pointer"
                title="Bấm để phát âm"
              >
                <span>{item.word}</span>
                <Volume2 className="h-5 w-5 opacity-80 group-hover:scale-110 transition" />
              </button>
            ) : (
              <div className="text-base font-semibold text-white/95">
                Hình minh họa ngữ cảnh ({item.partOfSpeech})
              </div>
            )}
            <p className="mt-1.5 max-w-md text-xs text-white/85 line-clamp-2">
              {hideWord
                ? 'Gợi ý: xem các từ khóa liên quan bên dưới để chọn đáp án đúng'
                : `Minh họa theo câu ví dụ: "${item.example}"`}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {(item.keywords || []).map((kw, idx) => {
              const isHiddenKeyword =
                hideWord && kw.toLowerCase().trim() === item.word.toLowerCase().trim();
              if (isHiddenKeyword) return null;
              return (
                <button
                  key={`${kw}-${idx}`}
                  type="button"
                  onClick={() => speakText(kw, voiceSettings)}
                  className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-medium text-white/95 hover:bg-black/35 transition cursor-pointer"
                  title={`Bấm để phát âm từ khóa: ${kw}`}
                >
                  <Check className="h-3 w-3 text-amber-300" />
                  {kw}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
