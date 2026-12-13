import type { VercelRequest } from '@vercel/node';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
);

export interface VerifiedCaller {
  uid: string;
  isDemo: boolean;
}

export async function verifyCallerIdentity(
  req: VercelRequest,
): Promise<{ ok: true; caller: VerifiedCaller } | { ok: false; status: number; message: string }> {
  const authHeader = req.headers.authorization;
  const isDemoHeader = req.headers['x-mindely-demo'] === 'true';
  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return { ok: false, status: 401, message: 'Missing authentication token.' };
    }
    if (!projectId) {
      return {
        ok: false,
        status: 500,
        message: 'Server authentication project ID is not configured.',
      };
    }

    try {
      const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
      });

      const sub = typeof payload.sub === 'string' ? payload.sub : '';
      if (!sub) {
        return { ok: false, status: 401, message: 'Invalid authentication subject.' };
      }

      return { ok: true, caller: { uid: sub, isDemo: false } };
    } catch {
      return {
        ok: false,
        status: 401,
        message: 'Your session could not be verified. Please sign in again.',
      };
    }
  }

  const allowDemo = process.env.ALLOW_DEMO_AI_REFLECTION !== 'false';
  if (isDemoHeader && allowDemo) {
    return { ok: true, caller: { uid: 'demo-session', isDemo: true } };
  }

  return {
    ok: false,
    status: 401,
    message: 'Authentication is required to access AI reflections.',
  };
}
