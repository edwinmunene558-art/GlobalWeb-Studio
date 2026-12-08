import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import helmet from 'helmet';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const PASSCODE_STORE_PATH = path.resolve(__dirname, '.admin-passcode.json');
const STUDIO_STORE_PATH = path.resolve(__dirname, '.studio-store.json');

interface PasscodeRecord {
  salt: string;
  hash: string;
}

interface AdminSession {
  expiresAt: number;
}

interface StoredStudioSettings {
  businessName: string;
  email: string;
  whatsapp: string;
  location: string;
  hours: string;
  heroBannerUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
}

interface StoredProject {
  id: string;
  slug: string;
  title: string;
  category: 'Restaurant' | 'Hotel' | 'E-commerce' | 'Business' | 'Cyberpunk & AI';
  priceLabel: string;
  summary: string;
  maskedUrl: string;
  realUrl: string;
  imagePath: string;
  features: string[];
  isDemo: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

interface StoredEnquiry {
  id: string;
  ticketId: string;
  name: string;
  email: string;
  phone?: string;
  businessType?: string;
  packageSelected?: string;
  projectSlug?: string;
  message: string;
  status: 'new' | 'reviewed' | 'quoted' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface StoredAgentLog {
  id: string;
  agentId: 'aretha' | 'vex' | 'nova' | 'kairo';
  prompt: string;
  targetUrl?: string;
  summary: string;
  modelUsed: string;
  status: 'completed' | 'warning' | 'critical';
  createdAt: string;
}

interface StoredReview {
  id: string;
  clientName: string;
  businessName: string;
  projectType?: string;
  quote: string;
  rating: number;
  published: boolean;
  createdAt: string;
}

interface StudioStoreData {
  settings: StoredStudioSettings;
  projects: StoredProject[];
  enquiries: StoredEnquiry[];
  agentLogs: StoredAgentLog[];
  reviews: StoredReview[];
}

const DEFAULT_STUDIO_STORE: StudioStoreData = {
  settings: {
    businessName: 'GlobalWeb Studio',
    email: 'edwinmunene558@gmail.com',
    whatsapp: '+254 108 561 563',
    location: 'Serving clients worldwide.',
    hours: 'Monday–Saturday, by appointment.',
  },
  projects: [],
  enquiries: [],
  agentLogs: [],
  reviews: [],
};

function loadStudioStore(): StudioStoreData {
  try {
    if (fs.existsSync(STUDIO_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STUDIO_STORE_PATH, 'utf-8')) as Partial<StudioStoreData>;
      return {
        settings: { ...DEFAULT_STUDIO_STORE.settings, ...(parsed.settings || {}) },
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        agentLogs: Array.isArray(parsed.agentLogs) ? parsed.agentLogs : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      };
    }
  } catch {
    // Fall back to default store if corrupted
  }
  return structuredClone(DEFAULT_STUDIO_STORE);
}

let studioStore: StudioStoreData = loadStudioStore();

function saveStudioStore(): void {
  try {
    fs.writeFileSync(STUDIO_STORE_PATH, JSON.stringify(studioStore, null, 2), { mode: 0o600 });
  } catch {
    // Keep in-memory state if filesystem is read-only
  }
}

const adminSessions = new Map<string, AdminSession>();
const recentSubmissions = new Map<string, number>();

function hashPasscode(passcode: string, salt?: string): PasscodeRecord {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPasscodeHash(passcode: string, record: PasscodeRecord): boolean {
  const candidate = crypto.scryptSync(passcode, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

let activePasscodeRecord: PasscodeRecord | null = null;
if (fs.existsSync(PASSCODE_STORE_PATH)) {
  try {
    const raw = JSON.parse(fs.readFileSync(PASSCODE_STORE_PATH, 'utf-8')) as Partial<PasscodeRecord>;
    if (typeof raw.salt === 'string' && typeof raw.hash === 'string') {
      activePasscodeRecord = { salt: raw.salt, hash: raw.hash };
    }
  } catch {
    activePasscodeRecord = null;
  }
}
if (!activePasscodeRecord && process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
  activePasscodeRecord = hashPasscode(process.env.ADMIN_PASSCODE.trim());
}

function getValidAdminToken(req: Request): string | null {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const session = adminSessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return token;
}

function requireAdminSession(req: Request, res: Response, next: NextFunction) {
  const token = getValidAdminToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Admin passcode unlock required.' });
  }
  next();
}

function sanitizePlainText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function countUrls(text: string): number {
  const matches = text.match(/https?:\/\/|www\./gi);
  return matches ? matches.length : 0;
}

function isSafeAuditTarget(rawUrl: string): { ok: true; url: URL } | { ok: false; reason: string } {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, reason: 'Only HTTP and HTTPS URLs can be audited.' };
    }
    const host = parsed.hostname.toLowerCase();
    const isLocalSelf = (host === '127.0.0.1' || host === 'localhost') && (parsed.port === String(PORT) || parsed.port === '');
    if (!isLocalSelf) {
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host.startsWith('169.254.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
        host.endsWith('.internal')
      ) {
        return { ok: false, reason: 'Private network and metadata addresses cannot be scanned.' };
      }
    }
    return { ok: true, url: parsed };
  } catch {
    return { ok: false, reason: 'Enter a valid full URL starting with https:// or http://.' };
  }
}

const aiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const AGENT_PROMPTS: Record<string, { name: string; role: string; systemInstruction: string }> = {
  aretha: {
    name: 'Cyber Aretha',
    role: 'Chief Cyber Security Officer',
    systemInstruction:
      'You are Cyber Aretha, Chief Cyber Security Officer at GlobalWeb Studio. You inspect web infrastructure, HTTP security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy), access controls, XSS/CSRF/rate-limit posture, and Google Cloud Run hosting health. Be direct, practical, and structured with clear severity labels (Nominal, Warning, Critical) and concrete remediation steps. Keep responses under 350 words and never output placeholder telemetry.',
  },
  vex: {
    name: 'Vex',
    role: 'Website Diagnostics & Repair Engineer',
    systemInstruction:
      'You are Vex, Lead Website Diagnostics & Repair Engineer at GlobalWeb Studio. You pinpoint broken flows, responsive layout regressions, slow latency, SEO metadata omissions, form validation bugs, and API errors, and prescribe exact, step-by-step fixes. Keep responses clear, actionable, and under 350 words.',
  },
  nova: {
    name: 'Nova',
    role: 'Client Enquiries & Quotations Specialist',
    systemInstruction:
      'You are Nova, Client Enquiries & Quotations Specialist at GlobalWeb Studio. You help craft clear project scopes, timelines, and transparent quotes aligned with GlobalWeb Studio packages: Basic Website ($80, up to 3 pages), Business Website ($120, up to 5 pages), Premium Website ($250, up to 8 pages), and Website Care (from $25/month). Always note that domain registration, hosting, and third-party payment processing may have separate costs. Keep responses warm, concise, and under 320 words.',
  },
  kairo: {
    name: 'Kairo',
    role: 'Web & Cyberpunk Architecture Lead',
    systemInstruction:
      'You are Kairo, Lead Web & Cyberpunk Systems Architect at GlobalWeb Studio. You design intuitive page flows, hospitality/ecommerce/corporate information architecture, cyberpunk-inspired digital interfaces, and Google Cloud Run integration blueprints. Keep responses crisp, visual, and under 350 words.',
  },
};

function isRetryableGeminiError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('high demand') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('fetch failed')
  );
}

