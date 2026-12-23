import type { Lang } from '@/i18n/ui';

export const ALL_CONTEXTS = [
  'prevision',
  'centrale',
  'centrale-sib',
  'trento',
  'kleber',
  'personal',
] as const;

export type ProjectContext = (typeof ALL_CONTEXTS)[number];

export interface ContextMeta {
  id: ProjectContext;
  kind: 'internship' | 'academic' | 'personal';
  label: Record<Lang, string>;
}

export const CONTEXT_META: Record<ProjectContext, ContextMeta> = {
  prevision: {
    id: 'prevision',
    kind: 'internship',
    label: { fr: 'Stage Prevision', en: 'Prevision Internship' },
  },
  centrale: {
    id: 'centrale',
    kind: 'academic',
    label: { fr: 'Centrale Lille', en: 'Centrale Lille' },
  },
  'centrale-sib': {
    id: 'centrale-sib',
    kind: 'academic',
    label: { fr: 'Centrale Lille × GIP SIB', en: 'Centrale Lille × SIB' },
  },
  trento: {
    id: 'trento',
    kind: 'academic',
    label: { fr: 'Erasmus Trento', en: 'Erasmus Trento' },
  },
  kleber: {
    id: 'kleber',
    kind: 'academic',
    label: { fr: 'Lycée Kléber (TIPE)', en: 'Lycée Kléber (TIPE)' },
  },
  personal: {
    id: 'personal',
    kind: 'personal',
    label: { fr: 'Projet personnel', en: 'Personal project' },
  },
};

export function getContextLabel(context: ProjectContext, lang: Lang): string {
  return CONTEXT_META[context].label[lang];
}

export function getContextKind(context: ProjectContext): ContextMeta['kind'] {
  return CONTEXT_META[context].kind;
}
