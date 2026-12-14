export const WRITING_TOPICS = {
  performance: {
    id: 'performance',
    badge: 'Task 1 • 2 điểm',
    title: 'Performance Report',
    subtitle: 'Báo cáo hoạt động & tài chính công ty',
    description:
      'Báo cáo tổng quan tình hình tài chính năm qua (Doanh thu, Chi phí, Lợi nhuận ròng, Nợ phải trả, Khoản vay, Thuế), nêu rõ vấn đề & nguyên nhân, đề xuất giải pháp và kết luận.',
    fullTemplate: `[Tên công ty]’s Performance Report

The aim of this report is to provide an overview of [Tên công ty]’s performance over the past year. It highlights the company’s current situation, main problems, and recommended solutions.

Over the past year, the company generated [Revenue] in revenue while incurring [Costs] in expenses, resulting in a net profit of [Net profit]. In addition, its total debts included accounts payable of [Accounts payable] and loans payable of [Loans payable], while taxes amounted to [Taxes].

However, the company faced a major issue: [Problems]. This was primarily due to [Reasons].

To address these challenges, [Tên công ty] should focus on the following solutions:
- [Giải pháp 1]
- [Giải pháp 2]
- [Giải pháp 3]

Overall, adopting these recommendations will help [Tên công ty] overcome current difficulties and ensure sustainable growth in the future.`,
    sections: [
      {
        name: 'Tiêu đề (Title)',
        vi: 'Tiêu đề báo cáo hoạt động công ty',
        templates: [
          {
            en: '[Tên công ty]’s Performance Report',
            vi: 'Báo cáo về hoạt động của [Tên công ty].'
          }
        ]
      },
      {
        name: 'Đoạn 1: Mở bài (Introduction) — Dùng chung cả 2 Task',
        vi: 'Nêu mục đích tổng quan, tình hình, vấn đề và giải pháp',
        templates: [
          {
            en: 'The aim of this report is to provide an overview of [Tên công ty]’s performance over the past year. It highlights the company’s current situation, main problems, and recommended solutions.',
            vi: 'Mục đích của báo cáo này là cung cấp cái nhìn tổng quan về hoạt động trong năm qua của [Tên công ty]. Báo cáo làm nổi bật tình hình hiện tại, các vấn đề chính và những giải pháp đề xuất của công ty.'
          }
        ]
      },
      {
        name: 'Đoạn 2: Số liệu tài chính (Nhánh A — Task 1)',
        vi: 'Trình bày Revenue, Costs, Net profit, Accounts payable, Loans payable, Taxes',
        templates: [
          {
            en: 'Over the past year, the company generated [Revenue] in revenue while incurring [Costs] in expenses, resulting in a net profit of [Net profit]. In addition, its total debts included accounts payable of [Accounts payable] and loans payable of [Loans payable], while taxes amounted to [Taxes].',
            vi: 'Trong năm qua, công ty đạt doanh thu [Revenue] trong khi chịu chi phí [Costs], dẫn đến lợi nhuận ròng là [Net profit]. Ngoài ra, tổng nợ bao gồm các khoản phải trả là [Accounts payable] và các khoản vay phải trả là [Loans payable], trong khi tiền thuế lên tới [Taxes].'
          }
        ]
      },
      {
        name: 'Đoạn 3: Vấn đề & Nguyên nhân (Problems & Reasons) — Dùng chung',
        vi: 'Chỉ rõ vấn đề lớn nhất và nguyên nhân chính',
        templates: [
          {
            en: 'However, the company faced a major issue: [Problems]. This was primarily due to [Reasons].',
            vi: 'Tuy nhiên, công ty đã đối mặt với một vấn đề lớn: [Vấn đề]. Điều này chủ yếu là do [Nguyên nhân].'
          }
        ]
      },
      {
        name: 'Đoạn 4: Giải pháp (Solutions) — Dùng chung',
        vi: 'Liệt kê rõ 2–3 giải pháp cụ thể',
        templates: [
          {
            en: 'To address these challenges, [Tên công ty] should focus on the following solutions:\n- [Giải pháp 1]\n- [Giải pháp 2]\n- [Giải pháp 3]',
            vi: 'Để giải quyết những thách thức này, [Tên công ty] nên tập trung vào các giải pháp sau: [Giải pháp 1], [Giải pháp 2], [Giải pháp 3].'
          }
        ]
      },
      {
        name: 'Đoạn 5: Kết bài (Conclusion) — Câu kết chung cả 2 Task',
        vi: 'Khẳng định tác động tích cực và tăng trưởng bền vững',
        templates: [
          {
            en: 'Overall, adopting these recommendations will help [Tên công ty] overcome current difficulties and ensure sustainable growth in the future.',
            vi: 'Nhìn chung, việc áp dụng những đề xuất này sẽ giúp [Tên công ty] vượt qua khó khăn hiện tại và đảm bảo sự tăng trưởng bền vững trong tương lai.'
          }
        ]
      }
    ],
    samplePrompt:
      'Write a Performance Report for VietTech Corp: Revenue $2.5 million, Costs $1.9 million, Net profit $600,000, Accounts payable $180,000, Loans payable $420,000, Taxes $120,000. Problem: declining production efficiency and rising operating expenses. Reason: outdated machinery and weak inventory management. Solutions: upgrade equipment, implement lean manufacturing, optimize supply chain.',
    sampleAnswer: `VietTech Corp’s Performance Report

The aim of this report is to provide an overview of VietTech Corp’s performance over the past year. It highlights the company’s current situation, main problems, and recommended solutions.

Over the past year, the company generated $2.5 million in revenue while incurring $1.9 million in expenses, resulting in a net profit of $600,000. In addition, its total debts included accounts payable of $180,000 and loans payable of $420,000, while taxes amounted to $120,000.

However, the company faced a major issue: declining production efficiency and rising operating expenses. This was primarily due to outdated machinery and weak inventory management.

To address these challenges, VietTech Corp should focus on the following solutions:
- Upgrading aging factory equipment to reduce machine downtime.
- Implementing lean manufacturing to cut waste and boost line efficiency.
- Optimizing supply chain and inventory management to lower storage costs.

Overall, adopting these recommendations will help VietTech Corp overcome current difficulties and ensure sustainable growth in the future.`,
    autoCheckRules: [
      {
        id: 'title_intro',
        label: 'Có Tiêu đề + Mở bài nêu mục đích (The aim of this report is to provide an overview...)',
        test: (txt) => /\b(aim of this report|provide an overview|performance)\b/i.test(txt)
      },
      {
        id: 'financial',
        label: 'Có đầy đủ số liệu tài chính (revenue, expenses/costs, net profit, debts/taxes)',
        test: (txt) =>
          /\b(revenue|net profit)\b/i.test(txt) && /(\$|million|thousand|\d+)/i.test(txt)
      },
      {
        id: 'problems',
        label: 'Có Đoạn 3 nêu Vấn đề & Nguyên nhân (faced a major issue / primarily due to)',
        test: (txt) => /\b(issue|problem|challenge)\b/i.test(txt) && /\b(due to|because|driven by|reason)\b/i.test(txt)
      },
      {
        id: 'solutions',
        label: 'Có Đoạn 4 đề xuất Giải pháp (To address these challenges / should focus on)',
        test: (txt) => /\b(should focus on|solutions|recommend|address these challenges)\b/i.test(txt)
      },
      {
        id: 'conclusion',
        label: 'Có Đoạn 5 Kết bài bền vững (Overall, adopting these recommendations / sustainable growth)',
        test: (txt) => /\b(overall|sustainable growth|overcome current difficulties)\b/i.test(txt)
      }
    ]
  },

  marketing: {
    id: 'marketing',
    badge: 'Task 2 • 2 điểm',
    title: 'Marketing Campaign Report',
    subtitle: 'Báo cáo chiến dịch Marketing & giải pháp',
    description:
      'Báo cáo chi phí chiến dịch marketing, chỉ ra vấn đề & nguyên nhân chiến dịch chưa đạt kỳ vọng, đề xuất giải pháp, nêu kết quả kỳ vọng (Expected Outcomes) và kết luận.',
    fullTemplate: `[Tên công ty]’s Marketing Campaign Report

The aim of this report is to provide an overview of [Tên công ty]’s marketing campaign and its problems. It highlights the company’s current situation, main problems, and recommended solutions.

The company spent [Costs] to execute this marketing campaign.

However, the company faced a major issue: [Problems]. This was primarily due to [Reasons].

To address these challenges, [Tên công ty] should focus on the following solutions:
- [Giải pháp 1]
- [Giải pháp 2]
- [Giải pháp 3]

By implementing these strategies, the company aims to achieve [Expected outcomes]. Overall, adopting these recommendations will help [Tên công ty] overcome current difficulties and ensure sustainable growth in the future.`,
    sections: [
      {
        name: 'Tiêu đề (Title)',
        vi: 'Tiêu đề báo cáo chiến dịch Marketing',
        templates: [
          {
            en: '[Tên công ty]’s Marketing Campaign Report',
            vi: 'Báo cáo về chiến dịch marketing của [Tên công ty].'
          }
        ]
      },
      {
        name: 'Đoạn 1: Mở bài (Introduction) — Dùng chung cả 2 Task',
        vi: 'Nêu mục đích tổng quan về chiến dịch marketing và các vấn đề',
        templates: [
          {
            en: 'The aim of this report is to provide an overview of [Tên công ty]’s marketing campaign and its problems. It highlights the company’s current situation, main problems, and recommended solutions.',
            vi: 'Mục đích của báo cáo này là cung cấp cái nhìn tổng quan về chiến dịch marketing và các vấn đề của [Tên công ty]. Báo cáo làm nổi bật tình hình hiện tại, các vấn đề chính và những giải pháp đề xuất của công ty.'
          }
        ]
      },
      {
        name: 'Đoạn 2: Chi phí chiến dịch (Nhánh B — Task 2)',
        vi: 'Nêu ngắn gọn chi phí đã chi cho chiến dịch marketing',
        templates: [
          {
            en: 'The company spent [Costs] to execute this marketing campaign.',
            vi: 'Công ty đã chi [Costs] để thực hiện chiến dịch marketing này.'
          }
        ]
      },
      {
        name: 'Đoạn 3: Vấn đề & Nguyên nhân (Problems & Reasons) — Dùng chung',
        vi: 'Chỉ rõ vấn đề của chiến dịch và nguyên nhân chính',
        templates: [
          {
            en: 'However, the company faced a major issue: [Problems]. This was primarily due to [Reasons].',
            vi: 'Tuy nhiên, công ty đã đối mặt với một vấn đề lớn: [Vấn đề]. Điều này chủ yếu là do [Nguyên nhân].'
          }
        ]
      },
      {
        name: 'Đoạn 4: Giải pháp (Solutions) — Dùng chung',
        vi: 'Liệt kê rõ 2–3 giải pháp cụ thể',
        templates: [
          {
            en: 'To address these challenges, [Tên công ty] should focus on the following solutions:\n- [Giải pháp 1]\n- [Giải pháp 2]\n- [Giải pháp 3]',
            vi: 'Để giải quyết những thách thức này, [Tên công ty] nên tập trung vào các giải pháp sau: [Giải pháp 1], [Giải pháp 2], [Giải pháp 3].'
          }
        ]
      },
      {
        name: 'Đoạn 5: Kết quả kỳ vọng & Kết bài (Expected Outcomes & Conclusion)',
        vi: 'Nêu mục tiêu kỳ vọng (Expected outcomes) + câu kết chung',
        templates: [
          {
            en: 'By implementing these strategies, the company aims to achieve [Expected outcomes].',
            vi: 'Bằng cách thực hiện các chiến lược này, công ty hướng tới mục tiêu đạt được [Kết quả kỳ vọng].'
          },
          {
            en: 'Overall, adopting these recommendations will help [Tên công ty] overcome current difficulties and ensure sustainable growth in the future.',
            vi: 'Nhìn chung, việc áp dụng những đề xuất này sẽ giúp [Tên công ty] vượt qua khó khăn hiện tại và đảm bảo sự tăng trưởng bền vững trong tương lai.'
          }
        ]
      }
    ],
    samplePrompt:
      'Write a Marketing Campaign Report for FreshSip Beverage: Campaign cost $85,000. Problem: low brand exposure and a 15% drop in target customer engagement. Reason: poor social media targeting and unclear product messaging. Solutions: launch viral TikTok short videos, run cross-promotion with local cafes, redesign eco-friendly packaging. Expected outcomes: 30% increase in brand awareness and 20% higher quarterly sales.',
    sampleAnswer: `FreshSip Beverage’s Marketing Campaign Report

The aim of this report is to provide an overview of FreshSip Beverage’s marketing campaign and its problems. It highlights the company’s current situation, main problems, and recommended solutions.

The company spent $85,000 to execute this marketing campaign.

However, the company faced a major issue: low brand exposure and a 15% drop in target customer engagement. This was primarily due to poor social media targeting and unclear product messaging.

To address these challenges, FreshSip Beverage should focus on the following solutions:
- Launching short-form TikTok videos to capture young consumers’ attention.
- Running cross-promotion bundles with popular local coffee shops.
- Redesigning eco-friendly packaging to highlight health consciousness.

By implementing these strategies, the company aims to achieve a 30% increase in brand awareness and 20% higher quarterly sales. Overall, adopting these recommendations will help FreshSip Beverage overcome current difficulties and ensure sustainable growth in the future.`,
    autoCheckRules: [
      {
        id: 'title_intro',
        label: 'Có Tiêu đề + Mở bài (The aim of this report is to provide an overview... marketing campaign)',
        test: (txt) => /\b(aim of this report|provide an overview|marketing campaign)\b/i.test(txt)
      },
      {
        id: 'cost',
        label: 'Có Đoạn 2 nêu Chi phí chiến dịch (spent [Costs] to execute)',
        test: (txt) => /\b(spent|cost|budget|execute)\b/i.test(txt) && /(\$|million|thousand|\d+)/i.test(txt)
      },
      {
        id: 'problems',
        label: 'Có Đoạn 3 nêu Vấn đề & Nguyên nhân (faced a major issue / primarily due to)',
        test: (txt) => /\b(issue|problem|challenge)\b/i.test(txt) && /\b(due to|because|driven by|reason)\b/i.test(txt)
      },
      {
        id: 'solutions',
        label: 'Có Đoạn 4 đề xuất Giải pháp (To address these challenges / should focus on)',
        test: (txt) => /\b(should focus on|solutions|recommend|address these challenges)\b/i.test(txt)
      },
      {
        id: 'outcomes',
        label: 'Có Đoạn 5 Kết quả kỳ vọng & Kết bài (aims to achieve / Overall / sustainable growth)',
        test: (txt) => /\b(aims to achieve|implementing these strategies|overall|sustainable growth)\b/i.test(txt)
      }
    ]
  }
};

