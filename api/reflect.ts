import type { VercelRequest, VercelResponse } from '@vercel/node';
import { assessSafetyRisk, buildSafetyInterventionPayload } from '../shared/safety';
import { reflectionApiRequestSchema } from '../shared/validation';
import { verifyCallerIdentity } from './_lib/authVerify';
import { GeminiServiceError, generateMindelyReflection } from './_lib/geminiReflect';
import { checkRateLimit } from './_lib/rateLimit';

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const authResult = await verifyCallerIdentity(req);
  if (!authResult.ok) {
    return res.status(authResult.status).json({ error: authResult.message });
  }

  const rateKey = authResult.caller.isDemo
    ? `demo:${getClientIp(req)}`
    : `user:${authResult.caller.uid}`;
  const rate = checkRateLimit(rateKey, authResult.caller.isDemo ? 6 : 15, 60_000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    return res.status(429).json({
      error: `Please wait ${rate.retryAfterSeconds} seconds before requesting another reflection.`,
    });
  }

  const parsed = reflectionApiRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid reflection request.';
    return res.status(400).json({ error: firstIssue });
  }

  // Run deterministic safety check before any AI call
  const combinedInput = [parsed.data.userEntry, parsed.data.followUpAnswer ?? ''].join('\n');
  const safetyAssessment = assessSafetyRisk(combinedInput);

  if (safetyAssessment.isHighRisk) {
    return res.status(200).json({
      status: 'safety_intervention',
      safety: buildSafetyInterventionPayload(safetyAssessment),
      provider: 'safety-guard',
    });
  }

  try {
    const { reflection, model } = await generateMindelyReflection(parsed.data);
    return res.status(200).json({
      status: 'ok',
      reflection,
      provider: 'gemini',
      model,
    });
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      return res.status(error.status).json({
        error: error.message,
        code: error.code,
      });
    }
    return res.status(500).json({
      error: 'An unexpected server error occurred while preparing your reflection.',
    });
  }
}
