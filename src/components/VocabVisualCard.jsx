import React, { useState } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Loader2,
  Check,
  Volume2,
  ExternalLink,
  Copy
} from 'lucide-react';
import { UNIT_METADATA } from '../data/vocabulary';
import { PUBLIC_APP_URL } from '../utils/n8nSync';
import { speakText } from '../utils/speech';

export default function VocabVisualCard({
  item,
  imageUrl,
  hideWord = false,
  onGenerateImage,
  generating = false,
  generationProgress = null,
  voiceSettings
}) {
  const [imgError, setImgError] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const unitMeta = UNIT_METADATA[item.unit] || {
    color: 'from-indigo-600 to-blue-600',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200'
  };

  const hasValidImage = Boolean(imageUrl) && !imgError;
  const publicImageUrl = `${PUBLIC_APP_URL}/images/${item.id}.png`;

  const step = generationProgress?.step || 1;
  const totalSteps = generationProgress?.totalSteps || 5;
  const progressPct = Math.min(100, Math.round((step / totalSteps) * 100));

  const handleCopyPublicUrl = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(publicImageUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {hasValidImage ? (
        <div>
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

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-bold text-slate-700 shrink-0">Public URL:</span>
              <a
                href={publicImageUrl}
                target="_blank"
                rel="noreferrer"
                className="truncate font-mono text-indigo-600 hover:underline"
              >
                {publicImageUrl}
              </a>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleCopyPublicUrl}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                title="Copy Public URL"
              >
                {copiedUrl ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Đã copy
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
              <a
                href={publicImageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                title="Mở ảnh ở tab mới"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/30 disabled:opacity-80 cursor-pointer"
                title="Tạo hình ảnh minh họa theo câu ví dụ bằng Gemini Browser"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Bước {step}/{totalSteps}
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

          {generating ? (
            <div className="my-auto mx-auto w-full max-w-md rounded-2xl bg-slate-950/45 p-4 text-left backdrop-blur-md border border-white/20">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-amber-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Bước {step}/{totalSteps}: {generationProgress?.label || 'Đang kết nối Gemini Browser...'}
                </span>
                {generationProgress?.elapsedSec > 0 && (
                  <span className="font-mono text-white/80">{generationProgress.elapsedSec}s</span>
                )}
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {generationProgress?.detail && (
                <p className="mt-2 text-[11px] leading-relaxed text-white/85 line-clamp-2">
                  {generationProgress.detail}
                </p>
              )}

              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px]">
                {['1. Mở Gemini', '2. Gửi câu ví dụ', '3. AI vẽ ảnh', '4. Lưu ảnh', '5. Public URL'].map(
                  (lbl, i) => {
                    const idx = i + 1;
                    const done = step > idx;
                    const active = step === idx;
                    return (
                      <span
                        key={lbl}
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          done
                            ? 'bg-emerald-500/80 text-white'
                            : active
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {lbl}
                      </span>
                    );
                  }
                )}
              </div>
            </div>
          ) : (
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
          )}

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
