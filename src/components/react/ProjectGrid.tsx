import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProjectCard from './ProjectCard';
import ProjectCtaCard from './ProjectCtaCard';
import type { Tag } from '@/lib/tags';
import { ui } from '@/i18n/ui';

export interface ProjectItem {
  slug: string;
  title: string;
  description?: string;
  tags: Tag[];
  href: string;
  coverUrl?: string;
  repoUrl?: string;
  liveUrl?: string;
  year?: number;
  month?: number;
}

interface ProjectGridProps {
  projects: ProjectItem[];
  lang: 'fr' | 'en';
  showFilter?: boolean;
  mobileLimit?: number;
  ctaCard?: {
    href: string;
  };
  yearFilter?: number | null;
  selectedTags?: Tag[];
}

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < breakpoint);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [breakpoint]);

  return isMobile;
}

export default function ProjectGrid({
  projects,
  lang,
  mobileLimit,
  ctaCard,
  yearFilter,
  selectedTags = [],
}: ProjectGridProps) {
  const isMobile = useIsMobile();

  // Apply year filter first
  const yearFilteredProjects = yearFilter
    ? projects.filter((p) => p.year === yearFilter)
    : projects;

  // Apply tag filter (OR logic, ranked by number of matching tags)
  const tagFilteredProjects =
    selectedTags.length > 0
      ? yearFilteredProjects
          .filter((p) => selectedTags.some((tag) => p.tags.includes(tag)))
          .sort((a, b) => {
            const aMatches = selectedTags.filter((tag) => a.tags.includes(tag)).length;
            const bMatches = selectedTags.filter((tag) => b.tags.includes(tag)).length;
            return bMatches - aMatches;
          })
      : yearFilteredProjects;

  const filteredProjects =
    mobileLimit && isMobile
      ? tagFilteredProjects.slice(0, mobileLimit)
      : tagFilteredProjects;

  return (
    <div>
      <motion.div
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project, index) => (
            <motion.div
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ProjectCard
                title={project.title}
                description={project.description}
                tags={project.tags}
                slug={project.slug}
                href={project.href}
                coverUrl={project.coverUrl}
                repoUrl={project.repoUrl}
                liveUrl={project.liveUrl}
                year={project.year}
                index={index}
                lang={lang}
              />
            </motion.div>
          ))}

          {/* CTA Card as last item */}
          {ctaCard && (
            <motion.div
              key="cta-card"
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ProjectCtaCard
                href={ctaCard.href}
                lang={lang}
                index={filteredProjects.length}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {filteredProjects.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-foreground-secondary py-12"
        >
          {ui[lang]['projects.noResults']}
        </motion.p>
      )}
    </div>
  );
}
