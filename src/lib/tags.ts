import type { Lang } from '@/i18n/ui';

export const TAG_GROUPS = {
  tech: {
    label: { fr: 'Cœur technique', en: 'Core Tech' },
    tags: [
      'llm-nlp',
      'deep-learning',
      'data-science',
      'signal-hardware',
      'simulation',
    ] as const,
  },
  context: {
    label: { fr: 'Domaine & Produit', en: 'Domain & Product' },
    tags: ['web-app', 'recherche', 'sante', 'securite'] as const,
  },
} as const;

export type TagGroup = keyof typeof TAG_GROUPS;

export const ALL_TAGS = [
  ...TAG_GROUPS.tech.tags,
  ...TAG_GROUPS.context.tags,
] as const;

export type Tag = (typeof ALL_TAGS)[number];

export const TAG_META: Record<Tag, { fr: string; en: string; group: TagGroup }> = {
  'llm-nlp': { fr: 'LLM & NLP', en: 'LLMs & NLP', group: 'tech' },
  'deep-learning': { fr: 'Deep Learning', en: 'Deep Learning', group: 'tech' },
  'data-science': { fr: 'Data Science', en: 'Data Science', group: 'tech' },
  'signal-hardware': { fr: 'Signal & Hardware', en: 'Signal & Hardware', group: 'tech' },
  simulation: { fr: 'Simulation & Contrôle', en: 'Simulation & Control', group: 'tech' },
  'web-app': { fr: 'Web & Desktop', en: 'Web & Desktop', group: 'context' },
  recherche: { fr: 'Recherche', en: 'Research', group: 'context' },
  sante: { fr: 'Santé & Bio', en: 'Health & Bio', group: 'context' },
  securite: { fr: 'Sécurité & Local', en: 'Security & Local', group: 'context' },
};

export function isValidTag(value: string): value is Tag {
  return value in TAG_META;
}

export function getTagLabel(tag: Tag, lang: Lang): string {
  return TAG_META[tag]?.[lang] ?? tag;
}

export function getTagGroup(tag: Tag): TagGroup {
  return TAG_META[tag]?.group ?? 'tech';
}

export function getTagClass(tag: Tag): string {
  return getTagGroup(tag) === 'tech' ? 'tag' : 'tag-secondary';
}
