import React, { useState } from 'react';
import {
  Upload,
  Webhook,
  CheckCircle2,
  AlertCircle,
  Volume2,
  RotateCcw,
  Image as ImageIcon
} from 'lucide-react';
import { parseVocabularyExcel } from '../utils/excelImport';
import { speakText } from '../utils/speech';

export default function SettingsImportModal({
  vocabCount,
  imageCount,
  n8nWebhookUrl,
  setN8nWebhookUrl,
  voiceSettings,
  setVoiceSettings,
  onImportedVocab,
  onResetDefault
}) {
  const [importStatus, setImportStatus] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportStatus({ type: 'loading', message: `Đang đọc file & tách hình ảnh từ ${file.name}...` });
      const { items, extractedImages } = await parseVocabularyExcel(file);
      if (items.length === 0) {
        setImportStatus({
          type: 'error',
          message: 'Không tìm thấy từ vựng hợp lệ. Hãy kiểm tra cột A (Tiếng Anh) và cột B (Tiếng Việt).'
        });
        return;
      }
      onImportedVocab(items);
      setImportStatus({
        type: 'success',
        message: `Đã import ${items.length} từ vựng${
          extractedImages > 0 ? ` kèm ${extractedImages} hình ảnh nhúng` : ''
        } từ "${file.name}"!`
      });
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: `Lỗi đọc file Excel: ${err.message}`
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
      {/* 1. Voice Settings (super handy on mobile!) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
            <Volume2 className="h-5 w-5 text-indigo-600" />
            Giọng đọc phát âm
          </h2>
          <button
            type="button"
            onClick={() =>
              speakText('A tailor makes one wedding dress at a time using unit production.', voiceSettings)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 active:scale-95 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Nghe thử
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Giọng tiếng Anh</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { val: 'en-US', label: 'Mỹ (US)' },
                { val: 'en-GB', label: 'Anh (UK)' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setVoiceSettings((prev) => ({ ...prev, lang: opt.val }))}
                  className={`min-h-[44px] rounded-xl border text-xs font-bold transition cursor-pointer ${
                    voiceSettings.lang === opt.val
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">Tốc độ đọc</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 0.75, label: 'Chậm 0.75x' },
                { val: 0.95, label: 'Chuẩn 1.0x' },
                { val: 1.15, label: 'Nhanh 1.15x' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setVoiceSettings((prev) => ({ ...prev, rate: opt.val }))}
                  className={`min-h-[44px] rounded-xl border text-xs font-bold transition cursor-pointer ${
                    voiceSettings.rate === opt.val
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Excel Import with Embedded Image Support */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
              <Upload className="h-5 w-5 text-indigo-600" />
              Dữ liệu từ vựng & Hình ảnh
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Đã nạp sẵn <strong>{vocabCount} từ vựng</strong> (Unit 1–6) kèm{' '}
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <ImageIcon className="h-3.5 w-3.5" /> {imageCount} hình ảnh
              </span>{' '}
              và câu ví dụ song ngữ Anh–Việt.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDefault}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục mặc định
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-4 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50/80 active:bg-indigo-100/60">
          <Upload className="mb-2 h-7 w-7 text-indigo-500" />
          <span className="text-sm font-bold text-slate-800">
            Chạm để chọn file Excel (.xlsx, .csv)
          </span>
          <span className="mt-1 text-xs text-slate-500 max-w-md">
            Hỗ trợ tự động tách cả hình ảnh nhúng ở cột G, câu ví dụ Việt (cột D) & Anh (cột E)
          </span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {importStatus && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium ${
              importStatus.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : importStatus.type === 'error'
                ? 'bg-rose-50 text-rose-800 border border-rose-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}
          >
            {importStatus.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{importStatus.message}</span>
          </div>
        )}
      </section>

      {/* 3. n8n Webhook Configuration */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900">
          <Webhook className="h-5 w-5 text-orange-500" />
          Kết nối n8n (Lưu kết quả bài thi)
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          Sau khi hoàn thành bài kiểm tra, bấm <strong>Đẩy kết quả lên n8n</strong> để gửi điểm số và danh sách từ sai sang workflow của bạn.
        </p>

        <div className="mt-3">
          <label className="block text-xs font-bold text-slate-700">n8n Webhook URL</label>
          <input
            type="url"
            value={n8nWebhookUrl}
            onChange={(e) => setN8nWebhookUrl(e.target.value)}
            placeholder="https://netviet-hr-n8n.onrender.com/webhook/hoctienganhcungq-quiz"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>
      </section>
    </div>
  );
}
