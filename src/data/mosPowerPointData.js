/**
 * MOS PowerPoint (MO-300 / Office 2019 & 365) — 3 Complete Exam Sets
 * Each exam follows official Certiport / IIG Vietnam rules:
 * - 50 minutes (3000 seconds)
 * - 7 Projects × 5 Tasks = 35 Tasks per exam (105 Tasks total across 3 exams)
 * - 1000-point scale, Pass threshold: 700 / 1000
 * - Every task includes a real state verifier `verify(pres)` + step-by-step hint.
 */

export const MOS_EXAM_RULES = {
  durationMinutes: 50,
  totalScore: 1000,
  passingScore: 700,
  projectsPerExam: 7,
  tasksPerProject: 5,
  objectives: [
    { id: 'manage-pres', name: '1. Manage Presentations', weight: '25–30%' },
    { id: 'manage-slides', name: '2. Manage Slides', weight: '15–20%' },
    { id: 'text-shapes-img', name: '3. Insert & Format Text, Shapes & Images', weight: '25–30%' },
    { id: 'tables-charts-media', name: '4. Insert Tables, Charts, SmartArt & Media', weight: '15–20%' },
    { id: 'transitions-anim', name: '5. Apply Transitions & Animations', weight: '10–15%' }
  ]
};

export const PPT_THEMES = {
  Office: { name: 'Office', bg: '#FFFFFF', accent: '#2B579A', title: '#1F2937', secondary: '#E8EEF7' },
  Facet: { name: 'Facet', bg: '#FFFFFF', accent: '#005F69', title: '#004952', secondary: '#E6F4F5' },
  Ion: { name: 'Ion', bg: '#F8FAFC', accent: '#B01513', title: '#1E293B', secondary: '#FEE2E2' },
  Organic: { name: 'Organic', bg: '#FAF8F5', accent: '#6B8E23', title: '#2F3E1B', secondary: '#ECFCCB' },
  Integral: { name: 'Integral', bg: '#FFFFFF', accent: '#1D4ED8', title: '#0F172A', secondary: '#DBEAFE' },
  Slice: { name: 'Slice', bg: '#F8FAFC', accent: '#0284C7', title: '#0C4A6E', secondary: '#E0F2FE' },
  Wisp: { name: 'Wisp', bg: '#FFFDF7', accent: '#B45309', title: '#451A03', secondary: '#FEF3C7' }
};

export function createBasePresentation({
  fileName,
  theme = 'Office',
  slideSize = '16:9',
  slides = [],
  sections = [{ id: 'sec-1', name: 'Default Section', startSlideIndex: 0 }]
}) {
  return {
    fileName,
    theme,
    slideSize,
    customWidth: 13.33,
    customHeight: 7.5,
    embedFonts: false,
    documentInspected: false,
    personalInfoRemoved: false,
    printHandouts: 'Full Page Slides',
    printColor: 'Color',
    slideShowMode: 'Speaker',
    loopContinuously: false,
    customShows: [],
    footer: {
      enabled: false,
      text: '',
      showSlideNumber: false,
      dontShowOnTitle: false
    },
    slideMaster: {
      footerText: '',
      logoInserted: false,
      customLayoutAdded: false
    },
    viewMode: 'Normal',
    showGridlines: false,
    showRuler: true,
    sections,
    slides
  };
}

function makeSlide(id, overrides = {}) {
  return {
    id,
    layout: 'Title and Content',
    title: 'Slide Title',
    subtitle: '',
    hidden: false,
    background: null,
    notes: '',
    transition: { type: 'None', effect: 'Default', duration: 1.0, advanceAfter: null },
    comments: [],
    elements: [],
    ...overrides
  };
}

function buildProjectFromSpec(spec) {
  const initialState = createBasePresentation({
    fileName: spec.fileName,
    theme: spec.theme || 'Office',
    slideSize: spec.slideSize || '16:9',
    sections: spec.sections || [{ id: 'sec-1', name: 'Default Section', startSlideIndex: 0 }],
    slides: spec.slides.map((s, idx) => makeSlide(`s${idx + 1}`, s))
  });

  return {
    id: spec.id,
    title: spec.title,
    fileName: spec.fileName,
    scenario: spec.scenario,
    initialState,
    tasks: spec.tasks
  };
}

