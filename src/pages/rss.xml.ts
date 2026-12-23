import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';

export async function GET(context: APIContext) {
  const projects = (
    await getCollection('projects', ({ data }) => {
      return data.lang === 'en' && !data.draft;
    })
  ).sort((a, b) => {
    const yearA = a.data.year ?? 0;
    const yearB = b.data.year ?? 0;
    if (yearA !== yearB) return yearB - yearA;
    const monthA = a.data.month ?? 0;
    const monthB = b.data.month ?? 0;
    return monthB - monthA;
  });

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const siteUrl = new URL(import.meta.env.BASE_URL, context.site!).toString();

  return rss({
    title: 'Astyan Martin | Portfolio',
    description: 'Engineering student - AI, algorithms and hardware design projects.',
    site: siteUrl,
    items: projects.map((project) => {
      let pubDate: Date | undefined;
      if (project.data.date) {
        pubDate = new Date(project.data.date);
      } else if (project.data.year) {
        pubDate = new Date(Date.UTC(project.data.year, (project.data.month ?? 1) - 1, 1));
      }

      return {
        title: project.data.title,
        description: project.data.description ?? '',
        pubDate,
        link: `${base}/en/projects/${project.slug.split('/')[1]}/`,
      };
    }),
  });
}
