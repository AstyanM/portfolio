import { useEffect, useMemo, useState } from 'react';
import ProjectFilters, { type YearCount } from './ProjectFilters';
import ProjectGrid, { type ProjectItem } from './ProjectGrid';
import { ALL_TAGS, isValidTag, type Tag } from '@/lib/tags';

interface ProjectsPageClientProps {
  years: YearCount[];
  projects: ProjectItem[];
  lang: 'fr' | 'en';
}

export default function ProjectsPageClient({
  years,
  projects,
  lang,
}: ProjectsPageClientProps) {
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Restore filters from URL query string (?year=2026&tags=llm-nlp,web-app)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const yearParam = params.get('year');
    if (yearParam) {
      const parsed = Number.parseInt(yearParam, 10);
      if (years.some((y) => y.year === parsed)) {
        setSelectedYear(parsed);
      }
    }

    const tagsParam = params.get('tags');
    if (tagsParam) {
      const parsedTags = tagsParam
        .split(',')
        .map((s) => s.trim())
        .filter(isValidTag);
      if (parsedTags.length > 0) {
        setSelectedTags(Array.from(new Set(parsedTags)));
      }
    }

    setHydrated(true);
  }, [years]);

  // Keep URL query string in sync with active filters
  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);

    if (selectedYear !== null) {
      url.searchParams.set('year', String(selectedYear));
    } else {
      url.searchParams.delete('year');
    }

    if (selectedTags.length > 0) {
      url.searchParams.set('tags', selectedTags.join(','));
    } else {
      url.searchParams.delete('tags');
    }

    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [selectedYear, selectedTags, hydrated]);

  // Dynamic tag counts given the currently selected year
  const tagCounts = useMemo(() => {
    const scope =
      selectedYear !== null
        ? projects.filter((p) => p.year === selectedYear)
        : projects;

    return ALL_TAGS.reduce((acc, tag) => {
      acc[tag] = scope.filter((p) => p.tags.includes(tag)).length;
      return acc;
    }, {} as Record<Tag, number>);
  }, [projects, selectedYear]);

  // Dynamic year counts given the currently selected tags
  const dynamicYears = useMemo(() => {
    const scope =
      selectedTags.length > 0
        ? projects.filter((p) => selectedTags.some((tag) => p.tags.includes(tag)))
        : projects;

    return years.map((y) => ({
      year: y.year,
      count: scope.filter((p) => p.year === y.year).length,
    }));
  }, [projects, years, selectedTags]);

  // Count of currently visible projects
  const filteredCount = useMemo(() => {
    return projects.filter((p) => {
      if (selectedYear !== null && p.year !== selectedYear) return false;
      if (selectedTags.length > 0 && !selectedTags.some((tag) => p.tags.includes(tag))) {
        return false;
      }
      return true;
    }).length;
  }, [projects, selectedYear, selectedTags]);

  const handleReset = () => {
    setSelectedYear(null);
    setSelectedTags([]);
  };

  return (
    <>
      <ProjectFilters
        years={dynamicYears}
        selectedYear={selectedYear}
        onSelectYear={setSelectedYear}
        selectedTags={selectedTags}
        onSelectTags={setSelectedTags}
        onReset={handleReset}
        lang={lang}
        tagCounts={tagCounts}
        filteredCount={filteredCount}
        totalCount={projects.length}
      />
      <ProjectGrid
        projects={projects}
        lang={lang}
        yearFilter={selectedYear}
        selectedTags={selectedTags}
      />
    </>
  );
}
