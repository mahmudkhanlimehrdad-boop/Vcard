import type {
  CardAppearance,
  CardFontId,
  CardRadiusId,
  GuildPreset,
  TemplateCategory,
  TemplateConfig,
  TemplateId,
} from '../types';

export const FONT_OPTIONS: {
  id: CardFontId;
  labelFa: string;
  cssValue: string;
  sampleFa: string;
}[] = [
  {
    id: 'vazirmatn',
    labelFa: 'وزیرمتن (مدرن و خوانا)',
    cssValue: '"Vazirmatn", system-ui, sans-serif',
    sampleFa: 'استاندارد و امروزی',
  },
  {
    id: 'naskh',
    labelFa: 'نسخ تحریری (رسمی و کلاسیک)',
    cssValue: '"Noto Naskh Arabic", "Vazirmatn", serif',
    sampleFa: 'اصیل و اداری',
  },
  {
    id: 'lalezar',
    labelFa: 'لاله‌زار (تیتر بولد و فروشگاه)',
    cssValue: '"Lalezar", "Vazirmatn", sans-serif',
    sampleFa: 'پرقدرت و چشمگیر',
  },
  {
    id: 'mono',
    labelFa: 'فنی و مونو (کد و پیکسلی)',
    cssValue: '"Vazirmatn", "JetBrains Mono", monospace',
    sampleFa: 'دقیق و دیجیتال',
  },
];

export const RADIUS_OPTIONS: {
  id: CardRadiusId;
  labelFa: string;
  cssValue: string;
}[] = [
  { id: 'none', labelFa: 'تیز (۰px)', cssValue: '0px' },
  { id: 'sm', labelFa: 'کلاسیک (۸px)', cssValue: '8px' },
  { id: 'md', labelFa: 'متعادل (۱۶px)', cssValue: '16px' },
  { id: 'lg', labelFa: 'نرم (۲۴px)', cssValue: '24px' },
  { id: 'xl', labelFa: 'خیلی گرد (۲۸px)', cssValue: '28px' },
];

export const ACCENT_PRESETS: { labelFa: string; value: string }[] = [
  { labelFa: 'سبز فیروزه‌ای', value: '#0f766e' },
  { labelFa: 'سرمه‌ای رسمی', value: '#1e3a8a' },
  { labelFa: 'طلایی لوکس', value: '#d4af37' },
  { labelFa: 'نارنجی پرانرژی', value: '#ff7a18' },
  { labelFa: 'صورتی مدرن', value: '#ec4899' },
  { labelFa: 'فیروزه‌ای نئون', value: '#22ffd0' },
];

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; labelFa: string }[] = [
  { id: 'all', labelFa: 'همه قالب‌ها' },
  { id: 'glass', labelFa: 'شیشه‌ای' },
  { id: 'neumorphic', labelFa: 'نئومورفیسم (۷)' },
  { id: 'colorful', labelFa: 'رنگی و گرافیکی' },
  { id: '3d', labelFa: 'سه‌بعدی و فناوری' },
  { id: 'flip', labelFa: 'چرخان و هولوگرام' },
  { id: 'pixel', labelFa: 'پیکسلی' },
  { id: 'classic', labelFa: 'کلاسیک و رسمی' },
];

