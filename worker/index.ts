// Cloudflare Worker entrypoint for TSGN Titans (titanscricket.eu)
// Serves /api/club-data (backed by Cloudflare KV binding TITANS_KV / KV / STORAGE
// with graceful edge-memory fallback) and delegates all other routes to static ./dist assets.

interface KVLike {
  get: (key: string, type?: 'json' | 'text') => Promise<unknown>;
  put: (key: string, value: string) => Promise<void>;
}

interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  TITANS_KV?: KVLike;
  KV?: KVLike;
  STORAGE?: KVLike;
}

let memoryCache: unknown = null;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const getKV = (env: Env): KVLike | undefined =>
  env.TITANS_KV || env.KV || env.STORAGE;

async function handleClubData(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...CORS_HEADERS, 'Access-Control-Max-Age': '86400' },
    });
  }

  const kv = getKV(env);

  if (request.method === 'GET') {
    try {
      if (kv) {
        const data = await kv.get('tsgn_titans_club_v1', 'json');
        if (data) {
          return new Response(JSON.stringify(data), {
            headers: {
              ...CORS_HEADERS,
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store',
              'X-Storage-Backend': 'cloudflare_kv',
            },
          });
        }
      }

      if (memoryCache) {
        return new Response(JSON.stringify(memoryCache), {
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
            'X-Storage-Backend': 'edge_memory',
          },
        });
      }

      return new Response(
        JSON.stringify({
          status: 'no_remote_data',
          storage: kv ? 'cloudflare_kv' : 'edge_memory',
        }),
        {
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
            'X-Storage-Backend': kv ? 'cloudflare_kv' : 'edge_memory',
          },
        }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Server error';
      console.error(JSON.stringify({ level: 'error', route: '/api/club-data', method: 'GET', message }));
      return new Response(JSON.stringify({ error: message }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      if (!body || typeof body !== 'object') {
        return new Response(JSON.stringify({ error: 'Invalid club data payload' }), {
          status: 400,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      }

      memoryCache = body;

      if (kv) {
        await kv.put('tsgn_titans_club_v1', JSON.stringify(body));
        return new Response(
          JSON.stringify({
            success: true,
            storage: 'cloudflare_kv',
            savedAt: new Date().toISOString(),
          }),
          {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          storage: 'edge_memory',
          savedAt: new Date().toISOString(),
        }),
        {
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save club data';
      console.error(JSON.stringify({ level: 'error', route: '/api/club-data', method: 'POST', message }));
      return new Response(JSON.stringify({ error: message }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }
  }

  return new Response(JSON.stringify({ error: 'Method not allowed' }), {
    status: 405,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/club-data') {
      return handleClubData(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
