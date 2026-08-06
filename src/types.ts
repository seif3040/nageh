export type StudentSection = 
  | 'science_science' 
  | 'science_math' 
  | 'literary' 
  | 'scientific' 
  | 'general'
  | 'medicine' 
  | 'engineering' 
  | 'arts' 
  | 'business';

export type EducationSystem = 
  | 'egyptian_thanaweya' 
  | 'egyptian_baccalaureate' 
  | 'international' 
  | 'stem' 
  | 'american' 
  | 'igcse';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  createdAt: string;
  isRead: boolean;
}

export interface Lesson {
  id: string;
  titleAr: string;
  titleEn: string;
  isCompleted: boolean;
  isRevised: boolean;
  confidence: number; // 1-5
  studyHours: number;
  lastRevisedAt?: string;
}

export interface Chapter {
  id: string;
  titleAr: string;
  titleEn: string;
  lessons: Lesson[];
}

export interface Subject {
  id: string;
  titleAr: string;
  titleEn: string;
  examDate: string; // YYYY-MM-DD
  chapters: Chapter[];
  confidence: number; // 1-5 overall rating
  totalMark: number; // e.g., 80 or 60
}

export interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  subjectId?: string;
  isCompleted: boolean;
  dueDate: string; // YYYY-MM-DD
  isRecurring?: boolean;
}

export interface Habit {
  id: string;
  nameAr: string;
  nameEn: string;
  category: 'prayer' | 'lifestyle' | 'study';
  streak: number;
  completedDays: string[]; // YYYY-MM-DD
  icon: string;
  targetCount?: number;
  currentCountToday?: number;
}

export interface Goal {
  id: string;
  title: string;
  category: 'academic' | 'personal' | 'skills';
  targetDate: string;
  progress: number; // 0-100
  milestones: { id: string; title: string; isCompleted: boolean }[];
}

export interface Note {
  id: string;
  title: string;
  subjectId?: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  quality: number; // 1-5
}

// Default High School Thanaweya Amma Exam Schedule (for 2026/2027 representation)
export const DEFAULT_EXAM_DATES: Record<string, string> = {
  arabic: '2026-06-15',
  english: '2026-06-18',
  second_lang: '2026-06-21',
  physics: '2026-06-25',
  chemistry: '2026-06-29',
  biology: '2026-07-02',
  geology: '2026-07-06',
  calculus: '2026-07-02',
  algebra: '2026-07-06',
  applied_math: '2026-07-09',
  history: '2026-06-25',
  geography: '2026-06-29',
  philosophy: '2026-07-02',
  psychology: '2026-07-06',
};

export const SUBJECT_METRICS: Record<string, { totalMark: number }> = {
  arabic: { totalMark: 80 },
  english: { totalMark: 50 },
  second_lang: { totalMark: 40 },
  physics: { totalMark: 60 },
  chemistry: { totalMark: 60 },
  biology: { totalMark: 60 },
  geology: { totalMark: 60 },
  calculus: { totalMark: 30 }, // Pure Math Calculus
  algebra: { totalMark: 30 }, // Pure Math Algebra & Solid Geometry
  applied_math: { totalMark: 60 }, // Applied Math (Statics & Dynamics)
  history: { totalMark: 60 },
  geography: { totalMark: 60 },
  philosophy: { totalMark: 60 },
  psychology: { totalMark: 60 },
};

