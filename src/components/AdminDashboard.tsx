import { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AgentLogItem,
  EnquiryItem,
  EnquiryStatus,
  ProjectCategory,
  ProjectItem,
  ReviewItem,
  StudioSettings,
} from '../types';

interface AdminDashboardProps {
  studioSettings: StudioSettings;
  projects: ProjectItem[];
  onProjectsChanged: () => void;
  onSettingsChanged: (next: StudioSettings) => void;
  onNavigate: (path: string) => void;
}

type AdminTab = 'overview' | 'enquiries' | 'websites' | 'reviews' | 'agents';

export function AdminDashboard({
  studioSettings,
  projects,
  onProjectsChanged,
  onSettingsChanged,
  onNavigate,
}: AdminDashboardProps) {
  const [passcodeConfigured, setPasscodeConfigured] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [sessionToken, setSessionToken] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [gateLoading, setGateLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [adminProjects, setAdminProjects] = useState<ProjectItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | EnquiryStatus>('all');
  const [agentLogs, setAgentLogs] = useState<AgentLogItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [novaDrafts, setNovaDrafts] = useState<Record<string, string>>({});
  const [draftingId, setDraftingId] = useState<string | null>(null);
  const [copiedDraftId, setCopiedDraftId] = useState<string | null>(null);

  // Genuine Reviews Manager state
  const [revClientName, setRevClientName] = useState('');
  const [revBusinessName, setRevBusinessName] = useState('');
  const [revProjectType, setRevProjectType] = useState('Business Website');
  const [revRating, setRevRating] = useState(5);
  const [revQuote, setRevQuote] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [reviewFormMsg, setReviewFormMsg] = useState('');

  // Built Websites Manager state
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Business');
  const [priceLabel, setPriceLabel] = useState('$120');
  const [summary, setSummary] = useState('');
  const [maskedUrl, setMaskedUrl] = useState('');
  const [realUrl, setRealUrl] = useState('');
  const [featuresText, setFeaturesText] = useState(
    'Mobile-friendly responsive layout\nEnquiry and contact form\nBasic SEO setup'
  );
  const [savingSite, setSavingSite] = useState(false);
  const [siteFormMsg, setSiteFormMsg] = useState('');
  const [revealedUrls, setRevealedUrls] = useState<Record<string, string>>({});

  // Studio Settings editor
  const [editEmail, setEditEmail] = useState(studioSettings.email);
  const [editWhatsapp, setEditWhatsapp] = useState(studioSettings.whatsapp);
  const [editHours, setEditHours] = useState(studioSettings.hours);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  // Custom Opening Website Banner editor
  const [editHeroBannerUrl, setEditHeroBannerUrl] = useState(studioSettings.heroBannerUrl || '');
  const [editHeroTitle, setEditHeroTitle] = useState(studioSettings.heroTitle || '');
  const [editHeroSubtitle, setEditHeroSubtitle] = useState(studioSettings.heroSubtitle || '');
  const [savingBanner, setSavingBanner] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');

  useEffect(() => {
    setEditEmail(studioSettings.email);
    setEditWhatsapp(studioSettings.whatsapp);
    setEditHours(studioSettings.hours);
    setEditHeroBannerUrl(studioSettings.heroBannerUrl || '');
    setEditHeroTitle(studioSettings.heroTitle || '');
    setEditHeroSubtitle(studioSettings.heroSubtitle || '');
  }, [studioSettings]);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/admin/status', {
          headers: sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {},
        });
        const data = (await res.json()) as { configured: boolean; unlocked: boolean };
        setPasscodeConfigured(data.configured);
        setUnlocked(Boolean(data.unlocked));
      } catch {
        setPasscodeConfigured(true);
      }
    };
    void checkStatus();
  }, [sessionToken]);

  const loadAdminRecords = useCallback(async () => {
    if (!unlocked || !sessionToken) return;
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin/data', {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (res.status === 401) {
        setUnlocked(false);
        setSessionToken('');
        return;
      }
      const data = (await res.json()) as {
        enquiries?: EnquiryItem[];
        projects?: ProjectItem[];
        agentLogs?: AgentLogItem[];
        reviews?: ReviewItem[];
        settings?: StudioSettings;
        error?: string;
      };
      if (!res.ok) {
        setDataError(data.error || 'Could not load admin dashboard records.');
        return;
      }
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      setAdminProjects(Array.isArray(data.projects) ? data.projects : []);
      setAgentLogs(Array.isArray(data.agentLogs) ? data.agentLogs : []);
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      if (data.settings) {
        onSettingsChanged(data.settings);
      }
    } catch {
      setDataError('Network error loading dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [unlocked, sessionToken, onSettingsChanged]);

  useEffect(() => {
    if (unlocked && sessionToken) {
      void loadAdminRecords();
    }
  }, [unlocked, sessionToken, loadAdminRecords]);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    setGateLoading(true);
    try {
      const endpoint = passcodeConfigured ? '/api/admin/unlock' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passcode: passcodeInput,
        }),
      });
      const data = (await res.json()) as {
        unlocked?: boolean;
        token?: string;
        error?: string;
        needsSetup?: boolean;
      };
      if (!res.ok || !data.token) {
        if (data.needsSetup) setPasscodeConfigured(false);
        setGateError(data.error || 'Could not unlock Admin Dashboard.');
        return;
      }
      setPasscodeConfigured(true);
      setSessionToken(data.token);
      setUnlocked(true);
      setPasscodeInput('');
    } catch {
      setGateError('Network error verifying password. Try again.');
    } finally {
      setGateLoading(false);
    }
  };

  const handleLock = async () => {
    if (sessionToken) {
      await fetch('/api/admin/lock', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sessionToken}` },
      }).catch(() => {});
    }
    setSessionToken('');
    setUnlocked(false);
    setRevealedUrls({});
  };

  const handleEnquiryStatus = async (enquiryId: string, status: EnquiryStatus) => {
    if (!sessionToken) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(enquiryId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setEnquiries((prev) => prev.map((e) => (e.id === enquiryId ? { ...e, status } : e)));
      }
    } catch {
      // Ignore transient network failures
    }
  };

  const handleNovaDraft = async (enq: EnquiryItem) => {
    setDraftingId(enq.id);
    try {
      const res = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'nova',
          prompt: `Draft a clear, professional client reply email for ${enq.name} (${enq.businessType || 'business'}) interested in ${enq.packageSelected || 'a website'}. Their enquiry: "${enq.message}". Keep it concise and ready to send.`,
        }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (res.ok && data.reply) {
        setNovaDrafts((prev) => ({ ...prev, [enq.id]: data.reply! }));
      }
    } finally {
      setDraftingId(null);
    }
  };

  const handleCopyDraft = async (enquiryId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDraftId(enquiryId);
      setTimeout(() => setCopiedDraftId(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSaveStudioSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setSettingsSavedMsg('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          email: editEmail.trim(),
          whatsapp: editWhatsapp.trim(),
          hours: editHours.trim(),
        }),
      });
      const data = (await res.json()) as { settings?: StudioSettings; error?: string };
      if (!res.ok || !data.settings) {
        setSettingsSavedMsg(data.error || 'Could not update studio settings.');
        return;
      }
      onSettingsChanged(data.settings);
      setSettingsSavedMsg('Studio contact settings updated.');
    } catch {
      setSettingsSavedMsg('Network error saving studio settings.');
    }
  };

  const handleBannerFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
        setEditHeroBannerUrl(dataUrl);
        setBannerMsg('Image loaded — click "Save Opening Banner" to publish it live.');
      };
      img.onerror = () => {
        setBannerMsg('Could not read selected image file. Try PNG or JPG.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBanner = async (e: React.FormEvent, clearBanner = false) => {
    e.preventDefault();
    if (!sessionToken) return;
    setBannerMsg('');
    setSavingBanner(true);
    try {
      const res = await fetch('/api/admin/banner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          heroBannerUrl: clearBanner ? '' : editHeroBannerUrl.trim(),
          heroTitle: clearBanner ? '' : editHeroTitle.trim(),
          heroSubtitle: clearBanner ? '' : editHeroSubtitle.trim(),
        }),
      });
      const data = (await res.json()) as { settings?: StudioSettings; error?: string };
      if (!res.ok || !data.settings) {
        setBannerMsg(data.error || 'Could not update opening banner.');
        return;
      }
      if (clearBanner) {
        setEditHeroBannerUrl('');
        setEditHeroTitle('');
        setEditHeroSubtitle('');
      }
      onSettingsChanged(data.settings);
      onProjectsChanged();
      setBannerMsg(
        clearBanner
          ? 'Restored default GlobalWeb Studio opening banner.'
          : 'Your custom opening banner is now live on the homepage.'
      );
    } catch {
      setBannerMsg('Network error saving opening banner.');
    } finally {
      setSavingBanner(false);
    }
  };

  const handleAddWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setSiteFormMsg('');

    const normalizedSlug = (slug || title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);

    if (
      normalizedSlug.length < 2 ||
      title.trim().length < 2 ||
      summary.trim().length < 10 ||
      realUrl.trim().length < 8
    ) {
      setSiteFormMsg('Fill in title, slug, summary (min 10 chars), price, and private live URL.');
      return;
    }

    const features = featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (features.length === 0) {
      features.push('Professional responsive design');
    }

    const displayMasked =
      maskedUrl.trim() || `gws-${normalizedSlug.slice(0, 16)}.studio/••••`;

    setSavingSite(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          slug: normalizedSlug,
          category,
          priceLabel: priceLabel.trim(),
          summary: summary.trim(),
          maskedUrl: displayMasked,
          realUrl: realUrl.trim(),
          features,
        }),
      });
      const data = (await res.json()) as { project?: ProjectItem; error?: string };
      if (!res.ok) {
        setSiteFormMsg(data.error || 'Could not publish website.');
        return;
      }

      const publishedTitle = title.trim();
      setTitle('');
      setSlug('');
      setSummary('');
      setMaskedUrl('');
      setRealUrl('');
      setSiteFormMsg(`Published "${publishedTitle}" to Projects Gallery with masked public URL.`);
      onProjectsChanged();
      void loadAdminRecords();
    } catch {
      setSiteFormMsg('Network error publishing website.');
    } finally {
      setSavingSite(false);
    }
  };

  const toggleRevealPrivateUrl = (project: ProjectItem) => {
    if (revealedUrls[project.id]) {
      setRevealedUrls((prev) => {
        const copy = { ...prev };
        delete copy[project.id];
        return copy;
      });
      return;
    }
    const privateRecord = adminProjects.find((item) => item.slug === project.slug);
    setRevealedUrls((prev) => ({
      ...prev,
      [project.id]: privateRecord?.realUrl || 'Demo showcase (no private URL)',
    }));
  };

  const handleDeleteProject = async (projectSlug: string) => {
    if (!sessionToken) return;
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(projectSlug)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (res.ok) {
        onProjectsChanged();
        void loadAdminRecords();
      }
    } catch {
      // Ignore transient deletion failure
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;
    setReviewFormMsg('');
    if (revClientName.trim().length < 2 || revBusinessName.trim().length < 2 || revQuote.trim().length < 10) {
      setReviewFormMsg('Enter client name, business name, and genuine feedback (min 10 characters).');
      return;
    }
    setSavingReview(true);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          clientName: revClientName.trim(),
          businessName: revBusinessName.trim(),
          projectType: revProjectType.trim(),
          rating: revRating,
          quote: revQuote.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setReviewFormMsg(data.error || 'Could not save review.');
        return;
      }
      setRevClientName('');
      setRevBusinessName('');
      setRevQuote('');
      setRevRating(5);
      setReviewFormMsg('Genuine review published to the homepage.');
      onProjectsChanged();
      void loadAdminRecords();
    } catch {
      setReviewFormMsg('Network error saving review.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!sessionToken) return;
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (res.ok) {
        onProjectsChanged();
        void loadAdminRecords();
      }
    } catch {
      // Ignore transient deletion failure
    }
  };

  // Password Gate (No Gmail or Google Sign-In required)
  if (!unlocked) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-5">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
              GlobalWeb Studio Administration
            </p>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              {passcodeConfigured === false
                ? 'Set Your Admin Password'
                : 'Enter Admin Password'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {passcodeConfigured === false
                ? 'Configure your private dashboard password once (for persistence across restarts, also save it as ADMIN_PASSCODE in Settings -> Secrets).'
                : 'Enter your private studio admin password to unlock client enquiries, built website URLs, and studio settings.'}
            </p>
          </div>

          <form onSubmit={handlePasscodeSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Admin Password
              </label>
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {gateError && (
              <p className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg p-3">
                {gateError}
              </p>
            )}

            <button
              type="submit"
              disabled={gateLoading || passcodeConfigured === null}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {gateLoading
                ? 'Verifying...'
                : passcodeConfigured === false
                ? 'Save Password & Unlock'
                : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const combinedProjects: ProjectItem[] = [
    ...adminProjects,
    ...projects.filter((p) => !adminProjects.some((ap) => ap.slug === p.slug)),
  ];

  const filteredEnquiries =
    enquiryFilter === 'all'
      ? enquiries
      : enquiries.filter((e) => e.status === enquiryFilter);

  const builtCount = combinedProjects.filter((p) => !p.isDemo).length;
  const newEnquiryCount = enquiries.filter((e) => e.status === 'new').length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
            Admin Console · Password Authenticated
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-1">
            GlobalWeb Studio Command Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadAdminRecords()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Admin</span>
          </button>
        </div>
      </div>

      {dataError && (
        <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {dataError}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'enquiries', label: `Client Enquiries (${enquiries.length})` },
            { id: 'websites', label: `Built Websites (${combinedProjects.length})` },
            { id: 'reviews', label: `Customer Reviews (${reviews.length})` },
            { id: 'agents', label: `AI Operations (${agentLogs.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">New Enquiries</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
                {newEnquiryCount}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Enquiries</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
                {enquiries.length}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">Built Sites Added</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
                {builtCount}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500 dark:text-slate-400">AI Audit Runs</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
                {agentLogs.length}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleSaveStudioSettings}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                Public Contact Handles
              </h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Business Email
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={editWhatsapp}
                  onChange={(e) => setEditWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Business Hours
                </label>
                <input
                  type="text"
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              {settingsSavedMsg && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">{settingsSavedMsg}</p>
              )}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Save Public Settings
              </button>
            </form>

            <div className="bg-slate-950 text-slate-100 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <h2 className="text-base font-semibold text-white">Active Security Controls</h2>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li>• Helmet CSP (object-src &apos;none&apos;), HSTS (1 year), X-Powered-By disabled</li>
                <li>• Contact form rate limit: 5 requests / 15 min per IP, 10KB JSON limit</li>
                <li>• Private built-site URLs stripped from public endpoints and gated behind admin password</li>
                <li>• Hidden server password hashed with scrypt &amp; timingSafeEqual verification</li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('/agents')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                <span>Open Cyber Aretha &amp; AI Agents</span>
              </button>
            </div>
          </div>

          {/* Custom Opening Website Banner Uploader */}
          <form
            onSubmit={(e) => void handleSaveBanner(e, false)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                  Opening Website Banner (Use Your Own)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Upload your own banner photo or paste an image URL to display at the top of your homepage.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 w-fit">
                <Upload className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                <span>Upload Banner Photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleBannerFilePick}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Banner Image URL (or uploaded automatically above)
                  </label>
                  <input
                    type="text"
                    value={editHeroBannerUrl.startsWith('data:image/') ? '[Uploaded custom banner image ready]' : editHeroBannerUrl}
                    onChange={(e) => setEditHeroBannerUrl(e.target.value)}
                    placeholder="https://your-domain.com/banner.jpg"
                    className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Custom Opening Headline (Optional)
                  </label>
                  <input
                    type="text"
                    value={editHeroTitle}
                    onChange={(e) => setEditHeroTitle(e.target.value)}
                    placeholder="Your Business Deserves a Powerful Online Presence."
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Custom Opening Subtext (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={editHeroSubtitle}
                    onChange={(e) => setEditHeroSubtitle(e.target.value)}
                    placeholder="Optional short opening description..."
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-2">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Live Banner Preview
                </p>
                <div className="aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 flex items-center justify-center">
                  {editHeroBannerUrl ? (
                    <img
                      src={editHeroBannerUrl}
                      alt="Custom opening banner preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-slate-400 px-4 text-center">
                      Default GlobalWeb Studio showcase active. Upload or paste an image to use yours.
                    </span>
                  )}
                </div>
              </div>
            </div>

            {bannerMsg && (
              <p className="text-xs text-blue-700 dark:text-blue-400">{bannerMsg}</p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={savingBanner}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {savingBanner ? 'Saving Banner...' : 'Save Opening Banner'}
              </button>
              {editHeroBannerUrl && (
                <button
                  type="button"
                  disabled={savingBanner}
                  onClick={(e) => void handleSaveBanner(e, true)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Use Default Showcase
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Client Enquiries */}
      {activeTab === 'enquiries' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(['all', 'new', 'reviewed', 'quoted', 'archived'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setEnquiryFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer capitalize ${
                  enquiryFilter === status
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredEnquiries.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No enquiries match this status filter yet.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredEnquiries.map((enq) => (
                <div
                  key={enq.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                          {enq.name}
                        </h3>
                        {enq.ticketId && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {enq.ticketId}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {enq.email}
                        {enq.phone ? ` · ${enq.phone}` : ''}
                        {enq.businessType ? ` · ${enq.businessType}` : ''}
                        {enq.packageSelected ? ` · ${enq.packageSelected}` : ''}
                      </p>
                    </div>
                    <select
                      aria-label={`Status for ${enq.name}`}
                      value={enq.status}
                      onChange={(e) =>
                        void handleEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                      }
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="quoted">Quoted</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {enq.message}
                  </p>

                  {novaDrafts[enq.id] && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                          Nova Reply Draft
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyDraft(enq.id, novaDrafts[enq.id])}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                        >
                          {copiedDraftId === enq.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Draft</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {novaDrafts[enq.id]}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={`mailto:${enq.email}?subject=${encodeURIComponent(
                        `GlobalWeb Studio — Your Website Enquiry${enq.packageSelected ? ` (${enq.packageSelected})` : ''}`
                      )}&body=${encodeURIComponent(novaDrafts[enq.id] || '')}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Reply via Email</span>
                    </a>

                    {enq.phone && (
                      <a
                        href={`https://wa.me/${enq.phone.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={draftingId === enq.id}
                      onClick={() => void handleNovaDraft(enq)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Bot className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>
                        {draftingId === enq.id ? 'Drafting...' : 'Draft Quote with Nova'}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Built Websites Manager */}
      {activeTab === 'websites' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAddWebsite}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                Add Built Website
              </h2>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Website Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Nairobi Grill House"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="nairobi-grill"
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Price *
                </label>
                <input
                  type="text"
                  required
                  value={priceLabel}
                  onChange={(e) => setPriceLabel(e.target.value)}
                  placeholder="$120"
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="Restaurant">Restaurant</option>
                <option value="Hotel">Hotel</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Business">Business</option>
                <option value="Cyberpunk & AI">Cyberpunk &amp; AI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Public Masked URL
              </label>
              <input
                type="text"
                value={maskedUrl}
                onChange={(e) => setMaskedUrl(e.target.value)}
                placeholder="gws-nairobi-grill.studio/••••"
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Private Real Live URL (Admin Only) *
              </label>
              <input
                type="url"
                required
                value={realUrl}
                onChange={(e) => setRealUrl(e.target.value)}
                placeholder="https://example-client-site.com"
                className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Summary *
              </label>
              <textarea
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe what this website includes for clients..."
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Key Features (one per line)
              </label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            {siteFormMsg && (
              <p className="text-xs text-blue-700 dark:text-blue-400">{siteFormMsg}</p>
            )}

            <button
              type="submit"
              disabled={savingSite}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {savingSite ? 'Publishing...' : 'Publish to Gallery'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {combinedProjects.map((p) => (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {p.category} · {p.isDemo ? 'Demo' : 'Built Site'}
                    </span>
                    <span className="font-mono font-bold text-slate-950 dark:text-white">
                      {p.priceLabel}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white truncate">
                    {p.title}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                    Public Masked: {p.maskedUrl}
                  </p>
                  {revealedUrls[p.id] && (
                    <p className="text-xs font-mono text-blue-700 dark:text-blue-400 break-all pt-1">
                      Private URL: {revealedUrls[p.id]}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!p.isDemo && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleRevealPrivateUrl(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {revealedUrls[p.id] ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Hide URL</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Real URL</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProject(p.slug)}
                        aria-label={`Delete ${p.title}`}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate(`/gallery/${p.slug}`)}
                    className="px-3 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-lg cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Genuine Customer Reviews Manager */}
      {activeTab === 'reviews' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAddReview}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                Add Genuine Client Review
              </h2>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={revClientName}
                onChange={(e) => setRevClientName(e.target.value)}
                placeholder="e.g. Daniel Mwangi"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Business Name *
              </label>
              <input
                type="text"
                required
                value={revBusinessName}
                onChange={(e) => setRevBusinessName(e.target.value)}
                placeholder="e.g. Savannah Bistro"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Website Package
                </label>
                <input
                  type="text"
                  value={revProjectType}
                  onChange={(e) => setRevProjectType(e.target.value)}
                  placeholder="Business Website"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Rating
                </label>
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Genuine Review Quote *
              </label>
              <textarea
                rows={4}
                required
                value={revQuote}
                onChange={(e) => setRevQuote(e.target.value)}
                placeholder="Paste the exact feedback shared by the client..."
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>

            {reviewFormMsg && (
              <p className="text-xs text-blue-700 dark:text-blue-400">{reviewFormMsg}</p>
            )}

            <button
              type="submit"
              disabled={savingReview}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {savingReview ? 'Publishing...' : 'Publish Review'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No customer reviews added yet. Add genuine feedback on the left as you receive it.
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                    <p className="text-xs font-medium text-slate-900 dark:text-white">
                      {rev.clientName} · <span className="text-slate-500 dark:text-slate-400">{rev.businessName}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReview(rev.id)}
                    aria-label={`Delete review from ${rev.clientName}`}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 5: AI Operations Logs */}
      {activeTab === 'agents' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              Recent Cyber Aretha &amp; Studio Agent Executions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/agents')}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
            >
              Launch Live Agent Console
            </button>
          </div>

          {agentLogs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No AI agent logs stored yet. Run a scan or prompt inside the AI Agents workspace.
            </div>
          ) : (
            <div className="space-y-3">
              {agentLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-blue-700 dark:text-blue-400 capitalize">
                      {log.agentId} · {log.status}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {log.modelUsed}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-900 dark:text-white">{log.prompt}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap line-clamp-4">
                    {log.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
