import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  return res.status(200).json({
    ok: true,
    service: 'mindely-ai-api',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    firebaseVerificationConfigured: Boolean(
      process.env.FIREBASE_PROJECT_ID?.trim() || process.env.VITE_FIREBASE_PROJECT_ID?.trim(),
    ),
    demoAiEnabled: process.env.ALLOW_DEMO_AI_REFLECTION !== 'false',
  });
}
