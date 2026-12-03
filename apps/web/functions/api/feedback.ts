// Cloudflare Pages Function: POST /api/feedback
// Receives bug reports, feature suggestions, and new app requests from apps4all.mauriciosg.com
// without requiring a GitHub account, and opens a structured Issue in RedStabros/apps-4all.
// Configure secret `GITHUB_FEEDBACK_TOKEN` (fine-grained PAT with `Issues: Write` on RedStabros/apps-4all)
// in Cloudflare Pages -> Settings -> Environment Variables.

interface Env {
  GITHUB_FEEDBACK_TOKEN?: string;
  GITHUB_REPO?: string;
}

interface FeedbackPayload {
  type?: string;
  app?: string;
  version?: string;
  title?: string;
  description?: string;
  device?: string;
  contact?: string;
  lang?: string;
  website?: string; // honeypot
}

const ALLOWED_ORIGINS = new Set([
  'https://apps4all.mauriciosg.com',
  'https://apps-4all.pages.dev',
  'http://localhost:4321',
  'http://127.0.0.1:4321',
]);

const VALID_TYPES = new Set(['bug', 'enhancement', 'app-request']);

function corsHeaders(origin: string | null): Record<string, string> {
  const allow = origin && ALLOWED_ORIGINS.has(origin) ? origin : 'https://apps4all.mauriciosg.com';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

function sanitizeLine(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeBlock(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

export async function onRequestOptions(context: { request: Request }) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(context.request.headers.get('Origin')),
  });
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const headers = corsHeaders(context.request.headers.get('Origin'));

  let body: FeedbackPayload;
  try {
    body = (await context.request.json()) as FeedbackPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers,
    });
  }

  // Silent honeypot drop for bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return new Response(JSON.stringify({ ok: true, issueNumber: 0 }), {
      status: 200,
      headers,
    });
  }

  const type = VALID_TYPES.has(String(body.type)) ? String(body.type) : 'bug';
  const app = sanitizeLine(body.app || 'ecosystem', 60);
  const version = sanitizeLine(body.version, 24);
  const title = sanitizeLine(body.title, 140);
  const description = sanitizeBlock(body.description, 3000);
  const device = sanitizeLine(body.device, 120);
  const contact = sanitizeLine(body.contact, 120);
  const lang = sanitizeLine(body.lang || 'es', 12);

  if (title.length < 5) {
    return new Response(JSON.stringify({ ok: false, error: 'Title must be at least 5 characters.' }), {
      status: 400,
      headers,
    });
  }
  if (description.length < 15) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Description must be at least 15 characters.' }),
      { status: 400, headers }
    );
  }

  const token = context.env.GITHUB_FEEDBACK_TOKEN;
  const repo = context.env.GITHUB_REPO || 'RedStabros/apps-4all';

  if (!token) {
    return new Response(
      JSON.stringify({
        ok: false,
        fallbackMailto: true,
        error: 'Feedback endpoint is not configured yet.',
      }),
      { status: 503, headers }
    );
  }

  const prefixMap: Record<string, string> = {
    bug: '[Bug]',
    enhancement: '[Mejora]',
    'app-request': '[Nueva App]',
  };
  const labelMap: Record<string, string[]> = {
    bug: ['bug'],
    enhancement: ['enhancement'],
    'app-request': ['enhancement'],
  };

  const issueTitle = `${prefixMap[type]} [${app}${version ? ` v${version}` : ''}] ${title}`;
  const issueLines = [
    `### ${prefixMap[type]} Reporte desde el Portal 4All`,
    '',
    `- **Tipo:** \`${type}\``,
    `- **App:** \`${app}\``,
    version ? `- **Versión:** \`v${version}\`` : null,
    device ? `- **Dispositivo / Android:** ${device}` : null,
    `- **Idioma:** \`${lang}\``,
    contact ? `- **Contacto opcional:** ${contact}` : null,
    '',
    '### Descripción',
    description,
    '',
    '---',
    '_Enviado desde `https://apps4all.mauriciosg.com` (sin cuenta, 0 telemetría)._',
  ].filter((line): line is string => line !== null);

  try {
    const ghRes = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'apps4all-feedback-worker/1.0',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: issueTitle,
        body: issueLines.join('\n'),
        labels: labelMap[type],
      }),
    });

    if (!ghRes.ok) {
      const errText = await ghRes.text();
      return new Response(
        JSON.stringify({
          ok: false,
          fallbackMailto: true,
          error: `GitHub API error (${ghRes.status})`,
          detail: errText.slice(0, 200),
        }),
        { status: 502, headers }
      );
    }

    const created = (await ghRes.json()) as { number: number; html_url: string };
    return new Response(
      JSON.stringify({
        ok: true,
        issueNumber: created.number,
        issueUrl: created.html_url,
      }),
      { status: 201, headers }
    );
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        fallbackMailto: true,
        error: 'Network error while submitting feedback.',
      }),
      { status: 502, headers }
    );
  }
}

