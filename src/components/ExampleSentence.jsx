import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../utils/speech';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders an example sentence with:
 * - Highlighted keywords (tap/click any keyword to pronounce it!)
 * - Optional masking of the target word during active quiz questions
 * - Full-sentence click-to-pronounce button (mobile touch-friendly)
 */
export default function ExampleSentence({
  item,
  maskTargetWord = false,
  showTranslation = true,
  voiceSettings
}) {
  const sentence = item.example || '';
  const target = item.word || '';
  const allKeywords = Array.from(
    new Set([target, ...(item.keywords || [])].filter((k) => k && k.trim().length > 1))
  ).sort((a, b) => b.length - a.length);

  let parts = [{ text: sentence, type: 'plain' }];

  if (allKeywords.length > 0 && sentence) {
    const pattern = new RegExp(`(${allKeywords.map(escapeRegex).join('|')})`, 'gi');
    const split = sentence.split(pattern);
    parts = split
      .filter((p) => p !== '')
      .map((chunk) => {
        const lower = chunk.toLowerCase();
        const isTarget = lower === target.toLowerCase();
        const isKeyword = allKeywords.some((k) => k.toLowerCase() === lower);
        if (isTarget && maskTargetWord) {
          return { text: '________', type: 'masked', original: chunk };
        }
        if (isKeyword) {
          return { text: chunk, type: 'keyword', isTarget };
        }
        return { text: chunk, type: 'plain' };
      });
  }

  const spokenSentence = maskTargetWord
    ? sentence.replace(new RegExp(escapeRegex(target), 'gi'), 'blank')
    : sentence;

  return (
    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/75 p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
          Câu ví dụ • Chạm từ vàng để nghe
        </span>
        <button
          type="button"
          onClick={() => speakText(spokenSentence, voiceSettings)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95 cursor-pointer"
          title="Nghe phát âm cả câu ví dụ"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Đọc câu
        </button>
      </div>

      <p className="text-[15px] sm:text-base leading-relaxed text-slate-800">
        {parts.map((part, i) => {
          if (part.type === 'masked') {
            return (
              <span
                key={i}
                className="mx-1 inline-block rounded-md border-b-2 border-indigo-500 bg-indigo-100 px-2.5 py-0.5 font-mono text-sm font-bold text-indigo-700"
              >
                ________
              </span>
            );
          }
          if (part.type === 'keyword') {
            return (
              <button
                key={i}
                type="button"
                onClick={() => speakText(part.text, voiceSettings)}
                className="keyword-highlight mx-0.5 inline"
                title={`Bấm để phát âm: ${part.text}`}
              >
                {part.text}
              </button>
            );
          }
          return <React.Fragment key={i}>{part.text}</React.Fragment>;
        })}
      </p>

      {showTranslation && item.exampleVi && (
        <p className="mt-2 border-t border-amber-200/60 pt-2 text-[13px] sm:text-sm italic leading-relaxed text-slate-600">
          {item.exampleVi}
        </p>
      )}
    </div>
  );
}