function formatFriendlyGeminiError(error: unknown): { statusCode: number; message: string } {
  const msg = error instanceof Error ? error.message : String(error);
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    return {
      statusCode: 503,
      message: 'The Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings -> Secrets and try again.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      statusCode: 403,
      message: 'The configured Gemini API key could not be verified. Check GEMINI_API_KEY in Settings -> Secrets.',
    };
  }
  if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand')) {
    return {
      statusCode: 503,
      message: 'AI capacity is temporarily busy across both primary and backup models. Please wait a few seconds and click Retry.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      statusCode: 429,
      message: 'Request quota has been reached temporarily. Please wait a moment before retrying.',
    };
  }
  return {
    statusCode: 502,
    message: 'Unable to reach the AI service right now. Please try again in a moment.',
  };
}

async function generateWithRetryAndFailover(params: {
  prompt: string;
  systemInstruction: string;
}): Promise<{ text: string; modelUsed: string; failoverUsed: boolean }> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    throw new Error('API_KEY_INVALID: Missing GEMINI_API_KEY');
  }

  const primaryModel = 'gemini-4-hydrogen';
  const backupModel = 'gemini-3.1-flash-lite';
  const maxAttemptsPrimary = 3;

  for (let attempt = 1; attempt <= maxAttemptsPrimary; attempt++) {
    try {
      const response = await aiClient.models.generateContent({
        model: primaryModel,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });
      const text = (response.text ?? '').trim();
      if (!text) throw new Error('Empty response from model');
      return { text, modelUsed: primaryModel, failoverUsed: false };
    } catch (err) {
      if (!isRetryableGeminiError(err) || attempt === maxAttemptsPrimary) {
        if (!isRetryableGeminiError(err)) throw err;
        break;
      }
      const backoffMs = Math.min(3500, 450 * Math.pow(2, attempt - 1)) + Math.floor(Math.random() * 350);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await aiClient.models.generateContent({
        model: backupModel,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });
      const text = (response.text ?? '').trim();
      if (!text) throw new Error('Empty response from backup model');
      return { text, modelUsed: backupModel, failoverUsed: true };
    } catch (err) {
      if (!isRetryableGeminiError(err) || attempt === 2) throw err;
      const backoffMs = 600 + Math.floor(Math.random() * 400);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }

  throw new Error('503 UNAVAILABLE');
}

