import { useState } from 'react';
import { X } from 'lucide-react';
import type { StudioSettings } from '../types';

interface FooterProps {
  studioSettings: StudioSettings;
  onNavigate: (path: string) => void;
}

export function Footer({ studioSettings, onNavigate }: FooterProps) {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-6 space-y-2">
              <p className="text-base font-bold text-slate-950 dark:text-white">
                GLOBALWEB STUDIO
              </p>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Digital Experiences. Business Growth.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Professional Websites | Ecommerce Solutions | Digital Services
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md pt-1 leading-relaxed">
                Helping businesses establish their online presence and grow with confidence.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">Explore</p>
              <ul className="space-y-1.5">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/')}
                    className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
                  >
                    Projects Gallery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/agents')}
                    className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
                  >
                    AI Agents Console
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">Contact</p>
              <p>{studioSettings.email}</p>
              <p className="font-mono">{studioSettings.whatsapp}</p>
              <p>{studioSettings.location}</p>
              <p>{studioSettings.hours}</p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>© 2026 GlobalWeb Studio. All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
              >
                Terms and Conditions
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="hover:text-slate-950 dark:hover:text-white cursor-pointer"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setLegalDoc(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {legalDoc === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close legal dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
              {legalDoc === 'privacy' ? (
                <>
                  <p>
                    GlobalWeb Studio collects contact details (name, email, optional WhatsApp
                    number, and project requirements) strictly to respond to your enquiry and
                    deliver agreed website services.
                  </p>
                  <p>
                    Client project enquiries are protected with server-side validation, spam
                    filtering, and password-protected studio access, and are never sold or shared
                    with third-party marketers.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All website packages (Basic, Business, Premium, and Website Care) are scoped
                    and delivered according to written project quotations. Domain registration,
                    hosting, premium third-party tools, and payment gateways may carry separate
                    costs.
                  </p>
                  <p>
                    Publication and handover occur after client review, agreed revisions, and final
                    payment confirmation.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
