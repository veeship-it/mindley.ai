import type { VercelRequest, VercelResponse } from '@vercel/node';
import { describe, expect, it, vi } from 'vitest';
import { parseGeminiJsonResponse } from './_lib/geminiReflect';
import handler from './reflect';

function createMockRes() {
  const headers: Record<string, string> = {};
  const res = {
    statusCode: 200,
    body: null as unknown,
    setHeader(name: string, value: string) {
      headers[name] = value;
      return this;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
    headers,
  };
  return res as unknown as VercelResponse & {
    statusCode: number;
    body: unknown;
    headers: Record<string, string>;
  };
}

describe('parseGeminiJsonResponse', () => {
  it('parses clean or fenced structured Gemini JSON responses', () => {
    const raw = `\`\`\`json
    {
      "acknowledgement": "Thank you for sharing how tired you feel.",
      "reflection": "Balancing classes and family expectations takes quiet energy.",
      "possibleThemes": ["Possibly carrying silent pressure to keep everyone happy"],
      "gentleQuestion": "What would feel kindest toward yourself tonight?",
      "practicalNextSteps": ["Step away from screens for 15 minutes and drink water."],
      "authorityReminder": "You know your own context best and can adjust any idea here."
    }
    \`\`\``;
    const parsed = parseGeminiJsonResponse(raw);
    expect(parsed.possibleThemes).toHaveLength(1);
    expect(parsed.practicalNextSteps).toHaveLength(1);
  });

  it('rejects malformed JSON or incomplete schemas', () => {
    expect(() => parseGeminiJsonResponse('not json')).toThrow();
    expect(() => parseGeminiJsonResponse('{"acknowledgement": "hi"}')).toThrow();
  });
});

describe('POST /api/reflect handler', () => {
  it('rejects non-POST methods with 405', async () => {
    const req = { method: 'GET', headers: {} } as unknown as VercelRequest;
    const res = createMockRes();
    await handler(req, res);
    expect(res.statusCode).toBe(405);
  });

  it('rejects unauthenticated requests without demo header', async () => {
    const req = {
      method: 'POST',
      headers: {},
      body: {},
    } as unknown as VercelRequest;
    const res = createMockRes();
    await handler(req, res);
    expect(res.statusCode).toBe(401);
  });

  it('rejects requests missing explicitConsent=true', async () => {
    const req = {
      method: 'POST',
      headers: { 'x-mindely-demo': 'true' },
      socket: { remoteAddress: '10.0.0.1' },
      body: {
        emotions: ['anxious'],
        userEntry: 'I feel overwhelmed by everything on my plate.',
        explicitConsent: false,
      },
    } as unknown as VercelRequest;
    const res = createMockRes();
    await handler(req, res);
    expect(res.statusCode).toBe(400);
  });

  it('returns safety_intervention immediately on high-risk input without calling Gemini', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const req = {
      method: 'POST',
      headers: { 'x-mindely-demo': 'true' },
      socket: { remoteAddress: '10.0.0.2' },
      body: {
        emotions: ['sad'],
        userEntry: 'I feel like hurting myself tonight and cannot stay safe.',
        explicitConsent: true,
      },
    } as unknown as VercelRequest;
    const res = createMockRes();
    await handler(req, res);
    expect(res.statusCode).toBe(200);
    expect((res.body as { status: string }).status).toBe('safety_intervention');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('returns 503 with honest fallback error when GEMINI_API_KEY is not configured', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const req = {
      method: 'POST',
      headers: { 'x-mindely-demo': 'true' },
      socket: { remoteAddress: '10.0.0.3' },
      body: {
        emotions: ['overwhelmed'],
        userEntry: 'I have three deadlines this week and feel really stretched.',
        explicitConsent: true,
      },
    } as unknown as VercelRequest;
    const res = createMockRes();
    await handler(req, res);

    expect(res.statusCode).toBe(503);
    expect((res.body as { error: string }).error).toMatch(/GEMINI_API_KEY/i);

    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  });
});
