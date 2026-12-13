import type { ReflectionApiResponse } from '../../shared/types';
import type { ReflectionApiRequest } from '../../shared/validation';

export async function requestAIReflection(
  payload: ReflectionApiRequest,
  options: { authToken: string | null; isDemo: boolean },
): Promise<ReflectionApiResponse> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options.authToken) {
    headers.Authorization = `Bearer ${options.authToken}`;
  } else if (options.isDemo) {
    headers['x-mindely-demo'] = 'true';
  }

  const response = await fetch('/api/reflect', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    if (response.status === 404) {
      throw new Error(
        'The AI reflection endpoint (/api/reflect) was not found. If running locally, start with "npx vercel dev" or deploy to Vercel.',
      );
    }
    throw new Error('Could not read the server response. Please try again.');
  }

  if (!response.ok) {
    const serverMessage =
      typeof body === 'object' && body !== null && 'error' in body
        ? String((body as { error?: unknown }).error)
        : 'Unable to reach the AI reflection service right now.';
    throw new Error(serverMessage);
  }

  return body as ReflectionApiResponse;
}
