import React from 'react';
import { Volume2 } from 'lucide-react';
import { speakText } from '../utils/speech';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders an example sentence with:
 * - Highlighted keywords (clicking a keyword pronounces it!)
 * - Optional masking of the target word during active quiz questions
 * - Full-sentence click-to-pronounce button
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
          return { text: '__________', type: 'masked', original: chunk };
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
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Câu ví dụ (Bấm vào từ khóa màu vàng để nghe phát âm)
          </div>
          <p className="text-base leading-relaxed text-slate-800">
            {parts.map((part, i) => {
              if (part.type === 'masked') {
                return (
                  <span
                    key={i}
                    className="mx-1 inline-block rounded-md border-b-2 border-indigo-500 bg-indigo-100 px-3 py-0.5 font-mono font-bold text-indigo-700"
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
            <p className="text-sm italic text-slate-600">{item.exampleVi}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => speakText(spokenSentence, voiceSettings)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-95 cursor-pointer"
          title="Nghe phát âm cả câu ví dụ"
        >
          <Volume2 className="h-4 w-4" />
          Đọc câu
        </button>
      </div>
    </div>
  );
}
