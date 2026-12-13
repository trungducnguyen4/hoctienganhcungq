import React, { useState, useMemo } from 'react';
import {
  Search,
  Volume2,
  LayoutGrid,
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  X
} from 'lucide-react';
import { speakText } from '../utils/speech';
import VocabVisualCard from './VocabVisualCard';
import ExampleSentence from './ExampleSentence';

export default function StudyView({ vocabulary, imageManifest, voiceSettings }) {
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'flashcard'
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const units = useMemo(
    () => Array.from(new Set(vocabulary.map((v) => v.unit))),
    [vocabulary]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocabulary.filter((item) => {
      if (selectedUnit !== 'ALL' && item.unit !== selectedUnit) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        (item.example || '').toLowerCase().includes(q) ||
        (item.exampleVi || '').toLowerCase().includes(q) ||
        (item.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [vocabulary, selectedUnit, query]);

  const safeCardIndex = filtered.length > 0 ? Math.min(cardIndex, filtered.length - 1) : 0;
  const activeCard = filtered[safeCardIndex];

  const handleSelectUnit = (unit) => {
    setSelectedUnit(unit);
    setCardIndex(0);
    setFlipped(false);
  };

  const goCard = (delta) => {
    if (filtered.length === 0) return;
    const next = (safeCardIndex + delta + filtered.length) % filtered.length;
    setCardIndex(next);
    setFlipped(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* Search + View Mode Bar */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Tìm từ tiếng Anh, nghĩa, ví dụ..."
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-9 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Xem dạng danh sách"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Danh sách</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('flashcard');
                setFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                viewMode === 'flashcard'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Học bằng thẻ lật Flashcard"
            >
              <Layers className="h-4 w-4" />
              <span className="hidden sm:inline">Flashcard</span>
            </button>
          </div>
        </div>

        {/* Horizontal Swipeable Unit Pills on Mobile */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => handleSelectUnit('ALL')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              selectedUnit === 'ALL'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả ({vocabulary.length})
          </button>
          {units.map((u) => {
            const count = vocabulary.filter((v) => v.unit === u).length;
            return (
              <button
                key={u}
                type="button"
                onClick={() => handleSelectUnit(u)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  selectedUnit === u
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {u} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* FLASHCARD MODE (Awesome on mobile!) */}
      {viewMode === 'flashcard' ? (
        activeCard ? (
          <div className="mx-auto max-w-xl space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
              <span>
                Thẻ {safeCardIndex + 1} / {filtered.length}
              </span>
              <span>Chạm thẻ để lật xem nghĩa & ví dụ</span>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              className="cursor-pointer rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-md transition active:scale-[0.99] space-y-4"
            >
              <VocabVisualCard
                item={activeCard}
                imageUrl={imageManifest[activeCard.id] || activeCard.imageUrl}
                voiceSettings={voiceSettings}
              />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">{activeCard.word}</div>
                  <div className="text-xs font-semibold text-slate-500">
                    {activeCard.unit} • {activeCard.partOfSpeech}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(activeCard.word, voiceSettings);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-95 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  Phát âm
                </button>
              </div>

              {flipped ? (
                <div className="space-y-3 border-t border-slate-100 pt-3.5">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Nghĩa tiếng Việt
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold text-indigo-700">
                      {activeCard.meaning}
                    </div>
                    {activeCard.note && (
                      <div className="mt-1 text-xs text-slate-500">Ghi chú: {activeCard.note}</div>
                    )}
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>
                    <ExampleSentence item={activeCard} voiceSettings={voiceSettings} />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/50 py-4 text-xs font-bold text-indigo-700">
                  <RotateCw className="h-4 w-4" />
                  Chạm để lật xem nghĩa & câu ví dụ
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => goCard(-1)}
                className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 active:scale-[0.98] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
                Thẻ trước
              </button>
              <button
                type="button"
                onClick={() => goCard(1)}
                className="min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.98] cursor-pointer"
              >
                Thẻ tiếp
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Không tìm thấy từ vựng nào khớp với "{query}".
          </div>
        )
      ) : (
        /* GRID LIST MODE */
        <>
          <div className="text-xs font-semibold text-slate-500 px-1">
            Hiển thị {filtered.length} / {vocabulary.length} từ vựng (chạm ảnh để phóng to, chạm từ để phát âm)
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-sm transition hover:shadow-md"
              >
                <VocabVisualCard
                  item={item}
                  imageUrl={imageManifest[item.id] || item.imageUrl}
                  compact
                  voiceSettings={voiceSettings}
                />

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(item.word, voiceSettings)}
                        className="text-base sm:text-lg font-extrabold text-slate-900 hover:text-indigo-600 cursor-pointer text-left"
                      >
                        {item.word}
                      </button>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.partOfSpeech}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-indigo-700">{item.meaning}</p>
                    {item.note && (
                      <p className="mt-1 text-xs text-slate-500">Ghi chú: {item.note}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => speakText(item.word, voiceSettings)}
                    className="shrink-0 min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 active:scale-95 cursor-pointer"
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
        </>
      )}
    </div>
  );
}
