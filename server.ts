import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  addAuthorizedEmail,
  createMemoryWithBlob,
  deleteMemoryById,
  getApprovedMemoryImage,
  listApprovedMemories,
  listAuthorizedEmails,
  removeAuthorizedEmail,
  syncUserAndCheckAccess,
  updateMemoryCaption,
} from './src/db/memories.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB per photograph
const ALLOWED_MEMORY_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function detectImageType(buffer: Buffer): { mimeType: string; extension: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: 'image/png', extension: 'png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }
  return null;
}

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_BYTES,
    files: 1,
  },
});

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Limits & protection windows
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const SUBMISSION_ID_TTL_MS = 15 * 60 * 1000; // 15 minutes
const CONTENT_HASH_TTL_MS = 2 * 60 * 1000; // 2 minutes
const MAX_MAP_ENTRIES = 500;
const EMAIL_FETCH_TIMEOUT_MS = 10_000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s().-]{7,25}$/;
const UUID_REGEX = /^[a-zA-Z0-9_-]{8,80}$/;

const rateLimitStore = new Map<string, number[]>();
const recentSubmissionIds = new Map<string, number>();
const recentContentHashes = new Map<string, number>();
const inFlightKeys = new Set<string>();

interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  subject: string;
  service: string;
  message: string;
  submissionId: string;
  website: string;
}

type FieldErrors = Partial<
  Record<'name' | 'email' | 'phone' | 'subject' | 'message', string>
>;

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function pruneMap(map: Map<string, number>, now: number, ttlMs: number): void {
  for (const [key, timestamp] of map.entries()) {
    if (now - timestamp > ttlMs) {
      map.delete(key);
    }
  }
  while (map.size > MAX_MAP_ENTRIES) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

function checkRateLimit(clientKey: string, now: number): { allowed: boolean; retryAfterSec: number } {
  const existing = rateLimitStore.get(clientKey) ?? [];
  const active = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (active.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = active[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    rateLimitStore.set(clientKey, active);
    return { allowed: false, retryAfterSec };
  }

  active.push(now);
  rateLimitStore.set(clientKey, active);

  // Bounded cleanup
  if (rateLimitStore.size > MAX_MAP_ENTRIES) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, fresh);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function getEmailConfig(): {
  configured: boolean;
  apiKey: string;
  toEmail: string;
  fromEmail: string;
} {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL ?? '').trim();
  const fromEmail = (process.env.CONTACT_FROM_EMAIL ?? '').trim();

  // Extract address if formatted as "Name <addr@example.com>"
  const fromAngleMatch = fromEmail.match(/<([^>]+)>/);
  const fromAddress = fromAngleMatch ? fromAngleMatch[1].trim() : fromEmail;

  const configured =
    apiKey.length > 0 &&
    EMAIL_REGEX.test(toEmail) &&
    EMAIL_REGEX.test(fromAddress);

  return { configured, apiKey, toEmail, fromEmail };
}

function validatePayload(body: unknown): {
  data?: ContactPayload;
  errors?: FieldErrors;
  isSpam?: boolean;
} {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      errors: {
        message: 'Invalid request format. Please submit the form again.',
      },
    };
  }

  const record = body as Record<string, unknown>;
  const website = asTrimmedString(record.website);

  if (website.length > 0) {
    return { isSpam: true };
  }

  const name = stripHeaderControls(asTrimmedString(record.name));
  const email = stripHeaderControls(asTrimmedString(record.email)).toLowerCase();
  const phone = stripHeaderControls(asTrimmedString(record.phone));
  const businessName = stripHeaderControls(asTrimmedString(record.businessName));
  const subject = stripHeaderControls(asTrimmedString(record.subject));
  const service = stripHeaderControls(asTrimmedString(record.service));
  const message = asTrimmedString(record.message).replace(/\r\n/g, '\n');
  const rawSubmissionId = asTrimmedString(record.submissionId);
  const submissionId = UUID_REGEX.test(rawSubmissionId) ? rawSubmissionId : '';

  const errors: FieldErrors = {};

  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address (for example, name@domain.com).';
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid phone number or leave this field blank.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please enter a subject (at least 3 characters).';
  } else if (subject.length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  if (message.length < 15) {
    errors.message = 'Please enter a message of at least 15 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be 3,000 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    data: {
      name,
      email,
      phone,
      businessName: businessName.slice(0, 120),
      subject,
      service: service.slice(0, 120),
      message,
      submissionId,
      website,
    },
  };
}