export const TEMPLATES: Record<TemplateId, TemplateConfig> = {
  // 1. Glass
  glass: {
    id: 'glass',
    nameFa: 'شیشه‌ای مدرن',
    subtitleFa: 'گرادیان سورمه‌ای، دو لکه بلور و پنل شیشه‌ای با دکمه‌های براق',
    category: 'glass',
    layoutClass: 'glass',
    usesGlassButtons: true,
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#38bdf8',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
      '--fg': '#f8fafc',
      '--ac': '#38bdf8',
      '--r': '20px',
    },
  },

  // 2. Neumorphic (7 Variants)
  'neu-center': {
    id: 'neu-center',
    nameFa: 'نئومورفیسم وسط‌چین',
    subtitleFa: 'کارت برجسته #e0e5ec با عکس گرد فرورفته در مرکز',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-center',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#0f766e',
      surfaceColor: '#e0e5ec',
      textColor: '#1e293b',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#e0e5ec',
      '--fg': '#1e293b',
      '--ac': '#0f766e',
      '--r': '22px',
      '--nd': '#a3b1c6',
      '--nl': '#ffffff',
    },
  },
  'neu-dark-stripe': {
    id: 'neu-dark-stripe',
    nameFa: 'نئومورفیسم تیره با نوار نورانی',
    subtitleFa: 'پس‌زمینه #2b2f3a با نوار نورانی نارنجی #fb923c کنار کارت',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-dark-stripe',
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#fb923c',
      surfaceColor: '#2b2f3a',
      textColor: '#f1f5f9',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#2b2f3a',
      '--fg': '#f1f5f9',
      '--ac': '#fb923c',
      '--r': '22px',
      '--nd': '#191c24',
      '--nl': '#3c4250',
    },
  },
  'neu-capsule': {
    id: 'neu-capsule',
    nameFa: 'نئومورفیسم سربرگ کپسولی',
    subtitleFa: 'سربرگ برجسته کپسولی با چیدمان نرم و یکدست',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-capsule',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#2563eb',
      surfaceColor: '#e0e5ec',
      textColor: '#1e293b',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#e0e5ec',
      '--fg': '#1e293b',
      '--ac': '#2563eb',
      '--r': '22px',
      '--nd': '#a3b1c6',
      '--nl': '#ffffff',
    },
  },
  'neu-banner': {
    id: 'neu-banner',
    nameFa: 'نئومورفیسم عکس بنری',
    subtitleFa: 'تصویر عریض فرورفته در بالای کارت نئومورفیک',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-banner',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#0f766e',
      surfaceColor: '#e0e5ec',
      textColor: '#1e293b',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#e0e5ec',
      '--fg': '#1e293b',
      '--ac': '#0f766e',
      '--r': '22px',
      '--nd': '#a3b1c6',
      '--nl': '#ffffff',
    },
  },
  'neu-horizontal': {
    id: 'neu-horizontal',
    nameFa: 'نئومورفیسم افقی',
    subtitleFa: 'چیدمان افقی با عکس مربعی سمت راست و مشخصات روبرو',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-horizontal',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#7c3aed',
      surfaceColor: '#e0e5ec',
      textColor: '#1e293b',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': '#e0e5ec',
      '--fg': '#1e293b',
      '--ac': '#7c3aed',
      '--r': '18px',
      '--nd': '#a3b1c6',
      '--nl': '#ffffff',
    },
  },
  'neu-rings': {
    id: 'neu-rings',
    nameFa: 'نئومورفیسم حلقه‌های هم‌مرکز',
    subtitleFa: 'حلقه‌های برجسته و فرورفته هم‌مرکز دور عکس پروفایل',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-rings',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#be123c',
      surfaceColor: '#e0e5ec',
      textColor: '#1e293b',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#e0e5ec',
      '--fg': '#1e293b',
      '--ac': '#be123c',
      '--r': '24px',
      '--nd': '#a3b1c6',
      '--nl': '#ffffff',
    },
  },
  'neu-night': {
    id: 'neu-night',
    nameFa: 'نئومورفیسم شبانه فیروزه‌ای',
    subtitleFa: 'حلقه درخشان فیروزه‌ای دور عکس با پنل اطلاعات فرورفته',
    category: 'neumorphic',
    layoutClass: 'neumorphic neu-night',
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#22d3ee',
      surfaceColor: '#171c26',
      textColor: '#e2e8f0',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#171c26',
      '--fg': '#e2e8f0',
      '--ac': '#22d3ee',
      '--r': '22px',
      '--nd': '#0c0f15',
      '--nl': '#242c3b',
    },
  },

  // 3 & 15. 3D Tilt (Gold & Tech) + Isometric
  'tilt-gold': {
    id: 'tilt-gold',
    nameFa: 'سه‌بعدی طلایی',
    subtitleFa: 'تم طلایی لوکس با چرخش موس و بازتاب نور دنبال‌کننده',
    category: '3d',
    layoutClass: 'tilt tilt-gold',
    isTilt: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'موس را روی کارت حرکت دهید',
    defaultAppearance: {
      accentColor: '#d4af37',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': 'linear-gradient(145deg, #1a150c 0%, #3a2d12 100%)',
      '--fg': '#f1e3b8',
      '--ac': '#d4af37',
      '--r': '16px',
    },
  },
  tech: {
    id: 'tech',
    nameFa: 'فناوری (Tech Grid)',
    subtitleFa: 'شبکه مهندسی #0d1117، کادر خط‌چین عکس، tilt و دکمه‌های شیشه‌ای',
    category: '3d',
    layoutClass: 'tilt tech',
    isTilt: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'موس را روی کارت حرکت دهید',
    defaultAppearance: {
      accentColor: '#58a6ff',
      font: 'mono',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': '#0d1117',
      '--fg': '#c9d1d9',
      '--ac': '#58a6ff',
      '--r': '8px',
    },
  },
  isometric: {
    id: 'isometric',
    nameFa: 'ایزومتریک طبیعت',
    subtitleFa: 'کج‌شده سه‌بعدی با ۸ لایه سایه سبز و صاف‌شدن هنگام هاور',
    category: '3d',
    layoutClass: 'isometric',
    isDarkSurface: false,
    supportsInteractiveHint: 'موس را روی کارت ببرید تا صاف شود',
    defaultAppearance: {
      accentColor: '#3f7d2c',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': 'linear-gradient(145deg, #e6f2e0 0%, #cfe8c6 100%)',
      '--fg': '#1f3d1c',
      '--ac': '#3f7d2c',
      '--r': '14px',
    },
  },

  // 4, 13, 14. Flip Cards (4 Base + 4 Neon + Hologram)
  'flip-luxury': {
    id: 'flip-luxury',
    nameFa: 'دورو: سفید و مشکی طلایی',
    subtitleFa: 'روی سفید مینیمال و پشت مشکی با طلایی #f5d27a',
    category: 'flip',
    layoutClass: 'flip flip-luxury',
    isFlip: true,
    isDarkSurface: false,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#b45309',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': '#ffffff',
      '--fg': '#0f172a',
      '--ac': '#b45309',
      '--r': '18px',
    },
  },
  'flip-sun-night': {
    id: 'flip-sun-night',
    nameFa: 'دورو: آفتاب و شب پرستاره',
    subtitleFa: 'روی نارنجی خورشیدی و پشت آسمان شب با ستاره‌های درخشان',
    category: 'flip',
    layoutClass: 'flip flip-sun-night',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#fde047',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#ea580c',
      '--fg': '#fff7ed',
      '--ac': '#fde047',
      '--r': '20px',
    },
  },
  'flip-memphis': {
    id: 'flip-memphis',
    nameFa: 'دورو: ممفیس زرد و رسمی',
    subtitleFa: 'روی زرد ممفیس با دایره صورتی و مثلث آبی، پشت سفید رسمی',
    category: 'flip',
    layoutClass: 'flip flip-memphis',
    isFlip: true,
    isDarkSurface: false,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#ec4899',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': '#fde047',
      '--fg': '#1e1b4b',
      '--ac': '#ec4899',
      '--r': '16px',
    },
  },
  'flip-kraft': {
    id: 'flip-kraft',
    nameFa: 'دورو: نئون و کاغذ کرافت',
    subtitleFa: 'روی فیروزه‌ای #00e5ff و پشت کاغذ کرافت با قاب خط‌چین قهوه‌ای',
    category: 'flip',
    layoutClass: 'flip flip-kraft',
    isFlip: true,
    isDarkSurface: false,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#78350f',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': '#00e5ff',
      '--fg': '#082f49',
      '--ac': '#0c4a6e',
      '--r': '16px',
    },
  },
  'flip-neon-cyan': {
    id: 'flip-neon-cyan',
    nameFa: 'نئونی چرخان: فیروزه‌ای',
    subtitleFa: 'نئون درخشان #22ffd0 روی پس‌زمینه #0b0b1a با دکمه‌های شیشه‌ای',
    category: 'flip',
    layoutClass: 'flip flip-neon-cyan',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#22ffd0',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': '#0b0b1a',
      '--fg': '#e2e8f0',
      '--ac': '#22ffd0',
      '--r': '16px',
    },
  },
  'flip-vertical': {
    id: 'flip-vertical',
    nameFa: 'نئونی چرخان: عمودی (rotateX)',
    subtitleFa: 'گرادیان بنفش با چرخش عمودی ۱۸۰ درجه و رنگ صورتی #ff2bd6',
    category: 'flip',
    layoutClass: 'flip flip-vertical',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'برای چرخش عمودی کلیک کنید',
    defaultAppearance: {
      accentColor: '#ff2bd6',
      font: 'vazirmatn',
      radius: 'md',
    },
    defaultVars: {
      '--bg': 'linear-gradient(150deg, #1a0b2e 0%, #3b0764 100%)',
      '--fg': '#faf5ff',
      '--ac': '#ff2bd6',
      '--r': '18px',
    },
  },
  'flip-cyberpunk': {
    id: 'flip-cyberpunk',
    nameFa: 'نئونی چرخان: سایبرپانک',
    subtitleFa: 'گوشه‌های بریده، مشکی خالص #0a0a0a و نوار زرد #fcee0a',
    category: 'flip',
    layoutClass: 'flip flip-cyberpunk',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'برای چرخش کلیک کنید',
    defaultAppearance: {
      accentColor: '#fcee0a',
      font: 'mono',
      radius: 'none',
    },
    defaultVars: {
      '--bg': '#0a0a0a',
      '--fg': '#f8fafc',
      '--ac': '#fcee0a',
      '--r': '0px',
    },
  },
  'flip-matrix': {
    id: 'flip-matrix',
    nameFa: 'نئونی چرخان: ماتریکس',
    subtitleFa: 'خطوط اسکن سبز #00ff66؛ با هاور و کلیک می‌چرخد',
    category: 'flip',
    layoutClass: 'flip flip-matrix',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'هاور یا کلیک کنید',
    defaultAppearance: {
      accentColor: '#00ff66',
      font: 'mono',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': '#02130a',
      '--fg': '#b8ffcf',
      '--ac': '#00ff66',
      '--r': '8px',
    },
  },
  holo: {
    id: 'holo',
    nameFa: 'هولوگرام متحرک',
    subtitleFa: 'چهار طیف رنگین‌کمانی نیمه‌شفاف با انیمیشن ۶ ثانیه‌ای روی هر دو رو',
    category: 'flip',
    layoutClass: 'flip holo',
    isFlip: true,
    usesGlassButtons: true,
    isDarkSurface: true,
    supportsInteractiveHint: 'برای مشاهده پشت هولوگرافیک کلیک کنید',
    defaultAppearance: {
      accentColor: '#a7f3d0',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': '#0f0c29',
      '--fg': '#ffffff',
      '--ac': '#a7f3d0',
      '--r': '20px',
    },
  },

  // 5 & 6. Pixel Cards
  gameboy: {
    id: 'gameboy',
    nameFa: 'پیکسلی: گیم‌بوی',
    subtitleFa: 'صفحه سبز LCD، عکس پیکسلی ۱۸×۱۸، صلیب جهت و دکمه‌های A و B',
    category: 'pixel',
    layoutClass: 'gameboy',
    isPixelatedPhoto: true,
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#0f380f',
      font: 'mono',
      radius: 'none',
    },
    defaultVars: {
      '--bg': '#cfcab5',
      '--fg': '#0f380f',
      '--ac': '#0f380f',
      '--r': '0px',
    },
  },
  'trading-card': {
    id: 'trading-card',
    nameFa: 'پیکسلی: کارت بازی (Trading Card)',
    subtitleFa: 'زمینه طلایی شطرنجی، قاب عکس عریض ۱۳۲px، دکمه‌های قرمز و حرکت Tilt',
    category: 'pixel',
    layoutClass: 'tilt trading-card',
    isTilt: true,
    isDarkSurface: false,
    supportsInteractiveHint: 'موس را روی کارت حرکت دهید',
    defaultAppearance: {
      accentColor: '#d62839',
      font: 'vazirmatn',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': '#f2c230',
      '--fg': '#2b1d00',
      '--ac': '#d62839',
      '--r': '10px',
    },
  },

  // 7. Classic & Formal
  classic: {
    id: 'classic',
    nameFa: 'کلاسیک تحریری',
    subtitleFa: 'زمینه کرم #faf7f0، قاب دوخطی طلایی #8a6d3b و عکس چهارگوش',
    category: 'classic',
    layoutClass: 'classic',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#8a6d3b',
      surfaceColor: '#faf7f0',
      textColor: '#1e293b',
      font: 'naskh',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': '#faf7f0',
      '--fg': '#1e293b',
      '--ac': '#8a6d3b',
      '--r': '8px',
    },
  },
  formal: {
    id: 'formal',
    nameFa: 'رسمی و اداری',
    subtitleFa: 'سربرگ سفید رسمی با عکس ۶۴×۸۰ سمت راست و خط دوتایی',
    category: 'classic',
    layoutClass: 'formal',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#1e3a8a',
      surfaceColor: '#ffffff',
      textColor: '#0f172a',
      font: 'vazirmatn',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': '#ffffff',
      '--fg': '#0f172a',
      '--ac': '#1e3a8a',
      '--r': '6px',
    },
  },

  // 8, 9, 10, 12. Colorful & Editorial
  youth: {
    id: 'youth',
    nameFa: 'جوانانه (نوار مورب)',
    subtitleFa: 'نوار نارنجی مورب بالای کارت، عکس ۹۶px و فونت تیتر لاله‌زار',
    category: 'colorful',
    layoutClass: 'youth',
    usesGlassButtons: true,
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#ff7a18',
      font: 'lalezar',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': 'linear-gradient(155deg, #1b1b3a 0%, #3a0ca3 100%)',
      '--fg': '#ffffff',
      '--ac': '#ff7a18',
      '--r': '22px',
    },
  },
  girl: {
    id: 'girl',
    nameFa: 'دخترانه پاستلی',
    subtitleFa: 'طیف صورتی و یاسی، دایره‌های تزئینی نرم و دکمه‌های صورتی کپسولی',
    category: 'colorful',
    layoutClass: 'girl',
    isDarkSurface: false,
    defaultAppearance: {
      accentColor: '#ec4899',
      font: 'vazirmatn',
      radius: 'xl',
    },
    defaultVars: {
      '--bg': 'linear-gradient(145deg, #ffd6e8 0%, #e9d5ff 100%)',
      '--fg': '#5b2a5e',
      '--ac': '#ec4899',
      '--r': '28px',
    },
  },
  strip: {
    id: 'strip',
    nameFa: 'پسرانه (نوار عمودی)',
    subtitleFa: 'نوار عمودی مورب ۸۴px در لبه شروع با عکس کج‌شده روی نوار',
    category: 'colorful',
    layoutClass: 'strip',
    usesGlassButtons: true,
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#38bdf8',
      font: 'vazirmatn',
      radius: 'sm',
    },
    defaultVars: {
      '--bg': 'linear-gradient(135deg, #0f2a4a 0%, #1e5aa8 100%)',
      '--fg': '#ffffff',
      '--ac': '#38bdf8',
      '--r': '10px',
    },
  },
  arch: {
    id: 'arch',
    nameFa: 'غروب قوسی',
    subtitleFa: 'طیف بنفش تا نارنجی غروب با قاب عکس طاقی‌شکل و دکمه‌های براق',
    category: 'colorful',
    layoutClass: 'arch',
    usesGlassButtons: true,
    isDarkSurface: true,
    defaultAppearance: {
      accentColor: '#fde68a',
      font: 'vazirmatn',
      radius: 'lg',
    },
    defaultVars: {
      '--bg': 'linear-gradient(145deg, #4c1d95 0%, #f97316 100%)',
      '--fg': '#ffffff',
      '--ac': '#fde68a',
      '--r': '24px',
    },
  },
};

