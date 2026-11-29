// Cloudflare Pages Function for TSGN Titans Club CMS Live Sync
// Supports Cloudflare KV binding (TITANS_KV / KV / STORAGE / TOURNAMENT_KV)
// with graceful edge-memory fallback when KV is not yet attached.

interface Env {
  TITANS_KV?: {
    get: (key: string, type?: 'json' | 'text') => Promise<unknown>;
    put: (key: string, value: string) => Promise<void>;
  };
  KV?: Env['TITANS_KV'];
  STORAGE?: Env['TITANS_KV'];
  TOURNAMENT_KV?: Env['TITANS_KV'];
}

let memoryCache: unknown = null;

const getKV = (env: Env) =>
  env.TITANS_KV || env.KV || env.STORAGE || env.TOURNAMENT_KV;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export const onRequestOptions = async () =>
  new Response(null, {
    status: 204,
    headers: { ...corsHeaders, 'Access-Control-Max-Age': '86400' },
  });

export const onRequestGet = async (context: { env: Env }) => {
  const kv = getKV(context.env);
  try {
    if (kv) {
      const data = await kv.get('tsgn_titans_club_v1', 'json');
      if (data) {
        return new Response(JSON.stringify(data), {
          headers: {
            ...corsHeaders,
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
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          'X-Storage-Backend': 'edge_memory',
        },
      });
    }

    return new Response(
      JSON.stringify({ status: 'no_remote_data', storage: kv ? 'cloudflare_kv' : 'edge_memory' }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
          'X-Storage-Backend': kv ? 'cloudflare_kv' : 'edge_memory',
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  try {
    const body = await context.request.json();
    if (!body || typeof body !== 'object') {
      return new Response(JSON.stringify({ error: 'Invalid club data payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    memoryCache = body;
    const kv = getKV(context.env);

    if (kv) {
      await kv.put('tsgn_titans_club_v1', JSON.stringify(body));
      return new Response(
        JSON.stringify({ success: true, storage: 'cloudflare_kv', savedAt: new Date().toISOString() }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ success: true, storage: 'edge_memory', savedAt: new Date().toISOString() }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to save club data';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};
