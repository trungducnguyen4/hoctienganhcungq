import React, { useState, useEffect } from 'react';
import {
  FileText,
  Mail,
  Volume2,
  Copy,
  Check,
  PlusCircle,
  CheckCircle2,
  Circle,
  BookOpen,
  ExternalLink,
  PenTool,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { WRITING_TOPICS, WRITING_CHECKLIST, STUDOCU_LINK } from '../data/writingData';
import { speakText } from '../utils/speech';

const DRAFT_STORAGE_PREFIX = 'hoctienganhcungq_writing_draft_';

function highlightPlaceholders(text) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith('[') && part.endsWith(']')) {
      return (
        <span
          key={idx}
          className="rounded bg-[#FFF1EA] px-1.5 py-0.5 font-bold text-[#C24B16] border border-[#F26F33]/30"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function WritingView({ voiceSettings }) {
  const [topicId, setTopicId] = useState('report');
  const [copiedText, setCopiedText] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});
  const [draft, setDraft] = useState(() => {
    try {
      return localStorage.getItem(`${DRAFT_STORAGE_PREFIX}report`) || '';
    } catch {
      return '';
    }
  });

  const topic = WRITING_TOPICS[topicId];

  useEffect(() => {
    try {
      setDraft(localStorage.getItem(`${DRAFT_STORAGE_PREFIX}${topicId}`) || '');
    } catch {
      setDraft('');
    }
    setShowSample(false);
  }, [topicId]);

  useEffect(() => {
    try {
      localStorage.setItem(`${DRAFT_STORAGE_PREFIX}${topicId}`, draft);
    } catch {
      // ignore
    }
  }, [draft, topicId]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(''), 1600);
  };

  const handleInsertTemplate = (tpl) => {
    setDraft((prev) => (prev.trim() ? `${prev.trim()}\n\n${tpl}` : tpl));
  };

  const toggleCheck = (id) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const wordCount = draft.trim() ? draft.trim().split(/\s+/).filter(Boolean).length : 0;
  const paraCount = draft.trim() ? draft.trim().split(/\n\s*\n/).filter(Boolean).length : 0;
  const passedRules = topic.autoCheckRules.filter((r) => r.test(draft)).length;

  return (
    <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#004952] via-[#005F69] to-[#007B88] p-5 sm:p-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#F26F33]/25 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F26F33] px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
              <PenTool className="h-3.5 w-3.5" />
              UEH COB2 Writing • Chiếm 2 điểm thi
            </span>
            <h1 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight">
              Ôn Tập Viết Tiếng Anh Chuyên Ngành
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-teal-50/90 leading-relaxed max-w-2xl">
              Nắm chắc khung sườn 2 dạng bài trọng tâm: <strong>Business Report</strong> &{' '}
              <strong>Letter of Complaint</strong>, luyện viết trực tiếp và tự chấm checklist 2 điểm.
            </p>
          </div>
          <a
            href={STUDOCU_LINK}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white border border-white/20 backdrop-blur-sm transition hover:bg-white/25 shrink-0"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Tài liệu Studocu UEH
          </a>
        </div>
      </div>

      {/* Topic Switcher (2 Big Mobile-Friendly Cards) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {[
          { id: 'report', label: '1. Business Report', sub: 'Báo cáo kinh doanh', icon: FileText },
          { id: 'complaint', label: '2. Letter of Complaint', sub: 'Thư khiếu nại', icon: Mail }
        ].map((t) => {
          const Icon = t.icon;
          const active = topicId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopicId(t.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 sm:p-4 text-left transition active:scale-[0.98] cursor-pointer ${
                active
                  ? 'border-[#005F69] bg-[#005F69] text-white shadow-md'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-[#005F69]/40'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active ? 'bg-white/15 text-[#F26F33]' : 'bg-[#E6F4F5] text-[#005F69]'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs sm:text-sm font-extrabold">{t.label}</div>
                <div className={`truncate text-[11px] ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                  {t.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 1. Structure & Core Sentence Templates */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#FFF1EA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C24B16]">
              {topic.badge}
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#005F69]">
              Khung sườn & Mẫu câu cốt lõi — {topic.title}
            </h2>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">{topic.description}</p>
        </div>

        <div className="space-y-3">
          {topic.sections.map((sec) => (
            <div
              key={sec.name}
              className="rounded-2xl border border-[#005F69]/15 bg-[#F5F9FA] p-3.5 sm:p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-1">
                <h3 className="text-sm font-extrabold text-[#005F69]">{sec.name}</h3>
                <span className="text-xs font-medium text-slate-500">{sec.vi}</span>
              </div>

              <div className="space-y-2">
                {sec.templates.map((tpl, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200/90 bg-white p-3 space-y-2.5"
                  >
                    <p className="text-[13px] sm:text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                      {highlightPlaceholders(tpl)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(tpl.replace(/\[[^\]]+\]/g, 'something'), voiceSettings)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E6F4F5] px-2.5 py-1.5 text-[11px] font-bold text-[#005F69] hover:bg-[#d1ecee] active:scale-95 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Nghe mẫu
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertTemplate(tpl)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#FFF1EA] px-2.5 py-1.5 text-[11px] font-bold text-[#C24B16] hover:bg-[#fed7aa] active:scale-95 cursor-pointer"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        Chèn vào bài nháp
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(tpl)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        {copiedText === tpl ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Đã copy
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Sample Exam Question & Full Band 2.0/2.0 Model Essay */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-3">
        <button
          type="button"
          onClick={() => setShowSample((s) => !s)}
          className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#F26F33]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                Đề thi thử & Bài mẫu hoàn chỉnh (2.0/2.0 điểm)
              </h2>
              <p className="text-xs text-slate-500">
                Bấm để xem đề bài mẫu và cách triển khai chuẩn UEH COB2
              </p>
            </div>
          </div>
          {showSample ? (
            <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showSample && (
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="rounded-xl bg-[#E6F4F5]/70 border border-[#005F69]/20 p-3.5 text-xs sm:text-sm text-[#004952]">
              <div className="font-extrabold mb-1">Đề bài luyện tập:</div>
              <p className="leading-relaxed">{topic.samplePrompt}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#005F69]">
                  Bài mẫu tham khảo
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(topic.sampleAnswer, voiceSettings)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#005F69] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#004952] cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Đọc bài mẫu
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(topic.sampleAnswer)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {copiedText === topic.sampleAnswer ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Đã copy
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[13px] sm:text-sm leading-relaxed text-slate-800">
                {topic.sampleAnswer}
              </pre>
            </div>
          </div>
        )}
      </section>

      {/* 3. Interactive Practice Editor + Auto-Checker */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900">
              <Sparkles className="h-5 w-5 text-[#F26F33]" />
              Khung luyện viết & Tự chấm điểm ({topic.title})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm "Chèn vào bài nháp" ở các mẫu câu phía trên hoặc tự gõ bài làm của bạn (tự lưu nháp).
            </p>
          </div>
          {draft && (
            <button
              type="button"
              onClick={() => setDraft('')}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa nháp
            </button>
          )}
        </div>

        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={9}
          placeholder={
            topicId === 'report'
              ? 'Bắt đầu viết Business Report của bạn tại đây (khuyên 120–160 từ, chia 3–4 đoạn rõ ràng)...'
              : 'Bắt đầu viết Letter of Complaint tại đây (Dear Sir or Madam, ... Yours faithfully,)...'
          }
          className="w-full rounded-2xl border border-slate-300 bg-slate-50/50 p-3.5 sm:p-4 text-sm leading-relaxed text-slate-900 focus:border-[#005F69] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#005F69]/20"
        />

        {/* Stats + Live Auto-Check */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F5F9FA] border border-slate-200 px-3.5 py-2.5 text-xs font-bold">
          <div className="flex flex-wrap items-center gap-3">
            <span className={wordCount >= 110 && wordCount <= 200 ? 'text-emerald-700' : 'text-slate-700'}>
              Số từ: {wordCount} <span className="font-normal text-slate-500">(mục tiêu 120–160)</span>
            </span>
            <span className="text-slate-600">Số đoạn: {paraCount}</span>
          </div>
          <span className="rounded-full bg-[#005F69] px-3 py-1 text-white">
            Đạt {passedRules}/{topic.autoCheckRules.length} tiêu chí
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {topic.autoCheckRules.map((rule) => {
            const ok = draft.trim().length > 0 && rule.test(draft);
            return (
              <div
                key={rule.id}
                className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs font-medium ${
                  ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                )}
                <span>{rule.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Final Pre-Submit Checklist */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-3">
        <h2 className="text-base font-extrabold text-[#005F69]">
          3. Checklist bắt buộc trước khi nộp bài thi
        </h2>
        <div className="space-y-2">
          {WRITING_CHECKLIST.map((item) => {
            const done = Boolean(checkedItems[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition cursor-pointer ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-slate-300 mt-0.5" />
                )}
                <div>
                  <div className={`text-sm font-bold ${done ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
