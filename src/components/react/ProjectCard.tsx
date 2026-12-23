import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { getTagClass, getTagLabel, type Tag } from '@/lib/tags';

function GithubIcon() {
  return (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

interface ProjectCardProps {
  title: string;
  description?: string;
  tags: Tag[];
  slug: string;
  href: string;
  coverUrl?: string;
  repoUrl?: string;
  liveUrl?: string;
  year?: number;
  index?: number;
  lang: 'fr' | 'en';
}

export default function ProjectCard({
  title,
  description,
  tags,
  href,
  coverUrl,
  repoUrl,
  liveUrl,
  year,
  index = 0,
  lang,
}: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="group relative block h-full"
    >
      <article className="h-full rounded-xl border border-border bg-background-secondary overflow-hidden transition-all duration-300 hover:border-accent hover:shadow-lg hover:shadow-accent/5">
        {/* Stretched main link */}
        <a href={href} className="absolute inset-0 z-[1]" aria-label={title}>
          <span className="sr-only">{title}</span>
        </a>

        {/* Cover Image */}
        {coverUrl ? (
          <div className="aspect-video w-full overflow-hidden bg-background relative">
            <img
              src={coverUrl}
              alt={title}
              width={640}
              height={360}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {year && (
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs font-medium bg-black/50 text-white/80">
                {year}
              </span>
            )}
            {(liveUrl || repoUrl) && (
              <div className="absolute top-2 right-2 z-[2] flex flex-col gap-1.5">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md bg-accent text-white hover:bg-accent-hover active:scale-95 transition-all"
                    title={lang === 'fr' ? 'Voir la démo' : 'View live demo'}
                    aria-label={lang === 'fr' ? `Voir la démo de ${title}` : `View live demo of ${title}`}
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md bg-black/60 text-white hover:bg-accent active:scale-95 transition-all"
                    title={lang === 'fr' ? 'Voir le code source' : 'View source code'}
                    aria-label={lang === 'fr' ? `Voir le code source de ${title}` : `View source code of ${title}`}
                  >
                    <GithubIcon />
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="aspect-video w-full bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center relative">
            <span className="text-4xl font-bold text-accent/40">
              {title.charAt(0)}
            </span>
            {year && (
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-xs font-medium bg-black/50 text-white/80">
                {year}
              </span>
            )}
            {(liveUrl || repoUrl) && (
              <div className="absolute top-2 right-2 z-[2] flex flex-col gap-1.5">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md bg-accent text-white hover:bg-accent-hover active:scale-95 transition-all"
                    title={lang === 'fr' ? 'Voir la démo' : 'View live demo'}
                    aria-label={lang === 'fr' ? `Voir la démo de ${title}` : `View live demo of ${title}`}
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md bg-black/60 text-white hover:bg-accent active:scale-95 transition-all"
                    title={lang === 'fr' ? 'Voir le code source' : 'View source code'}
                    aria-label={lang === 'fr' ? `Voir le code source de ${title}` : `View source code of ${title}`}
                  >
                    <GithubIcon />
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-lg font-semibold font-display text-foreground group-hover:text-accent transition-colors line-clamp-2">
              {title}
            </h3>
            <ArrowUpRight className="w-5 h-5 flex-shrink-0 text-foreground-secondary opacity-100 md:opacity-0 md:-translate-y-1 md:translate-x-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:translate-x-0 transition-all duration-300" />
          </div>

          {description && (
            <p className="text-sm text-foreground-secondary line-clamp-2 mb-4">
              {description}
            </p>
          )}

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 3).map((tag) => (
                <span key={tag} className={`${getTagClass(tag)} text-xs`}>
                  {getTagLabel(tag, lang)}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="tag-secondary text-xs">+{tags.length - 3}</span>
              )}
            </div>
          )}
        </div>
      </article>
    </motion.div>
  );
}
