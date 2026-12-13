import React, { useState, useMemo } from 'react';
import {
  Play,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Send,
  Headphones,
  BookOpen,
  PenTool,
  Sparkles,
  Loader2,
  X,
  Heart
} from 'lucide-react';
import { UNIT_METADATA } from '../data/vocabulary';
import { speakText } from '../utils/speech';
import { pushQuizResultToN8n } from '../utils/n8nSync';
import VocabVisualCard from './VocabVisualCard';
import ExampleSentence from './ExampleSentence';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MODES = [
  {
    id: 'mixed',
    label: 'Tổng hợp đa dạng',
    desc: 'Kết hợp trắc nghiệm, nghe phát âm & điền từ',
    icon: Sparkles
  },
  {
    id: 'en-vi',
    label: 'Anh → Việt (Hình & Ví dụ)',
    desc: 'Xem từ, hình minh họa, câu ví dụ & phát âm rồi chọn nghĩa',
    icon: BookOpen
  },
  {
    id: 'vi-en',
    label: 'Việt → Anh (Ngữ cảnh)',
    desc: 'Đọc nghĩa + hình minh họa + câu ví dụ khuyết từ để chọn từ đúng',
    icon: CheckCircle2
  },
  {
    id: 'listen',
    label: 'Nghe phát âm + Hình ảnh',
    desc: 'Nghe audio kết hợp hình ảnh minh họa để chọn nghĩa',
    icon: Headphones
  },
  {
    id: 'fill',
    label: 'Điền từ vào câu ví dụ',
    desc: 'Nhìn hình ảnh, nghĩa & từ khóa để gõ đúng từ tiếng Anh',
    icon: PenTool
  }
];

