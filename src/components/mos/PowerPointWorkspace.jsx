import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  Shapes,
  Table as TableIcon,
  BarChart3,
  Network,
  Video,
  Volume2,
  Link2,
  EyeOff,
  Play,
  MessageSquare,
  Sparkles,
  Grid3X3,
  Layers,
  ShieldCheck,
  Printer,
  Check,
  Star,
  Type
} from 'lucide-react';
import { PPT_THEMES } from '../../data/mosPowerPointData';

const RIBBON_TABS = [
  'File',
  'Home',
  'Insert',
  'Design',
  'Transitions',
  'Animations',
  'Slide Show',
  'Review',
  'View'
];

const LAYOUTS = [
  'Title Slide',
  'Title and Content',
  'Section Header',
  'Two Content',
  'Comparison',
  'Blank'
];

const TRANSITIONS = ['None', 'Fade', 'Push', 'Wipe', 'Split', 'Reveal', 'Gallery', 'Morph'];
const EFFECT_DIRS = ['Default', 'From Left', 'From Right', 'From Top', 'From Bottom'];
const ANIMATIONS = ['Appear', 'Fade', 'Fly In', 'Float In', 'Bounce', 'Pulse', 'Spin'];
const ANIM_STARTS = ['On Click', 'With Previous', 'After Previous'];
const SMARTARTS = ['Basic Process', 'Basic Cycle', 'Hierarchy', 'Vertical Bullet List'];
const CHARTS = ['Clustered Column', 'Pie Chart', 'Line Chart'];
const SHAPES = ['Rectangle', 'Oval', 'Arrow', 'Star', 'Cloud'];
const BG_COLORS = ['#FFFFFF', '#E6F4F5', '#FFF1EA', '#FEF3C7', '#F1F5F9', '#DBEAFE'];
const FILL_COLORS = ['#005F69', '#F26F33', '#1D4ED8', '#16A34A', '#DC2626', '#1F2937'];

