import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  Globe,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PRICING_PACKAGES } from '../data/studioData';
import { enqueueOfflineEnquiry } from '../hooks/usePWA';
import type { StudioSettings } from '../types';

interface ContactPageProps {
  studioSettings: StudioSettings;
  initialPackage?: string;
  initialProjectSlug?: string;
}

export function ContactPage({
  studioSettings,
  initialPackage = '',
  initialProjectSlug = '',
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [packageSelected, setPackageSelected] = useState(initialPackage);
  const [projectSlug, setProjectSlug] = useState(initialProjectSlug);
  const [message, setMessage] = useState(
    initialProjectSlug
      ? `Hello GlobalWeb Studio, I would like to request access and pricing details for project "${initialProjectSlug}".`
      : ''
  );
  const [honeypot, setHoneypot] = useState('');
  const formLoadedAt = useRef<number>(Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [queuedOffline, setQueuedOffline] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (initialPackage) setPackageSelected(initialPackage);
  }, [initialPackage]);

  useEffect(() => {
    if (initialProjectSlug) {
      setProjectSlug(initialProjectSlug);
      setMessage((prev) =>
        prev
          ? prev
          : `Hello GlobalWeb Studio, I would like to request access and pricing details for project "${initialProjectSlug}".`
      );
    }
  }, [initialProjectSlug]);

  const whatsappDigits = studioSettings.whatsapp.replace(/[^\d]/g, '');

  const handleCopyContactUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/contact`);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setQueuedOffline(false);

    if (name.trim().length < 1 || email.trim().length < 5 || message.trim().length < 5) {
      setErrorMsg('Please enter your name, a valid email address, and at least 5 characters about your project.');
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const offlineId = enqueueOfflineEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        businessType: businessType.trim(),
        packageSelected: packageSelected.trim(),
        projectSlug: projectSlug.trim(),
        message: message.trim(),
        formLoadedAt: formLoadedAt.current,
      });
      setQueuedOffline(true);
      setTicketId(offlineId);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          businessType: businessType.trim(),
          packageSelected: packageSelected.trim(),
          projectSlug: projectSlug.trim(),
          message: message.trim(),
          website_hp: honeypot,
          formLoadedAt: formLoadedAt.current,
        }),
      });

      const data = (await response.json()) as {
        status?: string;
        ticketId?: string;
        error?: string;
      };

      if (!response.ok) {
        setErrorMsg(data.error || 'Could not validate your enquiry. Please review the fields and try again.');
        return;
      }

      setTicketId(data.ticketId || 'GWS-NEW');
    } catch {
      const offlineId = enqueueOfflineEnquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        businessType: businessType.trim(),
        packageSelected: packageSelected.trim(),
        projectSlug: projectSlug.trim(),
        message: message.trim(),
        formLoadedAt: formLoadedAt.current,
      });
      setQueuedOffline(true);
      setTicketId(offlineId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
            Contact GlobalWeb Studio
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
            Let&apos;s Build Something Great Together.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Ready to take your business online? Tell us about your business website, online shop,
            restaurant site, or custom project and we will prepare your quotation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyContactUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copiedUrl ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Contact URL Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Contact Page URL</span>
            </>
          )}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Direct Studio Contact Channels */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
              Direct Studio Handles
            </h2>

            <div className="space-y-4 text-sm">
              <a
                href={`mailto:${studioSettings.email}`}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-600 transition-colors"
              >
                <Mail className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                  <p className="font-medium text-slate-950 dark:text-white break-all">
                    {studioSettings.email}
                  </p>
                </div>
              </a>

              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-600 transition-colors"
              >
                <MessageSquare className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">WhatsApp</p>
                  <p className="font-mono font-medium text-slate-950 dark:text-white">
                    {studioSettings.whatsapp}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3 px-1">
                <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Location</p>
                  <p className="text-slate-800 dark:text-slate-200">{studioSettings.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 px-1">
                <Clock className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Business Hours</p>
                  <p className="text-slate-800 dark:text-slate-200">{studioSettings.hours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 text-slate-200 border border-slate-800 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Protected Anti-Spam Intake</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Submissions pass server-side rate limiting, HTML sanitization, link-count filtering,
              and duplicate detection before entering our project queue — no account or sign-in
              required.
            </p>
          </div>
        </aside>

        {/* Custom Anti-Spam Contact Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          {ticketId ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
                {queuedOffline ? 'Enquiry Saved Offline' : 'Enquiry Received'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                {queuedOffline ? (
                  <>
                    Thank you, {name}. Reference{' '}
                    <span className="font-mono font-semibold text-slate-950 dark:text-white">
                      {ticketId}
                    </span>{' '}
                    is saved safely on your device and will be sent automatically as soon as your
                    connection returns.
                  </>
                ) : (
                  <>
                    Thank you, {name}. Reference{' '}
                    <span className="font-mono font-semibold text-slate-950 dark:text-white">
                      {ticketId}
                    </span>{' '}
                    has been logged for our team. We will reply via email or WhatsApp.
                  </>
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTicketId('');
                    setMessage('');
                    formLoadedAt.current = Date.now();
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Send Another Enquiry
                </button>
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Hello GlobalWeb Studio, I just submitted enquiry ${ticketId}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
                >
                  Continue on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Hidden honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_hp">Leave blank</label>
                <input
                  id="website_hp"
                  name="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    WhatsApp / Phone (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-business"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Business Type
                  </label>
                  <input
                    id="contact-business"
                    type="text"
                    maxLength={80}
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    placeholder="Restaurant, Hotel, Retail Shop, Agency..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-package"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Preferred Package
                  </label>
                  <select
                    id="contact-package"
                    value={packageSelected}
                    onChange={(e) => setPackageSelected(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">Discuss best option</option>
                    {PRICING_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={`${pkg.name} (${pkg.price})`}>
                        {pkg.name} — {pkg.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-project"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Gallery Reference (Optional)
                  </label>
                  <input
                    id="contact-project"
                    type="text"
                    maxLength={80}
                    value={projectSlug}
                    onChange={(e) => setProjectSlug(e.target.value)}
                    placeholder="e.g. hotel-website-demo"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Project Details *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your business, pages needed, goals, or the gallery website you would like to visit..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 text-right font-mono">
                  {message.length} / 2000
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Validating & Sending...' : 'Send Enquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