async function runLiveSiteAudit(targetUrlRaw: string) {
  const checked = isSafeAuditTarget(targetUrlRaw);
  if (!checked.ok) {
    throw new Error(checked.reason);
  }
  const targetUrl = checked.url.toString();
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(targetUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'GlobalWebStudio-CyberAretha-Auditor/1.0',
      },
    });
    const latencyMs = Date.now() - started;
    const html = (await res.text()).slice(0, 40000);

    const csp = Boolean(res.headers.get('content-security-policy'));
    const hsts = Boolean(res.headers.get('strict-transport-security'));
    const xContentTypeOptions = res.headers.get('x-content-type-options')?.toLowerCase() === 'nosniff';
    const referrerPolicy = Boolean(res.headers.get('referrer-policy'));
    const xPoweredByHidden = !res.headers.get('x-powered-by');

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const titleText = titleMatch ? sanitizePlainText(titleMatch[1]).slice(0, 120) : '';
    const hasTitle = titleText.length > 0;
    const hasMetaDescription = /<meta[^>]+name=["']description["'][^>]*content=["'][^"']+/i.test(html);

    const findings: string[] = [];
    if (res.status >= 400) findings.push(`HTTP error status ${res.status} returned.`);
    if (!csp) findings.push('Missing Content-Security-Policy header.');
    if (!hsts && checked.url.protocol === 'https:') findings.push('Missing Strict-Transport-Security (HSTS) header.');
    if (!xContentTypeOptions) findings.push('Missing X-Content-Type-Options: nosniff header.');
    if (!referrerPolicy) findings.push('Missing Referrer-Policy header.');
    if (!xPoweredByHidden) findings.push('Server exposes X-Powered-By header.');
    if (!hasTitle) findings.push('Missing HTML <title> tag.');
    if (!hasMetaDescription) findings.push('Missing HTML <meta name="description"> tag.');
    if (latencyMs > 1800) findings.push(`Elevated response latency measured at ${latencyMs}ms.`);

    return {
      targetUrl,
      httpStatus: res.status,
      latencyMs,
      headers: {
        csp,
        hsts,
        xContentTypeOptions,
        referrerPolicy,
        xPoweredByHidden,
      },
      seo: {
        hasTitle,
        hasMetaDescription,
        titleText,
      },
      findings,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      frameguard: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: [
            "'self'",
            'https://*.googleapis.com',
            'https://firestore.googleapis.com',
          ],
          workerSrc: ["'self'", 'blob:'],
          manifestSrc: ["'self'"],
          frameAncestors: [
            "'self'",
            'https://aistudio.google.com',
            'https://*.ai.studio',
            'https://*.googleusercontent.com',
            'https://*.cloud.google.com',
            'https://*.run.app',
          ],
          objectSrc: ["'none'"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
      },
    })
  );

  const adminAuthLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many unlock attempts. Please wait 15 minutes before trying again.',
    },
  });

  // Dedicated 2MB endpoint for admin custom opening banner upload before global 10KB JSON limit
  app.post(
    '/api/admin/banner',
    express.json({ limit: '2mb' }),
    adminAuthLimiter,
    requireAdminSession,
    (req: Request, res: Response) => {
      const rawUrl = typeof req.body.heroBannerUrl === 'string' ? req.body.heroBannerUrl.trim() : '';
      const heroTitle = sanitizePlainText(String(req.body.heroTitle || '')).slice(0, 120);
      const heroSubtitle = sanitizePlainText(String(req.body.heroSubtitle || '')).slice(0, 320);

      if (rawUrl.length > 0) {
        const isSafeWebUrl = /^https?:\/\/.{3,500}$/i.test(rawUrl) || /^\/[a-zA-Z0-9._\-\/]+$/.test(rawUrl);
        const isSafeDataImg = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]{10,1800000}$/i.test(rawUrl);
        if (!isSafeWebUrl && !isSafeDataImg) {
          return res.status(400).json({
            error: 'Use a valid PNG, JPG, or WebP image file or an https:// image URL.',
          });
        }
      }

      studioStore.settings = {
        ...studioStore.settings,
        heroBannerUrl: rawUrl || undefined,
        heroTitle: heroTitle || undefined,
        heroSubtitle: heroSubtitle || undefined,
      };
      saveStudioStore();
      return res.json({ settings: studioStore.settings });
    }
  );

  app.use(express.json({ limit: '10kb' }));

  const contactLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'Too many enquiries sent from this connection. Please wait 15 minutes or reach us via WhatsApp.',
    },
  });

  // Public Health & Studio Catalog (never exposes private realUrl or client enquiries)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'globalweb-studio',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/studio/public', (_req: Request, res: Response) => {
    const publicProjects = studioStore.projects
      .filter((p) => p.published)
      .map(({ realUrl: _hidden, ...publicFields }) => ({
        ...publicFields,
        ownerId: 'studio-admin',
      }));
    const publicReviews = studioStore.reviews.filter((r) => r.published);
    res.json({
      settings: studioStore.settings,
      projects: publicProjects,
      reviews: publicReviews,
    });
  });

  // Public Agent Logs summary (for AgentsConsole without requiring sign-in)
  app.get('/api/agents/logs', (_req: Request, res: Response) => {
    res.json({
      logs: studioStore.agentLogs.slice(0, 12),
    });
  });

  // Anti-spam server validation & storage for Contact Form
  app.post(
    '/api/contact',
    contactLimiter,
    [
      body('name').isString().trim().isLength({ min: 1, max: 100 }),
      body('email').isEmail().normalizeEmail().isLength({ max: 160 }),
      body('phone').optional({ checkFalsy: true }).isString().trim().isLength({ max: 40 }),
      body('businessType').optional({ checkFalsy: true }).isString().trim().isLength({ max: 80 }),
      body('packageSelected').optional({ checkFalsy: true }).isString().trim().isLength({ max: 60 }),
      body('projectSlug').optional({ checkFalsy: true }).isString().trim().isLength({ max: 80 }),
      body('message').isString().trim().isLength({ min: 5, max: 2000 }),
    ],
    (req: Request, res: Response) => {
      if (typeof req.body.website_hp === 'string' && req.body.website_hp.trim().length > 0) {
        return res.status(400).json({ error: 'Submission blocked by spam protection.' });
      }

      const loadedAt = Number(req.body.formLoadedAt);
      if (Number.isFinite(loadedAt) && Date.now() - loadedAt < 1500) {
        return res.status(400).json({ error: 'Please take a moment to review your message before submitting.' });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: 'Please check your name, email address, and project message (minimum 5 characters).',
          errors: errors.array(),
        });
      }

      const safeName = sanitizePlainText(req.body.name);
      const safeEmail = sanitizePlainText(req.body.email);
      const safePhone = req.body.phone ? sanitizePlainText(req.body.phone) : '';
      const safeBusinessType = req.body.businessType ? sanitizePlainText(req.body.businessType) : '';
      const safePackage = req.body.packageSelected ? sanitizePlainText(req.body.packageSelected) : '';
      const safeProjectSlug = req.body.projectSlug ? sanitizePlainText(req.body.projectSlug) : '';
      const safeMessage = sanitizePlainText(req.body.message);

      if (countUrls(safeMessage) > 2) {
        return res.status(400).json({ error: 'Messages with more than 2 links are blocked to prevent spam.' });
      }

      const dedupeKey = crypto
        .createHash('sha256')
        .update(`${safeEmail.toLowerCase()}::${safeMessage.toLowerCase()}`)
        .digest('hex');

      const now = Date.now();
      for (const [k, expires] of recentSubmissions.entries()) {
        if (expires < now) recentSubmissions.delete(k);
      }
      if (recentSubmissions.has(dedupeKey)) {
        return res.status(429).json({ error: 'This enquiry was already received recently. We will respond shortly.' });
      }
      recentSubmissions.set(dedupeKey, now + 5 * 60 * 1000);

      const ticketId = `GWS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const nowIso = new Date().toISOString();
      const entry: StoredEnquiry = {
        id: crypto.randomUUID(),
        ticketId,
        name: safeName,
        email: safeEmail,
        ...(safePhone ? { phone: safePhone } : {}),
        ...(safeBusinessType ? { businessType: safeBusinessType } : {}),
        ...(safePackage ? { packageSelected: safePackage } : {}),
        ...(safeProjectSlug ? { projectSlug: safeProjectSlug } : {}),
        message: safeMessage,
        status: 'new',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      studioStore.enquiries.unshift(entry);
      if (studioStore.enquiries.length > 200) studioStore.enquiries.length = 200;
      saveStudioStore();

      return res.status(200).json({
        status: 'received',
        ticketId,
        sanitized: {
          name: safeName,
          email: safeEmail,
          phone: safePhone,
          businessType: safeBusinessType,
          packageSelected: safePackage,
          projectSlug: safeProjectSlug,
          message: safeMessage,
        },
      });
    }
  );

  // Admin Passcode Status / First-Run Setup / Unlock (No Gmail sign-in required!)
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const token = getValidAdminToken(req);
    res.json({
      configured: Boolean(activePasscodeRecord),
      unlocked: Boolean(token),
    });
  });

  app.post('/api/admin/setup', adminAuthLimiter, (req: Request, res: Response) => {
    const passcode = typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';

    if (activePasscodeRecord) {
      return res.status(409).json({ error: 'Admin password is already configured. Enter it to unlock.' });
    }
    if (passcode.length < 4 || passcode.length > 64) {
      return res.status(400).json({ error: 'Admin password must be between 4 and 64 characters.' });
    }

    activePasscodeRecord = hashPasscode(passcode);
    try {
      fs.writeFileSync(PASSCODE_STORE_PATH, JSON.stringify(activePasscodeRecord), { mode: 0o600 });
    } catch {
      // Ephemeral memory fallback if filesystem is read-only
    }

    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, { expiresAt: Date.now() + 2 * 60 * 60 * 1000 });
    return res.json({ unlocked: true, token });
  });

  app.post('/api/admin/unlock', adminAuthLimiter, (req: Request, res: Response) => {
    const passcode = typeof req.body.passcode === 'string' ? req.body.passcode.trim() : '';

    if (!activePasscodeRecord) {
      return res.status(400).json({ error: 'Admin password is not configured yet.', needsSetup: true });
    }
    if (!passcode || !verifyPasscodeHash(passcode, activePasscodeRecord)) {
      return res.status(401).json({ error: 'Incorrect admin password. Please verify and try again.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    adminSessions.set(token, { expiresAt: Date.now() + 2 * 60 * 60 * 1000 });
    return res.json({ unlocked: true, token });
  });

  app.post('/api/admin/lock', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) adminSessions.delete(token);
    res.json({ unlocked: false });
  });

  // Protected Admin Data Endpoints
  app.get('/api/admin/data', requireAdminSession, (_req: Request, res: Response) => {
    res.json({
      settings: studioStore.settings,
      enquiries: studioStore.enquiries,
      projects: studioStore.projects,
      agentLogs: studioStore.agentLogs,
      reviews: studioStore.reviews,
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminSession, (req: Request, res: Response) => {
    const status = req.body.status;
    if (!['new', 'reviewed', 'quoted', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const target = studioStore.enquiries.find((e) => e.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Enquiry not found.' });
    }
    target.status = status;
    target.updatedAt = new Date().toISOString();
    saveStudioStore();
    return res.json({ enquiry: target });
  });

  app.post('/api/admin/settings', requireAdminSession, (req: Request, res: Response) => {
    const email = sanitizePlainText(String(req.body.email || '')).slice(0, 120);
    const whatsapp = sanitizePlainText(String(req.body.whatsapp || '')).slice(0, 32);
    const hours = sanitizePlainText(String(req.body.hours || '')).slice(0, 120);
    if (!email || !whatsapp || !hours) {
      return res.status(400).json({ error: 'Email, WhatsApp, and business hours are required.' });
    }
    studioStore.settings = {
      ...studioStore.settings,
      email,
      whatsapp,
      hours,
    };
    saveStudioStore();
    return res.json({ settings: studioStore.settings });
  });

  app.post('/api/admin/projects', requireAdminSession, (req: Request, res: Response) => {
    const title = sanitizePlainText(String(req.body.title || '')).slice(0, 100);
    const rawSlug = sanitizePlainText(String(req.body.slug || title))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
    const category = String(req.body.category || 'Business') as StoredProject['category'];
    const priceLabel = sanitizePlainText(String(req.body.priceLabel || '$120')).slice(0, 32);
    const summary = sanitizePlainText(String(req.body.summary || '')).slice(0, 600);
    const maskedUrl =
      sanitizePlainText(String(req.body.maskedUrl || '')).slice(0, 120) ||
      `gws-${rawSlug.slice(0, 16)}.studio/••••`;
    const realUrl = sanitizePlainText(String(req.body.realUrl || '')).slice(0, 300);
    const features = Array.isArray(req.body.features)
      ? req.body.features
          .map((f: unknown) => sanitizePlainText(String(f)).slice(0, 120))
          .filter(Boolean)
          .slice(0, 8)
      : ['Professional responsive design'];

    if (
      rawSlug.length < 2 ||
      title.length < 2 ||
      summary.length < 10 ||
      realUrl.length < 8 ||
      !['Restaurant', 'Hotel', 'E-commerce', 'Business', 'Cyberpunk & AI'].includes(category)
    ) {
      return res.status(400).json({ error: 'Fill in valid title, slug, category, summary (min 10 chars), price, and real URL.' });
    }

    const nowIso = new Date().toISOString();
    const projectRecord: StoredProject = {
      id: rawSlug,
      slug: rawSlug,
      title,
      category,
      priceLabel,
      summary,
      maskedUrl,
      realUrl,
      imagePath: '/src/assets/images/demo_business_web_1796711711497.jpg',
      features: features.length > 0 ? features : ['Professional responsive design'],
      isDemo: false,
      published: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const idx = studioStore.projects.findIndex((p) => p.slug === rawSlug);
    if (idx >= 0) {
      studioStore.projects[idx] = { ...studioStore.projects[idx], ...projectRecord, createdAt: studioStore.projects[idx].createdAt };
    } else {
      studioStore.projects.unshift(projectRecord);
    }
    saveStudioStore();
    return res.json({ project: projectRecord });
  });

  app.delete('/api/admin/projects/:slug', requireAdminSession, (req: Request, res: Response) => {
    const before = studioStore.projects.length;
    studioStore.projects = studioStore.projects.filter((p) => p.slug !== req.params.slug);
    if (studioStore.projects.length === before) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    saveStudioStore();
    return res.json({ deleted: true });
  });

  app.post('/api/admin/reviews', requireAdminSession, (req: Request, res: Response) => {
    const clientName = sanitizePlainText(String(req.body.clientName || '')).slice(0, 80);
    const businessName = sanitizePlainText(String(req.body.businessName || '')).slice(0, 100);
    const projectType = sanitizePlainText(String(req.body.projectType || '')).slice(0, 60);
    const quote = sanitizePlainText(String(req.body.quote || '')).slice(0, 600);
    const rawRating = Number(req.body.rating);
    const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;

    if (clientName.length < 2 || businessName.length < 2 || quote.length < 10) {
      return res.status(400).json({ error: 'Enter client name, business name, and a genuine review (min 10 characters).' });
    }

    const review: StoredReview = {
      id: crypto.randomUUID(),
      clientName,
      businessName,
      ...(projectType ? { projectType } : {}),
      quote,
      rating,
      published: true,
      createdAt: new Date().toISOString(),
    };

    studioStore.reviews.unshift(review);
    if (studioStore.reviews.length > 50) studioStore.reviews.length = 50;
    saveStudioStore();
    return res.json({ review });
  });

  app.delete('/api/admin/reviews/:id', requireAdminSession, (req: Request, res: Response) => {
    const before = studioStore.reviews.length;
    studioStore.reviews = studioStore.reviews.filter((r) => r.id !== req.params.id);
    if (studioStore.reviews.length === before) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    saveStudioStore();
    return res.json({ deleted: true });
  });

  // AI Agents Execution Endpoint (Open to visitors without requiring sign-in)
  app.post(
    '/api/agents/run',
    [
      body('agentId').isIn(['aretha', 'vex', 'nova', 'kairo']),
      body('prompt').isString().trim().isLength({ min: 2, max: 1500 }),
      body('context').optional({ checkFalsy: true }).isString().trim().isLength({ max: 2000 }),
    ],
    async (req: Request, res: Response) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Select a valid agent and enter a prompt (2-1500 characters).' });
      }

      const agentId = req.body.agentId as 'aretha' | 'vex' | 'nova' | 'kairo';
      const agent = AGENT_PROMPTS[agentId];
      const userPrompt = sanitizePlainText(req.body.prompt);
      const context = req.body.context ? sanitizePlainText(req.body.context) : '';

      const fullPrompt = context
        ? `Context:\n${context}\n\nRequest:\n${userPrompt}`
        : userPrompt;

      try {
        const result = await generateWithRetryAndFailover({
          prompt: fullPrompt,
          systemInstruction: agent.systemInstruction,
        });

        const logEntry: StoredAgentLog = {
          id: crypto.randomUUID(),
          agentId,
          prompt: userPrompt.slice(0, 1000),
          summary: result.text.slice(0, 4000),
          modelUsed: result.modelUsed,
          status: 'completed',
          createdAt: new Date().toISOString(),
        };
        studioStore.agentLogs.unshift(logEntry);
        if (studioStore.agentLogs.length > 100) studioStore.agentLogs.length = 100;
        saveStudioStore();

        return res.json({
          agentId,
          agentName: agent.name,
          modelUsed: result.modelUsed,
          failoverUsed: result.failoverUsed,
          status: 'completed',
          reply: result.text,
        });
      } catch (err) {
        const friendly = formatFriendlyGeminiError(err);
        return res.status(friendly.statusCode).json({ error: friendly.message });
      }
    }
  );

  // Live Site Health & Security Audit Endpoint (Cyber Aretha / Vex)
  app.post(
    '/api/agents/site-audit',
    [
      body('agentId').optional().isIn(['aretha', 'vex']),
      body('targetUrl').optional({ checkFalsy: true }).isString().trim().isLength({ max: 300 }),
    ],
    async (req: Request, res: Response) => {
      const agentId = (req.body.agentId === 'vex' ? 'vex' : 'aretha') as 'aretha' | 'vex';
      const agent = AGENT_PROMPTS[agentId];
      const rawTarget =
        typeof req.body.targetUrl === 'string' && req.body.targetUrl.trim().length > 0
          ? req.body.targetUrl.trim()
          : `http://127.0.0.1:${PORT}/`;

      try {
        const measurement = await runLiveSiteAudit(rawTarget);
        const statusLabel: 'completed' | 'warning' | 'critical' =
          measurement.httpStatus >= 500 || measurement.findings.length >= 4
            ? 'critical'
            : measurement.findings.length > 0
            ? 'warning'
            : 'completed';

        const prompt = `Analyze these real live HTTP telemetry measurements for ${measurement.targetUrl}:
- HTTP Status: ${measurement.httpStatus}
- Response Latency: ${measurement.latencyMs}ms
- CSP Header Present: ${measurement.headers.csp}
- HSTS Header Present: ${measurement.headers.hsts}
- X-Content-Type-Options nosniff: ${measurement.headers.xContentTypeOptions}
- Referrer-Policy Header Present: ${measurement.headers.referrerPolicy}
- X-Powered-By Hidden: ${measurement.headers.xPoweredByHidden}
- HTML Title Found: ${measurement.seo.hasTitle} (${measurement.seo.titleText || 'none'})
- Meta Description Found: ${measurement.seo.hasMetaDescription}
- Automated Findings: ${measurement.findings.length > 0 ? measurement.findings.join(' | ') : 'None'}

Provide a concise assessment, highlight what is healthy, and list exact remediation steps for any findings.`;

        const aiResult = await generateWithRetryAndFailover({
          prompt,
          systemInstruction: agent.systemInstruction,
        });

        const logEntry: StoredAgentLog = {
          id: crypto.randomUUID(),
          agentId,
          prompt: `Live site audit: ${measurement.targetUrl}`,
          targetUrl: measurement.targetUrl,
          summary: aiResult.text.slice(0, 4000),
          modelUsed: aiResult.modelUsed,
          status: statusLabel,
          createdAt: new Date().toISOString(),
        };
        studioStore.agentLogs.unshift(logEntry);
        if (studioStore.agentLogs.length > 100) studioStore.agentLogs.length = 100;
        saveStudioStore();

        return res.json({
          agentId,
          agentName: agent.name,
          modelUsed: aiResult.modelUsed,
          failoverUsed: aiResult.failoverUsed,
          status: statusLabel,
          reply: aiResult.text,
          measurement,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('Only HTTP') ||
          msg.includes('Private network') ||
          msg.includes('Enter a valid')
        ) {
          return res.status(400).json({ error: msg });
        }
        const friendly = formatFriendlyGeminiError(err);
        return res.status(friendly.statusCode).json({ error: friendly.message });
      }
    }
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response, next: NextFunction) => {
      if (_req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlobalWeb Studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GlobalWeb Studio server:', err);
  process.exit(1);
});
