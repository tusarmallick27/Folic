export const FOLIC_PALETTE = {
  forestGreen: '#064D3B',
  deepEmerald: '#07382E',
  sageGreen: '#8CA98A',
  lightSage: '#B5C9A5',
  earthBrown: '#985A40',
  terracotta: '#B87954',
  warmBeige: '#E8CEAA',
  cream: '#F5F0E6',
  charcoal: '#242722',
  elevatedPaper: '#FAF7F1',
} as const;

export const FOLIC_MOTION = {
  easeEditorial: [0.16, 1, 0.3, 1] as const,
  fastMs: 180,
  revealDuration: 0.65,
} as const;

export interface LandingSectionSpec {
  id: 'hero' | 'capabilities' | 'workspace' | 'library' | 'access';
  index: string;
  navLabel: string;
  title: string;
  subtitle: string;
  features: string[];
  status: 'active' | 'ready';
}

export const LANDING_SECTION_BLUEPRINT: LandingSectionSpec[] = [
  {
    id: 'hero',
    index: '01',
    navLabel: 'Overview',
    title: 'Botanical 3D Hero Stage',
    subtitle: 'Knowledge, Beautifully Understood.',
    features: ['3D Floating PDF Sheets', 'Botanical Foliage Depth', 'Mouse Parallax'],
    status: 'active',
  },
  {
    id: 'capabilities',
    index: '02',
    navLabel: 'Capabilities',
    title: 'Document Intelligence Suite',
    subtitle: 'Instant summaries, chapter breakdowns, and concept extraction.',
    features: [
      'Instant Summaries',
      'Chapter-wise Summaries',
      'Important Concept Extraction',
      'Multilingual Explanations',
    ],
    status: 'ready',
  },
  {
    id: 'workspace',
    index: '03',
    navLabel: 'Workspace',
    title: 'Interactive Reader, Chat & Study Studio',
    subtitle: 'Ask grounded questions with inline citations, quizzes, and flashcards.',
    features: [
      'PDF Upload',
      'AI Document Chat',
      'Source Citations',
      'Quiz Generation',
      'Flashcard Generation',
    ],
    status: 'ready',
  },
  {
    id: 'library',
    index: '04',
    navLabel: 'Library',
    title: 'Multi-Document Library & Synthesis',
    subtitle: 'Cross-reference research collections and save personal archives.',
    features: [
      'Multiple Document Analysis',
      'Document Library',
      'User Authentication',
    ],
    status: 'ready',
  },
];
