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
  Loader2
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
    desc: 'Nghe audio từ vựng kết hợp hình ảnh minh họa để chọn nghĩa',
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
  n8nWebhookUrl,
  onGenerateImage,
  generatingId,
  generationProgress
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

  const startQuiz = () => {
    if (pool.length === 0) return;
    const count = questionCount === 'ALL' ? pool.length : Math.min(questionCount, pool.length);
    const chosen = shuffle(pool).slice(0, count);
    const questionTypes = ['en-vi', 'vi-en', 'listen', 'fill'];

    const questions = chosen.map((item, idx) => {
      const qType = mode === 'mixed' ? questionTypes[idx % questionTypes.length] : mode;
      const distractors = shuffle(vocabulary.filter((v) => v.id !== item.id)).slice(0, 3);
      const options = shuffle([item, ...distractors]);
      return {
        item,
        qType,
        options
      };
    });

    setSession({
      questions,
      startedAt: new Date().toISOString(),
      unit: selectedUnit,
      mode
    });
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setTypedAnswer('');
    setIsSubmitted(false);
    setResults([]);
    setN8nStatus(null);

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
        userAnswer:
          currentQuestion.qType === 'vi-en' ? option.word : option.meaning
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
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 p-7 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                {vocabulary.length} từ vựng • Unit 1 – 6
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Phòng Thi Tiếng Anh Chuyên Ngành
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-blue-100">
                Mỗi câu hỏi đi kèm hình ảnh minh họa, câu ví dụ chứa từ khóa (keyword) nổi bật và bấm để nghe phát âm chuẩn.
              </p>
            </div>
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-indigo-700 shadow-md transition hover:scale-[1.02] hover:bg-blue-50 active:scale-95 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Bắt đầu làm bài
            </button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Unit & Count */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Tên học viên (để lưu khi đẩy lên n8n)
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="VD: Trung Đức"
                className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Chọn phạm vi Unit
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setSelectedUnit('ALL')}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                    selectedUnit === 'ALL'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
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
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                        selectedUnit === u
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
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
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Số lượng câu hỏi
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[10, 15, 25, 40, 'ALL'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`rounded-xl border px-4 py-2 text-xs font-bold transition cursor-pointer ${
                      questionCount === num
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {num === 'ALL' ? `Tất cả (${pool.length})` : `${num} câu`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Question Type */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              4. Loại câu hỏi kiểm tra
            </label>
            <div className="mt-3 space-y-2.5">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{m.label}</div>
                      <div className="text-xs text-slate-500">{m.desc}</div>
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
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <Trophy className="h-9 w-9" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
            Hoàn thành bài kiểm tra!
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Bạn trả lời đúng <strong className="text-emerald-600">{correctCount}/{total}</strong> câu ({pct}%)
          </p>

          <div className="mx-auto mt-5 h-3 max-w-md overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${
                pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSendToN8n}
              disabled={sendingN8n}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
            >
              {sendingN8n ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Đẩy kết quả lên n8n
            </button>

            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Thi lại bộ mới
            </button>

            <button
              type="button"
              onClick={() => setSession(null)}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Chọn Unit khác
            </button>
          </div>

          {n8nStatus && (
            <div
              className={`mx-auto mt-4 max-w-lg rounded-xl px-4 py-2.5 text-sm font-medium ${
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
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              Ôn lại {wrongList.length} câu trả lời chưa đúng
            </h3>
            <div className="mt-4 space-y-3">
              {wrongList.map((r, i) => (
                <div
                  key={`${r.item.id}-${i}`}
                  className="rounded-xl border border-rose-100 bg-rose-50/40 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(r.item.word, voiceSettings)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1 text-sm font-bold text-white hover:bg-indigo-700 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        {r.item.word}
                      </button>
                      <span className="text-sm font-semibold text-slate-800">
                        — {r.item.meaning}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-rose-600">
                      Bạn chọn: {r.userAnswer}
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <ExampleSentence item={r.item} voiceSettings={voiceSettings} />
                  </div>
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
  const imageUrl = imageManifest[item.id];
  const progressPct = Math.round(((currentIndex + (isSubmitted ? 1 : 0)) / session.questions.length) * 100);
  const hideWordOnCard = !isSubmitted && (qType === 'vi-en' || qType === 'fill' || qType === 'listen');
  const maskExample = !isSubmitted && (qType === 'vi-en' || qType === 'fill');

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Progress Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span>
            Câu {currentIndex + 1} / {session.questions.length}
          </span>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-slate-700">
            {qType === 'en-vi' && 'Anh → Việt'}
            {qType === 'vi-en' && 'Việt → Anh'}
            {qType === 'listen' && 'Nghe phát âm'}
            {qType === 'fill' && 'Điền từ ví dụ'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSession(null)}
          className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          Thoát bài thi
        </button>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {/* Visual Illustration */}
        <VocabVisualCard
          item={item}
          imageUrl={imageUrl}
          hideWord={hideWordOnCard}
          onGenerateImage={onGenerateImage}
          generating={generatingId === item.id}
          generationProgress={generatingId === item.id ? generationProgress : null}
          voiceSettings={voiceSettings}
        />

        {/* Prompt Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {qType === 'en-vi' && 'Chọn nghĩa tiếng Việt đúng'}
              {qType === 'vi-en' && 'Chọn từ tiếng Anh tương ứng'}
              {qType === 'listen' && 'Nghe phát âm & xem hình ảnh, chọn nghĩa đúng'}
              {qType === 'fill' && 'Điền từ tiếng Anh thích hợp vào chỗ trống'}
            </div>

            {qType === 'en-vi' && (
              <div className="mt-1 flex items-center gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{item.word}</span>
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                  {item.partOfSpeech}
                </span>
              </div>
            )}

            {(qType === 'vi-en' || qType === 'fill') && (
              <div className="mt-1 text-xl font-extrabold text-indigo-700">
                {item.meaning}
              </div>
            )}

            {qType === 'listen' && (
              <div className="mt-1 text-sm font-semibold text-slate-700">
                {isSubmitted ? (
                  <span className="text-xl font-extrabold text-slate-900">{item.word}</span>
                ) : (
                  'Bấm nút "Phát âm" bên phải để nghe từ vựng'
                )}
              </div>
            )}

            {item.note && (
              <div className="mt-1 text-xs text-slate-500">
                Gợi ý: {item.note}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(item.word, voiceSettings)}
              disabled={qType === 'vi-en' && !isSubmitted}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-40 cursor-pointer"
              title="Phát âm từ vựng"
            >
              <Volume2 className="h-4 w-4" />
              Phát âm
            </button>
            <button
              type="button"
              onClick={() => speakText(item.word, { ...voiceSettings, rate: 0.7 })}
              disabled={qType === 'vi-en' && !isSubmitted}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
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
            <div className="flex gap-2">
              <input
                type="text"
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                disabled={isSubmitted}
                placeholder="Gõ từ tiếng Anh tại đây..."
                autoFocus
                className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base font-semibold focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
              />
              {!isSubmitted && (
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 cursor-pointer"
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
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Chính xác! Đáp án là "{item.word}".
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-rose-600" />
                    Chưa đúng. Đáp án đúng là: <span className="underline">{item.word}</span>
                  </>
                )}
              </div>
            )}
          </form>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {options.map((opt, idx) => {
              const label = qType === 'vi-en' ? opt.word : opt.meaning;
              const isCorrectOpt = opt.id === item.id;
              const isSelected = selectedAnswer === opt.id;

              let btnClass =
                'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40';
              if (isSubmitted) {
                if (isCorrectOpt) {
                  btnClass =
                    'border-emerald-500 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-500';
                } else if (isSelected) {
                  btnClass =
                    'border-rose-500 bg-rose-50 text-rose-900 ring-1 ring-rose-500';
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
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition cursor-pointer ${btnClass}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{label}</span>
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

        {/* Next Button */}
        {isSubmitted && (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 cursor-pointer"
            >
              {currentIndex + 1 === session.questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
