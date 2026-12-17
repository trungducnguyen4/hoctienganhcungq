import React, { useState, useEffect, useMemo } from 'react';
import {
  Clock,
  Award,
  Play,
  RotateCcw,
  Flag,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Lightbulb,
  ShieldCheck,
  AlertTriangle,
  Send,
  Loader2,
  FileSpreadsheet,
  X,
  BookOpen,
  Trophy
} from 'lucide-react';
import {
  MOS_EXAMS,
  MOS_EXAM_RULES,
  clonePresentation,
  gradeExam
} from '../../data/mosPowerPointData';
import { pushQuizResultToN8n } from '../../utils/n8nSync';
import PowerPointWorkspace from './PowerPointWorkspace';

const MOS_BEST_SCORES_KEY = 'hoctienganhcungq_mos_best_v1';

function formatClock(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MosPowerPointView({ n8nWebhookUrl }) {
  const [stage, setStage] = useState('lobby'); // 'lobby' | 'rules' | 'exam' | 'report'
  const [selectedExamId, setSelectedExamId] = useState(MOS_EXAMS[0].id);
  const [examMode, setExamMode] = useState('testing'); // 'testing' | 'training'
  const [agreedRules, setAgreedRules] = useState(false);

  const [bestScores, setBestScores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(MOS_BEST_SCORES_KEY) || '{}');
    } catch {
      return {};
    }
  });

  // Active Exam Runtime State
  const [projectStates, setProjectStates] = useState([]);
  const [projectIdx, setProjectIdx] = useState(0);
  const [taskTab, setTaskTab] = useState(0); // -1 = Overview, 0..4 = Task 1..5
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [selectedElId, setSelectedElId] = useState(null);
  const [completedMap, setCompletedMap] = useState({});
  const [reviewMap, setReviewMap] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(MOS_EXAM_RULES.durationMinutes * 60);
  const [showSummary, setShowSummary] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [instantCheck, setInstantCheck] = useState(null);

  // Report State
  const [report, setReport] = useState(null);
  const [sendingN8n, setSendingN8n] = useState(false);
  const [n8nMsg, setN8nMsg] = useState(null);

  const exam = useMemo(
    () => MOS_EXAMS.find((e) => e.id === selectedExamId) || MOS_EXAMS[0],
    [selectedExamId]
  );

  // Countdown timer during active exam
  useEffect(() => {
    if (stage !== 'exam') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  // Auto-submit when timer hits 0 in testing mode
  useEffect(() => {
    if (stage === 'exam' && secondsLeft === 0 && examMode === 'testing') {
      handleFinishExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage, examMode]);

  const startExamNow = () => {
    const initialStates = exam.projects.map((p) => clonePresentation(p.initialState));
    setProjectStates(initialStates);
    setProjectIdx(0);
    setTaskTab(0);
    setActiveSlideIdx(0);
    setSelectedElId(null);
    setCompletedMap({});
    setReviewMap({});
    setSecondsLeft(MOS_EXAM_RULES.durationMinutes * 60);
    setShowSummary(false);
    setShowHint(false);
    setInstantCheck(null);
    setReport(null);
    setN8nMsg(null);
    setStage('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = () => {
    const res = gradeExam(exam, projectStates);
    setReport(res);
    setStage('report');
    setShowSummary(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setBestScores((prev) => {
      const next = {
        ...prev,
        [exam.id]: Math.max(prev[exam.id] || 0, res.score)
      };
      try {
        localStorage.setItem(MOS_BEST_SCORES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSwitchProject = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= exam.projects.length) return;
    setProjectIdx(nextIdx);
    setTaskTab(0);
    setActiveSlideIdx(0);
    setSelectedElId(null);
    setShowHint(false);
    setInstantCheck(null);
  };

  const handleRestartProject = () => {
    const fresh = clonePresentation(exam.projects[projectIdx].initialState);
    setProjectStates((prev) => prev.map((st, idx) => (idx === projectIdx ? fresh : st)));
    setActiveSlideIdx(0);
    setSelectedElId(null);
    setInstantCheck(null);
  };

  const handleSendReportN8n = async () => {
    if (!report) return;
    setSendingN8n(true);
    setN8nMsg(null);
    try {
      await pushQuizResultToN8n(n8nWebhookUrl, {
        studentName: 'Thí sinh MOS UEH',
        unit: exam.code,
        mode: `MOS PowerPoint (${examMode})`,
        totalQuestions: report.totalTasks,
        correctAnswers: report.passedTasks,
        scorePercent: Math.round(report.score / 10),
        mosScore: report.score,
        mosPassed: report.passed,
        wrongWords: report.projectReports.flatMap((pr) =>
          pr.taskResults
            .filter((t) => !t.passed)
            .map((t) => ({
              unit: pr.title,
              word: t.text,
              meaning: t.hint,
              userAnswer: 'Chưa đạt'
            }))
        )
      });
      setN8nMsg({ type: 'success', text: 'Đã đẩy phiếu điểm MOS lên n8n thành công!' });
    } catch (err) {
      setN8nMsg({ type: 'error', text: `Chưa gửi được lên n8n: ${err.message}` });
    } finally {
      setSendingN8n(false);
    }
  };

  // ============================================================================
  // 1. LOBBY SCREEN — Choose Mode & Exam Set (3 Complete MOS Exams)
  // ============================================================================
  if (stage === 'lobby') {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#8E2F18] via-[#B7472A] to-[#D45B38] p-5 sm:p-7 text-white shadow-lg">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-[11px] font-extrabold backdrop-blur-sm">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                MOS PowerPoint Associate (MO-300 / Office 2019 & 365)
              </span>
              <h1 className="mt-2.5 text-xl sm:text-3xl font-extrabold tracking-tight">
                Phòng Thi Ảo MOS PowerPoint Chuẩn Certiport
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-orange-50/95 leading-relaxed">
                Mô phỏng y chang môi trường thi thật tại IIG Việt Nam / UEH: <strong>50 phút</strong>,{' '}
                <strong>7 Projects × 5 Tasks = 35 Tasks</strong>, thao tác trực tiếp trên thanh Ribbon & Slide ảo và chấm tự động thang <strong>1000 điểm (Đạt ≥ 700)</strong>.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center shrink-0">
              {[
                { val: '50p', lbl: 'Thời gian' },
                { val: '35', lbl: 'Tasks / Đề' },
                { val: '700+', lbl: 'Điểm Đậu' }
              ].map((stat) => (
                <div key={stat.lbl} className="rounded-2xl bg-black/20 px-3 py-2.5 backdrop-blur-sm">
                  <div className="text-lg sm:text-xl font-black">{stat.val}</div>
                  <div className="text-[10px] font-semibold text-orange-100">{stat.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mode Selector (Testing vs Training like GMetrix) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              id: 'testing',
              title: 'Testing Mode (Chế độ Thi Thật)',
              desc: 'Đếm ngược 50 phút chuẩn quy chế, ẩn toàn bộ gợi ý, chấm điểm thang 1000 sau khi nộp bài.',
              icon: ShieldCheck
            },
            {
              id: 'training',
              title: 'Training Mode (Chế độ Luyện Tập)',
              desc: 'Có nút Xem gợi ý từng bước (Hint) và Kiểm tra ngay từng Task để học thuộc thao tác nhanh.',
              icon: BookOpen
            }
          ].map((m) => {
            const Icon = m.icon;
            const active = examMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setExamMode(m.id)}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#005F69] bg-[#E6F4F5]/70 ring-1 ring-[#005F69]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    active ? 'bg-[#005F69] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{m.title}</div>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3 Practice Exam Sets */}
        <div className="grid gap-4 md:grid-cols-3">
          {MOS_EXAMS.map((ex) => {
            const best = bestScores[ex.id];
            const isSelected = selectedExamId === ex.id;
            return (
              <div
                key={ex.id}
                onClick={() => setSelectedExamId(ex.id)}
                className={`flex flex-col justify-between rounded-2xl border-2 bg-white p-5 shadow-sm transition cursor-pointer ${
                  isSelected
                    ? 'border-[#B7472A] ring-2 ring-[#B7472A]/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FFF1EA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#B7472A]">
                      {ex.code}
                    </span>
                    {best !== undefined && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          best >= 700
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Cao nhất: {best}/1000
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-base font-extrabold text-slate-900 leading-snug">
                    {ex.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{ex.subtitle}</p>
                  <div className="mt-3 text-[11px] font-semibold text-[#005F69]">
                    Độ khó: {ex.difficulty}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedExamId(ex.id);
                    setAgreedRules(false);
                    setStage('rules');
                  }}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#005F69] px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#004952] active:scale-[0.98] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Vào phòng thi ({examMode === 'testing' ? 'Thi thật' : 'Luyện tập'})
                </button>
              </div>
            );
          })}
        </div>

        {/* Official Exam Objectives Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-[#005F69]">
            Cấu trúc 5 nhóm kỹ năng chấm điểm chuẩn MOS PowerPoint (MO-300)
          </h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {MOS_EXAM_RULES.objectives.map((obj) => (
              <div
                key={obj.id}
                className="rounded-xl border border-slate-200 bg-[#F5F9FA] p-3 text-xs"
              >
                <div className="font-extrabold text-slate-800">{obj.name}</div>
                <div className="mt-1 font-bold text-[#F26F33]">Tỷ trọng: {obj.weight}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. CERTIPORT EXAM RULES & NDA AGREEMENT SCREEN
  // ============================================================================
  if (stage === 'rules') {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="rounded-full bg-[#FFF1EA] px-3 py-1 text-xs font-extrabold text-[#B7472A]">
                QUY CHẾ PHÒNG THI MOS CHÍNH THỨC (CERTIPORT / IIG)
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">{exam.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Quay lại
            </button>
          </div>

          <div className="space-y-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="rounded-xl bg-[#F5F9FA] border border-[#005F69]/20 p-4 space-y-2">
              <div className="font-extrabold text-[#005F69]">1. Quy định về thời gian & thang điểm</div>
              <p>
                • Thời gian làm bài tối đa: <strong>50 phút</strong> (hệ thống tự động nộp bài khi hết giờ ở chế độ Thi thật).
              </p>
              <p>
                • Bài thi gồm <strong>7 Projects</strong> độc lập, mỗi Project gồm <strong>5 Tasks</strong> (tổng 35 yêu cầu thực hành).
              </p>
              <p>
                • Điểm tối đa là <strong>1000 điểm</strong>. Thí sinh đạt chứng chỉ MOS khi đạt từ <strong>700 / 1000 điểm</strong> trở lên.
              </p>
            </div>

            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 space-y-2">
              <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                2. Hướng dẫn thao tác đúng chuẩn chấm tự động
              </div>
              <p>
                • Hệ thống chấm điểm dựa trên <strong>trạng thái cuối cùng của từng tệp .pptx</strong> (không trừ điểm thao tác thử nếu bạn sửa lại đúng trước khi nộp).
              </p>
              <p>
                • Dùng nút <strong>Mark Completed</strong> để đánh dấu Task đã xong, <strong>Mark for Review</strong> để cắm cờ xem lại sau, và <strong>Restart Project</strong> nếu muốn làm lại Project hiện tại từ đầu.
              </p>
              <p>
                • Bấm <strong>Summary</strong> bất cứ lúc nào để xem nhanh toàn bộ 35 Tasks và chuyển nhanh sang Project/Task bất kỳ.
              </p>
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedRules}
              onChange={(e) => setAgreedRules(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#005F69]"
            />
            <span>
              Tôi đã đọc kỹ quy chế thi MOS PowerPoint ({examMode === 'testing' ? 'Chế độ Thi Thật 50 phút' : 'Chế độ Luyện Tập'}) và sẵn sàng bắt đầu tính giờ.
            </span>
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={!agreedRules}
              onClick={startExamNow}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B7472A] px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#993920] disabled:opacity-40 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Bắt đầu làm bài (Start Exam)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 3. OFFICIAL MOS SCORE REPORT SCREEN (1000-POINT SCALE)
  // ============================================================================
  if (stage === 'report' && report) {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                OFFICIAL PRACTICE SCORE REPORT • {exam.code}
              </span>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
                {exam.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Hoàn thành đúng <strong>{report.passedTasks} / {report.totalTasks} Tasks</strong> • Điểm đạt yêu cầu: <strong>700 / 1000</strong>
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-3xl sm:text-4xl font-black text-slate-900">
                  {report.score}
                  <span className="text-base font-bold text-slate-400"> / 1000</span>
                </div>
                <div className="text-xs font-bold text-slate-500">
                  Thời gian còn lại: {formatClock(secondsLeft)}
                </div>
              </div>
              <div
                className={`flex h-16 w-20 flex-col items-center justify-center rounded-2xl border-2 font-black tracking-wider ${
                  report.passed
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-rose-500 bg-rose-50 text-rose-700'
                }`}
              >
                <Trophy className="h-5 w-5 mb-0.5" />
                {report.passed ? 'PASS' : 'FAIL'}
              </div>
            </div>
          </div>

          {/* 5 Exam Objectives Breakdown */}
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-extrabold text-[#005F69]">
              Phân tích điểm theo 5 nhóm kỹ năng (Exam Objectives)
            </h3>
            <div className="space-y-2.5">
              {report.objectiveBreakdown.map((obj) => (
                <div key={obj.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">{obj.name}</span>
                    <span className="text-slate-900">
                      {obj.passed}/{obj.total} Tasks ({obj.percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        obj.percent >= 70
                          ? 'bg-emerald-500'
                          : obj.percent >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${obj.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={startExamNow}
              className="inline-flex items-center gap-2 rounded-xl bg-[#005F69] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#004952] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Làm lại đề này
            </button>
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Chọn bộ đề khác
            </button>
            <button
              type="button"
              onClick={handleSendReportN8n}
              disabled={sendingN8n}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F26F33] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#DC5A1F] disabled:opacity-60 cursor-pointer"
            >
              {sendingN8n ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Đẩy phiếu điểm lên n8n
            </button>
          </div>

          {n8nMsg && (
            <div
              className={`mt-3 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold ${
                n8nMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {n8nMsg.text}
            </div>
          )}
        </div>

        {/* Project-by-Project Detailed Answer Key */}
        <div className="space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 px-1">
            Chi tiết chấm điểm 7 Projects (35 Tasks) & Hướng dẫn sửa lỗi
          </h3>
          {report.projectReports.map((pr, idx) => (
            <div
              key={pr.projectId}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-[#005F69]">
                  {pr.title} <span className="font-normal text-slate-500">({pr.fileName})</span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    pr.passedCount === pr.totalCount
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Đúng {pr.passedCount}/{pr.totalCount}
                </span>
              </div>

              <div className="space-y-2">
                {pr.taskResults.map((t, tIdx) => (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3 text-xs ${
                      t.passed
                        ? 'border-emerald-200 bg-emerald-50/50 text-emerald-900'
                        : 'border-rose-200 bg-rose-50/50 text-rose-900'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-bold">
                      {t.passed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                      )}
                      <span>
                        Task {tIdx + 1}: {t.text}
                      </span>
                    </div>
                    {!t.passed && (
                      <div className="mt-1.5 pl-6 text-slate-700">
                        <strong>Cách làm chuẩn:</strong> {t.hint}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ============================================================================
  // 4. ACTIVE VIRTUAL EXAM WORKSPACE (POWERPOINT TOP + CERTIPORT PANEL BOTTOM)
  // ============================================================================
  const currentProject = exam.projects[projectIdx];
  const currentPres = projectStates[projectIdx] || currentProject.initialState;
  const currentTask = taskTab >= 0 ? currentProject.tasks[taskTab] : null;
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="mx-auto max-w-6xl space-y-3">
      {/* Top Interactive PowerPoint Simulator */}
      <PowerPointWorkspace
        presentation={currentPres}
        onChange={(nextPres) => {
          setProjectStates((prev) => prev.map((st, idx) => (idx === projectIdx ? nextPres : st)));
          setInstantCheck(null);
        }}
        activeSlideIdx={activeSlideIdx}
        setActiveSlideIdx={setActiveSlideIdx}
        selectedElId={selectedElId}
        setSelectedElId={setSelectedElId}
      />

      {/* Bottom Certiport / GMetrix Exam Control Panel */}
      <div className="overflow-hidden rounded-2xl border-2 border-[#005F69]/30 bg-white shadow-lg">
        {/* Certiport Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#004952] px-3.5 py-2 text-white">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="rounded bg-[#F26F33] px-2 py-0.5 text-[11px]">
              Project {projectIdx + 1} / {exam.projects.length}
            </span>
            <span className="truncate">{currentProject.title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Countdown Clock */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-black ${
                isLowTime ? 'bg-rose-600 text-white animate-pulse' : 'bg-black/30 text-amber-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatClock(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={handleRestartProject}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold hover:bg-white/25 cursor-pointer"
              title="Làm lại Project này từ đầu"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restart Project</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSummary(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold hover:bg-white/25 cursor-pointer"
            >
              <ListChecks className="h-3.5 w-3.5" />
              Summary
            </button>

            <button
              type="button"
              onClick={handleFinishExam}
              className="inline-flex items-center gap-1 rounded-lg bg-[#F26F33] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-[#DC5A1F] cursor-pointer"
            >
              <Award className="h-3.5 w-3.5" />
              Nộp bài & Chấm điểm
            </button>
          </div>
        </div>

        {/* Task Tabs Strip (Overview + Task 1..5) */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200 bg-[#F5F9FA] px-3 pt-2">
          <button
            type="button"
            onClick={() => {
              setTaskTab(-1);
              setShowHint(false);
              setInstantCheck(null);
            }}
            className={`shrink-0 rounded-t-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
              taskTab === -1
                ? 'border-x border-t border-slate-200 bg-white text-[#005F69]'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            Overview
          </button>

          {currentProject.tasks.map((t, idx) => {
            const active = taskTab === idx;
            const done = Boolean(completedMap[t.id]);
            const flagged = Boolean(reviewMap[t.id]);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTaskTab(idx);
                  setShowHint(false);
                  setInstantCheck(null);
                }}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-t-xl px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-x border-t border-slate-200 bg-white text-[#005F69]'
                    : 'text-slate-600 hover:bg-slate-200/60'
                }`}
              >
                <span>Task {idx + 1}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                {flagged && <Flag className="h-3.5 w-3.5 text-amber-500 fill-current" />}
              </button>
            );
          })}
        </div>

        {/* Task Prompt Body */}
        <div className="p-4 space-y-3">
          {taskTab === -1 ? (
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold uppercase text-[#005F69]">
                Project Overview — {currentProject.fileName}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{currentProject.scenario}</p>
            </div>
          ) : (
            currentTask && (
              <div className="space-y-3">
                <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  {currentTask.text}
                </p>

                {/* Training Mode Hint & Instant Check */}
                {examMode === 'training' && showHint && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
                    💡 <strong>Gợi ý thao tác:</strong> {currentTask.hint}
                  </div>
                )}

                {examMode === 'training' && instantCheck !== null && (
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                      instantCheck
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                    }`}
                  >
                    {instantCheck ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Chính xác! Bạn đã hoàn thành đúng yêu cầu Task {taskTab + 1}.
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-600" />
                        Chưa đúng yêu cầu Task {taskTab + 1}. Hãy kiểm tra lại thao tác hoặc xem Gợi ý!
                      </>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCompletedMap((m) => ({ ...m, [currentTask.id]: !m[currentTask.id] }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        completedMap[currentTask.id]
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Completed
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setReviewMap((m) => ({ ...m, [currentTask.id]: !m[currentTask.id] }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        reviewMap[currentTask.id]
                          ? 'border-amber-500 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Flag className="h-4 w-4" />
                      Mark for Review
                    </button>

                    {examMode === 'training' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowHint((h) => !h)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                        >
                          <Lightbulb className="h-4 w-4" />
                          {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setInstantCheck(Boolean(currentTask.verify(currentPres)))}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#005F69] px-3 py-2 text-xs font-bold text-white hover:bg-[#004952] cursor-pointer"
                        >
                          Kiểm tra Task này
                        </button>
                      </>
                    )}
                  </div>

                  {/* Project Navigation */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={projectIdx === 0}
                      onClick={() => handleSwitchProject(projectIdx - 1)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous Project
                    </button>
                    {projectIdx < exam.projects.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => handleSwitchProject(projectIdx + 1)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#005F69] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#004952] cursor-pointer"
                      >
                        Next Project
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishExam}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#F26F33] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#DC5A1F] cursor-pointer"
                      >
                        Nộp bài thi
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Certiport Exam Summary Modal */}
      {showSummary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setShowSummary(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#005F69]">
                  Exam Summary — {exam.code} (7 Projects • 35 Tasks)
                </h3>
                <p className="text-xs text-slate-500">
                  Bấm vào bất kỳ Task nào để nhảy thẳng tới đó trước khi nộp bài.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSummary(false)}
                className="rounded-full p-1.5 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="space-y-3">
              {exam.projects.map((proj, pIdx) => (
                <div key={proj.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="text-xs font-extrabold text-slate-800 mb-2">
                    {proj.title} ({proj.fileName})
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {proj.tasks.map((t, tIdx) => {
                      const done = Boolean(completedMap[t.id]);
                      const flagged = Boolean(reviewMap[t.id]);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setProjectIdx(pIdx);
                            setTaskTab(tIdx);
                            setActiveSlideIdx(0);
                            setSelectedElId(null);
                            setShowSummary(false);
                          }}
                          className={`flex items-center justify-center gap-1 rounded-lg border py-2 text-xs font-bold cursor-pointer ${
                            done
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                              : flagged
                              ? 'border-amber-500 bg-amber-50 text-amber-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span>T{tIdx + 1}</span>
                          {done && <CheckCircle2 className="h-3 w-3 text-emerald-600" />}
                          {flagged && <Flag className="h-3 w-3 text-amber-500 fill-current" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowSummary(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={handleFinishExam}
                className="rounded-xl bg-[#F26F33] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                Nộp bài & Chấm điểm ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
