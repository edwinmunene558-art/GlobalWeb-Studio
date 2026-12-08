import { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { flushOfflineEnquiries, getOfflineEnquiries, useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-blue-700 dark:text-blue-400 hover:bg-white dark:hover:bg-slate-800 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition-colors cursor-pointer'
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install Offline App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer'
        }
      >
        <Smartphone className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
        <span>{isIOS ? 'Install on iOS' : 'Save Offline App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                {isIOS ? 'Install on iPhone / iPad' : 'Save GlobalWeb Studio Offline'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>Tap the Share icon in your Safari toolbar.</li>
                <li>Scroll down and tap &ldquo;Add to Home Screen&rdquo;.</li>
                <li>Open GlobalWeb Studio anytime — even without internet.</li>
              </ol>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Open your browser menu and select &ldquo;Install app&rdquo; or &ldquo;Add to Home
                screen&rdquo;. Our service worker caches pages, showcase images, and queued
                enquiries for offline access.
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const [syncedCount, setSyncedCount] = useState(0);
  const [queuedCount, setQueuedCount] = useState(() => getOfflineEnquiries().length);

  useEffect(() => {
    setQueuedCount(getOfflineEnquiries().length);
    if (isOnline) {
      void flushOfflineEnquiries().then((count) => {
        setQueuedCount(getOfflineEnquiries().length);
        if (count > 0) {
          setSyncedCount(count);
          setTimeout(() => setSyncedCount(0), 5000);
        }
      });
    }
  }, [isOnline]);

  if (isOnline && syncedCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 text-white px-3.5 py-2.5 text-xs shadow-lg flex items-center gap-2.5">
      <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
      {isOnline ? (
        <span>Back online — synced {syncedCount} queued enquiry automatically.</span>
      ) : (
        <span>
          Offline Mode Active — cached pages ready
          {queuedCount > 0 ? ` (${queuedCount} queued)` : ''}.
        </span>
      )}
    </div>
  );
}
