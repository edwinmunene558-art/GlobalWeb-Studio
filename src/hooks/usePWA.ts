import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface QueuedOfflineEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessType: string;
  packageSelected: string;
  projectSlug: string;
  message: string;
  formLoadedAt: number;
  queuedAt: string;
}

const OFFLINE_QUEUE_KEY = 'gws-offline-enquiries';

export function getOfflineEnquiries(): QueuedOfflineEnquiry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineEnquiry(item: Omit<QueuedOfflineEnquiry, 'id' | 'queuedAt'>): string {
  const ticketId = `GWS-OFFLINE-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const current = getOfflineEnquiries();
  const next: QueuedOfflineEnquiry[] = [
    ...current.slice(-19),
    {
      ...item,
      id: ticketId,
      queuedAt: new Date().toISOString(),
    },
  ];
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return ticketId;
}

export async function flushOfflineEnquiries(): Promise<number> {
  if (typeof window === 'undefined' || !navigator.onLine) return 0;
  const queued = getOfflineEnquiries();
  if (queued.length === 0) return 0;

  let sentCount = 0;
  const remaining: QueuedOfflineEnquiry[] = [];

  for (const item of queued) {
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: item.name,
          email: item.email,
          phone: item.phone,
          businessType: item.businessType,
          packageSelected: item.packageSelected,
          projectSlug: item.projectSlug,
          message: item.message,
          website_hp: '',
          formLoadedAt: item.formLoadedAt,
        }),
      });
      if (res.ok || res.status === 400 || res.status === 429) {
        if (res.ok) sentCount += 1;
      } else {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));
  } catch {
    // Ignore storage errors
  }

  return sentCount;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
