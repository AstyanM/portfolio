import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedProjects } from '@/lib/projects';

export async function GET(context: APIContext) {
  const projects = await getPublishedProjects('en');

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