const LEGACY_TEMPLATE_MAP: Record<string, TemplateId> = {
  'neumorph-light': 'neu-center',
  'neumorph-dark': 'neu-dark-stripe',
  'tilt-3d': 'tilt-gold',
  'flip-card': 'flip-luxury',
  pixel: 'gameboy',
};

export function resolveTemplateConfig(id: string): TemplateConfig {
  if (id in TEMPLATES) {
    return TEMPLATES[id as TemplateId];
  }
  const mapped = LEGACY_TEMPLATE_MAP[id];
  if (mapped) {
    return TEMPLATES[mapped];
  }
  return TEMPLATES.classic;
}

export const TEMPLATE_LIST: TemplateConfig[] = Object.values(TEMPLATES);

export const GUILD_PRESETS: GuildPreset[] = [
  {
    id: 'restaurant',
    nameFa: 'رستوران و کافه',
    shortDescFa: 'منو، رزرو میز، ساعت کاری و مسیریابی سریع',
    recommendedTemplate: 'arch',
    sampleData: {
      fullName: 'رستوران سنتی شهرزاد',
      jobTitle: 'غذای اصیل ایرانی و کافه سنتی',
      companyName: 'مجموعه پذیرایی شهرزاد',
      bio: 'پذیرایی گرم با مواد اولیه تازه روز و فضای دلنشین خانوادگی.',
      phone: '02188451290',
      email: 'info@shahrzad-cafe.ir',
      website: 'https://shahrzad-cafe.ir',
      address: 'تهران، خیابان کریم‌خان زند، نبش کوچه دوم، پلاک ۱۸',
      workingHours: 'همه‌روزه ۱۱:۳۰ تا ۲۳:۳۰',
      bankCardNumber: '6037997541208844',
    },
  },
  {
    id: 'clinic',
    nameFa: 'کلینیک و پزشک',
    shortDescFa: 'نوبت‌دهی تلفنی، آدرس مطب و ساعت پذیرش',
    recommendedTemplate: 'neu-center',
    sampleData: {
      fullName: 'دکتر مریم کاظمی',
      jobTitle: 'متخصص پوست، مو و زیبایی',
      companyName: 'کلینیک تخصصی مهرآوا',
      bio: 'ارائه خدمات درمانی و زیبایی با تجهیزات به‌روز و مشاوره تخصصی.',
      phone: '02122658910',
      email: 'dr.kazemi@mehrava-clinic.ir',
      website: 'https://mehrava-clinic.ir',
      address: 'تهران، شریعتی، بالاتر از میرداماد، ساختمان پزشکان پارس، واحد ۵',
      workingHours: 'شنبه تا چهارشنبه ۱۵:۰۰ تا ۲۰:۳۰',
    },
  },
  {
    id: 'shop',
    nameFa: 'فروشگاه و بوتیک',
    shortDescFa: 'کاتالوگ، سفارش در پیام‌رسان‌ها و شماره کارت',
    recommendedTemplate: 'classic',
    sampleData: {
      fullName: 'گالری چرم پارسا',
      jobTitle: 'تولید و عرضه محصولات چرم طبیعی',
      companyName: 'فروشگاه پارسا',
      bio: 'ارسال فوری به سراسر کشور با ضمانت اصالت چرم دست‌دوز.',
      phone: '09123456789',
      email: 'sales@parsa-leather.ir',
      website: 'https://parsa-leather.ir',
      address: 'اصفهان، خیابان چهارباغ بالا، مجتمع تجاری کوثر، پلاک ۴۲',
      workingHours: '۱۰:۰۰ تا ۲۱:۳۰',
      bankCardNumber: '6219861044329012',
    },
  },
  {
    id: 'salon',
    nameFa: 'آرایشگاه و زیبایی',
    shortDescFa: 'رزرو نوبت در واتساپ، نمونه‌کار اینستاگرام',
    recommendedTemplate: 'girl',
    sampleData: {
      fullName: 'سالن زیبایی نیلوفر',
      jobTitle: 'رنگ، لایت، کراتین و میکاپ تخصصی',
      companyName: 'استودیو زیبایی نیلوفر',
      bio: 'رزرو نوبت با تعیین وقت قبلی؛ استفاده از متریال اورجینال.',
      phone: '09128765432',
      email: 'booking@niloofar-studio.ir',
      website: 'https://niloofar-studio.ir',
      address: 'شیراز، معالی‌آباد، نبش کوچه ۵، ساختمان یاس، طبقه ۲',
      workingHours: 'شنبه تا پنج‌شنبه ۹:۳۰ تا ۱۹:۰۰',
    },
  },
  {
    id: 'lawyer',
    nameFa: 'وکیل و مشاور حقوقی',
    shortDescFa: 'هویت رسمی و متین، مشاوره و آدرس دفتر',
    recommendedTemplate: 'formal',
    sampleData: {
      fullName: 'امیرحسین رضایی',
      jobTitle: 'وکیل پایه یک دادگستری و مشاور حقوقی',
      companyName: 'دفتر وکالت عدل و میزان',
      bio: 'قبول وکالت در دعاوی ملکی، تجاری، قراردادها و امور شرکت‌ها.',
      phone: '02188701122',
      email: 'rezaei@adl-law.ir',
      website: 'https://adl-law.ir',
      address: 'تهران، میدان آرژانتین، خیابان الوند، پلاک ۲۴، واحد ۷',
      workingHours: 'شنبه تا چهارشنبه ۹:۰۰ تا ۱۷:۳۰',
    },
  },
  {
    id: 'freelancer',
    nameFa: 'فریلنسر و طراح',
    shortDescFa: 'نمونه‌کار، لینکدین، گیت‌هاب و ارتباط سریع',
    recommendedTemplate: 'tech',
    sampleData: {
      fullName: 'سهراب فرهادی',
      jobTitle: 'طراح رابط کاربری و توسعه‌دهنده وب',
      companyName: 'استودیو مستقل فرهادی',
      bio: 'طراحی محصول دیجیتال، سیستم دیزاین و پیاده‌سازی وب‌اپلیکیشن‌های مدرن.',
      phone: '09351122334',
      email: 'hello@sohrab.dev',
      website: 'https://sohrab.dev',
      address: 'تهران، کار اشتراکی زاویه',
      workingHours: 'شنبه تا پنج‌شنبه ۱۰:۰۰ تا ۱۹:۰۰',
      bankCardNumber: '5022291088441234',
    },
  },
  {
    id: 'other',
    nameFa: 'سایر مشاغل و عمومی',
    shortDescFa: 'مناسب کارت ویزیت شخصی، مهندسی یا خدماتی',
    recommendedTemplate: 'glass',
    sampleData: {
      fullName: 'کیوان مرادی',
      jobTitle: 'مشاور و مجری خدمات فنی',
      companyName: 'گروه تخصصی پویا',
      bio: 'ارائه خدمات باکیفیت و پشتیبانی مستقیم برای مشتریان گرامی.',
      phone: '09120001122',
      email: 'contact@pouya-group.ir',
      website: 'https://pouya-group.ir',
      address: 'مشهد، بلوار سجاد، پلاک ۱۱۰',
      workingHours: '۹:۰۰ تا ۱۸:۰۰',
    },
  },
];

export function resolveCardCssVariables(
  templateId: string,
  appearance: CardAppearance
): Record<string, string> {
  const tpl = resolveTemplateConfig(templateId);
  const vars: Record<string, string> = {
    '--bg': tpl.defaultVars['--bg'],
    '--fg': tpl.defaultVars['--fg'],
    '--ac': appearance.accentColor || tpl.defaultVars['--ac'],
    '--r': tpl.defaultVars['--r'],
  };

  if (tpl.defaultVars['--nd']) vars['--nd'] = tpl.defaultVars['--nd'];
  if (tpl.defaultVars['--nl']) vars['--nl'] = tpl.defaultVars['--nl'];

  const fontObj = FONT_OPTIONS.find((f) => f.id === appearance.font);
  const radiusObj = RADIUS_OPTIONS.find((r) => r.id === appearance.radius);

  if (fontObj) {
    vars['--card-font'] = fontObj.cssValue;
  }
  if (radiusObj) {
    vars['--r'] = radiusObj.cssValue;
  }
  if (appearance.surfaceColor) {
    vars['--bg'] = appearance.surfaceColor;
  }
  if (appearance.textColor) {
    vars['--fg'] = appearance.textColor;
  }

  return vars;
}
