import React, { useState, useEffect, useMemo } from 'react';
import { GraduationCap, BookOpen, Settings, Volume2, PenTool, Presentation } from 'lucide-react';
import { INITIAL_VOCABULARY } from './data/vocabulary';
import { DEFAULT_N8N_WEBHOOK } from './utils/n8nSync';
import QuizView from './components/QuizView';
import StudyView from './components/StudyView';
import WritingView from './components/WritingView';
import MosPowerPointView from './components/mos/MosPowerPointView';
import SettingsImportModal from './components/SettingsImportModal';

const STORAGE_VOCAB_KEY = 'hoctienganhcungq_vocab_v3';
const STORAGE_N8N_KEY = 'hoctienganhcungq_n8n_url';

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
  const [imageManifest, setImageManifest] = useState(() => {
    const map = {};
    for (const item of INITIAL_VOCABULARY) {
      if (item.imageUrl) map[item.id] = item.imageUrl;
    }
    return map;
  });
  const [toast, setToast] = useState(null);

  const [voiceSettings, setVoiceSettings] = useState({
    lang: 'en-US',
    rate: 0.95
  });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_N8N_KEY, n8nWebhookUrl);
  }, [n8nWebhookUrl]);

  const imageCount = useMemo(
    () => vocabulary.filter((item) => Boolean(item.imageUrl || imageManifest[item.id])).length,
    [vocabulary, imageManifest]
  );

  const handleImportedVocab = (items) => {
    setVocabulary(items);
    const nextManifest = { ...imageManifest };
    for (const it of items) {
      if (it.imageUrl) nextManifest[it.id] = it.imageUrl;
    }
    setImageManifest(nextManifest);

    try {
      // Only cache text metadata if embedded data URLs exceed localStorage quota
      localStorage.setItem(STORAGE_VOCAB_KEY, JSON.stringify(items));
    } catch {
      const light = items.map((it) => ({
        ...it,
        imageUrl: it.imageUrl?.startsWith('data:') ? null : it.imageUrl
      }));
      try {
        localStorage.setItem(STORAGE_VOCAB_KEY, JSON.stringify(light));
      } catch {
        // ignore quota errors
      }
    }
    showToast(`Đã nạp ${items.length} từ vựng từ file Excel!`);
  };

  const handleResetDefault = () => {
    setVocabulary(INITIAL_VOCABULARY);
    const map = {};
    for (const item of INITIAL_VOCABULARY) {
      if (item.imageUrl) map[item.id] = item.imageUrl;
    }
    setImageManifest(map);
    localStorage.removeItem(STORAGE_VOCAB_KEY);
    showToast(`Đã khôi phục ${INITIAL_VOCABULARY.length} từ vựng kèm hình ảnh mặc định.`);
  };

  const tabs = [
    { id: 'quiz', label: 'Làm bài thi', shortLabel: 'Bài thi', icon: GraduationCap },
    { id: 'study', label: `Thư viện (${vocabulary.length})`, shortLabel: 'Thư viện', icon: BookOpen },
    { id: 'writing', label: 'Writing (2đ)', shortLabel: 'Writing', icon: PenTool },
    { id: 'mos', label: 'MOS PPT', shortLabel: 'MOS PPT', icon: Presentation },
    { id: 'settings', label: 'Cài đặt', shortLabel: 'Cài đặt', icon: Settings }
  ];

  const handleSwitchTab = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F9FA] text-slate-900 pb-20 md:pb-8">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#005F69]/15 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#005F69] text-white shadow-sm ring-2 ring-[#F26F33]/30">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm sm:text-base font-extrabold tracking-tight text-[#005F69]">
                  Học Tiếng Anh Cùng Q
                </span>
                <span className="rounded-md bg-[#F26F33] px-1.5 py-0.5 text-[10px] font-extrabold text-white tracking-wide">
                  UEH
                </span>
              </div>
              <div className="truncate text-[11px] font-medium text-slate-500">
                COB2 • {vocabulary.length} từ • Hình ảnh • Phát âm
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-[#E6F4F5] p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSwitchTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#005F69] text-white shadow-sm'
                      : 'text-[#004952]/75 hover:text-[#005F69]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Compact Voice Toggle (works on Mobile AND Desktop!) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Volume2 className="hidden sm:block h-4 w-4 text-slate-400" />
            <button
              type="button"
              onClick={() =>
                setVoiceSettings((prev) => ({
                  ...prev,
                  lang: prev.lang === 'en-US' ? 'en-GB' : 'en-US'
                }))
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 active:scale-95 cursor-pointer"
              title="Đổi giọng Mỹ (US) / Anh (UK)"
            >
              {voiceSettings.lang === 'en-US' ? 'US' : 'UK'}
            </button>
            <button
              type="button"
              onClick={() =>
                setVoiceSettings((prev) => ({
                  ...prev,
                  rate: prev.rate === 0.75 ? 0.95 : prev.rate === 0.95 ? 1.15 : 0.75
                }))
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 active:scale-95 cursor-pointer"
              title="Đổi tốc độ đọc"
            >
              {voiceSettings.rate === 0.95 ? '1.0x' : `${voiceSettings.rate}x`}
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 max-w-md rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="px-3.5 py-4 sm:px-4 sm:py-7">
        {activeTab === 'quiz' && (
          <QuizView
            vocabulary={vocabulary}
            imageManifest={imageManifest}
            voiceSettings={voiceSettings}
            n8nWebhookUrl={n8nWebhookUrl}
          />
        )}

        {activeTab === 'study' && (
          <StudyView
            vocabulary={vocabulary}
            imageManifest={imageManifest}
            voiceSettings={voiceSettings}
          />
        )}

        {activeTab === 'writing' && (
          <WritingView voiceSettings={voiceSettings} />
        )}

        {activeTab === 'mos' && (
          <MosPowerPointView n8nWebhookUrl={n8nWebhookUrl} />
        )}

        {activeTab === 'settings' && (
          <SettingsImportModal
            vocabCount={vocabulary.length}
            imageCount={imageCount}
            n8nWebhookUrl={n8nWebhookUrl}
            setN8nWebhookUrl={setN8nWebhookUrl}
            voiceSettings={voiceSettings}
            setVoiceSettings={setVoiceSettings}
            onImportedVocab={handleImportedVocab}
            onResetDefault={handleResetDefault}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#005F69]/15 bg-white/95 backdrop-blur-md md:hidden safe-pb">
        <div className="grid grid-cols-5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSwitchTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-bold transition cursor-pointer ${
                  active ? 'text-[#005F69]' : 'text-slate-500'
                }`}
              >
                <div
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#E6F4F5] text-[#005F69]' : ''
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