export function getInitialSubjects(
  section: StudentSection,
  stage: string = 'secondary',
  grade: string = '3',
  system: string = 'thanaweya'
): Subject[] {
  // Normalize parameters to avoid null/falsy bugs
  const activeStage = stage || 'secondary';
  const activeGrade = grade || '3';
  const activeSystem = system || 'thanaweya';
  const activeSection = section || 'science_science';

  if (activeStage === 'preparatory') {
    return [
      {
        id: 'arabic',
        titleAr: 'اللغة العربية (إعدادي)',
        titleEn: 'Arabic Language (Middle School)',
        examDate: '2026-06-01',
        confidence: 4,
        totalMark: 80,
        chapters: [
          {
            id: 'prep_ar_1',
            titleAr: 'النحو والقواعد',
            titleEn: 'Grammar Rules',
            lessons: [
              { id: 'prep_ar_1_1', titleAr: 'المعرب والمبني من الأسماء والأفعال', titleEn: 'Declinable and Invariable', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 },
              { id: 'prep_ar_1_2', titleAr: 'النعت والتوكيد والعطف', titleEn: 'Adjective, Emphasis, and Conjunction', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          },
          {
            id: 'prep_ar_2',
            titleAr: 'النصوص والقراءة والقصة',
            titleEn: 'Literature & Stories',
            lessons: [
              { id: 'prep_ar_2_1', titleAr: 'نصوص أدبية وحفظ', titleEn: 'Literary Texts', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 },
              { id: 'prep_ar_2_2', titleAr: 'تحليل فصول القصة المقررة', titleEn: 'Required Story Chapters', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'english',
        titleAr: 'اللغة الإنجليزية',
        titleEn: 'English Language',
        examDate: '2026-06-02',
        confidence: 4,
        totalMark: 60,
        chapters: [
          {
            id: 'prep_en_1',
            titleAr: 'قواعد اللغة الإنجليزية',
            titleEn: 'English Grammar',
            lessons: [
              { id: 'prep_en_1_1', titleAr: 'مراجعة الأزمنة والتحدث', titleEn: 'Tenses and Speaking', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 },
              { id: 'prep_en_1_2', titleAr: 'صيغ المقارنة والظروف', titleEn: 'Comparatives & Adverbs', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'math',
        titleAr: 'الرياضيات',
        titleEn: 'Mathematics',
        examDate: '2026-06-03',
        confidence: 3,
        totalMark: 60,
        chapters: [
          {
            id: 'prep_math_1',
            titleAr: 'الجبر والإحصاء',
            titleEn: 'Algebra & Statistics',
            lessons: [
              { id: 'prep_math_1_1', titleAr: 'الأعداد النسبية والجذور', titleEn: 'Rational Numbers & Roots', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 },
              { id: 'prep_math_1_2', titleAr: 'المعادلات والمتباينات والإحصاء', titleEn: 'Equations & Statistics', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          },
          {
            id: 'prep_math_2',
            titleAr: 'الهندسة والقياس',
            titleEn: 'Geometry & Measurement',
            lessons: [
              { id: 'prep_math_2_1', titleAr: 'نظريات المثلث والتشابه', titleEn: 'Triangle Theorems & Similarity', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'science',
        titleAr: 'العلوم الطبيعية',
        titleEn: 'Science',
        examDate: '2026-06-04',
        confidence: 3,
        totalMark: 40,
        chapters: [
          {
            id: 'prep_sci_1',
            titleAr: 'المادة وتفاعلاتها الكيميائية',
            titleEn: 'Matter & Chemical Reactions',
            lessons: [
              { id: 'prep_sci_1_1', titleAr: 'تركيب المادة والروابط', titleEn: 'Matter Structure & Bonds', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          },
          {
            id: 'prep_sci_2',
            titleAr: 'الطاقة والقوى والكون',
            titleEn: 'Energy, Forces & Universe',
            lessons: [
              { id: 'prep_sci_2_1', titleAr: 'التكيف والتنوع والكون', titleEn: 'Adaptation & The Universe', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'social',
        titleAr: 'الدراسات الاجتماعية',
        titleEn: 'Social Studies',
        examDate: '2026-06-05',
        confidence: 3,
        totalMark: 40,
        chapters: [
          {
            id: 'prep_soc_1',
            titleAr: 'جغرافيا العالم العربي / مصر',
            titleEn: 'Geography',
            lessons: [
              { id: 'prep_soc_1_1', titleAr: 'المناخ والموارد الطبيعية', titleEn: 'Climate & Natural Resources', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          },
          {
            id: 'prep_soc_2',
            titleAr: 'تاريخ مصر وعصر الولاة والسلاطين',
            titleEn: 'History',
            lessons: [
              { id: 'prep_soc_2_1', titleAr: 'تاريخ مصر الفرعوني والإسلامي والحديث', titleEn: 'Pharaonic & Islamic History', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      }
    ];
  }

  if (activeStage === 'secondary' && (activeGrade === '1' || activeGrade === '2')) {
    return [
      {
        id: 'arabic',
        titleAr: 'اللغة العربية',
        titleEn: 'Arabic Language',
        examDate: '2026-06-01',
        confidence: 4,
        totalMark: 50,
        chapters: [
          {
            id: 'sec1_ar_1',
            titleAr: 'النحو والبلاغة والقصة',
            titleEn: 'Grammar, Rhetoric & Story',
            lessons: [
              { id: 'sec1_ar_1_1', titleAr: 'كان وأخواتها وكاد وأخواتها', titleEn: 'Arabic Verbs and Auxiliaries', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 },
              { id: 'sec1_ar_1_2', titleAr: 'الاستعارة والتشبيه والكناية', titleEn: 'Metaphor and Rhetoric', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'english',
        titleAr: 'اللغة الإنجليزية الأولى',
        titleEn: 'First Foreign Language (English)',
        examDate: '2026-06-02',
        confidence: 4,
        totalMark: 40,
        chapters: [
          {
            id: 'sec1_en_1',
            titleAr: 'Vocabulary & Grammar',
            titleEn: 'Vocabulary & Grammar',
            lessons: [
              { id: 'sec1_en_1_1', titleAr: 'قواعد التحدث والكتابة والأزمنة', titleEn: 'Tenses and Writing Rules', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'second_lang',
        titleAr: 'اللغة الأجنبية الثانية',
        titleEn: 'Second Foreign Language',
        examDate: '2026-06-03',
        confidence: 4,
        totalMark: 30,
        chapters: [
          {
            id: 'sec1_fr_1',
            titleAr: 'قواعد ومواقف تواصلية',
            titleEn: 'Situations & Grammar',
            lessons: [
              { id: 'sec1_fr_1_1', titleAr: 'تعبيرات الحديث اليومية', titleEn: 'Daily Conversation Expressions', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'physics',
        titleAr: 'الفيزياء',
        titleEn: 'Physics',
        examDate: '2026-06-04',
        confidence: 3,
        totalMark: 20,
        chapters: [
          {
            id: 'sec1_ph_1',
            titleAr: 'الحركة والقوى والقياس الفيزيائي',
            titleEn: 'Motion, Forces & Measurement',
            lessons: [
              { id: 'sec1_ph_1_1', titleAr: 'أدوات القياس والكميات الفيزيائية', titleEn: 'Measurement tools & Quantities', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'chemistry',
        titleAr: 'الكيمياء',
        titleEn: 'Chemistry',
        examDate: '2026-06-05',
        confidence: 3,
        totalMark: 20,
        chapters: [
          {
            id: 'sec1_ch_1',
            titleAr: 'الكيمياء الحرارية والمول',
            titleEn: 'Thermal Chemistry & The Mole',
            lessons: [
              { id: 'sec1_ch_1_1', titleAr: 'المول والمعادلات الكيميائية والمحاليل', titleEn: 'Mole, Chemical Equations & Solutions', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'biology',
        titleAr: 'الأحياء',
        titleEn: 'Biology',
        examDate: '2026-06-06',
        confidence: 3,
        totalMark: 20,
        chapters: [
          {
            id: 'sec1_bio_1',
            titleAr: 'الوراثة والتركيب الكيميائي للكائن',
            titleEn: 'Genetics & Chemical Structure of Cells',
            lessons: [
              { id: 'sec1_bio_1_1', titleAr: 'الجزيئات البيولوجية الكبيرة', titleEn: 'Biological Macromolecules', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      },
      {
        id: 'math',
        titleAr: 'الرياضيات',
        titleEn: 'Mathematics',
        examDate: '2026-06-07',
        confidence: 3,
        totalMark: 40,
        chapters: [
          {
            id: 'sec1_math_1',
            titleAr: 'الجبر وحساب المثلثات والهندسة',
            titleEn: 'Algebra, Trigonometry & Geometry',
            lessons: [
              { id: 'sec1_math_1_1', titleAr: 'المصفوفات والزوايا والمنصفات', titleEn: 'Matrices, Angles & Bisectors', isCompleted: false, isRevised: false, confidence: 1, studyHours: 0 }
            ]
          }
        ]
      }
    ];
  }

  const common: Subject[] = [
    {
      id: 'arabic',
      titleAr: 'اللغة العربية',
      titleEn: 'Arabic Language',
      examDate: DEFAULT_EXAM_DATES.arabic,
      confidence: 4,
      totalMark: SUBJECT_METRICS.arabic.totalMark,
      chapters: [
        {
          id: 'ar_1',
          titleAr: 'النحو والصرف',
          titleEn: 'Grammar & Morphology',
          lessons: [
            { id: 'ar_1_1', titleAr: 'الأفعال والأسماء', titleEn: 'Verbs and Nouns', isCompleted: true, isRevised: false, confidence: 4, studyHours: 5 },
            { id: 'ar_1_2', titleAr: 'المشتقات والمنصوبات', titleEn: 'Derivatives and Accusatives', isCompleted: false, isRevised: false, confidence: 2, studyHours: 3 },
            { id: 'ar_1_3', titleAr: 'البناء والإعراب', titleEn: 'Declinability & Invariability', isCompleted: true, isRevised: false, confidence: 3, studyHours: 4 }
          ]
        },
        {
          id: 'ar_2',
          titleAr: 'البلاغة والتعبير',
          titleEn: 'Rhetoric & Composition',
          lessons: [
            { id: 'ar_2_1', titleAr: 'علم البيان والبديع', titleEn: 'Bayan & Badi\' Science', isCompleted: true, isRevised: true, confidence: 5, studyHours: 6 },
            { id: 'ar_2_2', titleAr: 'التجربة الشعرية', titleEn: 'Poetic Experience', isCompleted: false, isRevised: false, confidence: 3, studyHours: 2 }
          ]
        },
        {
          id: 'ar_3',
          titleAr: 'الأدب والنصوص',
          titleEn: 'Literature & Texts',
          lessons: [
            { id: 'ar_3_1', titleAr: 'مدرسة الإحياء والبعث', titleEn: 'Revival and Renaissance School', isCompleted: true, isRevised: false, confidence: 4, studyHours: 4 },
            { id: 'ar_3_2', titleAr: 'المدرسة الكلاسيكية الجديدة', titleEn: 'Neoclassical School', isCompleted: false, isRevised: false, confidence: 2, studyHours: 2 }
          ]
        }
      ]
    },
    {
      id: 'english',
      titleAr: 'اللغة الإنجليزية الأولى',
      titleEn: 'First Foreign Language (English)',
      examDate: DEFAULT_EXAM_DATES.english,
      confidence: 4,
      totalMark: SUBJECT_METRICS.english.totalMark,
      chapters: [
        {
          id: 'en_1',
          titleAr: 'القواعد الأساسية',
          titleEn: 'Core Grammar',
          lessons: [
            { id: 'en_1_1', titleAr: 'الأزمنة وتصريف الأفعال', titleEn: 'Tenses and Verbs', isCompleted: true, isRevised: true, confidence: 4, studyHours: 5 },
            { id: 'en_1_2', titleAr: 'المبني للمجهول والمباشر', titleEn: 'Passive & Direct Speech', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
          ]
        },
        {
          id: 'en_2',
          titleAr: 'المفردات والقصة',
          titleEn: 'Vocabulary & The Novel',
          lessons: [
            { id: 'en_2_1', titleAr: 'كلمات الوحدات 1-8', titleEn: 'Units 1-8 Vocabulary', isCompleted: true, isRevised: false, confidence: 4, studyHours: 4 },
            { id: 'en_2_2', titleAr: 'تحليل فصول الرواية', titleEn: 'Novel Chapter Analysis', isCompleted: false, isRevised: false, confidence: 2, studyHours: 2 }
          ]
        }
      ]
    },
    {
      id: 'second_lang',
      titleAr: 'اللغة الأجنبية الثانية',
      titleEn: 'Second Foreign Language',
      examDate: DEFAULT_EXAM_DATES.second_lang,
      confidence: 5,
      totalMark: SUBJECT_METRICS.second_lang.totalMark,
      chapters: [
        {
          id: 'fr_1',
          titleAr: 'قواعد ومواقف',
          titleEn: 'Grammar & Situations',
          lessons: [
            { id: 'fr_1_1', titleAr: 'أدوات التجزئة وحروف الجر', titleEn: 'Partitive Articles & Prepositions', isCompleted: true, isRevised: true, confidence: 5, studyHours: 4 },
            { id: 'fr_1_2', titleAr: 'التعبير عن الميول والرياضات', titleEn: 'Expressing Preferences & Sports', isCompleted: true, isRevised: false, confidence: 4, studyHours: 3 }
          ]
        }
      ]
    }
  ];

  const scientificCommon: Subject[] = [
    {
      id: 'chemistry',
      titleAr: 'الكيمياء',
      titleEn: 'Chemistry',
      examDate: DEFAULT_EXAM_DATES.chemistry,
      confidence: 3,
      totalMark: SUBJECT_METRICS.chemistry.totalMark,
      chapters: [
        {
          id: 'ch_1',
          titleAr: 'العناصر الانتقالية',
          titleEn: 'Transition Elements',
          lessons: [
            { id: 'ch_1_1', titleAr: 'الحديد وخاماته', titleEn: 'Iron and Its Ores', isCompleted: true, isRevised: true, confidence: 4, studyHours: 6 },
            { id: 'ch_1_2', titleAr: 'الأكاسيد والتفاعلات', titleEn: 'Oxides & Chemical Reactions', isCompleted: true, isRevised: false, confidence: 3, studyHours: 4 }
          ]
        },
        {
          id: 'ch_2',
          titleAr: 'الكيمياء التحليلية',
          titleEn: 'Analytical Chemistry',
          lessons: [
            { id: 'ch_2_1', titleAr: 'التحليل الوصفي والكمي', titleEn: 'Qualitative & Quantitative', isCompleted: false, isRevised: false, confidence: 2, studyHours: 3 }
          ]
        },
        {
          id: 'ch_3',
          titleAr: 'الكيمياء العضوية',
          titleEn: 'Organic Chemistry',
          lessons: [
            { id: 'ch_3_1', titleAr: 'الألكانات والألكينات', titleEn: 'Alkanes and Alkenes', isCompleted: false, isRevised: false, confidence: 1, studyHours: 2 },
            { id: 'ch_3_2', titleAr: 'البنزين والمشتقات العضوية', titleEn: 'Benzene & Organic Derivatives', isCompleted: false, isRevised: false, confidence: 1, studyHours: 1 }
          ]
        }
      ]
    },
    {
      id: 'physics',
      titleAr: 'الفيزياء',
      titleEn: 'Physics',
      examDate: DEFAULT_EXAM_DATES.physics,
      confidence: 3,
      totalMark: SUBJECT_METRICS.physics.totalMark,
      chapters: [
        {
          id: 'ph_1',
          titleAr: 'الكهربية التيارية والحديثة',
          titleEn: 'Current Electricity & Modern',
          lessons: [
            { id: 'ph_1_1', titleAr: 'قانون أوم وقانونا كيرشوف', titleEn: "Ohm's & Kirchhoff's Laws", isCompleted: true, isRevised: false, confidence: 3, studyHours: 8 },
            { id: 'ph_1_2', titleAr: 'التأثير المغناطيسي للتيار', titleEn: 'Magnetic Effect of Current', isCompleted: false, isRevised: false, confidence: 2, studyHours: 4 }
          ]
        },
        {
          id: 'ph_2',
          titleAr: 'الفيزياء الحديثة',
          titleEn: 'Modern Physics',
          lessons: [
            { id: 'ph_2_1', titleAr: 'ازدواجية الموجة والجسيم', titleEn: 'Wave-Particle Duality', isCompleted: true, isRevised: true, confidence: 5, studyHours: 5 },
            { id: 'ph_2_2', titleAr: 'الليزرات والترانزستورات', titleEn: 'Lasers & Transistors', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
          ]
        }
      ]
    }
  ];

  if (activeSection === 'science_science') {
    return [
      ...common,
      ...scientificCommon,
      {
        id: 'biology',
        titleAr: 'الأحياء',
        titleEn: 'Biology',
        examDate: DEFAULT_EXAM_DATES.biology,
        confidence: 4,
        totalMark: SUBJECT_METRICS.biology.totalMark,
        chapters: [
          {
            id: 'bio_1',
            titleAr: 'الدعامة والحركة',
            titleEn: 'Support & Movement',
            lessons: [
              { id: 'bio_1_1', titleAr: 'الدعامة في النبات والإنسان', titleEn: 'Support in Plants & Humans', isCompleted: true, isRevised: true, confidence: 4, studyHours: 5 },
              { id: 'bio_1_2', titleAr: 'الانقباض العضلي', titleEn: 'Muscle Contraction', isCompleted: true, isRevised: false, confidence: 4, studyHours: 4 }
            ]
          },
          {
            id: 'bio_2',
            titleAr: 'التنسيق الهرموني البيولوجي',
            titleEn: 'Hormonal Coordination',
            lessons: [
              { id: 'bio_2_1', titleAr: 'الغدد الصماء والهرمونات', titleEn: 'Endocrine Glands & Hormones', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          },
          {
            id: 'bio_3',
            titleAr: 'البيولوجيا الجزيئية (DNA)',
            titleEn: 'Molecular Biology (DNA)',
            lessons: [
              { id: 'bio_3_1', titleAr: 'تركيب الحمض النووي وتضاعفه', titleEn: 'DNA Structure & Replication', isCompleted: false, isRevised: false, confidence: 2, studyHours: 2 }
            ]
          }
        ]
      },
      {
        id: 'geology',
        titleAr: 'الجيولوجيا والعلوم البيئية',
        titleEn: 'Geology & Environmental Sciences',
        examDate: DEFAULT_EXAM_DATES.geology,
        confidence: 4,
        totalMark: SUBJECT_METRICS.geology.totalMark,
        chapters: [
          {
            id: 'geo_1',
            titleAr: 'علم الجيولوجيا ومكونات الأرض',
            titleEn: 'Geology Science & Earth Components',
            lessons: [
              { id: 'geo_1_1', titleAr: 'تراكيب جيولوجية وصخور', titleEn: 'Geological Structures & Rocks', isCompleted: true, isRevised: false, confidence: 4, studyHours: 6 },
              { id: 'geo_1_2', titleAr: 'عوامل التعرية والترسيب', titleEn: 'Erosion & Deposition Factors', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          }
        ]
      }
    ];
  } else if (activeSection === 'science_math') {
    return [
      ...common,
      ...scientificCommon,
      {
        id: 'calculus',
        titleAr: 'الرياضيات البحتة - التفاضل والتكامل',
        titleEn: 'Pure Math - Calculus',
        examDate: DEFAULT_EXAM_DATES.calculus,
        confidence: 3,
        totalMark: SUBJECT_METRICS.calculus.totalMark,
        chapters: [
          {
            id: 'calc_1',
            titleAr: 'اشتقاق الدوال وتطبيقاته',
            titleEn: 'Derivative of Functions',
            lessons: [
              { id: 'calc_1_1', titleAr: 'المشتقات العليا والمعدلات الزمنية', titleEn: 'Higher Derivatives & Rates of Change', isCompleted: true, isRevised: false, confidence: 3, studyHours: 7 },
              { id: 'calc_1_2', titleAr: 'رسم المنحنيات والنهايات العظمى والصغرى', titleEn: 'Curve Sketching & Extrema', isCompleted: false, isRevised: false, confidence: 2, studyHours: 5 }
            ]
          }
        ]
      },
      {
        id: 'algebra',
        titleAr: 'الرياضيات البحتة - الجبر والهندسة الفراغية',
        titleEn: 'Pure Math - Algebra & Solid Geometry',
        examDate: DEFAULT_EXAM_DATES.algebra,
        confidence: 4,
        totalMark: SUBJECT_METRICS.algebra.totalMark,
        chapters: [
          {
            id: 'alg_1',
            titleAr: 'التباديل والتوافيق ونظرية ذات الحدين',
            titleEn: 'Permutations & Binomial Theorem',
            lessons: [
              { id: 'alg_1_1', titleAr: 'مبدأ العد والتباديل والتوافيق', titleEn: 'Counting Principle & Permutations', isCompleted: true, isRevised: true, confidence: 4, studyHours: 5 },
              { id: 'alg_1_2', titleAr: 'ذات الحدين والأعداد المركبة', titleEn: 'Binomial Theorem & Complex Numbers', isCompleted: false, isRevised: false, confidence: 3, studyHours: 4 }
            ]
          }
        ]
      },
      {
        id: 'applied_math',
        titleAr: 'الرياضيات التطبيقية - استاتيكا وديناميكا',
        titleEn: 'Applied Math - Statics & Dynamics',
        examDate: DEFAULT_EXAM_DATES.applied_math,
        confidence: 3,
        totalMark: SUBJECT_METRICS.applied_math.totalMark,
        chapters: [
          {
            id: 'app_1',
            titleAr: 'الاحتكاك والعزوم',
            titleEn: 'Friction and Moments',
            lessons: [
              { id: 'app_1_1', titleAr: 'اتزان جسم على مستوى خشن', titleEn: 'Equilibrium on a Rough Plane', isCompleted: true, isRevised: false, confidence: 3, studyHours: 6 },
              { id: 'app_1_2', titleAr: 'العزوم في البعدين والثلاثة', titleEn: 'Moments in 2D & 3D', isCompleted: false, isRevised: false, confidence: 2, studyHours: 4 }
            ]
          }
        ]
      }
    ];
  } else {
    // Literary section
    return [
      ...common,
      {
        id: 'history',
        titleAr: 'التاريخ',
        titleEn: 'History',
        examDate: DEFAULT_EXAM_DATES.history,
        confidence: 4,
        totalMark: SUBJECT_METRICS.history.totalMark,
        chapters: [
          {
            id: 'his_1',
            titleAr: 'الحملة الفرنسية على مصر والشام',
            titleEn: 'French Campaign in Egypt & Levant',
            lessons: [
              { id: 'his_1_1', titleAr: 'أحوال مصر قبيل الحملة', titleEn: 'Egypt before the Campaign', isCompleted: true, isRevised: true, confidence: 5, studyHours: 5 },
              { id: 'his_1_2', titleAr: 'نزول الحملة والمقاومة المصرية', titleEn: 'Landing & Egyptian Resistance', isCompleted: true, isRevised: false, confidence: 4, studyHours: 4 }
            ]
          },
          {
            id: 'his_2',
            titleAr: 'بناء الدولة الحديثة في مصر (محمد علي)',
            titleEn: 'Building Modern Egypt (Mohamed Ali)',
            lessons: [
              { id: 'his_2_1', titleAr: 'توطيد حكم محمد علي', titleEn: 'Consolidating Mohamed Ali\'s Rule', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          }
        ]
      },
      {
        id: 'geography',
        titleAr: 'الجغرافيا السياسية',
        titleEn: 'Political Geography',
        examDate: DEFAULT_EXAM_DATES.geography,
        confidence: 4,
        totalMark: SUBJECT_METRICS.geography.totalMark,
        chapters: [
          {
            id: 'geo_l_1',
            titleAr: 'مدخل لدراسة الجغرافيا السياسية',
            titleEn: 'Intro to Political Geography',
            lessons: [
              { id: 'geo_l_1_1', titleAr: 'مفهوم الجغرافيا السياسية ومجالاتها', titleEn: 'Concept & Fields of Political Geography', isCompleted: true, isRevised: false, confidence: 4, studyHours: 4 },
              { id: 'geo_l_1_2', titleAr: 'الدولة: تعريفها وأنواعها', titleEn: 'The State: Definition & Types', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          }
        ]
      },
      {
        id: 'philosophy',
        titleAr: 'الفلسفة والمنطق',
        titleEn: 'Philosophy & Logic',
        examDate: DEFAULT_EXAM_DATES.philosophy,
        confidence: 4,
        totalMark: SUBJECT_METRICS.philosophy.totalMark,
        chapters: [
          {
            id: 'phl_1',
            titleAr: 'الفلسفة التطبيقية (البيئة وأخلاق المهنة)',
            titleEn: 'Applied Philosophy (Environment & Professional Ethics)',
            lessons: [
              { id: 'phl_1_1', titleAr: 'الفلسفة وقضايا البيئة', titleEn: 'Philosophy & Environmental Issues', isCompleted: true, isRevised: true, confidence: 5, studyHours: 5 },
              { id: 'phl_1_2', titleAr: 'رؤية الفلاسفة للعالم الطبيعي', titleEn: 'Philosophers\' Vision of Nature', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          }
        ]
      },
      {
        id: 'psychology',
        titleAr: 'علم النفس والاجتماع',
        titleEn: 'Psychology & Sociology',
        examDate: DEFAULT_EXAM_DATES.psychology,
        confidence: 4,
        totalMark: SUBJECT_METRICS.psychology.totalMark,
        chapters: [
          {
            id: 'psy_1',
            titleAr: 'الذكاء والتعلم',
            titleEn: 'Intelligence & Learning',
            lessons: [
              { id: 'psy_1_1', titleAr: 'الذكاء الواحد والذكاءات المتعددة', titleEn: 'Single vs Multiple Intelligences', isCompleted: true, isRevised: true, confidence: 4, studyHours: 4 },
              { id: 'psy_1_2', titleAr: 'نظريات التعلم وتطبيقاتها التربوية', titleEn: 'Learning Theories & Applications', isCompleted: false, isRevised: false, confidence: 3, studyHours: 3 }
            ]
          }
        ]
      }
    ];
  }

  // Fallback return if no conditions are matched
  return common;
}

export const INITIAL_HABITS: Habit[] = [
  { id: 'fajr', nameAr: 'صلاة الفجر', nameEn: 'Fajr Prayer', category: 'prayer', streak: 5, completedDays: ['2026-06-25', '2026-06-26'], icon: '🕌' },
  { id: 'dhuhr', nameAr: 'صلاة الظهر', nameEn: 'Dhuhr Prayer', category: 'prayer', streak: 4, completedDays: ['2026-06-25', '2026-06-26'], icon: '🕌' },
  { id: 'asr', nameAr: 'صلاة العصر', nameEn: 'Asr Prayer', category: 'prayer', streak: 6, completedDays: ['2026-06-25', '2026-06-26'], icon: '🕌' },
  { id: 'maghrib', nameAr: 'صلاة المغرب', nameEn: 'Maghrib Prayer', category: 'prayer', streak: 4, completedDays: ['2026-06-25', '2026-06-26'], icon: '🕌' },
  { id: 'isha', nameAr: 'صلاة العشاء', nameEn: 'Isha Prayer', category: 'prayer', streak: 3, completedDays: ['2026-06-25', '2026-06-26'], icon: '🕌' },
  { id: 'quran', nameAr: 'ورد القرآن اليومي', nameEn: 'Daily Quran Reading', category: 'lifestyle', streak: 2, completedDays: ['2026-06-26'], icon: '📖' },
  { id: 'water', nameAr: 'شرب 3 لتر ماء', nameEn: 'Drink 3L Water', category: 'lifestyle', streak: 1, completedDays: [], icon: '💧' },
  { id: 'exercise', nameAr: 'تمارين رياضية خفيفة', nameEn: 'Light Exercise', category: 'lifestyle', streak: 0, completedDays: [], icon: '🏃' },
  { id: 'sleep', nameAr: 'النوم المبكر (7-8 ساعات)', nameEn: 'Sleep Early (7-8 Hours)', category: 'lifestyle', streak: 3, completedDays: ['2026-06-25', '2026-06-26'], icon: '🌙' },
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'g1',
    title: 'الحصول على مجموع 95% فأكثر في الثانوية العامة',
    category: 'academic',
    targetDate: '2026-07-15',
    progress: 65,
    milestones: [
      { id: 'm1_1', title: 'إنهاء المناهج كاملة قبل المراجعة النهائية', isCompleted: true },
      { id: 'm1_2', title: 'حل 15 نموذج امتحان شامل لكل مادة', isCompleted: false },
      { id: 'm1_3', title: 'تحسين درجة محاكاة الامتحان التجريبي', isCompleted: false }
    ]
  },
  {
    id: 'g2',
    title: 'تحسين مهارات المذاكرة والتركيز العميق',
    category: 'skills',
    targetDate: '2026-06-30',
    progress: 80,
    milestones: [
      { id: 'm2_1', title: 'المذاكرة بتقنية البومودورو بدون تشتت', isCompleted: true },
      { id: 'm2_2', title: 'تقليص وقت تصفح وسائل التواصل إلى 30 دقيقة يومياً', isCompleted: true },
      { id: 'm2_3', title: 'الاستيقاظ يومياً في الساعة 5 صباحاً للمذاكرة', isCompleted: false }
    ]
  }
];

export const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'مراجعة الباب الأول في الفيزياء وحل مسائله الشاملة', priority: 'high', subjectId: 'physics', isCompleted: false, dueDate: '2026-06-28' },
  { id: 't2', title: 'حفظ كلمات الوحدة الخامسة والسادسة لغة إنجليزية', priority: 'medium', subjectId: 'english', isCompleted: true, dueDate: '2026-06-27' },
  { id: 't3', title: 'حل امتحان شامل لغة عربية من كتاب الامتحان لعام 2025', priority: 'high', subjectId: 'arabic', isCompleted: false, dueDate: '2026-06-29' },
  { id: 't4', title: 'تسميع ورقة النحو وقواعد الإعراب الثابتة', priority: 'medium', subjectId: 'arabic', isCompleted: false, dueDate: '2026-06-28' },
  { id: 't5', title: 'مذاكرة جزء الكيمياء التحليلية العضوية والتأكد من الصيغ', priority: 'high', subjectId: 'chemistry', isCompleted: false, dueDate: '2026-06-30' },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'n1',
    title: 'ملاحظات هامة حول قانون أوم للدائرة المغلقة',
    subjectId: 'physics',
    content: `قانون أوم للدائرة المغلقة: V = VB - I * r\n\n1. عند زيادة المقاومة الخارجية (الريوستات):\n- تقل شدة التيار الكلي (I).\n- يزداد فرق الجهد بين قطبي العمود (V) لأنه يقترب من القوة الدافعة الكهربية (VB).\n\n2. في حالة فتح الدائرة المغلقة (I = 0):\n- فرق الجهد V يساوي القوة الدافعة الكهربية VB تماماً.\n\n3. كفاءة العمود الكهربي = (V / VB) * 100\n\n- ركز جيداً في المسائل على قراءة الأميتر والفولتميتر قبل وبعد تغيير المقاومة!`,
    tags: ['الفيزياء', 'قانون أوم', 'ملاحظات ذهبية'],
    updatedAt: '2026-06-27'
  },
  {
    id: 'n2',
    title: 'مفاتيح إعراب النحو الشائعة في الامتحانات',
    subjectId: 'arabic',
    content: `ثوابت إعرابية هامة لامتحانات الثانوية العامة:\n\n1. ما بعد (خلا، عدا، حاشا):\n- يعرب اسم مجرور (على اعتبارها حروف جر).\n- أو مفعول به منصوب (على اعتبارها أفعال ماضية).\n- بينما ما بعد (ما خلا، ما عدا) يعرب مفعول به فقط لأن 'ما' مصدرية تدخل على الأفعال فقط.\n\n2. الاسم الواقع بعد (بخاصة):\n- يعرب مبتدأ مؤخر، و(بخاصة) شبه جملة في محل رفع خبر مقدم.\n- بينما الاسم الواقع بعد (خصوصاً / خاصة):\n- يعرب مفعول به، و(خصوصاً) تعرب مفعول مطلق.\n\n3. المتعجب منه في صيغة (ما أفعله):\n- يعرب مفعول به دائماً (مثل: ما أجملَ الصدقَ).\n\nاحفظ هذه القواعد جيداً، لا يكاد يخلو منها امتحان!`,
    tags: ['النحو', 'ثوابت إعرابية', 'عربي'],
    updatedAt: '2026-06-26'
  }
];

export const INITIAL_HOURS_LOG: StudySession[] = [
  { id: 's1', subjectId: 'arabic', durationMinutes: 120, date: '2026-06-21', quality: 4 },
  { id: 's2', subjectId: 'english', durationMinutes: 90, date: '2026-06-22', quality: 5 },
  { id: 's3', subjectId: 'physics', durationMinutes: 180, date: '2026-06-23', quality: 3 },
  { id: 's4', subjectId: 'chemistry', durationMinutes: 150, date: '2026-06-24', quality: 4 },
  { id: 's5', subjectId: 'arabic', durationMinutes: 100, date: '2026-06-25', quality: 5 },
  { id: 's6', subjectId: 'physics', durationMinutes: 240, date: '2026-06-26', quality: 4 },
  { id: 's7', subjectId: 'english', durationMinutes: 60, date: '2026-06-26', quality: 4 },
];

export interface UserSession {
  username: string;
  email: string;
  phoneNumber?: string;
  schoolName?: string;
  section: StudentSection;
  isPremium: boolean;
  isAdmin?: boolean;
  isApproved?: boolean;
  accentColor?: string;
  system?: EducationSystem; 
  stage?: string;  // 'preparatory' | 'secondary'
  grade?: string;  // '1' | '2' | '3'
}

export interface PaymentDetails {
  id: string;
  email: string;
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  phoneNumber?: string;
  planId?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