// ============================================================================
// EXAM 1 — Practice Test 1 (UEH Business & Campus Events) — 7 Projects × 5 Tasks
// ============================================================================
const EXAM_1_PROJECTS = [
  buildProjectFromSpec({
    id: 'e1-p1',
    title: 'Project 1: UEH Annual Orientation',
    fileName: 'UEH_Orientation_2026.pptx',
    theme: 'Office',
    scenario: 'Bạn đang hoàn thiện bài thuyết trình chào đón tân sinh viên UEH trước khi gửi cho Ban Tổ Chức.',
    slides: [
      {
        layout: 'Title Slide',
        title: 'Welcome to UEH University',
        subtitle: 'New Student Orientation 2026',
        elements: [
          { id: 'el-logo', type: 'image', label: 'Campus Photo', style: { border: false, shadow: false }, animation: null }
        ]
      },
      {
        layout: 'Title and Content',
        title: 'Key Campus Facilities',
        elements: [
          {
            id: 'el-list',
            type: 'text',
            label: 'Facilities List',
            content: 'Smart Library\nInnovation Hub\nEnglish Zone\nSports Complex',
            style: { bold: false, italic: false, color: '#1F2937', align: 'left' },
            animation: null
          }
        ]
      },
      {
        layout: 'Title and Content',
        title: 'Student Clubs & Activities',
        comments: [{ id: 'c1', author: 'Reviewer', text: 'Update club count before Friday' }],
        elements: [
          { id: 'el-shape', type: 'shape', shapeType: 'Rectangle', label: 'Club Banner', style: { fill: '#2B579A' }, animation: null }
        ]
      },
      {
        layout: 'Title and Content',
        title: 'Internal Draft Notes',
        elements: [{ id: 'el-draft', type: 'text', label: 'Draft', content: 'Budget review pending approval.', style: {} }]
      }
    ],
    tasks: [
      {
        id: 'e1-p1-t1',
        objective: 'manage-pres',
        text: 'Áp dụng Theme "Facet" cho toàn bộ bài thuyết trình.',
        hint: 'Vào tab Design → nhóm Themes → chọn "Facet".',
        verify: (p) => p.theme === 'Facet'
      },
      {
        id: 'e1-p1-t2',
        objective: 'manage-slides',
        text: 'Trên Slide 4 ("Internal Draft Notes"), thiết lập ẩn slide (Hide Slide) để không hiển thị khi trình chiếu.',
        hint: 'Chọn Slide 4 ở cột trái → vào tab Slide Show → bấm "Hide Slide".',
        verify: (p) => Boolean(p.slides[3]?.hidden)
      },
      {
        id: 'e1-p1-t3',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2, chuyển đổi danh sách văn bản ("Facilities List") thành sơ đồ SmartArt dạng "Basic Process".',
        hint: 'Chọn Slide 2 → bấm vào khung "Facilities List" trên slide → vào tab Insert → SmartArt → chọn "Basic Process".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Basic Process')
      },
      {
        id: 'e1-p1-t4',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh (Transition) kiểu "Fade" với thời lượng 1.5 giây cho tất cả các slide (Apply To All).',
        hint: 'Vào tab Transitions → chọn "Fade" → chỉnh Duration thành 1.5 → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Fade' && Number(s.transition?.duration) === 1.5)
      },
      {
        id: 'e1-p1-t5',
        objective: 'manage-pres',
        text: 'Xóa toàn bộ ghi chú nhận xét (Comments) trên Slide 3.',
        hint: 'Chọn Slide 3 → vào tab Review → bấm "Delete All Comments" trên slide.',
        verify: (p) => (p.slides[2]?.comments?.length || 0) === 0
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p2',
    title: 'Project 2: Coffee Shop Business Plan',
    fileName: 'SaigonRoast_Plan.pptx',
    theme: 'Wisp',
    scenario: 'Bạn đang chuẩn bị bản kế hoạch mở chuỗi cà phê đặc sản SaigonRoast để trình bày với nhà đầu tư.',
    slides: [
      { layout: 'Title Slide', title: 'SaigonRoast Coffee', subtitle: '2026 Expansion Plan', elements: [] },
      {
        layout: 'Title and Content',
        title: 'Quarterly Sales Forecast',
        elements: [{ id: 'el-intro', type: 'text', label: 'Summary', content: 'Projected growth across 4 quarters.', style: {} }]
      },
      {
        layout: 'Title and Content',
        title: 'Menu Highlights',
        elements: [{ id: 'el-img', type: 'image', label: 'Latte Art Photo', style: { border: false, shadow: false }, animation: null }]
      },
      {
        layout: 'Title and Content',
        title: 'Store Locations',
        elements: [{ id: 'el-loc', type: 'text', label: 'Districts', content: 'District 1\nDistrict 3\nThu Duc City', style: {} }]
      }
    ],
    tasks: [
      {
        id: 'e1-p2-t1',
        objective: 'manage-slides',
        text: 'Chèn thêm một slide mới ngay sau Slide 4 với bố cục (Layout) "Two Content".',
        hint: 'Chọn Slide 4 → vào tab Home → New Slide → chọn "Two Content".',
        verify: (p) => p.slides.length >= 5 && p.slides[4]?.layout === 'Two Content'
      },
      {
        id: 'e1-p2-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Quarterly Sales Forecast"), chèn một biểu đồ (Chart) dạng "Clustered Column".',
        hint: 'Chọn Slide 2 → vào tab Insert → Chart → chọn "Clustered Column".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Clustered Column')
      },
      {
        id: 'e1-p2-t3',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3, chọn hình ảnh "Latte Art Photo" và bật hiệu ứng đổ bóng (Shadow) cùng viền ảnh (Border).',
        hint: 'Chọn Slide 3 → bấm chọn "Latte Art Photo" → vào tab Home → bật "Shadow" và "Border".',
        verify: (p) => {
          const img = p.slides[2]?.elements.find((e) => e.id === 'el-img');
          return Boolean(img?.style?.shadow && img?.style?.border);
        }
      },
      {
        id: 'e1-p2-t4',
        objective: 'manage-pres',
        text: 'Thêm Footer với nội dung "SaigonRoast Confidential", bật số trang (Slide Number) và KHÔNG hiển thị trên Slide tiêu đề (Don’t show on title slide).',
        hint: 'Vào tab Insert → Header & Footer → nhập "SaigonRoast Confidential", tick "Slide Number" và "Don\'t show on title slide" → bấm Apply to All.',
        verify: (p) =>
          p.footer?.enabled &&
          p.footer.text.trim().toLowerCase() === 'saigonroast confidential' &&
          p.footer.showSlideNumber &&
          p.footer.dontShowOnTitle
      },
      {
        id: 'e1-p2-t5',
        objective: 'transitions-anim',
        text: 'Trên Slide 3, áp dụng hiệu ứng hoạt hình (Animation) kiểu "Fly In" cho hình ảnh "Latte Art Photo" với hướng "From Right".',
        hint: 'Chọn Slide 3 → chọn "Latte Art Photo" → vào tab Animations → chọn "Fly In" → Effect Options: "From Right".',
        verify: (p) => {
          const img = p.slides[2]?.elements.find((e) => e.id === 'el-img');
          return img?.animation?.type === 'Fly In' && img?.animation?.effect === 'From Right';
        }
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p3',
    title: 'Project 3: Digital Marketing Workshop',
    fileName: 'Digital_Marketing_101.pptx',
    theme: 'Integral',
    scenario: 'Tối ưu bộ slide hội thảo Digital Marketing về cấu trúc Section, bảng biểu và cài đặt trình chiếu.',
    slides: [
      { layout: 'Title Slide', title: 'Digital Marketing 101', subtitle: 'Practical SEO & Social Ads', elements: [] },
      { layout: 'Title and Content', title: 'Campaign Channels', elements: [{ id: 'el-ch', type: 'text', label: 'Channels', content: 'TikTok, Facebook, Google Search', style: {} }] },
      { layout: 'Title and Content', title: 'Budget Breakdown', elements: [] },
      { layout: 'Title and Content', title: 'Q&A Session', elements: [{ id: 'el-qa', type: 'shape', shapeType: 'Oval', label: 'Q&A Badge', style: { fill: '#1D4ED8' } }] }
    ],
    tasks: [
      {
        id: 'e1-p3-t1',
        objective: 'manage-slides',
        text: 'Tạo một Section mới bắt đầu từ Slide 3 với tên "Analytics".',
        hint: 'Chọn Slide 3 → vào tab Home → Section → Add Section → nhập tên "Analytics".',
        verify: (p) => p.sections.some((sec) => sec.startSlideIndex === 2 && sec.name.trim().toLowerCase() === 'analytics')
      },
      {
        id: 'e1-p3-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 3 ("Budget Breakdown"), chèn một bảng (Table) có 3 cột và 4 hàng (3x4).',
        hint: 'Chọn Slide 3 → vào tab Insert → Table → chọn 3 cột × 4 hàng.',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'table' && e.cols === 3 && e.rows === 4)
      },
      {
        id: 'e1-p3-t3',
        objective: 'manage-pres',
        text: 'Thiết lập chế độ trình chiếu (Set Up Slide Show) sang "Browsed at a kiosk" và bật "Loop continuously until Esc".',
        hint: 'Vào tab Slide Show → Set Up Slide Show → chọn "Kiosk" và tick "Loop continuously".',
        verify: (p) => p.slideShowMode === 'Kiosk' && Boolean(p.loopContinuously)
      },
      {
        id: 'e1-p3-t4',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Push" với hướng "From Left" cho riêng Slide 2.',
        hint: 'Chọn Slide 2 → vào tab Transitions → chọn "Push" → Effect Options: "From Left".',
        verify: (p) => p.slides[1]?.transition?.type === 'Push' && p.slides[1]?.transition?.effect === 'From Left'
      },
      {
        id: 'e1-p3-t5',
        objective: 'manage-pres',
        text: 'Chạy Inspect Document để xóa thông tin cá nhân & thuộc tính ẩn (Remove Personal Information).',
        hint: 'Vào tab File → bấm "Inspect Document & Remove Personal Info".',
        verify: (p) => Boolean(p.documentInspected && p.personalInfoRemoved)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p4',
    title: 'Project 4: Green Campus Initiative',
    fileName: 'Green_Campus_UEH.pptx',
    theme: 'Organic',
    scenario: 'Hoàn thiện bài trình bày dự án Đại học Xanh với hình khối, nền slide và chế độ in ấn.',
    slides: [
      { layout: 'Title Slide', title: 'Zero-Waste Campus', subtitle: 'Sustainability Roadmap', elements: [] },
      { layout: 'Title and Content', title: 'Recycling Stations', elements: [{ id: 'el-r', type: 'text', label: 'Note', content: 'Sort plastic, paper, and organic waste.', style: {} }] },
      { layout: 'Title and Content', title: 'Solar Energy Impact', elements: [] }
    ],
    tasks: [
      {
        id: 'e1-p4-t1',
        objective: 'manage-slides',
        text: 'Nhân bản (Duplicate) Slide 2 để tạo thành một bản sao nằm ngay sau Slide 2.',
        hint: 'Chọn Slide 2 → vào tab Home → bấm "Duplicate Slide".',
        verify: (p) => p.slides.length >= 4 && p.slides[2]?.title === p.slides[1]?.title
      },
      {
        id: 'e1-p4-t2',
        objective: 'text-shapes-img',
        text: 'Trên Slide 1, chèn một hình khối (Shape) dạng "Arrow" (Mũi tên).',
        hint: 'Chọn Slide 1 → vào tab Insert → Shapes → chọn "Arrow".',
        verify: (p) => p.slides[0]?.elements.some((e) => e.type === 'shape' && e.shapeType === 'Arrow')
      },
      {
        id: 'e1-p4-t3',
        objective: 'manage-slides',
        text: 'Đổi màu nền (Format Background) của Slide 1 sang màu xanh nhạt "#E6F4F5".',
        hint: 'Chọn Slide 1 → vào tab Design → Format Background → chọn màu "#E6F4F5".',
        verify: (p) => p.slides[0]?.background === '#E6F4F5'
      },
      {
        id: 'e1-p4-t4',
        objective: 'tables-charts-media',
        text: 'Trên slide cuối cùng ("Solar Energy Impact"), chèn một Video minh họa.',
        hint: 'Chọn slide "Solar Energy Impact" → vào tab Insert → bấm "Insert Video".',
        verify: (p) => p.slides[p.slides.length - 1]?.elements.some((e) => e.type === 'video')
      },
      {
        id: 'e1-p4-t5',
        objective: 'manage-pres',
        text: 'Cấu hình in ấn (Print Settings) thành "3 Slides Handouts" và chế độ màu "Grayscale".',
        hint: 'Vào tab File → Print Settings → chọn "3 Slides Handouts" và "Grayscale".',
        verify: (p) => p.printHandouts === '3 Slides Handouts' && p.printColor === 'Grayscale'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p5',
    title: 'Project 5: Financial Literacy Seminar',
    fileName: 'Personal_Finance_101.pptx',
    theme: 'Slice',
    scenario: 'Chỉnh sửa bố cục, kích thước slide, định dạng chữ và sắp xếp thứ tự slide cho buổi hội thảo Tài chính cá nhân.',
    slides: [
      { layout: 'Title Slide', title: 'Smart Saving & Investing', subtitle: 'Student Finance Guide', elements: [] },
      { layout: 'Title and Content', title: 'Emergency Fund', elements: [{ id: 'el-ef', type: 'text', label: 'Rule', content: 'Save 3 to 6 months of living expenses.', style: { bold: false, italic: false } }] },
      { layout: 'Title and Content', title: '50/30/20 Budget Rule', elements: [] },
      { layout: 'Title and Content', title: 'Compound Interest', elements: [] }
    ],
    tasks: [
      {
        id: 'e1-p5-t1',
        objective: 'manage-pres',
        text: 'Đổi kích thước slide (Slide Size) của bài thuyết trình sang "Standard (4:3)".',
        hint: 'Vào tab Design → Slide Size → chọn "Standard (4:3)".',
        verify: (p) => p.slideSize === '4:3'
      },
      {
        id: 'e1-p5-t2',
        objective: 'manage-slides',
        text: 'Di chuyển Slide 3 ("50/30/20 Budget Rule") lên vị trí Slide 2 (trước "Emergency Fund").',
        hint: 'Chọn Slide 3 ở cột trái → bấm nút mũi tên Lên (Move Up) để đưa lên vị trí số 2.',
        verify: (p) => p.slides[1]?.title === '50/30/20 Budget Rule'
      },
      {
        id: 'e1-p5-t3',
        objective: 'text-shapes-img',
        text: 'Trên slide "Emergency Fund", chọn khung chữ "Rule" và bật chữ In đậm (Bold) cùng In nghiêng (Italic).',
        hint: 'Chọn slide "Emergency Fund" → bấm chọn "Rule" → vào tab Home → bật Bold và Italic.',
        verify: (p) => {
          const s = p.slides.find((sl) => sl.title === 'Emergency Fund');
          const el = s?.elements.find((e) => e.id === 'el-ef');
          return Boolean(el?.style?.bold && el?.style?.italic);
        }
      },
      {
        id: 'e1-p5-t4',
        objective: 'tables-charts-media',
        text: 'Trên Slide 4 ("Compound Interest"), chèn biểu đồ dạng "Line Chart".',
        hint: 'Chọn Slide 4 → vào tab Insert → Chart → chọn "Line Chart".',
        verify: (p) => p.slides[3]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Line Chart')
      },
      {
        id: 'e1-p5-t5',
        objective: 'manage-pres',
        text: 'Bật tùy chọn nhúng phông chữ vào tệp (Embed Fonts in the file) để không bị lỗi font khi mang đi thuyết trình.',
        hint: 'Vào tab File → tick chọn "Embed Fonts in File".',
        verify: (p) => Boolean(p.embedFonts)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p6',
    title: 'Project 6: Logistics & Supply Chain',
    fileName: 'Supply_Chain_Overview.pptx',
    theme: 'Office',
    scenario: 'Tạo sơ đồ SmartArt, hiệu ứng hoạt hình và thiết lập Slide Master cho báo cáo Chuỗi cung ứng.',
    slides: [
      { layout: 'Title Slide', title: 'Global Supply Chain', subtitle: 'Operations Report', elements: [] },
      { layout: 'Title and Content', title: 'Logistics Cycle', elements: [] },
      { layout: 'Title and Content', title: 'Warehouse KPIs', elements: [{ id: 'el-kpi', type: 'shape', shapeType: 'Star', label: 'Top KPI', style: { fill: '#F26F33' }, animation: null }] }
    ],
    tasks: [
      {
        id: 'e1-p6-t1',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Logistics Cycle"), chèn sơ đồ SmartArt dạng "Basic Cycle".',
        hint: 'Chọn Slide 2 → vào tab Insert → SmartArt → chọn "Basic Cycle".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Basic Cycle')
      },
      {
        id: 'e1-p6-t2',
        objective: 'transitions-anim',
        text: 'Trên Slide 3, áp dụng hiệu ứng Animation "Bounce" cho ngôi sao "Top KPI" và đặt Start thành "After Previous".',
        hint: 'Chọn Slide 3 → bấm chọn "Top KPI" → vào tab Animations → chọn "Bounce" → Start: "After Previous".',
        verify: (p) => {
          const el = p.slides[2]?.elements.find((e) => e.id === 'el-kpi');
          return el?.animation?.type === 'Bounce' && el?.animation?.start === 'After Previous';
        }
      },
      {
        id: 'e1-p6-t3',
        objective: 'manage-pres',
        text: 'Mở Slide Master và chèn Logo công ty vào Slide Master (Insert Master Logo).',
        hint: 'Vào tab View → Slide Master → bấm "Insert Master Logo".',
        verify: (p) => Boolean(p.slideMaster?.logoInserted)
      },
      {
        id: 'e1-p6-t4',
        objective: 'manage-slides',
        text: 'Đổi bố cục (Layout) của Slide 3 sang "Comparison".',
        hint: 'Chọn Slide 3 → vào tab Home → Layout → chọn "Comparison".',
        verify: (p) => p.slides[2]?.layout === 'Comparison'
      },
      {
        id: 'e1-p6-t5',
        objective: 'manage-pres',
        text: 'Bật lưới căn chỉnh (Gridlines) trong chế độ xem View.',
        hint: 'Vào tab View → tick chọn "Gridlines".',
        verify: (p) => Boolean(p.showGridlines)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e1-p7',
    title: 'Project 7: Student Startup Pitch',
    fileName: 'EduTech_PitchDeck.pptx',
    theme: 'Ion',
    scenario: 'Hoàn thiện Pitch Deck gọi vốn hạt giống với Hyperlink, Audio, Custom Slide Show và Transition.',
    slides: [
      { layout: 'Title Slide', title: 'EduAI Startup', subtitle: 'Seed Pitch Deck', elements: [] },
      { layout: 'Title and Content', title: 'Market Opportunity', elements: [{ id: 'el-cta', type: 'text', label: 'Website Link', content: 'Visit www.eduai.vn', style: {} }] },
      { layout: 'Title and Content', title: 'Demo Walkthrough', elements: [] },
      { layout: 'Title and Content', title: 'Contact Us', elements: [] }
    ],
    tasks: [
      {
        id: 'e1-p7-t1',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2, gắn siêu liên kết (Hyperlink) "https://eduai.vn" vào đối tượng "Website Link".',
        hint: 'Chọn Slide 2 → bấm chọn "Website Link" → vào tab Insert → Hyperlink → nhập "https://eduai.vn".',
        verify: (p) => {
          const el = p.slides[1]?.elements.find((e) => e.id === 'el-cta');
          return (el?.hyperlink || '').toLowerCase().includes('eduai.vn');
        }
      },
      {
        id: 'e1-p7-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 3 ("Demo Walkthrough"), chèn tệp âm thanh (Audio) thuyết minh.',
        hint: 'Chọn Slide 3 → vào tab Insert → bấm "Insert Audio".',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'audio')
      },
      {
        id: 'e1-p7-t3',
        objective: 'manage-pres',
        text: 'Tạo một Custom Slide Show tên "Investor Short" chỉ gồm Slide 1 và Slide 2.',
        hint: 'Vào tab Slide Show → Custom Slide Show → đặt tên "Investor Short", chọn Slide 1 & 2 → Lưu.',
        verify: (p) =>
          p.customShows.some(
            (cs) =>
              cs.name.trim().toLowerCase() === 'investor short' &&
              cs.slideIndices.includes(0) &&
              cs.slideIndices.includes(1) &&
              cs.slideIndices.length === 2
          )
      },
      {
        id: 'e1-p7-t4',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Morph" cho tất cả các slide (Apply To All).',
        hint: 'Vào tab Transitions → chọn "Morph" → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Morph')
      },
      {
        id: 'e1-p7-t5',
        objective: 'manage-slides',
        text: 'Xóa Slide 4 ("Contact Us") khỏi bài thuyết trình.',
        hint: 'Chọn Slide 4 ở cột trái → vào tab Home → bấm "Delete Slide".',
        verify: (p) => p.slides.length === 3 && !p.slides.some((s) => s.title === 'Contact Us')
      }
    ]
  })
];

// ============================================================================
// EXAM 2 — Practice Test 2 (Marketing, Finance & Corporate) — 7 Projects × 5 Tasks
// ============================================================================
const EXAM_2_PROJECTS = [
  buildProjectFromSpec({
    id: 'e2-p1',
    title: 'Project 1: Q3 Financial Results',
    fileName: 'Q3_Financial_Report.pptx',
    theme: 'Office',
    scenario: 'Hoàn thiện báo cáo tài chính Quý 3 với biểu đồ tròn, bảng số liệu và định dạng chuyên nghiệp.',
    slides: [
      { layout: 'Title Slide', title: 'Q3 Financial Results', subtitle: 'Board of Directors Briefing', elements: [] },
      { layout: 'Title and Content', title: 'Revenue Breakdown', elements: [] },
      { layout: 'Title and Content', title: 'Expense Summary', elements: [] },
      { layout: 'Title and Content', title: 'Key Takeaways', elements: [{ id: 'el-tk', type: 'text', label: 'Takeaways', content: 'Net profit rose 14% YoY.', style: { align: 'left' } }] }
    ],
    tasks: [
      {
        id: 'e2-p1-t1',
        objective: 'manage-pres',
        text: 'Áp dụng Theme "Integral" cho toàn bộ bài thuyết trình.',
        hint: 'Vào tab Design → Themes → chọn "Integral".',
        verify: (p) => p.theme === 'Integral'
      },
      {
        id: 'e2-p1-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Revenue Breakdown"), chèn biểu đồ hình tròn ("Pie Chart").',
        hint: 'Chọn Slide 2 → vào tab Insert → Chart → chọn "Pie Chart".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Pie Chart')
      },
      {
        id: 'e2-p1-t3',
        objective: 'tables-charts-media',
        text: 'Trên Slide 3 ("Expense Summary"), chèn một bảng (Table) gồm 4 cột và 3 hàng (4x3).',
        hint: 'Chọn Slide 3 → vào tab Insert → Table → chọn 4 cột × 3 hàng.',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'table' && e.cols === 4 && e.rows === 3)
      },
      {
        id: 'e2-p1-t4',
        objective: 'text-shapes-img',
        text: 'Trên Slide 4, căn giữa (Center Align) và tô đậm (Bold) khung văn bản "Takeaways".',
        hint: 'Chọn Slide 4 → bấm chọn "Takeaways" → tab Home → bấm "Bold" và "Align Center".',
        verify: (p) => {
          const el = p.slides[3]?.elements.find((e) => e.id === 'el-tk');
          return Boolean(el?.style?.bold && el?.style?.align === 'center');
        }
      },
      {
        id: 'e2-p1-t5',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Wipe" hướng "From Left" cho tất cả các slide (Apply To All).',
        hint: 'Tab Transitions → chọn "Wipe" → Effect Options: "From Left" → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Wipe' && s.transition?.effect === 'From Left')
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p2',
    title: 'Project 2: Brand Rebranding Strategy',
    fileName: 'Brand_Refresh_2026.pptx',
    theme: 'Facet',
    scenario: 'Thiết kế lại bộ slide tái định vị thương hiệu với SmartArt, Comments và hình khối.',
    slides: [
      { layout: 'Title Slide', title: 'Brand Refresh 2026', subtitle: 'Modern Visual Identity', elements: [] },
      { layout: 'Title and Content', title: 'Brand Pillars', elements: [{ id: 'el-bp', type: 'text', label: 'Pillars', content: 'Trust\nInnovation\nSustainability', style: {} }] },
      { layout: 'Title and Content', title: 'Color Palette', elements: [] }
    ],
    tasks: [
      {
        id: 'e2-p2-t1',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2, chuyển đổi khung văn bản "Pillars" thành SmartArt dạng "Hierarchy".',
        hint: 'Chọn Slide 2 → chọn "Pillars" → tab Insert → SmartArt → chọn "Hierarchy".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Hierarchy')
      },
      {
        id: 'e2-p2-t2',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3 ("Color Palette"), chèn một hình khối "Cloud" (Đám mây).',
        hint: 'Chọn Slide 3 → tab Insert → Shapes → chọn "Cloud".',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'shape' && e.shapeType === 'Cloud')
      },
      {
        id: 'e2-p2-t3',
        objective: 'manage-pres',
        text: 'Thêm một nhận xét (Comment) trên Slide 3 với nội dung "Confirm brand hex codes".',
        hint: 'Chọn Slide 3 → tab Review → Add Comment → nhập "Confirm brand hex codes".',
        verify: (p) => p.slides[2]?.comments.some((c) => c.text.toLowerCase().includes('hex'))
      },
      {
        id: 'e2-p2-t4',
        objective: 'manage-slides',
        text: 'Chèn thêm một slide mới sau Slide 3 có Layout "Section Header".',
        hint: 'Chọn Slide 3 → tab Home → New Slide → chọn "Section Header".',
        verify: (p) => p.slides.length >= 4 && p.slides[3]?.layout === 'Section Header'
      },
      {
        id: 'e2-p2-t5',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Reveal" với thời lượng 2.0 giây cho Slide 1.',
        hint: 'Chọn Slide 1 → tab Transitions → chọn "Reveal" → chỉnh Duration thành 2.0.',
        verify: (p) => p.slides[0]?.transition?.type === 'Reveal' && Number(p.slides[0]?.transition?.duration) === 2
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p3',
    title: 'Project 3: E-Commerce Holiday Campaign',
    fileName: 'Holiday_Sale_Campaign.pptx',
    theme: 'Ion',
    scenario: 'Tối ưu bài thuyết trình chiến dịch bán hàng cuối năm cho đội ngũ Marketing.',
    slides: [
      { layout: 'Title Slide', title: '12.12 Mega Sale', subtitle: 'Omnichannel Strategy', elements: [] },
      { layout: 'Title and Content', title: 'Flash Deals', elements: [{ id: 'el-fd', type: 'image', label: 'Promo Banner', style: { shadow: false, border: false }, animation: null }] },
      { layout: 'Title and Content', title: 'Influencer Roster', elements: [] },
      { layout: 'Title and Content', title: 'Backup Slides', elements: [] }
    ],
    tasks: [
      {
        id: 'e2-p3-t1',
        objective: 'transitions-anim',
        text: 'Trên Slide 2, thêm hiệu ứng Animation "Pulse" (Nhấn mạnh) cho "Promo Banner" với Start là "With Previous".',
        hint: 'Chọn Slide 2 → bấm chọn "Promo Banner" → tab Animations → chọn "Pulse" → Start: "With Previous".',
        verify: (p) => {
          const el = p.slides[1]?.elements.find((e) => e.id === 'el-fd');
          return el?.animation?.type === 'Pulse' && el?.animation?.start === 'With Previous';
        }
      },
      {
        id: 'e2-p3-t2',
        objective: 'manage-slides',
        text: 'Ẩn Slide 4 ("Backup Slides") để không trình chiếu.',
        hint: 'Chọn Slide 4 → tab Slide Show → bấm "Hide Slide".',
        verify: (p) => Boolean(p.slides[3]?.hidden)
      },
      {
        id: 'e2-p3-t3',
        objective: 'manage-slides',
        text: 'Tạo Section mới bắt đầu từ Slide 2 có tên "Promotions".',
        hint: 'Chọn Slide 2 → tab Home → Section → nhập "Promotions".',
        verify: (p) => p.sections.some((sec) => sec.startSlideIndex === 1 && sec.name.trim().toLowerCase() === 'promotions')
      },
      {
        id: 'e2-p3-t4',
        objective: 'manage-pres',
        text: 'Bật số trang (Slide Number) và Footer "Holiday 2026" trên tất cả các slide (kể cả Title Slide).',
        hint: 'Tab Insert → Header & Footer → nhập "Holiday 2026", tick Slide Number, bỏ tick Don\'t show on title slide → Apply to All.',
        verify: (p) =>
          p.footer?.enabled &&
          p.footer.text.trim().toLowerCase() === 'holiday 2026' &&
          p.footer.showSlideNumber &&
          !p.footer.dontShowOnTitle
      },
      {
        id: 'e2-p3-t5',
        objective: 'manage-pres',
        text: 'Chuyển chế độ xem (View) sang "Slide Sorter".',
        hint: 'Vào tab View → bấm "Slide Sorter".',
        verify: (p) => p.viewMode === 'Slide Sorter'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p4',
    title: 'Project 4: Banking Security Training',
    fileName: 'CyberSecurity_Bank.pptx',
    theme: 'Slice',
    scenario: 'Chuẩn bị tài liệu đào tạo an toàn thông tin cho nhân viên ngân hàng.',
    slides: [
      { layout: 'Title Slide', title: 'Cyber Security Awareness', subtitle: 'Protecting Customer Data', elements: [] },
      { layout: 'Title and Content', title: 'Phishing Red Flags', elements: [] },
      { layout: 'Title and Content', title: 'Incident Response', elements: [{ id: 'el-ir', type: 'shape', shapeType: 'Rectangle', label: 'Alert Box', style: { fill: '#0284C7' }, animation: null }] }
    ],
    tasks: [
      {
        id: 'e2-p4-t1',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2 ("Phishing Red Flags"), chèn một khung văn bản (Text Box) mới.',
        hint: 'Chọn Slide 2 → tab Insert → bấm "Text Box".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'text')
      },
      {
        id: 'e2-p4-t2',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3, đổi màu nền hình khối "Alert Box" sang màu cam "#F26F33".',
        hint: 'Chọn Slide 3 → bấm chọn "Alert Box" → tab Home → Fill Color → chọn "#F26F33".',
        verify: (p) => p.slides[2]?.elements.find((e) => e.id === 'el-ir')?.style?.fill === '#F26F33'
      },
      {
        id: 'e2-p4-t3',
        objective: 'transitions-anim',
        text: 'Trên Slide 3, áp dụng hiệu ứng Animation "Spin" cho "Alert Box".',
        hint: 'Chọn Slide 3 → chọn "Alert Box" → tab Animations → chọn "Spin".',
        verify: (p) => p.slides[2]?.elements.find((e) => e.id === 'el-ir')?.animation?.type === 'Spin'
      },
      {
        id: 'e2-p4-t4',
        objective: 'manage-pres',
        text: 'Kiểm tra tài liệu (Inspect Document) và xóa thuộc tính cá nhân ẩn.',
        hint: 'Tab File → bấm "Inspect Document & Remove Personal Info".',
        verify: (p) => Boolean(p.documentInspected && p.personalInfoRemoved)
      },
      {
        id: 'e2-p4-t5',
        objective: 'manage-pres',
        text: 'Đặt chế độ in (Print Settings) là "6 Slides Handouts" và màu "Pure Black and White".',
        hint: 'Tab File → Print Settings → chọn "6 Slides Handouts" và "Pure Black and White".',
        verify: (p) => p.printHandouts === '6 Slides Handouts' && p.printColor === 'Pure Black and White'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p5',
    title: 'Project 5: Startup Investor Update',
    fileName: 'Monthly_Investor_Update.pptx',
    theme: 'Office',
    scenario: 'Cập nhật nhanh tiến độ tăng trưởng hàng tháng gửi quỹ đầu tư mạo hiểm.',
    slides: [
      { layout: 'Title Slide', title: 'Monthly Investor Update', subtitle: 'October 2026', elements: [] },
      { layout: 'Title and Content', title: 'User Growth', elements: [] },
      { layout: 'Title and Content', title: 'Product Roadmap', elements: [] },
      { layout: 'Title and Content', title: 'Hiring Plan', elements: [] }
    ],
    tasks: [
      {
        id: 'e2-p5-t1',
        objective: 'manage-pres',
        text: 'Áp dụng Theme "Wisp" cho bài thuyết trình.',
        hint: 'Tab Design → Themes → chọn "Wisp".',
        verify: (p) => p.theme === 'Wisp'
      },
      {
        id: 'e2-p5-t2',
        objective: 'manage-slides',
        text: 'Di chuyển Slide 4 ("Hiring Plan") lên vị trí Slide 3 (trước "Product Roadmap").',
        hint: 'Chọn Slide 4 ở cột trái → bấm mũi tên Lên (Move Up).',
        verify: (p) => p.slides[2]?.title === 'Hiring Plan'
      },
      {
        id: 'e2-p5-t3',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("User Growth"), chèn biểu đồ dạng "Line Chart".',
        hint: 'Chọn Slide 2 → tab Insert → Chart → chọn "Line Chart".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Line Chart')
      },
      {
        id: 'e2-p5-t4',
        objective: 'manage-slides',
        text: 'Áp dụng màu nền "#FFF1EA" cho tất cả các slide (Apply Background to All).',
        hint: 'Tab Design → Format Background → chọn "#FFF1EA" → bấm "Apply to All".',
        verify: (p) => p.slides.every((s) => s.background === '#FFF1EA')
      },
      {
        id: 'e2-p5-t5',
        objective: 'manage-pres',
        text: 'Bật tùy chọn nhúng phông chữ (Embed Fonts in File).',
        hint: 'Tab File → tick chọn "Embed Fonts in File".',
        verify: (p) => Boolean(p.embedFonts)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p6',
    title: 'Project 6: HR Onboarding Playbook',
    fileName: 'HR_Onboarding_Guide.pptx',
    theme: 'Organic',
    scenario: 'Cập nhật sổ tay hội nhập cho nhân viên mới với Slide Master, hình ảnh và tự động chuyển slide.',
    slides: [
      { layout: 'Title Slide', title: 'Welcome Aboard!', subtitle: 'Employee Onboarding Guide', elements: [] },
      { layout: 'Title and Content', title: 'First Week Checklist', elements: [] },
      { layout: 'Title and Content', title: 'Company Benefits', elements: [] }
    ],
    tasks: [
      {
        id: 'e2-p6-t1',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("First Week Checklist"), chèn sơ đồ SmartArt dạng "Vertical Bullet List".',
        hint: 'Chọn Slide 2 → tab Insert → SmartArt → chọn "Vertical Bullet List".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Vertical Bullet List')
      },
      {
        id: 'e2-p6-t2',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3 ("Company Benefits"), chèn một hình ảnh (Picture) minh họa.',
        hint: 'Chọn Slide 3 → tab Insert → bấm "Insert Picture".',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'image')
      },
      {
        id: 'e2-p6-t3',
        objective: 'manage-pres',
        text: 'Trong Slide Master, chèn Master Logo và thêm Custom Layout mới.',
        hint: 'Tab View → Slide Master → bấm "Insert Master Logo" và "Add Custom Layout".',
        verify: (p) => Boolean(p.slideMaster?.logoInserted && p.slideMaster?.customLayoutAdded)
      },
      {
        id: 'e2-p6-t4',
        objective: 'transitions-anim',
        text: 'Cài đặt tự động chuyển slide sau 5 giây (Advance Slide After: 5s) cho Slide 1.',
        hint: 'Chọn Slide 1 → tab Transitions → nhập Advance After: 5.',
        verify: (p) => Number(p.slides[0]?.transition?.advanceAfter) === 5
      },
      {
        id: 'e2-p6-t5',
        objective: 'manage-slides',
        text: 'Đổi Layout của Slide 3 sang "Two Content".',
        hint: 'Chọn Slide 3 → tab Home → Layout → chọn "Two Content".',
        verify: (p) => p.slides[2]?.layout === 'Two Content'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e2-p7',
    title: 'Project 7: Retail Store Launch',
    fileName: 'Flagship_Store_Launch.pptx',
    theme: 'Facet',
    scenario: 'Chuẩn bị bài giới thiệu khai trương cửa hàng flagship với Video, Custom Show và hiệu ứng chuyển cảnh.',
    slides: [
      { layout: 'Title Slide', title: 'Flagship Store Opening', subtitle: 'District 1 • Grand Launch', elements: [] },
      { layout: 'Title and Content', title: 'Store Tour Video', elements: [] },
      { layout: 'Title and Content', title: 'VIP Invitations', elements: [{ id: 'el-vip', type: 'text', label: 'RSVP Link', content: 'rsvp.flagship.vn', style: {} }] },
      { layout: 'Title and Content', title: 'Press Kit', elements: [] }
    ],
    tasks: [
      {
        id: 'e2-p7-t1',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Store Tour Video"), chèn một Video.',
        hint: 'Chọn Slide 2 → tab Insert → bấm "Insert Video".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'video')
      },
      {
        id: 'e2-p7-t2',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3, gắn Hyperlink "https://rsvp.flagship.vn" vào đối tượng "RSVP Link".',
        hint: 'Chọn Slide 3 → chọn "RSVP Link" → tab Insert → Hyperlink → nhập "https://rsvp.flagship.vn".',
        verify: (p) => (p.slides[2]?.elements.find((e) => e.id === 'el-vip')?.hyperlink || '').includes('rsvp.flagship.vn')
      },
      {
        id: 'e2-p7-t3',
        objective: 'manage-pres',
        text: 'Tạo Custom Slide Show tên "VIP Preview" gồm Slide 1 và Slide 3.',
        hint: 'Tab Slide Show → Custom Slide Show → đặt tên "VIP Preview", chọn Slide 1 & 3 → Lưu.',
        verify: (p) =>
          p.customShows.some(
            (cs) =>
              cs.name.trim().toLowerCase() === 'vip preview' &&
              cs.slideIndices.includes(0) &&
              cs.slideIndices.includes(2) &&
              cs.slideIndices.length === 2
          )
      },
      {
        id: 'e2-p7-t4',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Split" cho tất cả các slide (Apply To All).',
        hint: 'Tab Transitions → chọn "Split" → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Split')
      },
      {
        id: 'e2-p7-t5',
        objective: 'manage-slides',
        text: 'Nhân bản (Duplicate) Slide 1 để làm slide mở đầu phụ.',
        hint: 'Chọn Slide 1 → tab Home → bấm "Duplicate Slide".',
        verify: (p) => p.slides.length >= 5 && p.slides[1]?.title === p.slides[0]?.title
      }
    ]
  })
];

// ============================================================================
// EXAM 3 — Practice Test 3 (Sustainability, AI & Global Trade) — 7 Projects × 5 Tasks
// ============================================================================
const EXAM_3_PROJECTS = [
  buildProjectFromSpec({
    id: 'e3-p1',
    title: 'Project 1: ESG Sustainability Report',
    fileName: 'ESG_Report_2026.pptx',
    theme: 'Office',
    scenario: 'Hoàn thiện báo cáo ESG hàng năm gửi cổ đông và đối tác quốc tế.',
    slides: [
      { layout: 'Title Slide', title: 'ESG Impact 2026', subtitle: 'Carbon Neutrality Journey', elements: [] },
      { layout: 'Title and Content', title: 'Emissions Reduction', elements: [] },
      { layout: 'Title and Content', title: 'Community Grants', elements: [{ id: 'el-cg', type: 'text', label: 'Summary', content: '$500k invested in local schools.', style: {} }] }
    ],
    tasks: [
      {
        id: 'e3-p1-t1',
        objective: 'manage-pres',
        text: 'Áp dụng Theme "Organic" cho toàn bộ bài thuyết trình.',
        hint: 'Tab Design → Themes → chọn "Organic".',
        verify: (p) => p.theme === 'Organic'
      },
      {
        id: 'e3-p1-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Emissions Reduction"), chèn biểu đồ "Clustered Column".',
        hint: 'Chọn Slide 2 → tab Insert → Chart → chọn "Clustered Column".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Clustered Column')
      },
      {
        id: 'e3-p1-t3',
        objective: 'text-shapes-img',
        text: 'Trên Slide 3, đổi màu chữ của "Summary" sang "#005F69" và bật Bold.',
        hint: 'Chọn Slide 3 → chọn "Summary" → tab Home → bật Bold và chọn màu "#005F69".',
        verify: (p) => {
          const el = p.slides[2]?.elements.find((e) => e.id === 'el-cg');
          return Boolean(el?.style?.bold && el?.style?.color === '#005F69');
        }
      },
      {
        id: 'e3-p1-t4',
        objective: 'manage-pres',
        text: 'Bật Footer "ESG 2026", bật số trang (Slide Number) và ẩn trên Title Slide.',
        hint: 'Tab Insert → Header & Footer → nhập "ESG 2026", tick Slide Number và Don\'t show on title slide → Apply to All.',
        verify: (p) =>
          p.footer?.enabled &&
          p.footer.text.trim().toLowerCase() === 'esg 2026' &&
          p.footer.showSlideNumber &&
          p.footer.dontShowOnTitle
      },
      {
        id: 'e3-p1-t5',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Gallery" với thời lượng 1.5 giây cho tất cả các slide.',
        hint: 'Tab Transitions → chọn "Gallery" → Duration: 1.5 → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Gallery' && Number(s.transition?.duration) === 1.5)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p2',
    title: 'Project 2: AI in Healthcare',
    fileName: 'AI_Healthcare_Summit.pptx',
    theme: 'Slice',
    scenario: 'Cập nhật bài tham luận Hội nghị AI Y tế với SmartArt, Animation và nhận xét phản biện.',
    slides: [
      { layout: 'Title Slide', title: 'AI in Modern Healthcare', subtitle: 'Diagnostic Breakthroughs', elements: [] },
      { layout: 'Title and Content', title: 'Diagnostic Workflow', elements: [{ id: 'el-dw', type: 'text', label: 'Steps', content: 'Scan\nAnalyze\nDiagnose', style: {} }] },
      { layout: 'Title and Content', title: 'Clinical Accuracy', comments: [{ id: 'c1', author: 'Dr. Nam', text: 'Verify 98% stat' }], elements: [{ id: 'el-acc', type: 'image', label: 'MRI Visual', style: {}, animation: null }] }
    ],
    tasks: [
      {
        id: 'e3-p2-t1',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2, chuyển đổi danh sách "Steps" thành SmartArt "Basic Process".',
        hint: 'Chọn Slide 2 → chọn "Steps" → tab Insert → SmartArt → chọn "Basic Process".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Basic Process')
      },
      {
        id: 'e3-p2-t2',
        objective: 'transitions-anim',
        text: 'Trên Slide 3, áp dụng Animation "Float In" cho "MRI Visual" với Start là "After Previous".',
        hint: 'Chọn Slide 3 → chọn "MRI Visual" → tab Animations → chọn "Float In" → Start: "After Previous".',
        verify: (p) => {
          const el = p.slides[2]?.elements.find((e) => e.id === 'el-acc');
          return el?.animation?.type === 'Float In' && el?.animation?.start === 'After Previous';
        }
      },
      {
        id: 'e3-p2-t3',
        objective: 'manage-pres',
        text: 'Xóa toàn bộ Comments trên Slide 3.',
        hint: 'Chọn Slide 3 → tab Review → bấm "Delete All Comments".',
        verify: (p) => (p.slides[2]?.comments?.length || 0) === 0
      },
      {
        id: 'e3-p2-t4',
        objective: 'manage-slides',
        text: 'Chèn thêm 1 slide mới sau Slide 3 với Layout "Blank".',
        hint: 'Chọn Slide 3 → tab Home → New Slide → chọn "Blank".',
        verify: (p) => p.slides.length >= 4 && p.slides[3]?.layout === 'Blank'
      },
      {
        id: 'e3-p2-t5',
        objective: 'manage-pres',
        text: 'Chạy Inspect Document để xóa thông tin cá nhân ẩn.',
        hint: 'Tab File → bấm "Inspect Document & Remove Personal Info".',
        verify: (p) => Boolean(p.documentInspected && p.personalInfoRemoved)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p3',
    title: 'Project 3: Global Export Strategy',
    fileName: 'Vietnam_Export_2026.pptx',
    theme: 'Integral',
    scenario: 'Hoàn thiện bài báo cáo chiến lược xuất khẩu sang châu Âu và Bắc Mỹ.',
    slides: [
      { layout: 'Title Slide', title: 'Vietnam Export Strategy', subtitle: 'EU & US Markets', elements: [] },
      { layout: 'Title and Content', title: 'Tariff Schedule', elements: [] },
      { layout: 'Title and Content', title: 'Shipping Routes', elements: [] },
      { layout: 'Title and Content', title: 'Confidential Pricing', elements: [] }
    ],
    tasks: [
      {
        id: 'e3-p3-t1',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Tariff Schedule"), chèn bảng (Table) kích thước 3 cột × 3 hàng (3x3).',
        hint: 'Chọn Slide 2 → tab Insert → Table → chọn 3 cột × 3 hàng.',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'table' && e.cols === 3 && e.rows === 3)
      },
      {
        id: 'e3-p3-t2',
        objective: 'manage-slides',
        text: 'Tạo Section mới bắt đầu từ Slide 3 với tên "Logistics".',
        hint: 'Chọn Slide 3 → tab Home → Section → nhập "Logistics".',
        verify: (p) => p.sections.some((sec) => sec.startSlideIndex === 2 && sec.name.trim().toLowerCase() === 'logistics')
      },
      {
        id: 'e3-p3-t3',
        objective: 'manage-slides',
        text: 'Ẩn Slide 4 ("Confidential Pricing").',
        hint: 'Chọn Slide 4 → tab Slide Show → bấm "Hide Slide".',
        verify: (p) => Boolean(p.slides[3]?.hidden)
      },
      {
        id: 'e3-p3-t4',
        objective: 'manage-pres',
        text: 'Đổi kích thước slide sang "Standard (4:3)".',
        hint: 'Tab Design → Slide Size → chọn "Standard (4:3)".',
        verify: (p) => p.slideSize === '4:3'
      },
      {
        id: 'e3-p3-t5',
        objective: 'manage-pres',
        text: 'Thiết lập Print Settings là "3 Slides Handouts" và "Grayscale".',
        hint: 'Tab File → Print Settings → chọn "3 Slides Handouts" và "Grayscale".',
        verify: (p) => p.printHandouts === '3 Slides Handouts' && p.printColor === 'Grayscale'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p4',
    title: 'Project 4: Smart City Infrastructure',
    fileName: 'Smart_City_HCMC.pptx',
    theme: 'Facet',
    scenario: 'Trình bày đề án Đô thị thông minh TP.HCM với hình khối, Audio và hiệu ứng chuyển cảnh.',
    slides: [
      { layout: 'Title Slide', title: 'Smart City HCMC', subtitle: '2030 Urban Vision', elements: [] },
      { layout: 'Title and Content', title: 'Metro & Transit', elements: [] },
      { layout: 'Title and Content', title: 'Digital Government', elements: [] }
    ],
    tasks: [
      {
        id: 'e3-p4-t1',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2 ("Metro & Transit"), chèn hình khối "Star" (Ngôi sao).',
        hint: 'Chọn Slide 2 → tab Insert → Shapes → chọn "Star".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'shape' && e.shapeType === 'Star')
      },
      {
        id: 'e3-p4-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 3 ("Digital Government"), chèn tệp âm thanh (Audio).',
        hint: 'Chọn Slide 3 → tab Insert → bấm "Insert Audio".',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'audio')
      },
      {
        id: 'e3-p4-t3',
        objective: 'manage-slides',
        text: 'Đổi màu nền Slide 1 sang "#E6F4F5".',
        hint: 'Chọn Slide 1 → tab Design → Format Background → chọn "#E6F4F5".',
        verify: (p) => p.slides[0]?.background === '#E6F4F5'
      },
      {
        id: 'e3-p4-t4',
        objective: 'transitions-anim',
        text: 'Đặt hiệu ứng chuyển cảnh "Push" hướng "From Bottom" cho Slide 2.',
        hint: 'Chọn Slide 2 → tab Transitions → chọn "Push" → Effect Options: "From Bottom".',
        verify: (p) => p.slides[1]?.transition?.type === 'Push' && p.slides[1]?.transition?.effect === 'From Bottom'
      },
      {
        id: 'e3-p4-t5',
        objective: 'manage-pres',
        text: 'Bật lưới căn chỉnh (Gridlines) và thước đo (Ruler) trong tab View.',
        hint: 'Tab View → đảm bảo cả "Gridlines" và "Ruler" đều đang bật.',
        verify: (p) => Boolean(p.showGridlines && p.showRuler)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p5',
    title: 'Project 5: Fintech Mobile App',
    fileName: 'PayFast_App_Launch.pptx',
    theme: 'Ion',
    scenario: 'Hoàn thiện bài giới thiệu ứng dụng thanh toán số PayFast.',
    slides: [
      { layout: 'Title Slide', title: 'PayFast Wallet', subtitle: 'Instant QR Payments', elements: [] },
      { layout: 'Title and Content', title: 'Security Features', elements: [{ id: 'el-sec', type: 'text', label: 'Feature', content: 'Biometric FaceID & 2FA protection.', style: {} }] },
      { layout: 'Title and Content', title: 'Transaction Volume', elements: [] },
      { layout: 'Title and Content', title: 'Old Slide (Remove)', elements: [] }
    ],
    tasks: [
      {
        id: 'e3-p5-t1',
        objective: 'manage-slides',
        text: 'Xóa Slide 4 ("Old Slide (Remove)") khỏi bài thuyết trình.',
        hint: 'Chọn Slide 4 → tab Home → bấm "Delete Slide".',
        verify: (p) => p.slides.length === 3 && !p.slides.some((s) => s.title.includes('Old Slide'))
      },
      {
        id: 'e3-p5-t2',
        objective: 'tables-charts-media',
        text: 'Trên Slide 3 ("Transaction Volume"), chèn biểu đồ hình tròn ("Pie Chart").',
        hint: 'Chọn Slide 3 → tab Insert → Chart → chọn "Pie Chart".',
        verify: (p) => p.slides[2]?.elements.some((e) => e.type === 'chart' && e.chartType === 'Pie Chart')
      },
      {
        id: 'e3-p5-t3',
        objective: 'text-shapes-img',
        text: 'Trên Slide 2, gắn Hyperlink "https://payfast.vn" vào khung "Feature".',
        hint: 'Chọn Slide 2 → chọn "Feature" → tab Insert → Hyperlink → nhập "https://payfast.vn".',
        verify: (p) => (p.slides[1]?.elements.find((e) => e.id === 'el-sec')?.hyperlink || '').includes('payfast.vn')
      },
      {
        id: 'e3-p5-t4',
        objective: 'manage-pres',
        text: 'Đặt chế độ trình chiếu (Set Up Slide Show) sang "Kiosk" và bật "Loop continuously".',
        hint: 'Tab Slide Show → Set Up Slide Show → chọn "Kiosk" và tick "Loop continuously".',
        verify: (p) => p.slideShowMode === 'Kiosk' && Boolean(p.loopContinuously)
      },
      {
        id: 'e3-p5-t5',
        objective: 'manage-pres',
        text: 'Bật tùy chọn nhúng phông chữ (Embed Fonts in File).',
        hint: 'Tab File → tick chọn "Embed Fonts in File".',
        verify: (p) => Boolean(p.embedFonts)
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p6',
    title: 'Project 6: Hospitality Excellence',
    fileName: 'Resort_Service_Standards.pptx',
    theme: 'Wisp',
    scenario: 'Tối ưu bài đào tạo tiêu chuẩn dịch vụ 5 sao cho hệ thống khu nghỉ dưỡng.',
    slides: [
      { layout: 'Title Slide', title: '5-Star Hospitality', subtitle: 'Guest Experience Training', elements: [] },
      { layout: 'Title and Content', title: 'Check-In Process', elements: [] },
      { layout: 'Title and Content', title: 'Guest Feedback', elements: [{ id: 'el-gf', type: 'shape', shapeType: 'Oval', label: '5-Star Badge', style: { fill: '#B45309' }, animation: null }] }
    ],
    tasks: [
      {
        id: 'e3-p6-t1',
        objective: 'tables-charts-media',
        text: 'Trên Slide 2 ("Check-In Process"), chèn SmartArt dạng "Basic Cycle".',
        hint: 'Chọn Slide 2 → tab Insert → SmartArt → chọn "Basic Cycle".',
        verify: (p) => p.slides[1]?.elements.some((e) => e.type === 'smartart' && e.smartArtType === 'Basic Cycle')
      },
      {
        id: 'e3-p6-t2',
        objective: 'transitions-anim',
        text: 'Trên Slide 3, áp dụng Animation "Fade" cho "5-Star Badge" với Start là "With Previous".',
        hint: 'Chọn Slide 3 → chọn "5-Star Badge" → tab Animations → chọn "Fade" → Start: "With Previous".',
        verify: (p) => {
          const el = p.slides[2]?.elements.find((e) => e.id === 'el-gf');
          return el?.animation?.type === 'Fade' && el?.animation?.start === 'With Previous';
        }
      },
      {
        id: 'e3-p6-t3',
        objective: 'manage-pres',
        text: 'Mở Slide Master và chèn Master Logo.',
        hint: 'Tab View → Slide Master → bấm "Insert Master Logo".',
        verify: (p) => Boolean(p.slideMaster?.logoInserted)
      },
      {
        id: 'e3-p6-t4',
        objective: 'transitions-anim',
        text: 'Đặt Advance Slide After thành 8 giây cho Slide 1.',
        hint: 'Chọn Slide 1 → tab Transitions → nhập Advance After: 8.',
        verify: (p) => Number(p.slides[0]?.transition?.advanceAfter) === 8
      },
      {
        id: 'e3-p6-t5',
        objective: 'manage-slides',
        text: 'Đổi Layout của Slide 2 sang "Comparison".',
        hint: 'Chọn Slide 2 → tab Home → Layout → chọn "Comparison".',
        verify: (p) => p.slides[1]?.layout === 'Comparison'
      }
    ]
  }),

  buildProjectFromSpec({
    id: 'e3-p7',
    title: 'Project 7: Annual Academic Conference',
    fileName: 'UEH_Research_Conf_2026.pptx',
    theme: 'Office',
    scenario: 'Hoàn thiện bộ slide khai mạc Hội thảo Khoa học Quốc tế UEH.',
    slides: [
      { layout: 'Title Slide', title: 'UEH International Conference', subtitle: 'Economics & Digital Transformation', elements: [] },
      { layout: 'Title and Content', title: 'Keynote Speakers', elements: [] },
      { layout: 'Title and Content', title: 'Agenda & Tracks', elements: [] },
      { layout: 'Title and Content', title: 'Closing Ceremony', elements: [] }
    ],
    tasks: [
      {
        id: 'e3-p7-t1',
        objective: 'manage-pres',
        text: 'Áp dụng Theme "Facet" cho toàn bộ bài thuyết trình.',
        hint: 'Tab Design → Themes → chọn "Facet".',
        verify: (p) => p.theme === 'Facet'
      },
      {
        id: 'e3-p7-t2',
        objective: 'manage-slides',
        text: 'Di chuyển Slide 3 ("Agenda & Tracks") lên vị trí Slide 2.',
        hint: 'Chọn Slide 3 ở cột trái → bấm mũi tên Lên (Move Up).',
        verify: (p) => p.slides[1]?.title === 'Agenda & Tracks'
      },
      {
        id: 'e3-p7-t3',
        objective: 'manage-pres',
        text: 'Tạo Custom Slide Show tên "Opening" chỉ gồm Slide 1 và Slide 4.',
        hint: 'Tab Slide Show → Custom Slide Show → đặt tên "Opening", chọn Slide 1 & 4 → Lưu.',
        verify: (p) =>
          p.customShows.some(
            (cs) =>
              cs.name.trim().toLowerCase() === 'opening' &&
              cs.slideIndices.includes(0) &&
              cs.slideIndices.includes(3) &&
              cs.slideIndices.length === 2
          )
      },
      {
        id: 'e3-p7-t4',
        objective: 'transitions-anim',
        text: 'Áp dụng hiệu ứng chuyển cảnh "Morph" cho tất cả các slide (Apply To All).',
        hint: 'Tab Transitions → chọn "Morph" → bấm "Apply To All".',
        verify: (p) => p.slides.every((s) => s.transition?.type === 'Morph')
      },
      {
        id: 'e3-p7-t5',
        objective: 'manage-pres',
        text: 'Thêm nhận xét (Comment) trên Slide 1 với nội dung "Ready for keynote".',
        hint: 'Chọn Slide 1 → tab Review → Add Comment → nhập "Ready for keynote".',
        verify: (p) => p.slides[0]?.comments.some((c) => c.text.toLowerCase().includes('keynote'))
      }
    ]
  })
];

export const MOS_EXAMS = [
  {
    id: 'mos-ppt-1',
    code: 'MO-300 • Bộ đề 01',
    title: 'Practice Exam 1: UEH Business & Campus Events',
    subtitle: '7 Projects • 35 Tasks • 50 phút • Chuẩn Certiport / IIG',
    difficulty: 'Cơ bản → Trung bình',
    projects: EXAM_1_PROJECTS
  },
  {
    id: 'mos-ppt-2',
    code: 'MO-300 • Bộ đề 02',
    title: 'Practice Exam 2: Marketing, Finance & Corporate',
    subtitle: '7 Projects • 35 Tasks • 50 phút • Chuẩn Certiport / IIG',
    difficulty: 'Trung bình',
    projects: EXAM_2_PROJECTS
  },
  {
    id: 'mos-ppt-3',
    code: 'MO-300 • Bộ đề 03',
    title: 'Practice Exam 3: ESG, AI & Global Trade',
    subtitle: '7 Projects • 35 Tasks • 50 phút • Chuẩn Certiport / IIG',
    difficulty: 'Nâng cao (Sát đề thi thật)',
    projects: EXAM_3_PROJECTS
  }
];

export function clonePresentation(pres) {
  return JSON.parse(JSON.stringify(pres));
}

export function gradeExam(exam, projectStates) {
  const objectiveStats = {};
  for (const obj of MOS_EXAM_RULES.objectives) {
    objectiveStats[obj.id] = { ...obj, passed: 0, total: 0 };
  }

  let totalTasks = 0;
  let passedTasks = 0;

  const projectReports = exam.projects.map((proj, pIdx) => {
    const state = projectStates[pIdx] || proj.initialState;
    const taskResults = proj.tasks.map((task) => {
      let ok = false;
      try {
        ok = Boolean(task.verify(state));
      } catch {
        ok = false;
      }
      totalTasks++;
      if (ok) passedTasks++;
      if (objectiveStats[task.objective]) {
        objectiveStats[task.objective].total++;
        if (ok) objectiveStats[task.objective].passed++;
      }
      return {
        ...task,
        passed: ok
      };
    });

    return {
      projectId: proj.id,
      title: proj.title,
      fileName: proj.fileName,
      passedCount: taskResults.filter((t) => t.passed).length,
      totalCount: taskResults.length,
      taskResults
    };
  });

  const score = totalTasks > 0 ? Math.round((passedTasks / totalTasks) * MOS_EXAM_RULES.totalScore) : 0;
  const passed = score >= MOS_EXAM_RULES.passingScore;

  return {
    score,
    passed,
    passedTasks,
    totalTasks,
    objectiveBreakdown: Object.values(objectiveStats).map((o) => ({
      ...o,
      percent: o.total > 0 ? Math.round((o.passed / o.total) * 100) : 0
    })),
    projectReports
  };
}
