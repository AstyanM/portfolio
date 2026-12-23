import { getCollection, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import type { Lang } from '@/i18n/ui';
import { getProjectPath } from '@/i18n/utils';
import type { ProjectItem } from '@/components/react/ProjectGrid';
import type { YearCount } from '@/components/react/ProjectFilters';

export type ProjectEntry = CollectionEntry<'projects'>;

export function sortProjectsByDate(projects: ProjectEntry[]): ProjectEntry[] {
  return [...projects].sort((a, b) => {
    const yearA = a.data.year ?? 0;
    const yearB = b.data.year ?? 0;
    if (yearA !== yearB) return yearB - yearA;
    const monthA = a.data.month ?? 0;
    const monthB = b.data.month ?? 0;
    return monthB - monthA;
  });
}

export async function getPublishedProjects(lang: Lang): Promise<ProjectEntry[]> {
  const entries = await getCollection('projects', ({ data }) => {
    return data.lang === lang && !data.draft;
  });
  return sortProjectsByDate(entries);
}

export async function getSpotlightProject(lang: Lang): Promise<ProjectEntry | undefined> {
  const projects = await getPublishedProjects(lang);
  return projects.find((p) => p.data.featured) ?? projects[0];
}

export async function resolveCoverUrl(cover?: ImageMetadata): Promise<string | undefined> {
  if (!cover) return undefined;
  if (cover.src.endsWith('.svg')) {
    return cover.src;
  }
  try {
    const optimized = await getImage({ src: cover, width: 800, format: 'webp' });
    return optimized.src;
  } catch {
    return cover.src;
  }
}

export async function toProjectCardItem(
  project: ProjectEntry,
  lang: Lang
): Promise<ProjectItem> {
  const slugSegment = project.slug.split('/')[1] ?? project.slug;
  return {
    slug: project.slug,
    title: project.data.title,
    description: project.data.cardDescription ?? project.data.description,
    tags: project.data.tags,
    href: getProjectPath(slugSegment, lang),
    coverUrl: await resolveCoverUrl(project.data.cover),
    repoUrl: project.data.repoPrivate ? undefined : project.data.repoUrl,
    liveUrl: project.data.liveUrl,
    year: project.data.year,
    month: project.data.month,
  };
}

export function getYearCounts(projects: ProjectEntry[]): YearCount[] {
  const counts = projects.reduce<Record<number, number>>((acc, p) => {
    if (p.data.year) {
      acc[p.data.year] = (acc[p.data.year] ?? 0) + 1;
    }
    return acc;
  }, {});

  return Object.entries(counts)
    .map(([year, count]) => ({ year: Number.parseInt(year, 10), count }))
    .sort((a, b) => b.year - a.year);
}