function buildEmailContent(data: ContactPayload): {
  emailSubject: string;
  text: string;
  html: string;
} {
  const emailSubject = `[BrightWave Inquiry] ${data.subject}`;

  const lines = [
    'New website inquiry submitted via BrightWave Studio contact form.',
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : 'Phone: Not provided',
    data.businessName ? `Business: ${data.businessName}` : 'Business: Not provided',
    data.service ? `Service Interest: ${data.service}` : 'Service Interest: Not specified',
    `Subject: ${data.subject}`,
    '',
    'Message:',
    data.message,
  ];

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6; max-width: 600px;">
      <h2 style="margin: 0 0 16px; color: #0b1324;">New Website Inquiry</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr><td style="padding: 6px 0; color: #475569; width: 140px;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(data.name)}</td></tr>
        <tr><td style="padding: 6px 0; color: #475569;"><strong>Email</strong></td><td style="padding: 6px 0;">${escapeHtml(data.email)}</td></tr>
        <tr><td style="padding: 6px 0; color: #475569;"><strong>Phone</strong></td><td style="padding: 6px 0;">${escapeHtml(data.phone || 'Not provided')}</td></tr>
        <tr><td style="padding: 6px 0; color: #475569;"><strong>Business</strong></td><td style="padding: 6px 0;">${escapeHtml(data.businessName || 'Not provided')}</td></tr>
        <tr><td style="padding: 6px 0; color: #475569;"><strong>Service</strong></td><td style="padding: 6px 0;">${escapeHtml(data.service || 'Not specified')}</td></tr>
        <tr><td style="padding: 6px 0; color: #475569;"><strong>Subject</strong></td><td style="padding: 6px 0;">${escapeHtml(data.subject)}</td></tr>
      </table>
      <div style="padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; white-space: pre-wrap;">${escapeHtml(data.message)}</div>
    </div>
  `.trim();

  return {
    emailSubject,
    text: lines.join('\n'),
    html,
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Baseline security headers (avoid X-Frame-Options so preview iframe continues working)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/contact/status', (_req: Request, res: Response) => {
    const config = getEmailConfig();
    res.json({
      configured: config.configured,
    });
  });

  app.post(
    '/api/contact',
    express.json({ limit: '16kb' }),
    async (req: Request, res: Response) => {
      const now = Date.now();
      pruneMap(recentSubmissionIds, now, SUBMISSION_ID_TTL_MS);
      pruneMap(recentContentHashes, now, CONTENT_HASH_TTL_MS);

      const clientKey = req.ip || 'unknown';
      const rateCheck = checkRateLimit(clientKey, now);
      if (!rateCheck.allowed) {
        res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
        res.status(429).json({
          code: 'RATE_LIMITED',
          error:
            'Too many submissions from this connection. Please wait a few minutes and try again.',
        });
        return;
      }

      const validation = validatePayload(req.body);
      if (validation.isSpam) {
        res.status(400).json({
          code: 'INVALID_SUBMISSION',
          error: 'This submission could not be processed. Please try again.',
        });
        return;
      }

      if (validation.errors || !validation.data) {
        res.status(400).json({
          code: 'VALIDATION_ERROR',
          error: 'Please correct the highlighted fields and try again.',
          fieldErrors: validation.errors ?? {},
        });
        return;
      }

      const data = validation.data;
      const contentHash = crypto
        .createHash('sha256')
        .update(`${data.email}|${data.subject}|${data.message}`)
        .digest('hex');

      // Guard against duplicate or simultaneous rapid submissions
      if (
        (data.submissionId && recentSubmissionIds.has(data.submissionId)) ||
        recentContentHashes.has(contentHash) ||
        inFlightKeys.has(contentHash) ||
        (data.submissionId && inFlightKeys.has(data.submissionId))
      ) {
        res.status(409).json({
          code: 'DUPLICATE_SUBMISSION',
          error:
            'This inquiry appears to have already been submitted. Please wait a moment before sending another message.',
        });
        return;
      }

      const config = getEmailConfig();
      if (!config.configured) {
        res.status(503).json({
          code: 'EMAIL_NOT_CONFIGURED',
          error:
            'Email delivery is not configured on the server yet. Your message was not sent. Please configure RESEND_API_KEY, CONTACT_TO_EMAIL, and CONTACT_FROM_EMAIL in server environment settings.',
        });
        return;
      }

      inFlightKeys.add(contentHash);
      if (data.submissionId) inFlightKeys.add(data.submissionId);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), EMAIL_FETCH_TIMEOUT_MS);

      try {
        const { emailSubject, text, html } = buildEmailContent(data);

        const upstreamResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: config.fromEmail,
            to: [config.toEmail],
            reply_to: data.email,
            subject: emailSubject,
            text,
            html,
          }),
          signal: controller.signal,
        });

        if (!upstreamResponse.ok) {
          console.error(
            `[contact] Email provider rejected submission with status ${upstreamResponse.status}`
          );
          res.status(502).json({
            code: 'DELIVERY_FAILED',
            error:
              'We could not deliver your message right now due to an email service error. Your message was not sent—please try again or contact us directly via email or WhatsApp.',
          });
          return;
        }

        const completedAt = Date.now();
        recentContentHashes.set(contentHash, completedAt);
        if (data.submissionId) {
          recentSubmissionIds.set(data.submissionId, completedAt);
        }

        res.status(200).json({
          ok: true,
          message: 'Your inquiry has been delivered. Thank you for reaching out.',
        });
      } catch (err) {
        const isTimeout =
          err instanceof Error && err.name === 'AbortError';
        console.error(
          `[contact] Delivery request failed (${isTimeout ? 'timeout' : 'network error'})`
        );
        res.status(isTimeout ? 504 : 502).json({
          code: isTimeout ? 'DELIVERY_TIMEOUT' : 'DELIVERY_FAILED',
          error: isTimeout
            ? 'The email service took too long to respond, so we could not confirm delivery. Please try again in a moment.'
            : 'Unable to reach the email service right now. Your message was not sent—please try again or use WhatsApp.',
        });
      } finally {
        clearTimeout(timeoutId);
        inFlightKeys.delete(contentHash);
        if (data.submissionId) inFlightKeys.delete(data.submissionId);
      }
    }
  );

  // Handle malformed JSON / oversized payloads cleanly
  app.use((err: Error & { status?: number; type?: string }, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/')) {
      if (err.type === 'entity.too.large') {
        res.status(413).json({
          code: 'PAYLOAD_TOO_LARGE',
          error: 'Your message is too large to submit. Please shorten it and try again.',
        });
        return;
      }
      if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
        res.status(400).json({
          code: 'INVALID_JSON',
          error: 'Invalid request payload. Please try submitting the form again.',
        });
        return;
      }
    }
    next(err);
  });

  // ---------------------------------------------------------------------------
  // Permanent Birthday Memories API (Cloud SQL PostgreSQL + Firebase Auth)
  // ---------------------------------------------------------------------------

  // Public: list all approved memories (metadata only, lightweight)
  app.get('/api/memories', async (_req: Request, res: Response) => {
    try {
      const items = await listApprovedMemories();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ memories: items });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load saved memories right now.';
      res.status(500).json({ error: message });
    }
  });

  // Public: serve persisted image binary for an approved memory
  app.get('/api/memories/:id/image', async (req: Request, res: Response) => {
    const id = String(req.params.id ?? '');
    if (!ALLOWED_MEMORY_ID.test(id)) {
      res.status(400).json({ error: 'Invalid photograph identifier.' });
      return;
    }

    try {
      const image = await getApprovedMemoryImage(id);
      if (!image) {
        res.status(404).json({ error: 'Photograph not found.' });
        return;
      }

      const etag = `"${id}-${image.updatedAt.getTime()}"`;
      if (req.headers['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }

      res.setHeader('Content-Type', image.mimeType);
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('ETag', etag);
      res.status(200).send(image.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load photograph right now.';
      res.status(500).json({ error: message });
    }
  });

  // Authenticated: sync signed-in user and report management access
  app.get('/api/memories/me', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const email = req.user?.email ?? '';
      const displayName =
        typeof req.user?.name === 'string' ? req.user.name : '';
      const user = await syncUserAndCheckAccess(req.user!.uid, email, displayName);
      res.json({ user });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to verify account access.';
      res.status(500).json({ error: message });
    }
  });

  // Manager/Owner only: list authorized emails
  app.get(
    '/api/memories/authorized-emails',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error: 'Only authorized family managers can view access settings.',
          });
          return;
        }
        const emails = await listAuthorizedEmails();
        res.json({ emails });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to load authorized emails.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Manager/Owner only: authorize an additional family member email (e.g. Jyoti Aunty)
  app.post(
    '/api/memories/authorized-emails',
    requireAuth,
    express.json({ limit: '4kb' }),
    async (req: AuthRequest, res: Response) => {
      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error: 'Only authorized family managers can grant upload access.',
          });
          return;
        }

        const rawEmail = asTrimmedString((req.body as Record<string, unknown>)?.email).toLowerCase();
        if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
          res.status(400).json({ error: 'Please enter a valid email address.' });
          return;
        }

        const added = await addAuthorizedEmail(rawEmail, req.user!.uid);
        res.status(201).json({ entry: added });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to add authorized email.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Manager/Owner only: revoke an authorized email (primary owner cannot be removed)
  app.delete(
    '/api/memories/authorized-emails/:email',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error: 'Only authorized family managers can update upload access.',
          });
          return;
        }

        const targetEmail = decodeURIComponent(String(req.params.email ?? '')).trim().toLowerCase();
        if (!EMAIL_REGEX.test(targetEmail)) {
          res.status(400).json({ error: 'Invalid email address.' });
          return;
        }

        const removed = await removeAuthorizedEmail(targetEmail);
        if (!removed) {
          res.status(400).json({
            error: 'Primary owner access cannot be removed, or email was not found.',
          });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to remove authorized email.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Manager/Owner only: upload a single verified photograph (up to 10 MB)
  app.post(
    '/api/memories',
    requireAuth,
    (req: AuthRequest, res: Response, next: NextFunction) => {
      photoUpload.single('file')(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({
              error: 'This photograph is larger than 10 MB. Please choose a smaller image.',
            });
            return;
          }
          res.status(400).json({
            error: 'Could not process the uploaded file. Please try selecting it again.',
          });
          return;
        }
        if (err) {
          res.status(400).json({
            error: 'Unsupported upload request. Please select a JPG, PNG, or WEBP photograph.',
          });
          return;
        }
        next();
      });
    },
    async (req: AuthRequest, res: Response) => {
      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error:
              'Your account can view memories, but is not yet authorized to upload photographs. Ask the family organizer to add your email.',
          });
          return;
        }

        const file = req.file;
        if (!file || !file.buffer || file.buffer.length === 0) {
          res.status(400).json({
            error: 'Please select a photograph file before uploading.',
          });
          return;
        }

        if (file.buffer.length > MAX_PHOTO_BYTES) {
          res.status(413).json({
            error: 'This photograph exceeds the 10 MB limit.',
          });
          return;
        }

        const detected = detectImageType(file.buffer);
        if (!detected) {
          res.status(415).json({
            error:
              'Unsupported file format. Please upload only JPG, JPEG, PNG, or WEBP photographs.',
          });
          return;
        }

        const body = (req.body ?? {}) as Record<string, unknown>;
        const caption = asTrimmedString(body.caption).slice(0, 400);
        const rawWidth = Number(body.width);
        const rawHeight = Number(body.height);
        const width =
          Number.isFinite(rawWidth) && rawWidth > 0 && rawWidth <= 20000
            ? Math.round(rawWidth)
            : null;
        const height =
          Number.isFinite(rawHeight) && rawHeight > 0 && rawHeight <= 20000
            ? Math.round(rawHeight)
            : null;

        const safeOriginalName = path
          .basename(file.originalname || `memory.${detected.extension}`)
          .replace(/[^\w.\- ]+/g, '_')
          .slice(0, 180);

        const created = await createMemoryWithBlob({
          originalFilename: safeOriginalName,
          caption,
          mimeType: detected.mimeType,
          extension: detected.extension,
          buffer: file.buffer,
          width,
          height,
          uploadedByUserId: user.id,
          uploadedByEmail: user.email,
        });

        res.status(201).json({ memory: created });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Upload failed. Please try again.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Manager/Owner only: edit a memory caption
  app.patch(
    '/api/memories/:id',
    requireAuth,
    express.json({ limit: '4kb' }),
    async (req: AuthRequest, res: Response) => {
      const id = String(req.params.id ?? '');
      if (!ALLOWED_MEMORY_ID.test(id)) {
        res.status(400).json({ error: 'Invalid photograph identifier.' });
        return;
      }

      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error: 'Only authorized family managers can edit captions.',
          });
          return;
        }

        const caption = asTrimmedString((req.body as Record<string, unknown>)?.caption).slice(0, 400);
        const updated = await updateMemoryCaption(id, caption);
        if (!updated) {
          res.status(404).json({ error: 'Photograph not found.' });
          return;
        }
        res.json({ memory: updated });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Could not update caption.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Manager/Owner only: delete a memory permanently
  app.delete(
    '/api/memories/:id',
    requireAuth,
    async (req: AuthRequest, res: Response) => {
      const id = String(req.params.id ?? '');
      if (!ALLOWED_MEMORY_ID.test(id)) {
        res.status(400).json({ error: 'Invalid photograph identifier.' });
        return;
      }

      try {
        const user = await syncUserAndCheckAccess(
          req.user!.uid,
          req.user?.email ?? '',
          typeof req.user?.name === 'string' ? req.user.name : '',
        );
        if (!user.canManage) {
          res.status(403).json({
            error: 'Only authorized family managers can delete photographs.',
          });
          return;
        }

        const deleted = await deleteMemoryById(id);
        if (!deleted) {
          res.status(404).json({ error: 'Photograph not found.' });
          return;
        }
        res.json({ ok: true });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Could not delete photograph.';
        res.status(500).json({ error: message });
      }
    },
  );

  // Explicit JSON 404 for unknown API endpoints
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      code: 'NOT_FOUND',
      error: 'API endpoint not found.',
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    const config = getEmailConfig();
    console.log(
      `[server] BrightWave Studio listening on http://localhost:${PORT} (contact email ${
        config.configured ? 'configured' : 'not yet configured'
      })`
    );
  });
}

createApp().catch((err) => {
  console.error('[server] Failed to start server:', err);
  process.exit(1);
});
