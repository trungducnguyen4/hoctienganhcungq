import { vocabUnit1to3 } from './vocabUnit1to3';
import { vocabUnit4to6 } from './vocabUnit4to6';

export const INITIAL_VOCABULARY = [...vocabUnit1to3, ...vocabUnit4to6];

export const UNIT_METADATA = {
  'UNIT 1': {
    title: 'Unit 1: Production & Operations',
    subtitle: 'Sản xuất, chuỗi cung ứng & quản trị vận hành',
    color: 'from-blue-600 to-indigo-600',
    badge: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  'UNIT 2': {
    title: 'Unit 2: Quality & Efficiency',
    subtitle: 'Chất lượng, sản xuất tinh gọn & hiệu suất',
    color: 'from-emerald-600 to-teal-600',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
  },
  'UNIT 3': {
    title: 'Unit 3: Accounting & Finance Reports',
    subtitle: 'Kế toán, kiểm toán & báo cáo tài chính',
    color: 'from-violet-600 to-purple-600',
    badge: 'bg-violet-100 text-violet-800 border-violet-200'
  },
  'UNIT 4': {
    title: 'Unit 4: Investment & Corporate Finance',
    subtitle: 'Đầu tư, quỹ tài chính & mua bán sáp nhập',
    color: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-100 text-amber-800 border-amber-200'
  },
  'UNIT 5': {
    title: 'Unit 5: Economy, Society & Environment',
    subtitle: 'Kinh tế vĩ mô, chính sách & phát triển bền vững',
    color: 'from-rose-500 to-pink-600',
    badge: 'bg-rose-100 text-rose-800 border-rose-200'
  },
  'UNIT 6': {
    title: 'Unit 6: Business Strategy & Markets',
    subtitle: 'Chiến lược cạnh tranh, thị trường & tái cơ cấu',
    color: 'from-cyan-600 to-sky-600',
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-200'
  }
};
