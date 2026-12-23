import { Calendar, Filter, RotateCcw } from 'lucide-react';
import {
  TAG_GROUPS,
  getTagLabel,
  type Tag,
  type TagGroup,
} from '@/lib/tags';
import { ui } from '@/i18n/ui';

export interface YearCount {
  year: number;
  count: number;
}

interface ProjectFiltersProps {
  years: YearCount[];
  selectedYear: number | null;
  onSelectYear: (year: number | null) => void;
  selectedTags: Tag[];
  onSelectTags: (tags: Tag[]) => void;
  onReset: () => void;
  lang: 'fr' | 'en';
  tagCounts: Record<Tag, number>;
  filteredCount: number;
  totalCount: number;
}

const GROUP_ORDER: TagGroup[] = ['tech', 'context'];

export default function ProjectFilters({
  years,
  selectedYear,
  onSelectYear,
  selectedTags,
  onSelectTags,
  onReset,
  lang,
  tagCounts,
  filteredCount,
  totalCount,
}: ProjectFiltersProps) {
  const t = ui[lang];
  const hasActiveFilters = selectedYear !== null || selectedTags.length > 0;

  const handleToggleTag = (tag: Tag) => {
    if (selectedTags.includes(tag)) {
      onSelectTags(selectedTags.filter((item) => item !== tag));
    } else {
      onSelectTags([...selectedTags, tag]);
    }
  };

  const countLabel =
    filteredCount === 1 ? t['filters.project'] : t['filters.projects'];

  return (
    <div className="mb-8 p-4 sm:p-5 rounded-xl bg-background-secondary/80 border border-border shadow-sm backdrop-blur-sm space-y-4">
      {/* Row 1: Period filter + live count + reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-secondary uppercase tracking-wider mr-1">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            {t['filters.yearLabel']}
          </span>

          <button
            type="button"
            onClick={() => onSelectYear(null)}
            aria-pressed={selectedYear === null}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border active:scale-95 ${
              selectedYear === null
                ? 'bg-accent text-white border-accent shadow-sm shadow-accent/20'
                : 'bg-background border-border text-foreground hover:text-accent hover:border-accent'
            }`}
          >
            {t['filters.allYears']}
          </button>

          {years.map((item) => {
            const isSelected = selectedYear === item.year;
            const isEmpty = item.count === 0 && !isSelected;

            return (
              <button
                type="button"
                key={item.year}
                disabled={isEmpty}
                aria-pressed={isSelected}
                onClick={() => onSelectYear(isSelected ? null : item.year)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border active:scale-95 ${
                  isSelected
                    ? 'bg-accent text-white border-accent shadow-sm shadow-accent/20'
                    : isEmpty
                      ? 'bg-background/40 border-border/50 text-foreground-secondary/40 cursor-not-allowed'
                      : 'bg-background border-border text-foreground hover:text-accent hover:border-accent'
                }`}
              >
                {item.year}
                <span className={`ml-1 text-xs ${isSelected ? 'opacity-80' : 'opacity-60'}`}>
                  ({item.count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-sm text-foreground-secondary">
          <span>
            <strong className="font-semibold text-foreground">{filteredCount}</strong>
            {hasActiveFilters && <span className="opacity-60"> / {totalCount}</span>}{' '}
            {countLabel}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-accent bg-accent/10 hover:bg-accent hover:text-white transition-colors active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {t['filters.reset']}
            </button>
          )}
        </div>
      </div>

      {/* Row 2: 2-axis Tag Groups */}
      <div className="pt-3.5 border-t border-border/60 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {GROUP_ORDER.map((groupKey) => {
          const group = TAG_GROUPS[groupKey];
          const isPrimary = groupKey === 'tech';

          return (
            <div key={groupKey} className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Filter className="w-3 h-3 text-foreground-secondary/70" aria-hidden="true" />
                <h2 className="text-[11px] font-semibold text-foreground-secondary uppercase tracking-wider">
                  {group.label[lang]}
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.tags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  const count = tagCounts[tag] ?? 0;
                  const isEmpty = count === 0 && !isSelected;

                  return (
                    <button
                      type="button"
                      key={tag}
                      disabled={isEmpty}
                      aria-pressed={isSelected}
                      onClick={() => handleToggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border active:scale-95 ${
                        isSelected
                          ? 'bg-accent text-white border-accent shadow-sm shadow-accent/20'
                          : isEmpty
                            ? 'bg-background/40 border-border/50 text-foreground-secondary/40 cursor-not-allowed'
                            : isPrimary
                              ? 'bg-accent/10 border-transparent text-accent hover:bg-accent hover:text-white'
                              : 'bg-background border-border text-foreground-secondary hover:border-accent/60 hover:text-foreground'
                      }`}
                    >
                      {getTagLabel(tag, lang)}
                      <span className={`ml-1.5 text-xs ${isSelected ? 'opacity-80' : 'opacity-60'}`}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
