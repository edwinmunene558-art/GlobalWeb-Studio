import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AgentsConsole } from './components/AgentsConsole';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProjectsGallery } from './components/ProjectsGallery';
import { SettingsSubBar } from './components/SettingsSubBar';
import { DEMO_PROJECTS, STUDIO_DEFAULTS } from './data/studioData';
import type { AppRoute, ProjectItem, ReviewItem, StudioSettings } from './types';

const PUBLIC_CACHE_KEY = 'gws-studio-public-cache';

function readCachedStudio(): {
  settings: StudioSettings;
  projects: ProjectItem[];
  reviews: ReviewItem[];
} {
  if (typeof window === 'undefined') {
    return { settings: STUDIO_DEFAULTS, projects: DEMO_PROJECTS, reviews: [] };
  }
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return { settings: STUDIO_DEFAULTS, projects: DEMO_PROJECTS, reviews: [] };
    const parsed = JSON.parse(raw) as {
      settings?: Partial<StudioSettings>;
      projects?: ProjectItem[];
      reviews?: ReviewItem[];
    };
    const settings: StudioSettings = {
      businessName: parsed.settings?.businessName || STUDIO_DEFAULTS.businessName,
      email: parsed.settings?.email || STUDIO_DEFAULTS.email,
      whatsapp: parsed.settings?.whatsapp || STUDIO_DEFAULTS.whatsapp,
      location: parsed.settings?.location || STUDIO_DEFAULTS.location,
      hours: parsed.settings?.hours || STUDIO_DEFAULTS.hours,
      heroBannerUrl: parsed.settings?.heroBannerUrl,
      heroTitle: parsed.settings?.heroTitle,
      heroSubtitle: parsed.settings?.heroSubtitle,
    };
    const customProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
    const projects = [
      ...customProjects,
      ...DEMO_PROJECTS.filter((demo) => !customProjects.some((c) => c.slug === demo.slug)),
    ];
    const reviews = Array.isArray(parsed.reviews) ? parsed.reviews : [];
    return { settings, projects, reviews };
  } catch {
    return { settings: STUDIO_DEFAULTS, projects: DEMO_PROJECTS, reviews: [] };
  }
}

function parseRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (pathname === '/gallery') {
    return { page: 'gallery' };
  }
  if (pathname.startsWith('/gallery/')) {
    const slug = decodeURIComponent(pathname.slice('/gallery/'.length));
    return { page: 'gallery', slug };
  }
  if (pathname === '/contact') {
    return {
      page: 'contact',
      packageName: params.get('package') || undefined,
      projectSlug: params.get('project') || undefined,
    };
  }
  if (pathname === '/agents') {
    return { page: 'agents' };
  }
  if (pathname === '/admin') {
    return { page: 'admin' };
  }
  return { page: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const initialCache = readCachedStudio();

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('gws-theme') === 'dark';
  });

  const [studioSettings, setStudioSettings] = useState<StudioSettings>(initialCache.settings);
  const [projects, setProjects] = useState<ProjectItem[]>(initialCache.projects);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialCache.reviews);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('gws-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('gws-theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const onPop = () => {
      setRoute(parseRouteFromLocation());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const loadPublicStudioData = useCallback(async () => {
    try {
      const response = await fetch('/api/studio/public');
      if (!response.ok) return;
      const data = (await response.json()) as {
        settings?: Partial<StudioSettings>;
        projects?: ProjectItem[];
        reviews?: ReviewItem[];
      };
      const nextSettings: StudioSettings = data.settings
        ? {
            businessName: data.settings.businessName || STUDIO_DEFAULTS.businessName,
            email: data.settings.email || STUDIO_DEFAULTS.email,
            whatsapp: data.settings.whatsapp || STUDIO_DEFAULTS.whatsapp,
            location: data.settings.location || STUDIO_DEFAULTS.location,
            hours: data.settings.hours || STUDIO_DEFAULTS.hours,
            heroBannerUrl: data.settings.heroBannerUrl,
            heroTitle: data.settings.heroTitle,
            heroSubtitle: data.settings.heroSubtitle,
          }
        : STUDIO_DEFAULTS;

      const customProjects = Array.isArray(data.projects) ? data.projects : [];
      const mergedProjects = [
        ...customProjects,
        ...DEMO_PROJECTS.filter((demo) => !customProjects.some((c) => c.slug === demo.slug)),
      ];
      const nextReviews = Array.isArray(data.reviews) ? data.reviews : [];

      setStudioSettings(nextSettings);
      setProjects(mergedProjects);
      setReviews(nextReviews);

      try {
        localStorage.setItem(
          PUBLIC_CACHE_KEY,
          JSON.stringify({ settings: nextSettings, projects: customProjects, reviews: nextReviews })
        );
      } catch {
        // Ignore storage quota errors
      }
    } catch {
      // Preserve offline cached studio settings, projects, and reviews
    }
  }, []);

  useEffect(() => {
    void loadPublicStudioData();
    const handleOnline = () => void loadPublicStudioData();
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [loadPublicStudioData]);

  const navigate = useCallback((path: string) => {
    if (typeof window === 'undefined') return;
    window.history.pushState({}, '', path);
    setRoute(parseRouteFromLocation());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar route={route} onNavigate={navigate} />

      <SettingsSubBar
        route={route}
        darkMode={darkMode}
        studioSettings={studioSettings}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {route.page === 'home' ? (
          <LandingPage
            projects={projects}
            reviews={reviews}
            studioSettings={studioSettings}
            onNavigate={navigate}
          />
        ) : route.page === 'gallery' ? (
          <ProjectsGallery
            projects={projects}
            selectedSlug={route.slug}
            studioSettings={studioSettings}
            onNavigate={navigate}
          />
        ) : route.page === 'contact' ? (
          <ContactPage
            studioSettings={studioSettings}
            initialPackage={route.packageName}
            initialProjectSlug={route.projectSlug}
          />
        ) : route.page === 'agents' ? (
          <AgentsConsole />
        ) : (
          <AdminDashboard
            studioSettings={studioSettings}
            projects={projects}
            onProjectsChanged={() => void loadPublicStudioData()}
            onSettingsChanged={(next) => setStudioSettings(next)}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer studioSettings={studioSettings} onNavigate={navigate} />
      <OfflineIndicator />
    </div>
  );
}
