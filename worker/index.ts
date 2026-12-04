// Cloudflare Worker entrypoint for Titans Cricket Club (titanscricket.eu)
// Serves:
//  - /api/club-data   (GET/POST club roster, matches, gallery backed by TITANS_KV)
//  - /api/analytics   (GET/POST privacy-first zero-cookie club & sponsor analytics)
//  - /api/poll        (GET/POST live "Titan of the Match" community voting)
// Delegates all other routes to static ./dist SPA assets.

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

interface ClubAnalytics {
  totalViews: number;
  dailyViews: Record<string, number>;
  sections: Record<string, number>;
  players: Record<string, { name: string; views: number }>;
  sponsorClicks: Record<string, number>;
  socialClicks: Record<string, number>;
  engagements: {
    xiPosters: number;
    pollVotes: number;
    inquiries: number;
    fantasyClicks: number;
  };
  updatedAt: string;
}

interface PollOption {
  id: string;
  label: string;
  sub: string;
  votes: number;
}

interface ClubPoll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  updatedAt: string;
}

const BEHOLD_FEED_URL = 'https://feeds.behold.so/ZIGX4oc8EbwTuZAk20yb';
const IG_CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

let memoryClubCache: unknown = null;
let memoryAnalyticsCache: ClubAnalytics | null = null;
let memoryPollCache: ClubPoll | null = null;
let memoryIgCache: { fetchedAt: number; data: unknown } | null = null;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const getKV = (env: Env): KVLike | undefined =>
  env.TITANS_KV || env.KV || env.STORAGE;

const jsonResponse = (body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });

function createDefaultAnalytics(): ClubAnalytics {
  return {
    totalViews: 0,
    dailyViews: {},
    sections: {
      intro: 0,
      squad: 0,
      stats: 0,
      journey: 0,
      matchday: 0,
      gallery: 0,
      contact: 0,
    },
    players: {},
    sponsorClicks: {
      'time:matters': 0,
    },
    socialClicks: {
      instagram: 0,
      cricheroes: 0,
    },
    engagements: {
      xiPosters: 0,
      pollVotes: 0,
      inquiries: 0,
      fantasyClicks: 0,
    },
    updatedAt: new Date().toISOString(),
  };
}

function createDefaultPoll(): ClubPoll {
  return {
    id: 'titans-sunday-mvp-2026',
    question: 'WHO STEALS THE SHOW NEXT SUNDAY?',
    options: [
      { id: 'tt-2', label: 'Bharat Bandaru', sub: '#2 · 7W @ 4.57 Econ · MVP Leader', votes: 0 },
      { id: 'tt-13', label: 'Sagar Rajguru', sub: '#13 · 69 (29) · 8 Sixes Blitz', votes: 0 },
      { id: 'tt-17', label: 'Srihari Nandamuri', sub: '#17 · 148 SR & 5W @ 4.25 Econ', votes: 0 },
      { id: 'tt-4', label: 'Dhananjay Shellikeri', sub: '#4 · 7 Wickets & 2 Run-Outs', votes: 0 },
      { id: 'tt-16', label: 'Shivakumar Mariyappa', sub: '#16 · 5W, 3 Sixes & 4 Catches', votes: 0 },
    ],
    totalVotes: 0,
    updatedAt: new Date().toISOString(),
  };
}

async function loadAnalytics(env: Env): Promise<ClubAnalytics> {
  const kv = getKV(env);
  if (kv) {
    const stored = (await kv.get('titans_analytics_v1', 'json')) as Partial<ClubAnalytics> | null;
    if (stored && typeof stored === 'object') {
      const def = createDefaultAnalytics();
      return {
        ...def,
        ...stored,
        sections: { ...def.sections, ...(stored.sections || {}) },
        sponsorClicks: { ...def.sponsorClicks, ...(stored.sponsorClicks || {}) },
        socialClicks: { ...def.socialClicks, ...(stored.socialClicks || {}) },
        engagements: { ...def.engagements, ...(stored.engagements || {}) },
        players: stored.players || {},
        dailyViews: stored.dailyViews || {},
      };
    }
  }
  return memoryAnalyticsCache || createDefaultAnalytics();
}