export const WRITING_CHECKLIST = [
  {
    id: 'units',
    title: 'Số liệu & đơn vị chính xác',
    desc: 'Kiểm tra kỹ đơn vị tiền tệ ($, million, thousand), phần trăm (%) và các mục tài chính (Revenue, Costs, Net profit, Accounts payable, Loans payable, Taxes).'
  },
  {
    id: 'tenses',
    title: 'Thì động từ chuẩn ngữ pháp',
    desc: 'Quá khứ đơn cho số liệu/vấn đề đã xảy ra (generated, incurred, amounted, spent, faced, was) — Hiện tại đơn / should cho giải pháp & kết quả kỳ vọng (should focus on, aims to achieve).'
  },
  {
    id: 'structure',
    title: 'Đủ 5 đoạn theo khung "Đa Năng"',
    desc: 'Tiêu đề → Mở bài → Số liệu (Nhánh A cho Performance / Nhánh B cho Marketing) → Vấn đề & Nguyên nhân → Giải pháp → Kết quả kỳ vọng & Kết bài.'
  },
  {
    id: 'tone',
    title: 'Giọng văn báo cáo trang trọng',
    desc: 'Không viết tắt (don’t → do not), dùng từ nối học thuật chuẩn (In addition, However, To address these challenges, Overall).'
  }
];

export const STUDOCU_LINK =
  'https://www.studocu.vn/vn/course/truong-dai-hoc-kinh-te-thanh-pho-ho-chi-minh/tieng-anh-chuyen-nganh/essays/7097420/10';
