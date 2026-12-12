import React, { useState, useEffect } from 'react';
import {
  Upload,
  Webhook,
  Chrome,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Terminal,
  Copy,
  Check
} from 'lucide-react';
import { parseVocabularyExcel } from '../utils/excelImport';
import { checkBridgeHealth } from '../utils/n8nSync';

export default function SettingsImportModal({
  vocabCount,
  imageCount,
  n8nWebhookUrl,
  setN8nWebhookUrl,
  bridgeUrl,
  setBridgeUrl,
  onImportedVocab,
  onResetDefault,
  onRefreshManifest
}) {
  const [importStatus, setImportStatus] = useState(null);
  const [bridgeStatus, setBridgeStatus] = useState({ checking: false, online: false });
  const [copiedCmd, setCopiedCmd] = useState('');

  const handleCheckBridge = async () => {
    setBridgeStatus({ checking: true, online: false });
    const res = await checkBridgeHealth(bridgeUrl);
    setBridgeStatus({ checking: false, online: Boolean(res?.online), info: res });
  };

  useEffect(() => {
    handleCheckBridge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportStatus({ type: 'loading', message: `Đang đọc file ${file.name}...` });
      const items = await parseVocabularyExcel(file);
      if (items.length === 0) {
        setImportStatus({
          type: 'error',
          message: 'Không tìm thấy từ vựng hợp lệ trong file. Hãy kiểm tra cột A (Tiếng Anh) và cột B (Tiếng Việt).'
        });
        return;
      }
      onImportedVocab(items);
      setImportStatus({
        type: 'success',
        message: `Đã import thành công ${items.length} từ vựng từ "${file.name}"!`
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

  const copyCommand = (cmd) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(''), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* 1. Excel Import */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Upload className="h-5 w-5 text-indigo-600" />
              Import từ vựng từ file Excel (.xlsx / .csv)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Hệ thống đã nạp sẵn <strong>{vocabCount} từ vựng</strong> (Unit 1–6) từ bảng tính của bạn. Bạn có thể upload file mới để cập nhật bất kỳ lúc nào.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetDefault}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Khôi phục dữ liệu mặc định
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 px-6 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/80">
          <Upload className="mb-2 h-8 w-8 text-indigo-500" />
          <span className="text-sm font-semibold text-slate-800">
            Bấm để chọn file Excel (.xlsx, .xls, .csv)
          </span>
          <span className="mt-1 text-xs text-slate-500">
            Tự động nhận diện dòng tiêu đề UNIT 1..6, cột A (Từ tiếng Anh), cột B (Nghĩa tiếng Việt), cột D (Ghi chú / Keyword)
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
            className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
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

      {/* 2. Cloned Chrome Browser Gemini */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Chrome className="h-5 w-5 text-blue-600" />
              Cloned Browser Gemini (Tạo hình ảnh minh họa tự động)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Profile Chrome riêng biệt lưu tại <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">.chrome-gemini-profile</code>. Hiện đã có <strong>{imageCount}</strong> ảnh Gemini trong <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">public/images</code>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                bridgeStatus.online
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  bridgeStatus.online ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {bridgeStatus.checking
                ? 'Đang kiểm tra...'
                : bridgeStatus.online
                ? 'Gemini Bridge Online'
                : 'Gemini Bridge Offline'}
            </span>
            <button
              type="button"
              onClick={() => {
                handleCheckBridge();
                onRefreshManifest();
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Làm mới
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              step: 'Bước 1: Đăng nhập Gemini',
              desc: 'Mở Chrome clone vào gemini.google.com để bạn đăng nhập 1 lần',
              cmd: 'npm run gemini:login'
            },
            {
              step: 'Bước 2: Tạo ảnh hàng loạt',
              desc: 'Tự động sinh ảnh minh họa theo Unit (ví dụ Unit 1, 5 từ đầu)',
              cmd: 'npm run gemini:generate -- --unit "UNIT 1" --limit 5'
            },
            {
              step: 'Bước 3: Chạy Bridge cho Web & n8n',
              desc: 'Mở API cổng 3456 để web app & n8n bấm tạo ảnh trực tiếp',
              cmd: 'npm run gemini:server'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">{item.step}</div>
                <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-slate-900 px-2.5 py-2 font-mono text-[11px] text-emerald-300">
                <span className="truncate">{item.cmd}</span>
                <button
                  type="button"
                  onClick={() => copyCommand(item.cmd)}
                  className="shrink-0 text-slate-400 hover:text-white cursor-pointer"
                  title="Copy lệnh"
                >
                  {copiedCmd === item.cmd ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-700">
            Local Gemini Bridge URL
          </label>
          <input
            type="url"
            value={bridgeUrl}
            onChange={(e) => setBridgeUrl(e.target.value)}
            placeholder="http://localhost:3456"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      </section>

      {/* 3. n8n Webhook Configuration */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Webhook className="h-5 w-5 text-orange-500" />
          Kết nối n8n Workflow (Đẩy kết quả thi & tự động tạo ảnh)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Import file{' '}
          <code className="rounded bg-orange-50 px-1.5 py-0.5 font-semibold text-orange-700">
            n8n/hoctienganhcungq-workflow.json
          </code>{' '}
          vào n8n của bạn, bật Active workflow và dán Production Webhook URL vào ô bên dưới.
        </p>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-700">
            n8n Webhook URL (Nhận kết quả bài kiểm tra)
          </label>
          <input
            type="url"
            value={n8nWebhookUrl}
            onChange={(e) => setN8nWebhookUrl(e.target.value)}
            placeholder="http://localhost:5678/webhook/hoctienganhcungq-quiz"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
          />
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Terminal className="h-4 w-4 text-orange-500" />
            Workflow n8n đi kèm bao gồm 2 luồng tự động:
          </div>
          <p>
            • <strong>Luồng 1 (Quiz Result Webhook):</strong> Nhận điểm thi, danh sách câu sai, phân tích theo Unit và trả về phản hồi JSON (sẵn node để nối Google Sheets / Telegram).
          </p>
          <p>
            • <strong>Luồng 2 (Gemini Image Batch Generator):</strong> Gọi Local Gemini Browser Bridge (<code>http://host.docker.internal:3456</code> hoặc <code>http://localhost:3456</code>) để tự động tạo hình minh họa cho các từ vựng chưa có ảnh.
          </p>
        </div>
      </section>
    </div>
  );
}
