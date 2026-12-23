import type { Lang } from '@/i18n/ui';

export const PROFILE = {
  name: 'Astyan Martin',
  email: 'martinastyan.pro@gmail.com',
  githubUrl: 'https://github.com/AstyanM',
  linkedinUrl: 'https://linkedin.com/in/astyan-martin',
  siteUrl: 'https://astyanm.github.io/portfolio/',
  jobTitle: {
    fr: 'Étudiant en ingénierie',
    en: 'Engineering Student',
  },
} as const;

export interface RelatedProjectLink {
  slug: string;
  label: Record<Lang, string>;
}

export interface EducationItem {
  name: string;
  location: Record<Lang, string>;
  period: Record<Lang, string>;
  detail: Record<Lang, string>;
  icon: 'centrale' | 'trento' | 'kleber';
  description: Record<Lang, string[]>;
  relatedProjects?: RelatedProjectLink[];
}

export interface InternshipItem {
  date: Record<Lang, string>;
  title: Record<Lang, string>;
  company: Record<Lang, string>;
  companyUrl?: string;
  location: Record<Lang, string>;
  upcoming: boolean;
  description: Record<Lang, string[]>;
  relatedProjects?: RelatedProjectLink[];
}

export interface TechStackCategory {
  id: 'languages' | 'ai' | 'tools';
  label: Record<Lang, string>;
  items: string[];
}

export const EDUCATION: EducationItem[] = [
  {
    name: 'École Centrale de Lille',
    location: { fr: 'Lille', en: 'Lille' },
    period: { fr: '2023 - 2027', en: '2023 - 2027' },
    detail: { fr: 'Ingénieur généraliste', en: 'General Engineering' },
    icon: 'centrale',
    description: {
      fr: [
        'Formation généraliste avec projets en data science et gestion de projet',
        "Projet NLP/LLM avec le SIB pour l'aide à la décision clinique",
      ],
      en: [
        'Generalist training with projects in data science and project management',
        'NLP/LLM project with SIB for clinical decision support',
      ],
    },
    relatedProjects: [
      {
        slug: 'faire-parler-les-donnees-medicales',
        label: { fr: 'Données médicales (SIB)', en: 'Medical Data (SIB)' },
      },
      {
        slug: 'creation-dune-radio',
        label: { fr: 'Radio FM', en: 'FM Radio' },
      },
    ],
  },
  {
    name: 'Università di Trento',
    location: { fr: 'Italie', en: 'Italy' },
    period: { fr: 'Fév - Juin 2025', en: 'Feb - June 2025' },
    detail: { fr: 'Erasmus', en: 'Erasmus' },
    icon: 'trento',
    description: {
      fr: ['Cours spécialisés en data science et intelligence artificielle'],
      en: ['Specialized courses in data science and artificial intelligence'],
    },
    relatedProjects: [
      {
        slug: 'adaptation-few-shot-de-modeles-vision-langage',
        label: { fr: 'Few-Shot CLIP', en: 'Few-Shot CLIP' },
      },
      {
        slug: 'controle-de-freinage-par-reseau-de-neurones',
        label: { fr: 'ABS NARMA-L2', en: 'ABS NARMA-L2' },
      },
    ],
  },
  {
    name: 'Lycée Kléber',
    location: { fr: 'Strasbourg', en: 'Strasbourg' },
    period: { fr: '2021 - 2023', en: '2021 - 2023' },
    detail: { fr: 'PCSI → PC*', en: 'PCSI → PC*' },
    icon: 'kleber',
    description: {
      fr: [
        'Spécialisation en Physique et Mathématiques',
        'Préparation théorique et pratique aux concours',
      ],
      en: [
        'Specialization in Physics and Mathematics',
        'Theoretical and practical preparation for competitive exams',
      ],
    },
    relatedProjects: [
      {
        slug: 'conception-dun-systeme-de-reduction-de-bruit-acti',
        label: { fr: 'Réduction de bruit active', en: 'Active Noise Cancellation' },
      },
    ],
  },
];

export const INTERNSHIPS: InternshipItem[] = [
  {
    date: { fr: "À partir d'Avril 2027", en: 'From April 2027' },
    title: { fr: "Stage de fin d'études", en: 'End-of-studies Internship' },
    company: { fr: 'À définir', en: 'To be determined' },
    location: { fr: 'France / International', en: 'France / International' },
    upcoming: true,
    description: { fr: [], en: [] },
  },
  {
    date: { fr: 'Mars - Juil 2026', en: 'Mar - Jul 2026' },
    title: { fr: 'Stagiaire IA', en: 'AI Intern' },
    company: { fr: 'MBDA', en: 'MBDA' },
    companyUrl: 'https://www.mbda-systems.com/country-fr?rc=1',
    location: { fr: 'France', en: 'France' },
    upcoming: false,
    description: {
      fr: [
        "Conception d'un assistant RAG pour le développement logiciel embarqué",
        "Création d'un pipeline d'indexation (documentation, code source C/ARM)",
        'Évaluation des performances du modèle avec le framework Ragas',
      ],
      en: [
        'Design of a RAG assistant for embedded software development',
        'Creation of an indexing pipeline (documentation, C/ARM source code)',
        'Performance evaluation of the model using the Ragas framework',
      ],
    },
  },
  {
    date: { fr: 'Sept 2025 - Fév 2026', en: 'Sept 2025 - Feb 2026' },
    title: { fr: 'Stagiaire IA & Automatisation', en: 'AI & Automation Intern' },
    company: { fr: 'Prevision', en: 'Prevision' },
    companyUrl: 'https://prepa-prevision.fr/',
    location: { fr: 'Paris', en: 'Paris' },
    upcoming: false,
    description: {
      fr: [
        "Développement fullstack d'outils d'aide à l'orientation",
        "Fine-tuning d'IA à des fins éducatives",
        'Automatisation de processus avec n8n',
      ],
      en: [
        'Fullstack development of orientation tools for students',
        'AI fine-tuning for educational purposes',
        'Process automation with n8n',
      ],
    },
    relatedProjects: [
      {
        slug: 'simulateur-parcoursup',
        label: { fr: 'Simulateur Parcoursup', en: 'Parcoursup Simulator' },
      },
      {
        slug: 'redaction-de-projets-motives',
        label: { fr: 'Projets motivés', en: 'Motivation Letters' },
      },
    ],
  },
];

export const TECH_STACK: TechStackCategory[] = [
  {
    id: 'languages',
    label: { fr: 'Langages', en: 'Languages' },
    items: ['Python', 'SQL', 'C', 'LaTeX'],
  },
  {
    id: 'ai',
    label: { fr: 'IA & ML', en: 'AI & ML' },
    items: ['PyTorch', 'scikit-learn', 'MCP', 'Jupyter', 'Ollama', 'Hugging Face'],
  },
  {
    id: 'tools',
    label: { fr: 'Outils & Infra', en: 'Tools & Infra' },
    items: ['Git', 'Docker', 'Linux', 'n8n', 'Railway', 'Claude Code'],
  },
];
