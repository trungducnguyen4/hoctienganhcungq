export const WRITING_TOPICS = {
  report: {
    id: 'report',
    badge: 'Dạng 1 • 2 điểm',
    title: 'Business Report',
    subtitle: 'Báo cáo hiệu suất / tình hình kinh doanh',
    description:
      'Thường yêu cầu tóm tắt số liệu tài chính (doanh thu, chi phí, lợi nhuận), chỉ ra vấn đề/thách thức chính và đề xuất giải pháp cụ thể.',
    sections: [
      {
        name: '1. Introduction / Purpose',
        vi: 'Nêu mục đích và kỳ báo cáo',
        templates: [
          "This report provides an overview of [Company Name]'s performance in [Q3/202X].",
          'The aim of this report is to evaluate financial results, highlight key challenges, and recommend improvements.'
        ]
      },
      {
        name: '2. Financial Overview',
        vi: 'Trình bày doanh thu, chi phí, lợi nhuận ròng, nợ/thuế',
        templates: [
          'Total revenue reached [$X], while operating expenses totaled [$Y].',
          'Net profit/income stood at [$Z], representing a [rise/fall] of [%] compared to the previous period.'
        ]
      },
      {
        name: '3. Challenges / Problems',
        vi: 'Chỉ ra nguyên nhân sụt giảm hoặc khó khăn',
        templates: [
          'A major challenge was a [%] drop in [sales/demand/engagement], largely driven by [reason].',
          'In addition, rising raw material costs and production bottlenecks put pressure on profit margins.'
        ]
      },
      {
        name: '4. Recommendations',
        vi: 'Đề xuất hướng xử lý cụ thể (dùng should / recommend)',
        templates: [
          'To address this issue, the company should focus on [cost optimization / targeted marketing / product improvement].',
          'It is recommended that management implement lean manufacturing and strengthen inventory management.'
        ]
      }
    ],
    samplePrompt:
      'Write a short business report (120–160 words) for BrightBean Coffee in Q3/2026: Total revenue $1.2 million, operating expenses $950,000, net profit $250,000 (down 8% YoY). Main challenge: 12% drop in store foot traffic due to fierce competition and higher coffee bean prices. Recommend 2 clear actions.',
    sampleAnswer: `BUSINESS PERFORMANCE REPORT — BRIGHTBEAN COFFEE (Q3/2026)

1. Introduction
This report provides an overview of BrightBean Coffee's performance in Q3/2026. The aim of this report is to evaluate financial results, highlight key challenges, and recommend improvements.

2. Financial Overview
During Q3/2026, total revenue reached $1.2 million, while operating expenses totaled $950,000. As a result, net profit stood at $250,000, representing a fall of 8% compared to the previous period.

3. Key Challenges
A major challenge was a 12% drop in in-store sales, largely driven by fierce local competition. Furthermore, inflation increased raw material costs for coffee beans, which further squeezed profit margins.

4. Recommendations
To address this issue, the company should focus on targeted online promotions and loyalty bundles to capture repeat customers. In addition, management should optimize inventory management and negotiate long-term supplier contracts to reduce operating costs.`,
    keyPhrases: ['reached', 'totaled', 'stood at', 'representing a fall of', 'largely driven by', 'should focus on'],
    autoCheckRules: [
      {
        id: 'intro',
        label: 'Có câu mở đầu nêu mục đích báo cáo (overview / aim / report)',
        test: (txt) => /\b(report|overview|aim|purpose|performance)\b/i.test(txt)
      },
      {
        id: 'numbers',
        label: 'Có số liệu tài chính & đơn vị ($, %, million, thousand)',
        test: (txt) => /(\$|%|million|thousand|\d+)/i.test(txt)
      },
      {
        id: 'past',
        label: 'Dùng thì quá khứ đơn cho số liệu (reached, fell, stood, totaled, generated...)',
        test: (txt) => /\b(reached|totaled|stood|fell|rose|generated|occurred|dropped|increased|decreased|was|were)\b/i.test(txt)
      },
      {
        id: 'recommend',
        label: 'Có đề xuất giải pháp (should, recommend, focus on, address)',
        test: (txt) => /\b(should|recommend|recommended|focus on|address|improve|optimize)\b/i.test(txt)
      },
      {
        id: 'length',
        label: 'Độ dài hợp lý (tối thiểu 90 từ, chia từ 3 đoạn trở lên)',
        test: (txt) => {
          const words = txt.trim().split(/\s+/).filter(Boolean).length;
          const paras = txt.trim().split(/\n\s*\n/).filter(Boolean).length;
          return words >= 90 && paras >= 3;
        }
      }
    ]
  },

  complaint: {
    id: 'complaint',
    badge: 'Dạng 2 • 2 điểm',
    title: 'Letter of Complaint',
    subtitle: 'Thư khiếu nại / Thư thương mại trang trọng',
    description:
      'Giữ giọng văn lịch sự, khách quan, tránh cảm xúc gay gắt nhưng trình bày rõ lỗi phát sinh và nêu cụ thể yêu cầu giải quyết + hạn phản hồi.',
    sections: [
      {
        name: '1. Salutation',
        vi: 'Lời chào trang trọng (không biết tên dùng Sir or Madam)',
        templates: ['Dear [Name / Sir or Madam],']
      },
      {
        name: '2. Purpose',
        vi: 'Nêu rõ lý do viết thư & mã đơn hàng / ngày mua',
        templates: [
          'I am writing to express my dissatisfaction with [product/service/order #] purchased on [date].'
        ]
      },
      {
        name: '3. Problem Details',
        vi: 'Mô tả sự cố rõ ràng, khách quan',
        templates: [
          'Unfortunately, [describe the issue clearly, e.g., the items arrived damaged / the service did not meet the agreed terms].',
          'Despite contacting your support team on [date], the problem has not yet been resolved.'
        ]
      },
      {
        name: '4. Action Requested',
        vi: 'Yêu cầu hướng xử lý cụ thể kèm thời hạn',
        templates: [
          'To resolve this matter, I would appreciate a [full refund / replacement / prompt response] by [date].'
        ]
      },
      {
        name: '5. Sign-off',
        vi: 'Kết thư lịch sự (Sir/Madam → Yours faithfully; có tên → Yours sincerely)',
        templates: ['I look forward to your prompt reply.\nYours faithfully,\n[Your Name]']
      }
    ],
    samplePrompt:
      'Write a formal letter of complaint (120–160 words) to TechSupply Co. regarding Order #TS-2048 (10 office printers purchased on October 5). 3 printers arrived damaged and delivery was 5 days late. Request a replacement or full refund for the damaged units by October 20.',
    sampleAnswer: `Dear Sir or Madam,

I am writing to express my dissatisfaction with Order #TS-2048 for ten office printers, which our company purchased on October 5.

Unfortunately, the shipment did not meet the agreed terms. Not only did the order arrive five days past the scheduled lead time, but three of the printers also arrived with cracked casings and failed to power on during quality inspection. This delay has caused unexpected downtime for our administrative team.

To resolve this matter, I would appreciate a free replacement of the three damaged printers or a full refund for those units by October 20. I have attached photos of the damaged items and a copy of the invoice for your reference.

I look forward to your prompt reply.

Yours faithfully,
Nguyen Minh Anh
Operations Manager`,
    keyPhrases: ['express my dissatisfaction', 'Unfortunately', 'did not meet the agreed terms', 'To resolve this matter', 'I look forward to your prompt reply', 'Yours faithfully'],
    autoCheckRules: [
      {
        id: 'salutation',
        label: 'Có lời chào trang trọng (Dear Sir or Madam / Dear Mr./Ms.)',
        test: (txt) => /\bdear\b/i.test(txt)
      },
      {
        id: 'purpose',
        label: 'Nêu rõ mục đích khiếu nại (writing to / dissatisfaction / complaint / order)',
        test: (txt) => /\b(dissatisfaction|complaint|complain|writing to|order|purchased)\b/i.test(txt)
      },
      {
        id: 'details',
        label: 'Trình bày chi tiết sự cố + thì quá khứ đơn (unfortunately, arrived, damaged, failed...)',
        test: (txt) => /\b(unfortunately|damaged|delayed|late|failed|did not|arrived|issue|problem)\b/i.test(txt)
      },
      {
        id: 'action',
        label: 'Nêu rõ yêu cầu giải quyết (resolve, refund, replacement, appreciate)',
        test: (txt) => /\b(resolve|refund|replacement|replace|appreciate|compensation|response)\b/i.test(txt)
      },
      {
        id: 'signoff',
        label: 'Có kết thư trang trọng (look forward / Yours faithfully / Yours sincerely)',
        test: (txt) => /(look forward|yours faithfully|yours sincerely)/i.test(txt)
      }
    ]
  }
};

