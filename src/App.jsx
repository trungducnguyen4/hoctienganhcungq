import React, { useState, useEffect, useCallback } from 'react';
import { GraduationCap, BookOpen, Settings, Volume2 } from 'lucide-react';
import { INITIAL_VOCABULARY } from './data/vocabulary';
import {
  DEFAULT_N8N_WEBHOOK,
  DEFAULT_BRIDGE_URL,
  triggerGeminiImageGeneration,
  fetchGenerationProgress
} from './utils/n8nSync';
import QuizView from './components/QuizView';
import StudyView from './components/StudyView';
import SettingsImportModal from './components/SettingsImportModal';

const STORAGE_VOCAB_KEY = 'hoctienganhcungq_vocab_v1';
const STORAGE_N8N_KEY = 'hoctienganhcungq_n8n_url';
const STORAGE_BRIDGE_KEY = 'hoctienganhcungq_bridge_url';

export default function App() {
  const [activeTab, setActiveTab] = useState('quiz');
  const [vocabulary, setVocabulary] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VOCAB_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_VOCABULARY;
  });

  const [n8nWebhookUrl, setN8nWebhookUrl] = useState(
    () => localStorage.getItem(STORAGE_N8N_KEY) || DEFAULT_N8N_WEBHOOK
  );
  const [bridgeUrl, setBridgeUrl] = useState(
    () => localStorage.getItem(STORAGE_BRIDGE_KEY) || DEFAULT_BRIDGE_URL
  );
  const [imageManifest, setImageManifest] = useState({});
  const [generatingId, setGeneratingId] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(null);
  const [toast, setToast] = useState(null);

  const [voiceSettings, setVoiceSettings] = useState({
    lang: 'en-US',
    rate: 0.95
  });

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const loadManifest = useCallback(async () => {
    try {
      const res = await fetch(`/images/manifest.json?t=${Date.now()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.images) {
        setImageManifest(data.images);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadManifest();
  }, [loadManifest]);

  useEffect(() => {
    localStorage.setItem(STORAGE_N8N_KEY, n8nWebhookUrl);
  }, [n8nWebhookUrl]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BRIDGE_KEY, bridgeUrl);
  }, [bridgeUrl]);

  const handleImportedVocab = (items) => {
    setVocabulary(items);
    localStorage.setItem(STORAGE_VOCAB_KEY, JSON.stringify(items));
    showToast(`Đã nạp ${items.length} từ vựng từ file Excel!`, 'success');
  };

  const handleResetDefault = () => {
    setVocabulary(INITIAL_VOCABULARY);
    localStorage.removeItem(STORAGE_VOCAB_KEY);
    showToast(`Đã khôi phục ${INITIAL_VOCABULARY.length} từ vựng mặc định.`, 'info');
  };

  const handleGenerateImage = async (item) => {
    setGeneratingId(item.id);
    setGenerationProgress({
      step: 1,
      totalSteps: 5,
      label: 'Đang kết nối Gemini Browser Bridge...',
      detail: `Chuẩn bị tạo ảnh theo câu ví dụ cho "${item.word}"`,
      elapsedSec: 0
    });

    const pollTimer = setInterval(async () => {
      const prog = await fetchGenerationProgress(bridgeUrl);
      if (prog && prog.step) {
        setGenerationProgress(prog);
      }
    }, 1000);

    try {
      const res = await triggerGeminiImageGeneration(bridgeUrl, item);
      const displaySrc = res?.imageDataUrl || res?.localBridgeUrl || (res?.imageUrl ? `${res.imageUrl}?t=${Date.now()}` : null);
      if (displaySrc) {
        setImageManifest((prev) => ({
          ...prev,
          [item.id]: displaySrc
        }));
        const pubMsg = res?.publishInfo?.pushed
          ? ` Public URL: ${res.publicUrl}`
          : '';
        showToast(`Đã tạo ảnh Gemini cho "${item.word}"!${pubMsg}`, 'success');
      }
    } catch (err) {
      showToast(
        `Lỗi tạo ảnh Gemini: ${err.message}`,
        'error'
      );
    } finally {
      clearInterval(pollTimer);
      setGeneratingId(null);
      setGenerationProgress(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900">
                Học Tiếng Anh Cùng Q
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Thi Trắc Nghiệm • Hình Ảnh Gemini • Phát Âm • n8n
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'quiz', label: 'Làm bài thi', icon: GraduationCap },
              { id: 'study', label: `Thư viện (${vocabulary.length})`, icon: BookOpen },
              { id: 'settings', label: 'Excel & n8n', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Accent & Speed */}
          <div className="hidden items-center gap-2 sm:flex">
            <Volume2 className="h-4 w-4 text-slate-400" />
            <select
              value={voiceSettings.lang}
              onChange={(e) =>
                setVoiceSettings((prev) => ({ ...prev, lang: e.target.value }))
              }
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value="en-US">Giọng Mỹ (US)</option>
              <option value="en-GB">Giọng Anh (UK)</option>
            </select>
            <select
              value={voiceSettings.rate}
              onChange={(e) =>
                setVoiceSettings((prev) => ({ ...prev, rate: Number(e.target.value) }))
              }
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700"
            >
              <option value={0.75}>Chậm (0.75x)</option>
              <option value={0.95}>Chuẩn (1.0x)</option>
              <option value={1.15}>Nhanh (1.15x)</option>
            </select>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-2xl border px-4 py-3 text-sm font-semibold shadow-lg transition bg-slate-900 text-white border-slate-700">
          {toast.message}
        </div>
      )}

      {/* Main Content */}
      <main className="px-4 py-6 sm:py-8">
        {activeTab === 'quiz' && (
          <QuizView
            vocabulary={vocabulary}
            imageManifest={imageManifest}
            voiceSettings={voiceSettings}
            n8nWebhookUrl={n8nWebhookUrl}
            onGenerateImage={handleGenerateImage}
            generatingId={generatingId}
            generationProgress={generationProgress}
          />
        )}

        {activeTab === 'study' && (
          <StudyView
            vocabulary={vocabulary}
            imageManifest={imageManifest}
            voiceSettings={voiceSettings}
            onGenerateImage={handleGenerateImage}
            generatingId={generatingId}
            generationProgress={generationProgress}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsImportModal
            vocabCount={vocabulary.length}
            imageCount={Object.keys(imageManifest).length}
            n8nWebhookUrl={n8nWebhookUrl}
            setN8nWebhookUrl={setN8nWebhookUrl}
            bridgeUrl={bridgeUrl}
            setBridgeUrl={setBridgeUrl}
            onImportedVocab={handleImportedVocab}
            onResetDefault={handleResetDefault}
            onRefreshManifest={loadManifest}
          />
        )}
      </main>
    </div>
  );
}
