import { useState } from 'react';
import {
  Check,
  Copy,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { AppRoute, StudioSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsSubBarProps {
  route: AppRoute;
  darkMode: boolean;
  studioSettings: StudioSettings;
  onToggleDarkMode: () => void;
  onNavigate: (path: string) => void;
}

export function SettingsSubBar({
  route,
  darkMode,
  studioSettings,
  onToggleDarkMode,
  onNavigate,
}: SettingsSubBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const pageLabel =
    route.page === 'home'
      ? 'Studio Overview'
      : route.page === 'gallery'
      ? route.slug
        ? `Projects Gallery / ${route.slug}`
        : 'Projects Gallery'
      : route.page === 'contact'
      ? 'Contact & Quote'
      : route.page === 'agents'
      ? 'AI Agents Workspace'
      : 'Admin Dashboard';

  const copyLink = async (key: string, path: string) => {
    const fullUrl = `${origin}${path}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const shareableRoutes = [
    { key: 'home', label: 'Studio Homepage', path: '/' },
    { key: 'gallery', label: 'Projects Gallery', path: '/gallery' },
    { key: 'contact', label: 'Custom Contact Form', path: '/contact' },
    { key: 'agents', label: 'AI Agents & Cyber Aretha', path: '/agents' },
    { key: 'admin', label: 'Admin Dashboard', path: '/admin' },
  ];

  const whatsappDigits = studioSettings.whatsapp.replace(/[^\d]/g, '');

  return (
    <>
      {/* Sub-header toolbar with 3-line Settings trigger above the workspace */}
      <div className="bg-slate-100/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open all settings menu"
            >
              <Menu className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">/</span>
            <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
              {pageLabel}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                copyLink(
                  'current',
                  typeof window !== 'undefined' ? window.location.pathname : '/'
                )
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === 'current' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Page URL</span>
                </>
              )}
            </button>

            <PWAInstallButton compact />

            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Slide-over 3-line All Settings Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-sm bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 h-full overflow-y-auto p-6 flex flex-col justify-between gap-8">
            <div className="space-y-7">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Workspace Settings
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Theme, direct URLs & admin console
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close settings menu"
                  className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Appearance */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  Display Theme
                </h3>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {darkMode ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-600" />}
                    <span>{darkMode ? 'Dark Studio Mode' : 'Light Studio Mode'}</span>
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Switch</span>
                </button>
              </div>

              {/* Direct Shareable URLs */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  Direct Shareable URLs
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {shareableRoutes.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-white dark:bg-slate-950"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          onNavigate(item.path);
                        }}
                        className="text-left min-w-0 flex-1 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                          {item.path}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => copyLink(item.key, item.path)}
                        aria-label={`Copy ${item.label} link`}
                        className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {copiedKey === item.key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Offline App & Admin Entry */}
              <div className="space-y-2.5">
                <PWAInstallButton />
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onNavigate('/admin');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-xl transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Open Admin Dashboard</span>
                </button>
              </div>
            </div>

            {/* Direct Contact Handles */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <a
                href={`mailto:${studioSettings.email}`}
                className="flex items-center gap-2 hover:text-slate-950 dark:hover:text-white"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{studioSettings.email}</span>
              </a>
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-slate-950 dark:hover:text-white"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp {studioSettings.whatsapp}</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