export const WRITING_CHECKLIST = [
  {
    id: 'units',
    title: 'Số liệu & đơn vị chính xác',
    desc: 'Kiểm tra kỹ đơn vị tiền tệ ($, million, thousand), phần trăm (%) và mốc thời gian (Q3/2026, ngày mua).'
  },
  {
    id: 'tenses',
    title: 'Thì động từ chuẩn ngữ pháp',
    desc: 'Quá khứ đơn cho số liệu/sự kiện đã xảy ra (generated, reached, fell, occurred, arrived) — Hiện tại đơn / modal verbs (should, recommend) cho đề xuất.'
  },
  {
    id: 'structure',
    title: 'Độ dài & bố cục rõ ràng',
    desc: 'Chia đoạn rành mạch (Mở bài → Thân bài → Đề xuất/Yêu cầu → Kết), bám sát đủ ý đề bài (khoảng 120–160 từ).'
  },
  {
    id: 'tone',
    title: 'Giọng văn trang trọng (Formal Tone)',
    desc: 'Tránh viết tắt (don’t → do not), tránh cảm xúc gay gắt khi khiếu nại; dùng Yours faithfully với Dear Sir or Madam.'
  }
];

export const STUDOCU_LINK =
  'https://www.studocu.vn/vn/course/truong-dai-hoc-kinh-te-thanh-pho-ho-chi-minh/tieng-anh-chuyen-nganh/essays/7097420/10';