async function saveAnalytics(env: Env, analytics: ClubAnalytics): Promise<void> {
  analytics.updatedAt = new Date().toISOString();
  // Prune dailyViews to last 14 days
  const keys = Object.keys(analytics.dailyViews).sort();
  if (keys.length > 14) {
    for (const oldKey of keys.slice(0, keys.length - 14)) {
      delete analytics.dailyViews[oldKey];
    }
  }
  memoryAnalyticsCache = analytics;
  const kv = getKV(env);
  if (kv) {
    await kv.put('titans_analytics_v1', JSON.stringify(analytics));
  }
}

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
        const data = await kv.get('titans_club_v2', 'json');
        if (data) {
          return jsonResponse(data, 200, { 'X-Storage-Backend': 'cloudflare_kv' });
        }
      }

      if (memoryClubCache) {
        return jsonResponse(memoryClubCache, 200, { 'X-Storage-Backend': 'edge_memory' });
      }

      return jsonResponse(
        { status: 'no_remote_data', storage: kv ? 'cloudflare_kv' : 'edge_memory' },
        200,
        { 'X-Storage-Backend': kv ? 'cloudflare_kv' : 'edge_memory' }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Server error';
      console.error(JSON.stringify({ level: 'error', route: '/api/club-data', method: 'GET', message }));
      return jsonResponse({ error: message }, 500);
    }
  }

  if (request.method === 'POST') {
    try {
      const body = await request.json();
      if (!body || typeof body !== 'object') {
        return jsonResponse({ error: 'Invalid club data payload' }, 400);
      }

      memoryClubCache = body;

      if (kv) {
        await kv.put('titans_club_v2', JSON.stringify(body));
        return jsonResponse({
          success: true,
          storage: 'cloudflare_kv',
          savedAt: new Date().toISOString(),
        });
      }

      return jsonResponse({
        success: true,
        storage: 'edge_memory',
        savedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save club data';
      console.error(JSON.stringify({ level: 'error', route: '/api/club-data', method: 'POST', message }));
      return jsonResponse({ error: message }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handleAnalytics(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...CORS_HEADERS, 'Access-Control-Max-Age': '86400' },
    });
  }

  const kv = getKV(env);

  if (request.method === 'GET') {
    try {
      const analytics = await loadAnalytics(env);
      return jsonResponse(analytics, 200, {
        'X-Storage-Backend': kv ? 'cloudflare_kv' : 'edge_memory',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Analytics load error';
      return jsonResponse({ error: message }, 500);
    }
  }

  if (request.method === 'POST') {
    try {
      const body = (await request.json()) as {
        type?: string;
        key?: string;
        label?: string;
      };
      if (!body || typeof body.type !== 'string') {
        return jsonResponse({ error: 'Invalid event payload' }, 400);
      }

      const analytics = await loadAnalytics(env);
      const today = new Date().toISOString().slice(0, 10);

      if (body.type === 'pageview') {
        analytics.totalViews += 1;
        analytics.dailyViews[today] = (analytics.dailyViews[today] || 0) + 1;
        if (body.key) {
          analytics.sections[body.key] = (analytics.sections[body.key] || 0) + 1;
        }
      } else if (body.type === 'section' && body.key) {
        analytics.sections[body.key] = (analytics.sections[body.key] || 0) + 1;
      } else if (body.type === 'player' && body.key) {
        const prev = analytics.players[body.key] || { name: body.label || body.key, views: 0 };
        analytics.players[body.key] = {
          name: body.label || prev.name,
          views: prev.views + 1,
        };
      } else if (body.type === 'sponsor') {
        const sponsorName = body.key || 'time:matters';
        analytics.sponsorClicks[sponsorName] = (analytics.sponsorClicks[sponsorName] || 0) + 1;
      } else if (body.type === 'social' && body.key) {
        analytics.socialClicks[body.key] = (analytics.socialClicks[body.key] || 0) + 1;
      } else if (body.type === 'xi_poster') {
        analytics.engagements.xiPosters += 1;
      } else if (body.type === 'vote') {
        analytics.engagements.pollVotes += 1;
      } else if (body.type === 'inquiry') {
        analytics.engagements.inquiries += 1;
      } else if (body.type === 'fantasy') {
        analytics.engagements.fantasyClicks += 1;
      }

      await saveAnalytics(env, analytics);
      return jsonResponse({ ok: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Analytics write error';
      return jsonResponse({ error: message }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handlePoll(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...CORS_HEADERS, 'Access-Control-Max-Age': '86400' },
    });
  }

  const kv = getKV(env);

  const loadPoll = async (): Promise<ClubPoll> => {
    if (kv) {
      const stored = (await kv.get('titans_poll_v1', 'json')) as ClubPoll | null;
      if (stored && Array.isArray(stored.options)) return stored;
    }
    return memoryPollCache || createDefaultPoll();
  };

  if (request.method === 'GET') {
    try {
      const poll = await loadPoll();
      return jsonResponse(poll, 200, {
        'X-Storage-Backend': kv ? 'cloudflare_kv' : 'edge_memory',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Poll load error';
      return jsonResponse({ error: message }, 500);
    }
  }

  if (request.method === 'POST') {
    try {
      const body = (await request.json()) as { optionId?: string };
      if (!body?.optionId) {
        return jsonResponse({ error: 'Missing optionId' }, 400);
      }

      const poll = await loadPoll();
      const target = poll.options.find((o) => o.id === body.optionId);
      if (!target) {
        return jsonResponse({ error: 'Unknown poll option' }, 400);
      }

      target.votes += 1;
      poll.totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
      poll.updatedAt = new Date().toISOString();

      memoryPollCache = poll;
      if (kv) {
        await kv.put('titans_poll_v1', JSON.stringify(poll));
      }

      // Also track poll vote inside club analytics
      const analytics = await loadAnalytics(env);
      analytics.engagements.pollVotes += 1;
      await saveAnalytics(env, analytics);

      return jsonResponse(poll);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Poll vote error';
      return jsonResponse({ error: message }, 500);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

async function handleInstagramFeed(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...CORS_HEADERS, 'Access-Control-Max-Age': '86400' },
    });
  }

  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const kv = getKV(env);
  const now = Date.now();

  // 1. Check in-memory cache first
  if (memoryIgCache && now - memoryIgCache.fetchedAt < IG_CACHE_TTL_MS) {
    return jsonResponse(memoryIgCache.data, 200, { 'X-Feed-Cache': 'edge_memory' });
  }

  // 2. Check KV cache
  let staleFallback: unknown = null;
  if (kv) {
    try {
      const cached = (await kv.get('titans_ig_feed_v1', 'json')) as {
        fetchedAt?: number;
        data?: unknown;
      } | null;
      if (cached?.data) {
        staleFallback = cached.data;
        if (cached.fetchedAt && now - cached.fetchedAt < IG_CACHE_TTL_MS) {
          memoryIgCache = { fetchedAt: cached.fetchedAt, data: cached.data };
          return jsonResponse(cached.data, 200, { 'X-Feed-Cache': 'cloudflare_kv' });
        }
      }
    } catch {
      // Proceed to live fetch
    }
  }

  // 3. Fetch fresh feed from Behold
  try {
    const upstream = await fetch(BEHOLD_FEED_URL, {
      headers: { Accept: 'application/json' },
    });
    if (!upstream.ok) {
      throw new Error(`Behold returned HTTP ${upstream.status}`);
    }
    const freshData = await upstream.json();
    const record = { fetchedAt: now, data: freshData };
    memoryIgCache = record;
    if (kv) {
      await kv.put('titans_ig_feed_v1', JSON.stringify(record));
    }
    return jsonResponse(freshData, 200, { 'X-Feed-Cache': 'fresh' });
  } catch (err: unknown) {
    if (staleFallback) {
      return jsonResponse(staleFallback, 200, { 'X-Feed-Cache': 'stale_fallback' });
    }
    const message = err instanceof Error ? err.message : 'Failed to fetch Instagram feed';
    return jsonResponse({ error: message }, 502);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/club-data') {
      return handleClubData(request, env);
    }
    if (url.pathname === '/api/analytics') {
      return handleAnalytics(request, env);
    }
    if (url.pathname === '/api/poll') {
      return handlePoll(request, env);
    }
    if (url.pathname === '/api/instagram-feed') {
      return handleInstagramFeed(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