export default function QuizView({
  vocabulary,
  imageManifest,
  voiceSettings,
  n8nWebhookUrl
}) {
  const units = useMemo(
    () => Array.from(new Set(vocabulary.map((v) => v.unit))),
    [vocabulary]
  );

  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [questionCount, setQuestionCount] = useState(15);
  const [mode, setMode] = useState('mixed');
  const [studentName, setStudentName] = useState('');

  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [results, setResults] = useState([]);

  const [n8nStatus, setN8nStatus] = useState(null);
  const [sendingN8n, setSendingN8n] = useState(false);

  const pool = useMemo(() => {
    if (selectedUnit === 'ALL') return vocabulary;
    return vocabulary.filter((v) => v.unit === selectedUnit);
  }, [vocabulary, selectedUnit]);

  const startQuiz = (customItems = null) => {
    const sourcePool = Array.isArray(customItems) && customItems.length > 0 ? customItems : pool;
    if (sourcePool.length === 0) return;

    const count =
      customItems || questionCount === 'ALL'
        ? sourcePool.length
        : Math.min(questionCount, sourcePool.length);
    const chosen = shuffle(sourcePool).slice(0, count);
    const questionTypes = ['en-vi', 'vi-en', 'listen', 'fill'];

    const questions = chosen.map((item, idx) => {
      const qType = mode === 'mixed' ? questionTypes[idx % questionTypes.length] : mode;
      const distractors = shuffle(vocabulary.filter((v) => v.id !== item.id)).slice(0, 3);
      const options = shuffle([item, ...distractors]);
      return { item, qType, options };
    });

    setSession({
      questions,
      startedAt: new Date().toISOString(),
      unit: customItems ? 'ÔN CÂU SAI' : selectedUnit,
      mode
    });
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setTypedAnswer('');
    setIsSubmitted(false);
    setResults([]);
    setN8nStatus(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const first = questions[0];
    if (first && (first.qType === 'listen' || first.qType === 'en-vi')) {
      setTimeout(() => speakText(first.item.word, voiceSettings), 250);
    }
  };

  const currentQuestion = session?.questions?.[currentIndex];
  const isFinished = session && currentIndex >= session.questions.length;

  const handleSelectOption = (option) => {
    if (isSubmitted || !currentQuestion) return;
    const correct = option.id === currentQuestion.item.id;
    setSelectedAnswer(option.id);
    setIsSubmitted(true);
    setResults((prev) => [
      ...prev,
      {
        item: currentQuestion.item,
        qType: currentQuestion.qType,
        correct,
        userAnswer: currentQuestion.qType === 'vi-en' ? option.word : option.meaning
      }
    ]);
    speakText(currentQuestion.item.word, voiceSettings);
  };

  const handleSubmitFill = (e) => {
    e.preventDefault();
    if (isSubmitted || !currentQuestion) return;
    const normalizedUser = typedAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedTarget = currentQuestion.item.word.trim().toLowerCase().replace(/\s+/g, ' ');
    const correct = normalizedUser === normalizedTarget;
    setIsSubmitted(true);
    setResults((prev) => [
      ...prev,
      {
        item: currentQuestion.item,
        qType: currentQuestion.qType,
        correct,
        userAnswer: typedAnswer.trim() || '(Bỏ trống)'
      }
    ]);
    speakText(currentQuestion.item.word, voiceSettings);
  };

  const handleNext = () => {
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setSelectedAnswer(null);
    setTypedAnswer('');
    setIsSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const nextQ = session?.questions?.[nextIdx];
    if (nextQ && (nextQ.qType === 'listen' || nextQ.qType === 'en-vi')) {
      setTimeout(() => speakText(nextQ.item.word, voiceSettings), 200);
    }
  };

  const handleSendToN8n = async () => {
    if (!session) return;
    const correctCount = results.filter((r) => r.correct).length;
    const total = results.length;
    const scorePercent = total ? Math.round((correctCount / total) * 100) : 0;

    setSendingN8n(true);
    setN8nStatus(null);
    try {
      await pushQuizResultToN8n(n8nWebhookUrl, {
        studentName: studentName.trim() || 'Học viên',
        unit: session.unit,
        mode: session.mode,
        startedAt: session.startedAt,
        totalQuestions: total,
        correctAnswers: correctCount,
        scorePercent,
        wrongWords: results
          .filter((r) => !r.correct)
          .map((r) => ({
            unit: r.item.unit,
            word: r.item.word,
            meaning: r.item.meaning,
            userAnswer: r.userAnswer,
            example: r.item.example
          }))
      });
      setN8nStatus({
        type: 'success',
        message: 'Đã đẩy kết quả bài thi lên n8n thành công!'
      });
    } catch (err) {
      setN8nStatus({
        type: 'error',
        message: `Chưa gửi được lên n8n: ${err.message}`
      });
    } finally {
      setSendingN8n(false);
    }
  };

  // ================= SETUP SCREEN =================
  if (!session) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 sm:space-y-6">
        {/* Hero Banner — UEH Deep Teal & Coral Orange */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#004952] via-[#005F69] to-[#007B88] p-5 sm:p-7 text-white shadow-lg">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#F26F33]/25 blur-2xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm border border-white/15">
                <Sparkles className="h-3.5 w-3.5 text-[#F26F33]" />
                UEH • COB2 • {vocabulary.length} từ vựng có hình ảnh
              </span>
              <h1 className="mt-2.5 text-xl sm:text-3xl font-extrabold tracking-tight">
                Phòng Thi Tiếng Anh Chuyên Ngành
              </h1>
              <p className="mt-1 max-w-xl text-xs sm:text-sm text-teal-50/90 leading-relaxed">
                Mỗi câu hỏi kèm hình ảnh minh họa thực tế, câu ví dụ song ngữ nổi bật từ khóa (keyword) và chạm để phát âm chuẩn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startQuiz()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F26F33] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#DC5A1F] active:scale-[0.98] cursor-pointer shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              Bắt đầu làm bài ({questionCount === 'ALL' ? pool.length : Math.min(questionCount, pool.length)} câu)
            </button>
          </div>
        </div>

        {/* Sweet Mascot & Love Note Card */}
        <div className="flex items-center gap-3.5 sm:gap-4 rounded-2xl border border-[#F26F33]/30 bg-gradient-to-r from-[#FFF1EA] via-white to-[#E6F4F5]/70 p-3.5 sm:p-4 shadow-sm">
          <div className="relative shrink-0">
            <img
              src="/images/mascot.webp"
              alt="Mascot cổ vũ"
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover ring-2 ring-[#F26F33] shadow-sm"
            />
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#F26F33] text-white shadow">
              <Heart className="h-3.5 w-3.5 fill-current" />
            </span>
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 rounded-full bg-[#F26F33]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#C24B16]">
              Lời nhắn gửi em
            </div>
            <p className="mt-1 text-sm sm:text-base font-bold text-[#004952] leading-snug">
              "Emm iuuu học giỏi, anh sẽ cố tìm cách cho em học tiếng Anh tốt hơnn"
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          {/* Unit & Count */}
          <div className="space-y-4 sm:space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                1. Chọn phạm vi Unit
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setSelectedUnit('ALL')}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition active:scale-[0.98] cursor-pointer ${
                    selectedUnit === 'ALL'
                      ? 'border-[#005F69] bg-[#E6F4F5] text-[#005F69] ring-1 ring-[#005F69]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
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
                      onClick={() => setSelectedUnit(u)}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition active:scale-[0.98] cursor-pointer ${
                        selectedUnit === u
                          ? 'border-[#005F69] bg-[#E6F4F5] text-[#005F69] ring-1 ring-[#005F69]'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {u} ({count})
                    </button>
                  );
                })}
              </div>
              {selectedUnit !== 'ALL' && UNIT_METADATA[selectedUnit] && (
                <p className="mt-2 text-xs text-slate-500">
                  {UNIT_METADATA[selectedUnit].subtitle}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                2. Số lượng câu hỏi
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[10, 15, 25, 40, 'ALL'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] cursor-pointer ${
                      questionCount === num
                        ? 'border-[#005F69] bg-[#005F69] text-white shadow-sm'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {num === 'ALL' ? `Tất cả (${pool.length})` : `${num} câu`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                3. Tên học viên (tùy chọn, dùng khi lưu lên n8n)
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="VD: Trung Đức"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          </div>

          {/* Question Type */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              4. Chế độ kiểm tra
            </label>
            <div className="mt-2.5 space-y-2">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition active:scale-[0.99] cursor-pointer ${
                      active
                        ? 'border-[#005F69] bg-[#E6F4F5]/75 ring-1 ring-[#005F69]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? 'bg-[#005F69] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900">{m.label}</div>
                      <div className="text-xs text-slate-500 leading-snug">{m.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= RESULT SCREEN =================
  if (isFinished) {
    const correctCount = results.filter((r) => r.correct).length;
    const total = results.length;
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    const wrongList = results.filter((r) => !r.correct);

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="rounded-3xl border border-[#005F69]/15 bg-white p-6 sm:p-8 text-center shadow-sm">
          <div className="mx-auto relative inline-block">
            <img
              src="/images/mascot.webp"
              alt="Mascot chúc mừng"
              className="h-24 w-24 rounded-3xl object-cover ring-4 ring-[#F26F33]/40 shadow-md"
            />
            <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[#005F69] text-amber-300 shadow">
              <Trophy className="h-5 w-5" />
            </div>
          </div>
          <h2 className="mt-4 text-xl sm:text-2xl font-extrabold text-[#005F69]">
            Hoàn thành bài kiểm tra!
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Bạn trả lời đúng <strong className="text-emerald-600">{correctCount}/{total}</strong> câu ({pct}%)
          </p>
          <p className="mx-auto mt-2 max-w-md rounded-xl bg-[#FFF1EA] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#C24B16]">
            Emm iuuu học giỏi, anh sẽ cố tìm cách cho em học tiếng Anh tốt hơnn 🧡
          </p>

          <div className="mx-auto mt-4 h-3 max-w-md overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-2.5">
            {wrongList.length > 0 && (
              <button
                type="button"
                onClick={() => startQuiz(wrongList.map((r) => r.item))}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Thi lại {wrongList.length} câu sai
              </button>
            )}

            <button
              type="button"
              onClick={() => startQuiz()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#005F69] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004952] active:scale-[0.98] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Thi lại bộ mới
            </button>

            <button
              type="button"
              onClick={handleSendToN8n}
              disabled={sendingN8n}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60 active:scale-[0.98] cursor-pointer"
            >
              {sendingN8n ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Đẩy kết quả lên n8n
            </button>

            <button
              type="button"
              onClick={() => setSession(null)}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Chọn Unit khác
            </button>
          </div>

          {n8nStatus && (
            <div
              className={`mx-auto mt-4 max-w-lg rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium ${
                n8nStatus.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {n8nStatus.message}
            </div>
          )}
        </div>

        {wrongList.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              Ôn lại {wrongList.length} câu trả lời chưa đúng
            </h3>
            <div className="mt-4 space-y-4">
              {wrongList.map((r, i) => (
                <div
                  key={`${r.item.id}-${i}`}
                  className="rounded-2xl border border-rose-100 bg-rose-50/40 p-3.5 sm:p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(r.item.word, voiceSettings)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#005F69] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#004952] active:scale-95 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {r.item.word}
                      </button>
                      <span className="text-sm font-bold text-slate-800">{r.item.meaning}</span>
                    </div>
                    <span className="text-xs font-semibold text-rose-600">
                      Bạn chọn: {r.userAnswer}
                    </span>
                  </div>
                  <ExampleSentence item={r.item} voiceSettings={voiceSettings} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= ACTIVE QUESTION SCREEN =================
  const { item, qType, options } = currentQuestion;
  const imageUrl = imageManifest[item.id] || item.imageUrl;
  const progressPct = Math.round(
    ((currentIndex + (isSubmitted ? 1 : 0)) / session.questions.length) * 100
  );
  const correctSoFar = results.filter((r) => r.correct).length;
  const hideWordOnCard = !isSubmitted && (qType === 'vi-en' || qType === 'fill' || qType === 'listen');
  const maskExample = !isSubmitted && (qType === 'vi-en' || qType === 'fill');

  return (
    <div className={`mx-auto max-w-2xl space-y-3.5 sm:space-y-4 ${isSubmitted ? 'pb-20 md:pb-4' : ''}`}>
      {/* Compact Top Progress Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <span className="rounded-lg bg-[#005F69] px-2.5 py-1 text-white">
            {currentIndex + 1}/{session.questions.length}
          </span>
          <span className="rounded-lg bg-emerald-100 px-2 py-1 text-emerald-800">
            Đúng {correctSoFar}
          </span>
          <span className="hidden sm:inline rounded-lg bg-slate-200 px-2.5 py-1 text-slate-700">
            {qType === 'en-vi' && 'Anh → Việt'}
            {qType === 'vi-en' && 'Việt → Anh'}
            {qType === 'listen' && 'Nghe phát âm'}
            {qType === 'fill' && 'Điền từ ví dụ'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSession(null)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Thoát
        </button>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#005F69] to-[#F26F33] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-3.5 sm:p-6 shadow-sm">
        {/* Visual Illustration */}
        <VocabVisualCard
          item={item}
          imageUrl={imageUrl}
          hideWord={hideWordOnCard}
          voiceSettings={voiceSettings}
        />

        {/* Prompt Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5 sm:p-4 border border-slate-200/80">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {qType === 'en-vi' && 'Chọn nghĩa tiếng Việt đúng'}
              {qType === 'vi-en' && 'Chọn từ tiếng Anh tương ứng'}
              {qType === 'listen' && 'Nghe phát âm & xem ảnh, chọn nghĩa đúng'}
              {qType === 'fill' && 'Điền từ tiếng Anh vào chỗ trống'}
            </div>

            {qType === 'en-vi' && (
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {item.word}
                </span>
                <span className="rounded-md bg-[#E6F4F5] px-2 py-0.5 text-[11px] font-semibold text-[#005F69]">
                  {item.partOfSpeech}
                </span>
              </div>
            )}

            {(qType === 'vi-en' || qType === 'fill') && (
              <div className="mt-1 text-lg sm:text-xl font-extrabold text-[#005F69]">
                {item.meaning}
              </div>
            )}

            {qType === 'listen' && (
              <div className="mt-1 text-sm font-semibold text-slate-700">
                {isSubmitted ? (
                  <span className="text-xl font-extrabold text-slate-900">{item.word}</span>
                ) : (
                  'Chạm nút "Phát âm" để nghe từ vựng'
                )}
              </div>
            )}

            {item.note && (
              <div className="mt-1 text-xs text-slate-500">Gợi ý: {item.note}</div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakText(item.word, voiceSettings)}
              disabled={qType === 'vi-en' && !isSubmitted}
              className="flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#005F69] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#004952] active:scale-95 disabled:opacity-40 cursor-pointer"
              title="Phát âm từ vựng"
            >
              <Volume2 className="h-4 w-4" />
              Phát âm
            </button>
            <button
              type="button"
              onClick={() => speakText(item.word, { ...voiceSettings, rate: 0.7 })}
              disabled={qType === 'vi-en' && !isSubmitted}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-95 disabled:opacity-40 cursor-pointer"
              title="Đọc chậm 0.7x"
            >
              0.7x
            </button>
          </div>
        </div>

        {/* Example sentence with keyword highlights */}
        <ExampleSentence
          item={item}
          maskTargetWord={maskExample}
          showTranslation={isSubmitted}
          voiceSettings={voiceSettings}
        />

        {/* Answer Area */}
        {qType === 'fill' ? (
          <form onSubmit={handleSubmitFill} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                disabled={isSubmitted}
                placeholder="Gõ từ tiếng Anh tại đây..."
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                className="flex-1 min-h-[50px] rounded-xl border border-slate-300 px-4 py-3 text-base font-semibold focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
              />
              {!isSubmitted && (
                <button
                  type="submit"
                  className="min-h-[50px] rounded-xl bg-[#005F69] px-6 py-3 text-sm font-bold text-white hover:bg-[#004952] active:scale-[0.98] cursor-pointer"
                >
                  Kiểm tra
                </button>
              )}
            </div>
            {isSubmitted && (
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${
                  typedAnswer.trim().toLowerCase() === item.word.trim().toLowerCase()
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {typedAnswer.trim().toLowerCase() === item.word.trim().toLowerCase() ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    <span>Chính xác! Đáp án là "{item.word}".</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    <span>
                      Chưa đúng. Đáp án đúng là: <span className="underline">{item.word}</span>
                    </span>
                  </>
                )}
              </div>
            )}
          </form>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {options.map((opt, idx) => {
              const label = qType === 'vi-en' ? opt.word : opt.meaning;
              const isCorrectOpt = opt.id === item.id;
              const isSelected = selectedAnswer === opt.id;

              let btnClass =
                'border-slate-200 bg-white text-slate-800 hover:border-[#005F69] hover:bg-[#E6F4F5]/45 active:scale-[0.98]';
              if (isSubmitted) {
                if (isCorrectOpt) {
                  btnClass =
                    'border-emerald-500 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500';
                } else if (isSelected) {
                  btnClass = 'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
                } else {
                  btnClass = 'border-slate-200 bg-slate-50 text-slate-400 opacity-70';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(opt)}
                  disabled={isSubmitted}
                  className={`min-h-[54px] flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left text-sm font-semibold transition cursor-pointer ${btnClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="leading-snug">{label}</span>
                  </div>
                  {isSubmitted && isCorrectOpt && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                  {isSubmitted && isSelected && !isCorrectOpt && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Desktop Next Button */}
        {isSubmitted && (
          <div className="hidden md:flex justify-end pt-1">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-[#005F69] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#004952] active:scale-95 cursor-pointer"
            >
              {currentIndex + 1 === session.questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Next Bar (right above bottom nav) */}
      {isSubmitted && (
        <div className="fixed inset-x-0 bottom-[64px] z-30 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md shadow-[0_-4px_16px_rgba(15,23,42,0.08)] md:hidden">
          <button
            type="button"
            onClick={handleNext}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#005F69] px-6 py-3 text-sm font-extrabold text-white shadow-sm active:scale-[0.98] cursor-pointer"
          >
            {currentIndex + 1 === session.questions.length ? 'Xem kết quả bài thi' : 'Câu tiếp theo'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
