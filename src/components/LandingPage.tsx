import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Globe,
  Mail,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  ARETHA_PORTRAIT,
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  PRICING_PACKAGES,
  SERVICES_LIST,
  WHY_CHOOSE_ITEMS,
} from '../data/studioData';
import type { ProjectItem, ReviewItem, StudioSettings } from '../types';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  projects: ProjectItem[];
  reviews: ReviewItem[];
  studioSettings: StudioSettings;
  onNavigate: (path: string) => void;
}

export function LandingPage({
  projects,
  reviews,
  studioSettings,
  onNavigate,
}: LandingPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [quickPackage, setQuickPackage] = useState('Business Website');
  const featuredProjects = projects.slice(0, 4);
  const whatsappDigits = studioSettings.whatsapp.replace(/[^\d]/g, '');

  return (
    <div className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* 1. Hero Proposition */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                GlobalWeb Studio · Digital Experiences. Business Growth.
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-slate-950 dark:text-white">
                {studioSettings.heroTitle || 'Your Business Deserves a Powerful Online Presence.'}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {studioSettings.heroSubtitle ||
                  'We help businesses around the world establish a strong digital presence through professional website design, ecommerce solutions and digital services. Whether you own a restaurant, hotel, retail shop or growing company, we create digital experiences that help your business stand out, connect with customers and grow.'}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
                Our mission: To make professional digital solutions accessible to businesses everywhere.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg shadow-sm transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#pricing"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                View Packages &amp; Prices
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            {studioSettings.heroBannerUrl ? (
              <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                <ResilientImage
                  src={studioSettings.heroBannerUrl}
                  alt={`${studioSettings.businessName} opening website banner`}
                  fallbackLabel={studioSettings.businessName}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-full min-h-[300px] rounded-2xl border border-slate-800 bg-slate-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/icon.svg"
                      alt="GlobalWeb Studio emblem"
                      className="w-9 h-9 rounded-lg shrink-0"
                    />
                    <div>
                      <p className="text-sm font-bold tracking-tight text-white">
                        {studioSettings.businessName}
                      </p>
                      <p className="text-xs text-blue-400">Digital Experiences. Business Growth.</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">Worldwide</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {projects.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate(`/gallery/${item.slug}`)}
                      className="text-left rounded-xl border border-slate-800 bg-slate-900/90 hover:border-blue-500 overflow-hidden transition-colors cursor-pointer group"
                    >
                      <div className="aspect-4/3 overflow-hidden bg-slate-900">
                        <ResilientImage
                          src={item.imagePath}
                          alt={item.title}
                          fallbackLabel={item.category}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="text-[11px] text-blue-400 truncate">{item.category}</p>
                        <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs text-slate-300">
                  <span>Custom Websites · E-Commerce · Hospitality</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300 cursor-pointer"
                  >
                    <span>Explore Portfolio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-width 4-column summary bar below hero split */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Basic Website</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
              $80
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Business Website</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
              $120
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Premium Website</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
              $250
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Website Care</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-1">
              From $25 / mo
            </p>
          </div>
        </div>
      </section>

      {/* 2. About GlobalWeb Studio */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
              About GlobalWeb Studio
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              We Turn Business Ideas Into Digital Experiences.
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              GlobalWeb Studio is a digital solutions agency dedicated to helping businesses
              establish and grow their online presence. We believe every business deserves an
              opportunity to be discovered online, reach more customers and present its products and
              services professionally.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Our approach combines creative design, practical technology and customer-focused
              solutions.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-2">
                  Our Vision
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  To become a trusted global digital solutions partner for businesses of every size.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-2">
                  Our Mission
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  To deliver accessible, professional and effective digital solutions that help our
                  clients move forward.
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-4">
                Our Values
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">Quality</dt>
                  <dd className="text-slate-600 dark:text-slate-400 text-right">Professional results</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">Creativity</dt>
                  <dd className="text-slate-600 dark:text-slate-400 text-right">Thoughtful design</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">Trust</dt>
                  <dd className="text-slate-600 dark:text-slate-400 text-right">Honest communication</dd>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <dt className="font-semibold text-slate-900 dark:text-white">Innovation</dt>
                  <dd className="text-slate-600 dark:text-slate-400 text-right">Modern solutions</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-semibold text-slate-900 dark:text-white">Customer satisfaction</dt>
                  <dd className="text-slate-600 dark:text-slate-400 text-right">Your goals matter</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services */}
      <section id="services" className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
              Our Services
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Everything Your Business Needs to Grow Online.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES_LIST.map((service) => (
              <article
                key={service.number}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white mb-2">
                    {service.number}. {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {service.description}
                  </p>
                </div>
                <ul className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  {service.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Projects Gallery Preview */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                Our Work
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Creative Solutions. Professional Results.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Explore our website design demonstrations and built projects. Demonstration entries
                are clearly labeled separate from completed client launches.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Projects Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onNavigate(`/gallery/${project.slug}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(`/gallery/${project.slug}`);
                  }
                }}
                className="group bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden cursor-pointer transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="aspect-4/3 overflow-hidden bg-slate-900">
                  <ResilientImage
                    src={project.imagePath}
                    alt={project.title}
                    fallbackLabel={project.title}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {project.category} · {project.isDemo ? 'Demo' : 'Built Site'}
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {project.priceLabel}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    {project.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {project.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Pricing */}
      <section id="pricing" className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
              Our Pricing
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Simple Packages. Professional Solutions.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRICING_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-xl p-6 flex flex-col justify-between border ${
                  pkg.featured
                    ? 'bg-slate-950 text-white border-slate-900 dark:bg-slate-900 dark:border-blue-500'
                    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <h3 className="text-lg font-semibold">{pkg.name}</h3>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      pkg.featured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {pkg.audience}
                  </p>
                  <div className="mt-5 pb-5 border-b border-slate-200/20">
                    <span className="text-3xl font-bold font-mono tabular-nums">{pkg.price}</span>
                    <span
                      className={`ml-2 text-xs ${
                        pkg.featured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {pkg.cadence}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {pkg.includes.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            pkg.featured ? 'text-blue-400' : 'text-blue-700 dark:text-blue-400'
                          }`}
                        />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/contact?package=${encodeURIComponent(pkg.name)}`)}
                  className={`mt-6 w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    pkg.featured
                      ? 'bg-blue-600 hover:bg-blue-500 text-white'
                      : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white'
                  }`}
                >
                  Choose {pkg.name}
                </button>
              </div>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
            Important: Final prices depend on project requirements. Domain registration, hosting,
            premium tools, payment processing and third-party services may have separate costs.
          </p>
        </div>
      </section>

      {/* 6. AI Operations & Cyber Security Highlight */}
      <section className="border-t border-slate-800 bg-slate-950 text-slate-100 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4">
            <div className="aspect-square max-w-xs mx-auto lg:mx-0 rounded-2xl overflow-hidden border border-slate-800">
              <ResilientImage
                src={ARETHA_PORTRAIT}
                alt="Cyber Aretha, Chief Cyber Security Officer at GlobalWeb Studio"
                fallbackLabel="Cyber Aretha — Security Officer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-8 space-y-5">
            <p className="text-sm font-medium text-blue-400">
              Autonomous Studio Operations
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Protected by Cyber Aretha & Live AI Engineering Agents.
            </h2>
            <p className="text-slate-300 leading-relaxed max-w-2xl">
              Every website we ship is backed by our dedicated AI operations team: Cyber Aretha
              audits HTTP security headers, CSP, HSTS, and vulnerability posture; Vex runs live
              diagnostics and repairs; Nova prepares clear client quotations; and Kairo architects
              modern and cyberpunk web experiences.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/agents')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Launch AI Agents Console</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Why Choose Us & How It Works */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                Why Choose GlobalWeb Studio?
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Your Business Is More Than Just a Website.
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {WHY_CHOOSE_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                >
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-12 border-t border-slate-200 dark:border-slate-800">
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                How It Works
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                From Your Idea to Your Online Presence.
              </h2>
            </div>
            <div className="grid md:grid-cols-5 gap-6">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="border-t-2 border-slate-900 dark:border-blue-500 pt-4 space-y-2"
                >
                  <span className="text-xs font-mono font-semibold text-blue-700 dark:text-blue-400">
                    Step {step.step}
                  </span>
                  <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Clear Answers Before You Start.
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left font-medium text-slate-950 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <span>
                      {idx + 1}. {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Customer Reviews (Genuine Verified Testimonials) */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2">
                Customer Reviews
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Verified Client Feedback.
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                We only publish genuine testimonials received from real clients after website delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Share Your Feedback</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                  Genuine Reviews Published As Clients Launch
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Rather than displaying placeholder quotes, GlobalWeb Studio publishes authentic
                  reviews here as completed client projects go live. Studio administrators can add
                  verified client feedback anytime from the Admin Dashboard.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-blue-700 dark:hover:bg-blue-600 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore 4 Demo Websites</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-amber-500" aria-label={`${rev.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300 dark:text-slate-700'}`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {rev.clientName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rev.businessName}
                      {rev.projectType ? ` · ${rev.projectType}` : ''}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. Strong Contact & Request a Quote Section */}
      <section className="border-t border-slate-800 bg-slate-950 text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-blue-400">
                Start Your Project Today
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Ready to Launch Your Business Website?
              </h2>
              <p className="text-slate-300 leading-relaxed max-w-2xl">
                Message us directly on WhatsApp, send an email, or request a tailored quotation for
                your Basic ($80), Business ($120), or Premium ($250) website.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                  `Hello GlobalWeb Studio, I would like to request a website quote.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">WhatsApp Direct</p>
                  <p className="text-sm font-mono font-semibold text-white mt-0.5">
                    {studioSettings.whatsapp}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${studioSettings.email}?subject=${encodeURIComponent(
                  'Website Quote Request — GlobalWeb Studio'
                )}`}
                className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400">Email Studio</p>
                  <p className="text-sm font-semibold text-white break-all mt-0.5">
                    {studioSettings.email}
                  </p>
                </div>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-blue-400" />
                {studioSettings.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-400" />
                {studioSettings.hours}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-white">Request a Quote</h3>
              <p className="text-xs text-slate-400 mt-1">
                Select a package to open our anti-spam quote form with your selection ready.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="home-quick-package"
                className="block text-xs font-semibold text-slate-300"
              >
                Select Website Package
              </label>
              <select
                id="home-quick-package"
                value={quickPackage}
                onChange={(e) => setQuickPackage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {PRICING_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.name}>
                    {pkg.name} — {pkg.price}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onNavigate(`/contact?package=${encodeURIComponent(quickPackage)}`)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                  `Hello GlobalWeb Studio, I would like a quote for the ${quickPackage}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-slate-100 border border-slate-700 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
