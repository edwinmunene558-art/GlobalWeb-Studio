import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Lock,
  Mail,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import type { ProjectCategory, ProjectItem, StudioSettings } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProjectsGalleryProps {
  projects: ProjectItem[];
  selectedSlug?: string;
  studioSettings: StudioSettings;
  onNavigate: (path: string) => void;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Restaurant',
  'Hotel',
  'E-commerce',
  'Business',
  'Cyberpunk & AI',
];

export function ProjectsGallery({
  projects,
  selectedSlug,
  studioSettings,
  onNavigate,
}: ProjectsGalleryProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const whatsappDigits = studioSettings.whatsapp.replace(/[^\d]/g, '');

  const activeDetailProject = useMemo(() => {
    if (!selectedSlug) return null;
    return projects.find((p) => p.slug === selectedSlug) || null;
  }, [projects, selectedSlug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalProject(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [projects, activeCategory, searchQuery]);

  const copyShareUrl = async (slugKey: string, path: string) => {
    try {
      await navigator.clipboard.writeText(`${origin}${path}`);
      setCopiedSlug(slugKey);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // Dedicated Project Detail View (/gallery/:slug)
  if (selectedSlug) {
    if (!activeDetailProject) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            Project Not Found
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This project listing may have been updated or moved. Browse our active gallery instead.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects Gallery</span>
          </button>
        </div>
      );
    }

    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Projects</span>
          </button>

          <button
            type="button"
            onClick={() => copyShareUrl(activeDetailProject.slug, `/gallery/${activeDetailProject.slug}`)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copiedSlug === activeDetailProject.slug ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Project URL Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Shareable Project Link</span>
              </>
            )}
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="lg:col-span-7">
            <div className="aspect-4/3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
              <ResilientImage
                src={activeDetailProject.imagePath}
                alt={activeDetailProject.title}
                fallbackLabel={activeDetailProject.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                {activeDetailProject.category} ·{' '}
                {activeDetailProject.isDemo ? 'Demonstration Showcase' : 'Built Studio Website'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-2">
                {activeDetailProject.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                {activeDetailProject.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Package Price</p>
                <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
                  {activeDetailProject.priceLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Private Preview Link</p>
                <p className="text-xs font-mono text-slate-700 dark:text-slate-300 mt-1.5 flex items-center gap-1.5 truncate">
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{activeDetailProject.maskedUrl}</span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white mb-3">
                Included Capabilities
              </h2>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {activeDetailProject.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Want to visit this live build or request a similar site? Contact Edwin directly to
                receive full access and project details.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/contact?project=${encodeURIComponent(activeDetailProject.slug)}`)
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Request Full Access</span>
                </button>
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Hello GlobalWeb Studio, I would like full access and info on "${activeDetailProject.title}" (${activeDetailProject.priceLabel}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>WhatsApp Handle</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header + Copy Shareable URL */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
            Projects Gallery
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
            Websites & Interactive Demonstrations.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Browse category demonstrations and built websites with transparent pricing. Live URLs are
            masked to protect client deployments—contact us directly to request a live walkthrough.
          </p>
        </div>

        <button
          type="button"
          onClick={() => copyShareUrl('gallery-root', '/gallery')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedSlug === 'gallery-root' ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Gallery URL Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Gallery URL</span>
            </>
          )}
        </button>
      </div>

      {/* Category Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
        >
          {CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            aria-label="Search projects"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-950 dark:text-white">
            No matching projects in this category
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Clear your search or switch to All categories to view all available websites and demos.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
            >
              <div>
                <div
                  onClick={() => onNavigate(`/gallery/${project.slug}`)}
                  className="aspect-4/3 overflow-hidden bg-slate-900 cursor-pointer"
                >
                  <ResilientImage
                    src={project.imagePath}
                    alt={project.title}
                    fallbackLabel={project.title}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {project.category} · {project.isDemo ? 'Demo' : 'Built Site'}
                    </span>
                    <span className="font-mono font-bold text-base text-slate-950 dark:text-white tabular-nums">
                      {project.priceLabel}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                    {project.title}
                  </h2>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {project.summary}
                  </p>

                  <div className="pt-2 flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{project.maskedUrl}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setModalProject(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Quick Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(`/gallery/${project.slug}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Project Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quick Preview Modal */}
      {modalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setModalProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="aspect-16/9 bg-slate-900 relative">
              <ResilientImage
                src={modalProject.imagePath}
                alt={modalProject.title}
                fallbackLabel={modalProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setModalProject(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 w-10 h-10 rounded-lg bg-slate-950/80 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                    {modalProject.category} · {modalProject.isDemo ? 'Demo' : 'Built Website'}
                  </p>
                  <h3
                    id="modal-project-title"
                    className="text-xl font-bold text-slate-950 dark:text-white mt-1"
                  >
                    {modalProject.title}
                  </h3>
                </div>
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                  {modalProject.priceLabel}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {modalProject.summary}
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <span className="font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate">
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{modalProject.maskedUrl}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400 shrink-0">
                  Contact to visit live site
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const slug = modalProject.slug;
                    setModalProject(null);
                    onNavigate(`/gallery/${slug}`);
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Open Dedicated URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const slug = modalProject.slug;
                    setModalProject(null);
                    onNavigate(`/contact?project=${encodeURIComponent(slug)}`);
                  }}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
                >
                  Request Live URL & Info
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