export default function PowerPointWorkspace({
  presentation,
  onChange,
  activeSlideIdx,
  setActiveSlideIdx,
  selectedElId,
  setSelectedElId
}) {
  const [ribbonTab, setRibbonTab] = useState('Home');
  const [actionToast, setActionToast] = useState('');

  // Inline modal/input states
  const [sectionName, setSectionName] = useState('');
  const [hyperlinkInput, setHyperlinkInput] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [footerDraft, setFooterDraft] = useState({
    text: presentation.footer?.text || '',
    showSlideNumber: Boolean(presentation.footer?.showSlideNumber),
    dontShowOnTitle: Boolean(presentation.footer?.dontShowOnTitle)
  });
  const [customShowName, setCustomShowName] = useState('');
  const [customShowSlides, setCustomShowSlides] = useState([0]);
  const [tableDims, setTableDims] = useState({ cols: 3, rows: 4 });
  const [showFooterPanel, setShowFooterPanel] = useState(false);
  const [showCustomShowPanel, setShowCustomShowPanel] = useState(false);
  const [showSlideMaster, setShowSlideMaster] = useState(false);

  const safeIdx = Math.min(activeSlideIdx, Math.max(0, presentation.slides.length - 1));
  const slide = presentation.slides[safeIdx];
  const selectedEl = slide?.elements?.find((e) => e.id === selectedElId) || null;
  const theme = PPT_THEMES[presentation.theme] || PPT_THEMES.Office;

  const notify = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(''), 2200);
  };

  const updatePres = (updater, msg) => {
    const next = JSON.parse(JSON.stringify(presentation));
    updater(next);
    onChange(next);
    if (msg) notify(msg);
  };

  const updateCurrentSlide = (updater, msg) => {
    updatePres((p) => {
      if (p.slides[safeIdx]) updater(p.slides[safeIdx], p);
    }, msg);
  };

  const updateSelectedElement = (updater, msg) => {
    if (!selectedElId) {
      notify('Hãy bấm chọn 1 đối tượng trên slide trước!');
      return;
    }
    updateCurrentSlide((s) => {
      const target = s.elements.find((e) => e.id === selectedElId);
      if (target) updater(target);
    }, msg);
  };

  // Slide management actions
  const addSlide = (layout) => {
    updatePres((p) => {
      const newId = `s-${Date.now()}`;
      const newSlide = {
        id: newId,
        layout,
        title: `New ${layout} Slide`,
        subtitle: '',
        hidden: false,
        background: null,
        notes: '',
        transition: { type: 'None', effect: 'Default', duration: 1.0, advanceAfter: null },
        comments: [],
        elements: []
      };
      p.slides.splice(safeIdx + 1, 0, newSlide);
    }, `Đã thêm Slide mới (${layout})`);
    setActiveSlideIdx(safeIdx + 1);
    setSelectedElId(null);
  };

  const duplicateSlide = () => {
    updatePres((p) => {
      const copy = JSON.parse(JSON.stringify(p.slides[safeIdx]));
      copy.id = `s-dup-${Date.now()}`;
      p.slides.splice(safeIdx + 1, 0, copy);
    }, 'Đã nhân bản Slide');
    setActiveSlideIdx(safeIdx + 1);
  };

  const deleteSlide = () => {
    if (presentation.slides.length <= 1) {
      notify('Không thể xóa slide duy nhất!');
      return;
    }
    updatePres((p) => {
      p.slides.splice(safeIdx, 1);
    }, 'Đã xóa Slide');
    setActiveSlideIdx(Math.max(0, safeIdx - 1));
    setSelectedElId(null);
  };

  const moveSlide = (delta) => {
    const targetIdx = safeIdx + delta;
    if (targetIdx < 0 || targetIdx >= presentation.slides.length) return;
    updatePres((p) => {
      const [moved] = p.slides.splice(safeIdx, 1);
      p.slides.splice(targetIdx, 0, moved);
    }, `Đã di chuyển slide sang vị trí ${targetIdx + 1}`);
    setActiveSlideIdx(targetIdx);
  };

  const addElement = (el, msg) => {
    const newId = `el-${Date.now()}-${Math.floor(Math.random() * 100)}`;
    updateCurrentSlide((s) => {
      s.elements.push({ id: newId, style: {}, animation: null, ...el });
    }, msg);
    setSelectedElId(newId);
  };

  const insertOrConvertSmartArt = (smartArtType) => {
    if (selectedEl && selectedEl.type === 'text') {
      updateCurrentSlide((s) => {
        const idx = s.elements.findIndex((e) => e.id === selectedEl.id);
        if (idx !== -1) {
          s.elements[idx] = {
            ...s.elements[idx],
            type: 'smartart',
            smartArtType,
            items: (s.elements[idx].content || 'Step 1\nStep 2\nStep 3')
              .split('\n')
              .filter(Boolean)
          };
        }
      }, `Đã chuyển văn bản thành SmartArt (${smartArtType})`);
    } else {
      addElement(
        {
          type: 'smartart',
          smartArtType,
          label: `SmartArt: ${smartArtType}`,
          items: ['Step 1', 'Step 2', 'Step 3']
        },
        `Đã chèn SmartArt (${smartArtType})`
      );
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-md">
      {/* PowerPoint Authentic Orange Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#B7472A] px-3 py-1.5 text-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white/20 text-xs font-black">
            P
          </span>
          <span className="truncate text-xs font-bold">{presentation.fileName}</span>
          <span className="hidden sm:inline rounded bg-black/20 px-2 py-0.5 text-[10px] font-semibold">
            Theme: {presentation.theme} • {presentation.slideSize}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          {actionToast && (
            <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
              ✓ {actionToast}
            </span>
          )}
          <span className="rounded bg-white/15 px-2 py-0.5 font-semibold">
            Slide {safeIdx + 1}/{presentation.slides.length}
          </span>
        </div>
      </div>

      {/* Ribbon Tab Bar */}
      <div className="flex items-center gap-0.5 overflow-x-auto no-scrollbar border-b border-slate-200 bg-[#F3F2F1] px-2 pt-1">
        {RIBBON_TABS.map((tab) => {
          const active = ribbonTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setRibbonTab(tab);
                setShowFooterPanel(false);
                setShowCustomShowPanel(false);
                setShowSlideMaster(false);
              }}
              className={`shrink-0 rounded-t-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                tab === 'File'
                  ? active
                    ? 'bg-[#B7472A] text-white'
                    : 'bg-[#B7472A]/90 text-white hover:bg-[#B7472A]'
                  : active
                  ? 'border-x border-t border-slate-200 bg-white text-[#B7472A]'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Ribbon Toolbars */}
      <div className="min-h-[86px] border-b border-slate-200 bg-white px-3 py-2.5 text-xs">
        {/* FILE TAB */}
        {ribbonTab === 'File' && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                updatePres((p) => {
                  p.documentInspected = true;
                  p.personalInfoRemoved = true;
                }, 'Đã chạy Inspect Document & xóa thông tin cá nhân ẩn')
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-bold cursor-pointer ${
                presentation.personalInfoRemoved
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-[#B7472A]" />
              Inspect Document & Remove Personal Info
            </button>

            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-bold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(presentation.embedFonts)}
                onChange={(e) =>
                  updatePres(
                    (p) => (p.embedFonts = e.target.checked),
                    e.target.checked ? 'Đã bật Embed Fonts in File' : 'Đã tắt Embed Fonts'
                  )
                }
              />
              Embed Fonts in File
            </label>

            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5">
              <Printer className="h-4 w-4 text-slate-600" />
              <span className="font-bold text-slate-600">Print:</span>
              <select
                value={presentation.printHandouts}
                onChange={(e) =>
                  updatePres(
                    (p) => (p.printHandouts = e.target.value),
                    `Print Handouts: ${e.target.value}`
                  )
                }
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
              >
                <option value="Full Page Slides">Full Page Slides</option>
                <option value="3 Slides Handouts">3 Slides Handouts</option>
                <option value="6 Slides Handouts">6 Slides Handouts</option>
              </select>
              <select
                value={presentation.printColor}
                onChange={(e) =>
                  updatePres(
                    (p) => (p.printColor = e.target.value),
                    `Print Color: ${e.target.value}`
                  )
                }
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
              >
                <option value="Color">Color</option>
                <option value="Grayscale">Grayscale</option>
                <option value="Pure Black and White">Pure Black and White</option>
              </select>
            </div>
          </div>
        )}

        {/* HOME TAB */}
        {ribbonTab === 'Home' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* New Slide */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
              <Plus className="h-3.5 w-3.5 text-[#B7472A]" />
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    addSlide(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="" disabled>
                  New Slide...
                </option>
                {LAYOUTS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={duplicateSlide}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate Slide
            </button>

            <button
              type="button"
              onClick={deleteSlide}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Slide
            </button>

            {/* Change Layout */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
              <span className="font-semibold text-slate-500">Layout:</span>
              <select
                value={slide?.layout || 'Title and Content'}
                onChange={(e) =>
                  updateCurrentSlide((s) => (s.layout = e.target.value), `Đổi Layout: ${e.target.value}`)
                }
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                {LAYOUTS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Add Section */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
              <input
                type="text"
                value={sectionName}
                onChange={(e) => setSectionName(e.target.value)}
                placeholder="Tên Section..."
                className="w-24 bg-white rounded border border-slate-200 px-1.5 py-0.5 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const name = sectionName.trim();
                  if (!name) return notify('Nhập tên Section trước!');
                  updatePres((p) => {
                    p.sections = p.sections.filter((s) => s.startSlideIndex !== safeIdx);
                    p.sections.push({ id: `sec-${Date.now()}`, name, startSlideIndex: safeIdx });
                    p.sections.sort((a, b) => a.startSlideIndex - b.startSlideIndex);
                  }, `Đã thêm Section "${name}" tại Slide ${safeIdx + 1}`);
                  setSectionName('');
                }}
                className="rounded bg-[#005F69] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#004952] cursor-pointer"
              >
                + Section
              </button>
            </div>

            {/* Formatting for Selected Object */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, bold: !el.style?.bold }),
                    'Đã bật/tắt Bold'
                  )
                }
                className={`rounded p-1 cursor-pointer ${
                  selectedEl?.style?.bold ? 'bg-[#005F69] text-white' : 'hover:bg-slate-200'
                }`}
                title="Bold"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, italic: !el.style?.italic }),
                    'Đã bật/tắt Italic'
                  )
                }
                className={`rounded p-1 cursor-pointer ${
                  selectedEl?.style?.italic ? 'bg-[#005F69] text-white' : 'hover:bg-slate-200'
                }`}
                title="Italic"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, align: 'left' }),
                    'Căn trái'
                  )
                }
                className={`rounded p-1 cursor-pointer ${
                  selectedEl?.style?.align === 'left' ? 'bg-[#005F69] text-white' : 'hover:bg-slate-200'
                }`}
                title="Align Left"
              >
                <AlignLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, align: 'center' }),
                    'Căn giữa'
                  )
                }
                className={`rounded p-1 cursor-pointer ${
                  selectedEl?.style?.align === 'center' ? 'bg-[#005F69] text-white' : 'hover:bg-slate-200'
                }`}
                title="Align Center"
              >
                <AlignCenter className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, align: 'right' }),
                    'Căn phải'
                  )
                }
                className={`rounded p-1 cursor-pointer ${
                  selectedEl?.style?.align === 'right' ? 'bg-[#005F69] text-white' : 'hover:bg-slate-200'
                }`}
                title="Align Right"
              >
                <AlignRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, shadow: !el.style?.shadow }),
                    'Đã bật/tắt Shadow'
                  )
                }
                className={`rounded px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                  selectedEl?.style?.shadow ? 'bg-[#005F69] text-white' : 'bg-white border border-slate-200'
                }`}
              >
                Shadow
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelectedElement(
                    (el) => (el.style = { ...el.style, border: !el.style?.border }),
                    'Đã bật/tắt Border'
                  )
                }
                className={`rounded px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                  selectedEl?.style?.border ? 'bg-[#005F69] text-white' : 'bg-white border border-slate-200'
                }`}
              >
                Border
              </button>

              <div className="flex items-center gap-1 pl-1">
                <span className="text-[10px] font-semibold text-slate-500">Color/Fill:</span>
                {FILL_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      updateSelectedElement((el) => {
                        el.style = {
                          ...el.style,
                          ...(el.type === 'shape' ? { fill: hex } : { color: hex })
                        };
                      }, `Đổi màu ${hex}`)
                    }
                    className="h-4 w-4 rounded-full border border-slate-300 cursor-pointer"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* INSERT TAB */}
        {ribbonTab === 'Insert' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Table */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <TableIcon className="h-3.5 w-3.5 text-[#B7472A]" />
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={tableDims.cols}
                  onChange={(e) => setTableDims((d) => ({ ...d, cols: Number(e.target.value) }))}
                  className="w-10 rounded border border-slate-300 bg-white px-1 py-0.5 text-center text-xs"
                />
                <span>×</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={tableDims.rows}
                  onChange={(e) => setTableDims((d) => ({ ...d, rows: Number(e.target.value) }))}
                  className="w-10 rounded border border-slate-300 bg-white px-1 py-0.5 text-center text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    addElement(
                      {
                        type: 'table',
                        cols: tableDims.cols,
                        rows: tableDims.rows,
                        label: `Table ${tableDims.cols}×${tableDims.rows}`
                      },
                      `Đã chèn bảng ${tableDims.cols}×${tableDims.rows}`
                    )
                  }
                  className="rounded bg-[#005F69] px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  + Table
                </button>
              </div>

              {/* Picture */}
              <button
                type="button"
                onClick={() =>
                  addElement({ type: 'image', label: 'Inserted Picture' }, 'Đã chèn hình ảnh')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold hover:bg-slate-100 cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5 text-emerald-600" /> Insert Picture
              </button>

              {/* Shapes */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <Shapes className="h-3.5 w-3.5 text-blue-600" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addElement(
                        {
                          type: 'shape',
                          shapeType: e.target.value,
                          label: `${e.target.value} Shape`,
                          style: { fill: theme.accent }
                        },
                        `Đã chèn hình khối ${e.target.value}`
                      );
                      e.target.value = '';
                    }
                  }}
                  className="bg-transparent text-xs font-bold cursor-pointer focus:outline-none"
                >
                  <option value="" disabled>
                    Shapes...
                  </option>
                  {SHAPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* SmartArt */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <Network className="h-3.5 w-3.5 text-purple-600" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      insertOrConvertSmartArt(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="bg-transparent text-xs font-bold cursor-pointer focus:outline-none"
                >
                  <option value="" disabled>
                    SmartArt...
                  </option>
                  {SMARTARTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chart */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <BarChart3 className="h-3.5 w-3.5 text-amber-600" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addElement(
                        {
                          type: 'chart',
                          chartType: e.target.value,
                          label: e.target.value
                        },
                        `Đã chèn biểu đồ ${e.target.value}`
                      );
                      e.target.value = '';
                    }
                  }}
                  className="bg-transparent text-xs font-bold cursor-pointer focus:outline-none"
                >
                  <option value="" disabled>
                    Chart...
                  </option>
                  {CHARTS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Text Box */}
              <button
                type="button"
                onClick={() =>
                  addElement(
                    { type: 'text', label: 'Text Box', content: 'New text content' },
                    'Đã chèn Text Box'
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold hover:bg-slate-100 cursor-pointer"
              >
                <Type className="h-3.5 w-3.5" /> Text Box
              </button>

              {/* Video & Audio */}
              <button
                type="button"
                onClick={() =>
                  addElement({ type: 'video', label: 'Presentation Video.mp4' }, 'Đã chèn Video')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold hover:bg-slate-100 cursor-pointer"
              >
                <Video className="h-3.5 w-3.5 text-rose-600" /> Insert Video
              </button>

              <button
                type="button"
                onClick={() =>
                  addElement({ type: 'audio', label: 'Narration Audio.mp3' }, 'Đã chèn Audio')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold hover:bg-slate-100 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-cyan-600" /> Insert Audio
              </button>

              {/* Header & Footer */}
              <button
                type="button"
                onClick={() => {
                  setFooterDraft({
                    text: presentation.footer?.text || '',
                    showSlideNumber: Boolean(presentation.footer?.showSlideNumber),
                    dontShowOnTitle: Boolean(presentation.footer?.dontShowOnTitle)
                  });
                  setShowFooterPanel((v) => !v);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#005F69]/30 bg-[#E6F4F5] px-2.5 py-1.5 font-bold text-[#005F69] cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5" /> Header & Footer
              </button>

              {/* Hyperlink */}
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1">
                <Link2 className="h-3.5 w-3.5 text-blue-600" />
                <input
                  type="text"
                  value={hyperlinkInput}
                  onChange={(e) => setHyperlinkInput(e.target.value)}
                  placeholder="https://..."
                  className="w-28 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!hyperlinkInput.trim()) return notify('Nhập URL trước!');
                    updateSelectedElement(
                      (el) => (el.hyperlink = hyperlinkInput.trim()),
                      `Đã gắn Hyperlink ${hyperlinkInput.trim()}`
                    );
                    setHyperlinkInput('');
                  }}
                  className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                >
                  Link
                </button>
              </div>
            </div>

            {showFooterPanel && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#005F69]/30 bg-[#E6F4F5]/60 p-2.5">
                <input
                  type="text"
                  value={footerDraft.text}
                  onChange={(e) => setFooterDraft((f) => ({ ...f, text: e.target.value }))}
                  placeholder="Nội dung Footer..."
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                />
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={footerDraft.showSlideNumber}
                    onChange={(e) =>
                      setFooterDraft((f) => ({ ...f, showSlideNumber: e.target.checked }))
                    }
                  />
                  Slide Number
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold">
                  <input
                    type="checkbox"
                    checked={footerDraft.dontShowOnTitle}
                    onChange={(e) =>
                      setFooterDraft((f) => ({ ...f, dontShowOnTitle: e.target.checked }))
                    }
                  />
                  Don&apos;t show on title slide
                </label>
                <button
                  type="button"
                  onClick={() => {
                    updatePres((p) => {
                      p.footer = {
                        enabled: true,
                        text: footerDraft.text,
                        showSlideNumber: footerDraft.showSlideNumber,
                        dontShowOnTitle: footerDraft.dontShowOnTitle
                      };
                    }, 'Đã áp dụng Header & Footer cho toàn bộ slide');
                    setShowFooterPanel(false);
                  }}
                  className="rounded-lg bg-[#005F69] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                >
                  Apply to All
                </button>
              </div>
            )}
          </div>
        )}

        {/* DESIGN TAB */}
        {ribbonTab === 'Design' && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-slate-500">Themes:</span>
              {Object.values(PPT_THEMES).map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => updatePres((p) => (p.theme = t.name), `Đã áp dụng Theme "${t.name}"`)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-bold transition cursor-pointer ${
                    presentation.theme === t.name
                      ? 'border-[#B7472A] bg-[#FFF1EA] text-[#B7472A] ring-1 ring-[#B7472A]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: t.accent }}
                  />
                  {t.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <span className="font-bold text-slate-500">Slide Size:</span>
              {['16:9', '4:3'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updatePres((p) => (p.slideSize = sz), `Slide Size: ${sz}`)}
                  className={`rounded px-2 py-0.5 font-bold cursor-pointer ${
                    presentation.slideSize === sz ? 'bg-[#005F69] text-white' : 'bg-white border border-slate-200'
                  }`}
                >
                  {sz === '16:9' ? 'Widescreen (16:9)' : 'Standard (4:3)'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <span className="font-bold text-slate-500">Background:</span>
              {BG_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() =>
                    updateCurrentSlide((s) => (s.background = hex), `Đổi nền Slide ${safeIdx + 1}`)
                  }
                  className={`h-5 w-5 rounded border cursor-pointer ${
                    slide?.background === hex ? 'ring-2 ring-[#B7472A]' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
              <button
                type="button"
                onClick={() =>
                  updatePres((p) => {
                    const bg = p.slides[safeIdx]?.background || '#FFFFFF';
                    p.slides.forEach((s) => (s.background = bg));
                  }, 'Đã áp dụng Background cho tất cả slide')
                }
                className="ml-1 rounded bg-[#005F69] px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
              >
                Apply to All
              </button>
            </div>
          </div>
        )}

        {/* TRANSITIONS TAB */}
        {ribbonTab === 'Transitions' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {TRANSITIONS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  onClick={() =>
                    updateCurrentSlide(
                      (s) => (s.transition = { ...s.transition, type: tr }),
                      `Transition: ${tr}`
                    )
                  }
                  className={`rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                    slide?.transition?.type === tr
                      ? 'border-[#B7472A] bg-[#FFF1EA] text-[#B7472A]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tr}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <span className="font-semibold text-slate-500">Effect:</span>
              <select
                value={slide?.transition?.effect || 'Default'}
                onChange={(e) =>
                  updateCurrentSlide(
                    (s) => (s.transition = { ...s.transition, effect: e.target.value }),
                    `Effect: ${e.target.value}`
                  )
                }
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
              >
                {EFFECT_DIRS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <span className="font-semibold text-slate-500">Duration (s):</span>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="5"
                value={slide?.transition?.duration ?? 1.0}
                onChange={(e) =>
                  updateCurrentSlide((s) => (s.transition.duration = Number(e.target.value)))
                }
                className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
              />

              <span className="font-semibold text-slate-500">Advance After (s):</span>
              <input
                type="number"
                min="0"
                max="60"
                placeholder="--"
                value={slide?.transition?.advanceAfter ?? ''}
                onChange={(e) =>
                  updateCurrentSlide(
                    (s) =>
                      (s.transition.advanceAfter =
                        e.target.value === '' ? null : Number(e.target.value))
                  )
                }
                className="w-14 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
              />

              <button
                type="button"
                onClick={() =>
                  updatePres((p) => {
                    const tpl = { ...p.slides[safeIdx].transition };
                    p.slides.forEach((s) => (s.transition = { ...tpl }));
                  }, 'Đã áp dụng Transition cho TẤT CẢ slide (Apply To All)')
                }
                className="rounded-lg bg-[#005F69] px-3 py-1 font-bold text-white hover:bg-[#004952] cursor-pointer"
              >
                Apply To All
              </button>
            </div>
          </div>
        )}

        {/* ANIMATIONS TAB */}
        {ribbonTab === 'Animations' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">
              {selectedEl ? `Đang chọn: ${selectedEl.label}` : 'Chưa chọn đối tượng trên slide'}
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {ANIMATIONS.map((an) => (
                <button
                  key={an}
                  type="button"
                  onClick={() =>
                    updateSelectedElement((el) => {
                      el.animation = {
                        type: an,
                        effect: el.animation?.effect || 'Default',
                        start: el.animation?.start || 'On Click'
                      };
                    }, `Animation: ${an}`)
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                    selectedEl?.animation?.type === an
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Star className="h-3 w-3 text-emerald-600" />
                  {an}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <span className="font-semibold text-slate-500">Effect:</span>
              <select
                value={selectedEl?.animation?.effect || 'Default'}
                onChange={(e) =>
                  updateSelectedElement(
                    (el) =>
                      (el.animation = {
                        type: el.animation?.type || 'Appear',
                        start: el.animation?.start || 'On Click',
                        effect: e.target.value
                      }),
                    `Animation Effect: ${e.target.value}`
                  )
                }
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
              >
                {EFFECT_DIRS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <span className="font-semibold text-slate-500">Start:</span>
              <select
                value={selectedEl?.animation?.start || 'On Click'}
                onChange={(e) =>
                  updateSelectedElement(
                    (el) =>
                      (el.animation = {
                        type: el.animation?.type || 'Appear',
                        effect: el.animation?.effect || 'Default',
                        start: e.target.value
                      }),
                    `Start: ${e.target.value}`
                  )
                }
                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-bold"
              >
                {ANIM_STARTS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* SLIDE SHOW TAB */}
        {ribbonTab === 'Slide Show' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  updateCurrentSlide(
                    (s) => (s.hidden = !s.hidden),
                    slide?.hidden ? 'Đã hiện lại Slide' : 'Đã ẩn Slide (Hide Slide)'
                  )
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-bold cursor-pointer ${
                  slide?.hidden
                    ? 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <EyeOff className="h-4 w-4" /> {slide?.hidden ? 'Unhide Slide' : 'Hide Slide'}
              </button>

              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
                <Play className="h-3.5 w-3.5 text-[#005F69]" />
                <span className="font-bold text-slate-600">Set Up Slide Show:</span>
                <select
                  value={presentation.slideShowMode}
                  onChange={(e) =>
                    updatePres(
                      (p) => (p.slideShowMode = e.target.value),
                      `Slide Show Mode: ${e.target.value}`
                    )
                  }
                  className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold"
                >
                  <option value="Speaker">Presented by a speaker</option>
                  <option value="Kiosk">Browsed at a kiosk (full screen)</option>
                </select>
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(presentation.loopContinuously)}
                    onChange={(e) =>
                      updatePres(
                        (p) => (p.loopContinuously = e.target.checked),
                        'Đã cập nhật Loop continuously'
                      )
                    }
                  />
                  Loop continuously
                </label>
              </div>

              <button
                type="button"
                onClick={() => setShowCustomShowPanel((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#005F69]/30 bg-[#E6F4F5] px-3 py-1.5 font-bold text-[#005F69] cursor-pointer"
              >
                <Layers className="h-4 w-4" /> Custom Slide Show ({presentation.customShows.length})
              </button>
            </div>

            {showCustomShowPanel && (
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#005F69]/30 bg-[#E6F4F5]/60 p-2.5">
                <input
                  type="text"
                  value={customShowName}
                  onChange={(e) => setCustomShowName(e.target.value)}
                  placeholder="Tên Custom Show..."
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  {presentation.slides.map((sl, i) => {
                    const checked = customShowSlides.includes(i);
                    return (
                      <label
                        key={sl.id}
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                          checked ? 'border-[#005F69] bg-[#005F69] text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCustomShowSlides((prev) =>
                              prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i].sort()
                            )
                          }
                          className="hidden"
                        />
                        Slide {i + 1}
                      </label>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!customShowName.trim() || customShowSlides.length === 0) {
                      return notify('Nhập tên và chọn ít nhất 1 slide!');
                    }
                    updatePres((p) => {
                      p.customShows.push({
                        name: customShowName.trim(),
                        slideIndices: [...customShowSlides]
                      });
                    }, `Đã lưu Custom Show "${customShowName.trim()}"`);
                    setCustomShowName('');
                    setShowCustomShowPanel(false);
                  }}
                  className="rounded-lg bg-[#005F69] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                >
                  Lưu Custom Show
                </button>
              </div>
            )}
          </div>
        )}

        {/* REVIEW TAB */}
        {ribbonTab === 'Review' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
              <MessageSquare className="h-4 w-4 text-[#005F69]" />
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Nội dung Comment mới..."
                className="w-44 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!commentInput.trim()) return notify('Nhập nội dung Comment!');
                  updateCurrentSlide((s) => {
                    s.comments.push({
                      id: `c-${Date.now()}`,
                      author: 'Candidate',
                      text: commentInput.trim()
                    });
                  }, 'Đã thêm Comment');
                  setCommentInput('');
                }}
                className="rounded bg-[#005F69] px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
              >
                Add Comment
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                updateCurrentSlide((s) => (s.comments = []), 'Đã xóa toàn bộ Comments trên slide này')
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete All Comments ({slide?.comments?.length || 0})
            </button>
          </div>
        )}

        {/* VIEW TAB */}
        {ribbonTab === 'View' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              {['Normal', 'Slide Sorter'].map((vm) => (
                <button
                  key={vm}
                  type="button"
                  onClick={() => updatePres((p) => (p.viewMode = vm), `Chế độ xem: ${vm}`)}
                  className={`rounded-lg border px-3 py-1.5 font-bold cursor-pointer ${
                    presentation.viewMode === vm
                      ? 'border-[#005F69] bg-[#005F69] text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-800'
                  }`}
                >
                  {vm}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowSlideMaster((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-bold cursor-pointer ${
                  showSlideMaster
                    ? 'border-[#B7472A] bg-[#FFF1EA] text-[#B7472A]'
                    : 'border-slate-300 bg-slate-50 text-slate-800'
                }`}
              >
                <Sparkles className="h-4 w-4" /> Slide Master
              </button>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(presentation.showGridlines)}
                  onChange={(e) =>
                    updatePres((p) => (p.showGridlines = e.target.checked), 'Đã bật/tắt Gridlines')
                  }
                />
                <Grid3X3 className="h-3.5 w-3.5" /> Gridlines
              </label>

              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(presentation.showRuler)}
                  onChange={(e) =>
                    updatePres((p) => (p.showRuler = e.target.checked), 'Đã bật/tắt Ruler')
                  }
                />
                Ruler
              </label>
            </div>

            {showSlideMaster && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#B7472A]/30 bg-[#FFF1EA]/70 p-2.5">
                <span className="font-extrabold text-[#B7472A]">Slide Master Tools:</span>
                <button
                  type="button"
                  onClick={() =>
                    updatePres(
                      (p) => (p.slideMaster.logoInserted = true),
                      'Đã chèn Master Logo vào Slide Master'
                    )
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                    presentation.slideMaster?.logoInserted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#005F69] text-white'
                  }`}
                >
                  {presentation.slideMaster?.logoInserted ? '✓ Master Logo Added' : '+ Insert Master Logo'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updatePres(
                      (p) => (p.slideMaster.customLayoutAdded = true),
                      'Đã thêm Custom Layout vào Slide Master'
                    )
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                    presentation.slideMaster?.customLayoutAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#F26F33] text-white'
                  }`}
                >
                  {presentation.slideMaster?.customLayoutAdded ? '✓ Custom Layout Added' : '+ Add Custom Layout'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Workspace Area: Slide Sorter OR Normal (Thumbnails + Interactive Canvas) */}
      {presentation.viewMode === 'Slide Sorter' ? (
        <div className="bg-slate-100 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">
              Slide Sorter View — Bấm vào slide để chọn hoặc chuyển lại Normal View
            </span>
            <button
              type="button"
              onClick={() => updatePres((p) => (p.viewMode = 'Normal'))}
              className="rounded-lg bg-[#005F69] px-3 py-1 text-xs font-bold text-white cursor-pointer"
            >
              Về Normal View
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {presentation.slides.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => {
                  setActiveSlideIdx(idx);
                  setSelectedElId(null);
                }}
                className={`relative rounded-xl border-2 bg-white p-3 text-left transition cursor-pointer ${
                  idx === safeIdx ? 'border-[#B7472A] shadow-md' : 'border-slate-200 hover:border-slate-400'
                } ${sl.hidden ? 'opacity-50' : ''}`}
              >
                <div className="text-[10px] font-extrabold text-slate-400">Slide {idx + 1}</div>
                <div className="mt-1 truncate text-xs font-bold text-slate-800">{sl.title}</div>
                <div className="mt-0.5 text-[10px] text-slate-500">{sl.layout}</div>
                {sl.hidden && (
                  <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                    Hidden
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] bg-[#E6E6E6]">
          {/* Left Slide Thumbnail Pane */}
          <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto md:max-h-[420px] border-b md:border-b-0 md:border-r border-slate-300 bg-[#F3F2F1] p-2.5 no-scrollbar">
            {presentation.slides.map((sl, idx) => {
              const sec = presentation.sections.find((s) => s.startSlideIndex === idx);
              const isSelected = idx === safeIdx;
              return (
                <div key={sl.id} className="shrink-0 w-36 md:w-full space-y-1">
                  {sec && (
                    <div className="truncate rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-extrabold text-[#005F69]">
                      ▾ {sec.name}
                    </div>
                  )}
                  <div
                    onClick={() => {
                      setActiveSlideIdx(idx);
                      setSelectedElId(null);
                    }}
                    className={`relative rounded-lg border-2 p-2 transition cursor-pointer ${
                      isSelected
                        ? 'border-[#B7472A] bg-white shadow-sm'
                        : 'border-slate-300 bg-white/90 hover:border-slate-400'
                    } ${sl.hidden ? 'opacity-55' : ''}`}
                    style={{ backgroundColor: sl.background || theme.bg }}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                      <span className={sl.hidden ? 'line-through text-rose-600' : ''}>
                        {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        {sl.transition?.type && sl.transition.type !== 'None' && (
                          <Star className="h-3 w-3 text-[#B7472A] fill-current" title={`Transition: ${sl.transition.type}`} />
                        )}
                        {sl.hidden && <EyeOff className="h-3 w-3 text-rose-600" />}
                        {isSelected && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSlide(-1);
                              }}
                              disabled={idx === 0}
                              className="rounded bg-slate-200 p-0.5 hover:bg-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Di chuyển lên"
                            >
                              <ArrowUp className="h-2.5 w-2.5 text-slate-800" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveSlide(1);
                              }}
                              disabled={idx === presentation.slides.length - 1}
                              className="rounded bg-slate-200 p-0.5 hover:bg-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Di chuyển xuống"
                            >
                              <ArrowDown className="h-2.5 w-2.5 text-slate-800" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      className="mt-1 truncate text-[11px] font-extrabold"
                      style={{ color: theme.title }}
                    >
                      {sl.title}
                    </div>
                    <div className="truncate text-[9px] text-slate-400">{sl.layout}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center Interactive Slide Canvas */}
          <div className="flex flex-col items-center justify-center p-3 sm:p-5">
            <div
              onClick={() => setSelectedElId(null)}
              className={`relative w-full overflow-hidden rounded-lg border border-slate-300 shadow-lg transition-all ${
                presentation.slideSize === '4:3'
                  ? 'max-w-[500px] aspect-[4/3]'
                  : 'max-w-[640px] aspect-[16/9]'
              }`}
              style={{
                backgroundColor: slide?.background || theme.bg,
                backgroundImage: presentation.showGridlines
                  ? 'radial-gradient(rgba(0,95,105,0.22) 1px, transparent 1px)'
                  : undefined,
                backgroundSize: presentation.showGridlines ? '20px 20px' : undefined
              }}
            >
              {/* Theme top accent bar */}
              <div className="h-2 w-full" style={{ backgroundColor: theme.accent }} />

              {/* Master Logo Badge */}
              {presentation.slideMaster?.logoInserted && (
                <div className="absolute right-3 top-4 rounded-md bg-[#005F69] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-sm">
                  UEH LOGO
                </div>
              )}

              {/* Comments indicator */}
              {(slide?.comments?.length || 0) > 0 && (
                <div className="absolute left-3 top-4 inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  <MessageSquare className="h-3 w-3" />
                  {slide.comments.length} Comment: {slide.comments[0].text}
                </div>
              )}

              {/* Slide Content */}
              <div className="flex h-[calc(100%-34px)] flex-col justify-between p-4 sm:p-6">
                <div>
                  <div
                    className={`font-extrabold leading-tight ${
                      slide?.layout === 'Title Slide'
                        ? 'mt-4 text-center text-xl sm:text-2xl'
                        : 'text-base sm:text-xl'
                    }`}
                    style={{ color: theme.title }}
                  >
                    {slide?.title}
                  </div>
                  {slide?.subtitle && (
                    <div
                      className={`mt-1 text-xs sm:text-sm font-medium text-slate-600 ${
                        slide?.layout === 'Title Slide' ? 'text-center' : ''
                      }`}
                    >
                      {slide.subtitle}
                    </div>
                  )}
                </div>

                {/* Interactive Selectable Elements */}
                <div className="my-auto flex flex-wrap items-center justify-center gap-2.5 py-2">
                  {slide?.elements?.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-3 text-[11px] text-slate-400">
                      Layout: {slide.layout} — Dùng thanh Ribbon phía trên để chèn đối tượng
                    </div>
                  ) : (
                    slide.elements.map((el) => {
                      const isSel = el.id === selectedElId;
                      return (
                        <div
                          key={el.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedElId(el.id);
                          }}
                          className={`relative rounded-xl border-2 px-3 py-2 transition cursor-pointer ${
                            isSel
                              ? 'border-blue-600 ring-2 ring-blue-300/60'
                              : 'border-slate-200 hover:border-blue-400'
                          } ${el.style?.shadow ? 'shadow-lg' : ''} ${
                            el.style?.border ? 'outline outline-2 outline-slate-800' : ''
                          }`}
                          style={{
                            backgroundColor:
                              el.type === 'shape' ? el.style?.fill || theme.accent : '#FFFFFF',
                            color: el.type === 'shape' ? '#FFFFFF' : el.style?.color || '#1F2937',
                            textAlign: el.style?.align || 'left'
                          }}
                        >
                          {/* Animation badge */}
                          {el.animation && (
                            <span className="absolute -right-2 -top-2 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow">
                              ★ {el.animation.type}
                            </span>
                          )}

                          {el.type === 'text' && (
                            <div className="max-w-[260px]">
                              <div className="text-[9px] font-bold uppercase text-slate-400">
                                {el.label}
                              </div>
                              <div
                                className={`whitespace-pre-line text-xs ${
                                  el.style?.bold ? 'font-extrabold' : 'font-medium'
                                } ${el.style?.italic ? 'italic' : ''}`}
                              >
                                {el.content}
                              </div>
                            </div>
                          )}

                          {el.type === 'image' && (
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                              <ImageIcon className="h-5 w-5 text-emerald-600" />
                              <span>{el.label}</span>
                            </div>
                          )}

                          {el.type === 'shape' && (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                              <Shapes className="h-4 w-4" />
                              <span>
                                {el.shapeType}: {el.label}
                              </span>
                            </div>
                          )}

                          {el.type === 'smartart' && (
                            <div className="space-y-1">
                              <div className="text-[10px] font-extrabold text-purple-700">
                                SmartArt • {el.smartArtType}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {(el.items || ['A', 'B', 'C']).map((it, i) => (
                                  <span
                                    key={i}
                                    className="rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-900"
                                  >
                                    {it}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {el.type === 'table' && (
                            <div className="space-y-1">
                              <div className="text-[10px] font-extrabold text-[#005F69]">
                                Table ({el.cols} × {el.rows})
                              </div>
                              <div
                                className="grid gap-0.5"
                                style={{ gridTemplateColumns: `repeat(${el.cols}, 18px)` }}
                              >
                                {Array.from({ length: Math.min(el.cols * el.rows, 24) }).map((_, i) => (
                                  <div key={i} className="h-2.5 rounded-[2px] bg-[#E6F4F5] border border-[#005F69]/30" />
                                ))}
                              </div>
                            </div>
                          )}

                          {el.type === 'chart' && (
                            <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                              <BarChart3 className="h-5 w-5 text-amber-600" />
                              <span>Chart: {el.chartType}</span>
                            </div>
                          )}

                          {el.type === 'video' && (
                            <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                              <Video className="h-5 w-5" />
                              <span>{el.label}</span>
                            </div>
                          )}

                          {el.type === 'audio' && (
                            <div className="flex items-center gap-2 text-xs font-bold text-cyan-700">
                              <Volume2 className="h-5 w-5" />
                              <span>{el.label}</span>
                            </div>
                          )}

                          {el.hyperlink && (
                            <div className="mt-1 inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-700">
                              <Link2 className="h-2.5 w-2.5" /> {el.hyperlink}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer & Slide Number Bar */}
                <div className="flex items-center justify-between border-t border-slate-200/70 pt-1 text-[10px] text-slate-500">
                  <span>
                    {presentation.footer?.enabled &&
                    !(presentation.footer.dontShowOnTitle && safeIdx === 0)
                      ? presentation.footer.text
                      : ''}
                  </span>
                  <span>
                    {presentation.footer?.enabled &&
                    presentation.footer.showSlideNumber &&
                    !(presentation.footer.dontShowOnTitle && safeIdx === 0)
                      ? safeIdx + 1
                      : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
