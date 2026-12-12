import React, { useState, useMemo } from 'react';
import { Search, Volume2, Image as ImageIcon } from 'lucide-react';
import { speakText } from '../utils/speech';
import VocabVisualCard from './VocabVisualCard';
import ExampleSentence from './ExampleSentence';

export default function StudyView({
  vocabulary,
  imageManifest,
  voiceSettings,
  onGenerateImage,
  generatingId,
  generationProgress
}) {
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [query, setQuery] = useState('');
  const [onlyMissingImages, setOnlyMissingImages] = useState(false);

  const units = useMemo(
    () => Array.from(new Set(vocabulary.map((v) => v.unit))),
    [vocabulary]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocabulary.filter((item) => {
      if (selectedUnit !== 'ALL' && item.unit !== selectedUnit) return false;
      if (onlyMissingImages && imageManifest[item.id]) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.example || '').toLowerCase().includes(q) ||
        (item.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [vocabulary, selectedUnit, query, onlyMissingImages, imageManifest]);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc keyword..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">Tất cả Unit ({vocabulary.length})</option>
            {units.map((u) => (
              <option key={u} value={u}>
                {u} ({vocabulary.filter((v) => v.unit === u).length})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyMissingImages((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
              onlyMissingImages
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Chưa có ảnh Gemini
          </button>
        </div>
      </div>

      <div className="text-xs font-semibold text-slate-500">
        Đang hiển thị {filtered.length} / {vocabulary.length} từ vựng (bấm vào từ hoặc từ khóa màu vàng để nghe phát âm)
      </div>

      {/* Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
          >
            <VocabVisualCard
              item={item}
              imageUrl={imageManifest[item.id]}
              onGenerateImage={onGenerateImage}
              generating={generatingId === item.id}
              generationProgress={generatingId === item.id ? generationProgress : null}
              voiceSettings={voiceSettings}
            />

            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(item.word, voiceSettings)}
                    className="text-lg font-extrabold text-slate-900 hover:text-indigo-600 cursor-pointer text-left"
                  >
                    {item.word}
                  </button>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {item.partOfSpeech}
                  </span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-indigo-700">
                  {item.meaning}
                </p>
                {item.note && (
                  <p className="mt-1 text-xs text-slate-500">Ghi chú: {item.note}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => speakText(item.word, voiceSettings)}
                className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                title="Phát âm"
              >
                <Volume2 className="h-4 w-4" />
                Đọc
              </button>
            </div>

            <ExampleSentence item={item} voiceSettings={voiceSettings} />
          </div>
        ))}
      </div>
    </div>
  );
}
