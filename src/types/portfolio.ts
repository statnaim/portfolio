export type Language = 'en' | 'bn';
export type ThemeMode = 'dark' | 'light';

export type SkillCategory = string;

export type ProjectCategory =
  | 'Data Analysis'
  | 'Statistical Analysis'
  | 'R Programming'
  | 'Python'
  | 'Excel'
  | 'Web Development'
  | 'Research';

export type ResearchStatus = 'Published' | 'Working Paper' | 'Under Review' | 'Unpublished Draft';

export type PublishWorkflowStatus = 'draft' | 'published' | 'unpublished';
export type BlogStatus = PublishWorkflowStatus;

export type PortfolioSectionKey =
  | 'about'
  | 'skills'
  | 'projects'
  | 'research'
  | 'education'
  | 'blog'
  | 'contact';

export type AnalyticsEventType =
  | 'page_view'
  | 'section_view'
  | 'project_click'
  | 'research_pdf_click'
  | 'cv_download'
  | 'contact_submission';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Data Analysis',
  'Statistical Analysis',
  'R Programming',
  'Python',
  'Excel',
  'Web Development',
  'Research',
];

export const DEFAULT_SKILL_CATEGORIES: string[] = [
  'Statistics',
  'Programming',
  'Data Tools',
  'Research',
];

export const RESEARCH_STATUSES: ResearchStatus[] = [
  'Published',
  'Working Paper',
  'Under Review',
  'Unpublished Draft',
];

export const DEFAULT_SECTION_ORDER: PortfolioSectionKey[] = [
  'about',
  'skills',
  'projects',
  'research',
  'education',
  'blog',
  'contact',
];

export const BLUEPRINT_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  SLUG_PATTERN: /^[a-z0-9-]+$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  NAME_MAX: 80,
  TITLE_MAX: 160,
  TAGLINE_MAX: 240,
  INTRO_MAX: 600,
  BIO_MAX: 3000,
  EXCERPT_MAX: 600,
  CONTENT_MAX: 25000,
  URL_MAX: 500,
  MESSAGE_NAME_MAX: 100,
  MESSAGE_EMAIL_MAX: 150,
  MESSAGE_SUBJECT_MAX: 200,
  MESSAGE_BODY_MAX: 3000,
} as const;

export const GENERATED_ASSETS = {
  DEFAULT_PORTRAIT: '/src/assets/images/naim_profile_portrait_1797093619954.jpg',
  COVER_STATS_MODELING: '/src/assets/images/project_statistical_modeling_1797093620892.jpg',
  COVER_R_COMPUTING: '/src/assets/images/project_r_computing_1797093620917.jpg',
  COVER_BLOG_LITERACY: '/src/assets/images/blog_data_literacy_1797093623589.jpg',
} as const;

export interface PortfolioProfile {
  id: string;
  name: string;
  nameBn?: string;
  title: string;
  titleBn?: string;
  tagline: string;
  taglineBn?: string;
  intro: string;
  introBn?: string;
  bio: string;
  bioBn?: string;
  academicBackground: string;
  academicBackgroundBn?: string;
  careerObjectives: string;
  careerObjectivesBn?: string;
  researchInterests: string;
  researchInterestsBn?: string;
  strengths: string;
  strengthsBn?: string;
  profileImage: string;
  heroBgImage?: string;
  email: string;
  phone: string;
  whatsapp: string;
  linkedinUrl: string;
  githubUrl: string;
  cvUrl: string;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  name: string;
  nameBn?: string;
  category: string;
  categoryBn?: string;
  proficiency: number | null;
  showProficiency: boolean;
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  titleBn?: string;
  slug: string;
  description: string;
  descriptionBn?: string;
  problem: string;
  problemBn?: string;
  solution: string;
  solutionBn?: string;
  results?: string;
  resultsBn?: string;
  tools: string[];
  category: ProjectCategory;
  projectDate: string;
  imageUrl: string;
  demoUrl: string;
  sourceUrl: string;
  featured: boolean;
  status?: PublishWorkflowStatus;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ResearchReference {
  label: string;
  url?: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  titleBn?: string;
  abstract: string;
  abstractBn?: string;
  authors: string;
  category: string;
  publicationDate: string;
  publicationName: string;
  doi: string;
  publicationUrl: string;
  pdfUrl: string;
  keywords: string[];
  references: ResearchReference[];
  status: ResearchStatus;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogArticle {
  id: string;
  title: string;
  titleBn?: string;
  slug: string;
  excerpt: string;
  excerptBn?: string;
  content: string;
  contentBn?: string;
  coverImage: string;
  category: string;
  tags: string[];
  readingTimeMinutes: number;
  status: BlogStatus;
  featured?: boolean;
  publishedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EducationItem {
  id: string;
  degree: string;
  degreeBn?: string;
  department: string;
  departmentBn?: string;
  institution: string;
  institutionBn?: string;
  startYear: string;
  endYear: string;
  description: string;
  descriptionBn?: string;
  coursework: string[];
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CertificateItem {
  id: string;
  title: string;
  titleBn?: string;
  issuer: string;
  issuerBn?: string;
  date: string;
  imageUrl: string;
  pdfUrl: string;
  credentialUrl: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnalyticsEvent {
  id?: string;
  eventType: AnalyticsEventType;
  page: string;
  contentId?: string;
  contentTitle?: string;
  anonymousSessionId: string;
  timestamp?: unknown;
}

export interface DesignCustomization {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  fontSize: 'sm' | 'md' | 'lg';
  borderRadius: 'sharp' | 'rounded' | 'soft';
  cardAppearance: 'bordered' | 'elevated' | 'minimal';
  buttonStyle: 'solid' | 'outline' | 'soft';
  sectionSpacing: 'compact' | 'comfortable' | 'spacious';
}

export interface LayoutCustomization {
  visibleSections: Record<PortfolioSectionKey, boolean>;
  sectionOrder: PortfolioSectionKey[];
  heroLayout: 'split' | 'centered' | 'minimal';
  projectGridCols: 2 | 3;
  cardLayout: 'standard' | 'compact';
}

export interface SiteSettings {
  id: string;
  defaultTheme: ThemeMode;
  defaultLanguage: Language;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  customDomain: string;
  ogImageUrl: string;
  design: DesignCustomization;
  contentOverrides: Record<string, string>;
  layout: LayoutCustomization;
  updatedAt?: unknown;
}

export const DEFAULT_DESIGN: DesignCustomization = {
  primaryColor: '#14B8A6',
  secondaryColor: '#3B82F6',
  accentColor: '#0D9488',
  fontFamily: 'Bricolage Grotesque',
  fontSize: 'md',
  borderRadius: 'rounded',
  cardAppearance: 'bordered',
  buttonStyle: 'solid',
  sectionSpacing: 'comfortable',
};

export const DEFAULT_LAYOUT: LayoutCustomization = {
  visibleSections: {
    about: true,
    skills: true,
    projects: true,
    research: true,
    education: true,
    blog: true,
    contact: true,
  },
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  heroLayout: 'split',
  projectGridCols: 3,
  cardLayout: 'standard',
};

export const DEFAULT_PROFILE: PortfolioProfile = {
  id: 'main',
  name: 'NAIM',
  nameBn: 'নাঈম (NAIM)',
  title: 'Statistics Student & Aspiring Data Analyst',
  titleBn: 'পরিসংখ্যান শিক্ষার্থী ও উদীয়মান ডেটা অ্যানালিস্ট',
  tagline: 'Turning Data into Meaningful Insights through Statistics, Programming and Research.',
  taglineBn: 'পরিসংখ্যান, প্রোগ্রামিং এবং গবেষণার মাধ্যমে ডেটাকে অর্থবহ অন্তর্দৃষ্টিতে রূপান্তর।',
  intro:
    'Undergraduate student in the Department of Statistics at Khulna University, Bangladesh — focused on statistical computing, reproducible data analysis, visualization, and applied research.',
  introBn:
    'খুলনা বিশ্ববিদ্যালয়ের পরিসংখ্যান বিভাগের শিক্ষার্থী — পরিসংখ্যানিক কম্পিউটিং, ডেটা বিশ্লেষণ, ভিজ্যুয়ালাইজেশন এবং গবেষণায় নিবেদিত।',
  bio:
    'I am NAIM, a Statistics student at Khulna University, Bangladesh. My academic focus centers on bridging classical statistical theory with modern computational tools such as R, Python, and Microsoft Excel to extract transparent, reproducible insights from complex datasets. (Editable via Admin Panel)',
  bioBn:
    'আমি নাঈম, খুলনা বিশ্ববিদ্যালয়ের পরিসংখ্যান বিভাগের একজন শিক্ষার্থী। আমার আগ্রহের মূল ক্ষেত্র হলো তাত্ত্বিক পরিসংখ্যান এবং R, Python ও Microsoft Excel-এর মতো আধুনিক কম্পিউটিং টুলের সমন্বয়ে ডেটা থেকে নির্ভরযোগ্য অন্তর্দৃষ্টি উদ্ঘাটন করা। (অ্যাডমিন প্যানেল থেকে সম্পাদনাযোগ্য)',
  academicBackground:
    'Currently studying in the Department of Statistics, Khulna University, Bangladesh, building a foundation in probability theory, statistical inference, regression modeling, and experimental design.',
  academicBackgroundBn:
    'বর্তমানে খুলনা বিশ্ববিদ্যালয়ের পরিসংখ্যান বিভাগে অধ্যয়নরত — যেখানে সম্ভাব্যতা তত্ত্ব, অনুমিতিমূলক পরিসংখ্যান, রিগ্রেশন মডেলিং এবং পরীক্ষামূলক নকশা বিষয়ে দক্ষতা অর্জন করছি।',
  careerObjectives:
    'Seeking opportunities to apply statistical modeling, exploratory data analysis, and clear data storytelling in research collaborations and data analytics roles.',
  careerObjectivesBn:
    'গবেষণা প্রকল্প এবং ডেটা অ্যানালিটিক্স ভূমিকায় পরিসংখ্যানিক মডেলিং, ডেটা বিশ্লেষণ এবং স্পষ্ট ডেটা উপস্থাপনা প্রয়োগের লক্ষ্যে কাজ করছি।',
  researchInterests:
    'Statistical Computing, Applied Regression Modeling, Survey & Biostatistical Analysis, Reproducible Research Workflows, and Data Visualization.',
  researchInterestsBn:
    'পরিসংখ্যানিক কম্পিউটিং, ফলিত রিগ্রেশন মডেলিং, সার্ভে ও বায়োস্ট্যাটিস্টিক্যাল বিশ্লেষণ, এবং ডেটা ভিজ্যুয়ালাইজেশন।',
  strengths:
    'Analytical rigor, structured hypothesis testing, clean R & Python scripting, spreadsheet modeling, and translating statistical findings for non-technical audiences.',
  strengthsBn:
    'বিশ্লেষণাত্মক দক্ষতা, পদ্ধতিগত হাইপোথিসিস টেস্টিং, R ও Python স্ক্রিপ্টিং, এবং জটিল ফলাফল সহজভাবে উপস্থাপন।',
  profileImage: GENERATED_ASSETS.DEFAULT_PORTRAIT,
  heroBgImage: '',
  email: '',
  phone: '',
  whatsapp: '',
  linkedinUrl: '',
  githubUrl: '',
  cvUrl: '',
};

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 'stat-1', name: 'Descriptive Statistics', nameBn: 'বর্ণনামূলক পরিসংখ্যান', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 1, published: true },
  { id: 'stat-2', name: 'Inferential Statistics', nameBn: 'অনুমিতিমূলক পরিসংখ্যান', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 2, published: true },
  { id: 'stat-3', name: 'Probability', nameBn: 'সম্ভাব্যতা তত্ত্ব', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 3, published: true },
  { id: 'stat-4', name: 'Hypothesis Testing', nameBn: 'হাইপোথিসিস টেস্টিং', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 4, published: true },
  { id: 'stat-5', name: 'Regression Analysis', nameBn: 'রিগ্রেশন বিশ্লেষণ', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 5, published: true },
  { id: 'stat-6', name: 'ANOVA', nameBn: 'অ্যানোভা (ANOVA)', category: 'Statistics', categoryBn: 'পরিসংখ্যান', proficiency: null, showProficiency: false, order: 6, published: true },
  { id: 'prog-1', name: 'R', nameBn: 'R প্রোগ্রামিং', category: 'Programming', categoryBn: 'প্রোগ্রামিং', proficiency: null, showProficiency: false, order: 7, published: true },
  { id: 'prog-2', name: 'Python', nameBn: 'পাইথন (Python)', category: 'Programming', categoryBn: 'প্রোগ্রামিং', proficiency: null, showProficiency: false, order: 8, published: true },
  { id: 'prog-3', name: 'HTML', nameBn: 'HTML', category: 'Programming', categoryBn: 'প্রোগ্রামিং', proficiency: null, showProficiency: false, order: 9, published: true },
  { id: 'prog-4', name: 'CSS', nameBn: 'CSS', category: 'Programming', categoryBn: 'প্রোগ্রামিং', proficiency: null, showProficiency: false, order: 10, published: true },
  { id: 'prog-5', name: 'JavaScript', nameBn: 'জাভাস্ক্রিপ্ট (JavaScript)', category: 'Programming', categoryBn: 'প্রোগ্রামিং', proficiency: null, showProficiency: false, order: 11, published: true },
  { id: 'tool-1', name: 'Microsoft Excel', nameBn: 'মাইক্রোসফট এক্সেল', category: 'Data Tools', categoryBn: 'ডেটা টুলস', proficiency: null, showProficiency: false, order: 12, published: true },
  { id: 'tool-2', name: 'RStudio', nameBn: 'আরস্টুডিও (RStudio)', category: 'Data Tools', categoryBn: 'ডেটা টুলস', proficiency: null, showProficiency: false, order: 13, published: true },
  { id: 'tool-3', name: 'Jupyter Notebook', nameBn: 'জুপিটার নোটবুক', category: 'Data Tools', categoryBn: 'ডেটা টুলস', proficiency: null, showProficiency: false, order: 14, published: true },
  { id: 'tool-4', name: 'GitHub', nameBn: 'গিটহাব (GitHub)', category: 'Data Tools', categoryBn: 'ডেটা টুলস', proficiency: null, showProficiency: false, order: 15, published: true },
  { id: 'res-1', name: 'Statistical Research', nameBn: 'পরিসংখ্যানিক গবেষণা', category: 'Research', categoryBn: 'গবেষণা', proficiency: null, showProficiency: false, order: 16, published: true },
  { id: 'res-2', name: 'Data Interpretation', nameBn: 'ডেটা ব্যাখ্যা ও বিশ্লেষণ', category: 'Research', categoryBn: 'গবেষণা', proficiency: null, showProficiency: false, order: 17, published: true },
  { id: 'res-3', name: 'Data Visualization', nameBn: 'ডেটা ভিজ্যুয়ালাইজেশন', category: 'Research', categoryBn: 'গবেষণা', proficiency: null, showProficiency: false, order: 18, published: true },
  { id: 'res-4', name: 'Academic Writing', nameBn: 'একাডেমিক রাইটিং', category: 'Research', categoryBn: 'গবেষণা', proficiency: null, showProficiency: false, order: 19, published: true },
];

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu-khulna-university',
    degree: 'Bachelor of Science in Statistics (Editable)',
    degreeBn: 'পরিসংখ্যানে স্নাতক (সম্পাদনাযোগ্য)',
    department: 'Department of Statistics',
    departmentBn: 'পরিসংখ্যান বিভাগ',
    institution: 'Khulna University, Bangladesh',
    institutionBn: 'খুলনা বিশ্ববিদ্যালয়, বাংলাদেশ',
    startYear: 'Start Year (Editable)',
    endYear: 'Expected Graduation (Editable)',
    description:
      'Undergraduate academic study focusing on probability, statistical inference, regression analysis, experimental design, and statistical computing. Update degree title, years, and coursework from the Admin Panel.',
    descriptionBn:
      'সম্ভাব্যতা তত্ত্ব, অনুমিতিমূলক পরিসংখ্যান, রিগ্রেশন বিশ্লেষণ, পরীক্ষামূলক নকশা এবং পরিসংখ্যানিক কম্পিউটিং বিষয়ে একাডেমিক অধ্যয়ন। অ্যাডমিন প্যানেল থেকে ডিগ্রি ও সাল সম্পাদনা করা যাবে।',
    coursework: [
      'Descriptive & Inferential Statistics',
      'Probability Distributions',
      'Regression & ANOVA',
      'Statistical Computing with R',
    ],
    order: 1,
    published: true,
  },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 'site',
  defaultTheme: 'dark',
  defaultLanguage: 'en',
  seoTitle: 'NAIM – Statistics Student & Aspiring Data Analyst',
  seoDescription:
    'Portfolio of NAIM, Department of Statistics, Khulna University. Turning Data into Meaningful Insights through Statistics, Programming and Research.',
  canonicalUrl: '',
  customDomain: '',
  ogImageUrl: '',
  design: DEFAULT_DESIGN,
  contentOverrides: {},
  layout: DEFAULT_LAYOUT,
};
