// Lightweight, zero-cookie, GDPR-friendly client analytics for Titans Cricket Club

export type AnalyticsEventType =
  | 'pageview'
  | 'section'
  | 'player'
  | 'sponsor'
  | 'social'
  | 'xi_poster'
  | 'vote'
  | 'inquiry'
  | 'fantasy';

export interface ClubAnalyticsSummary {
  totalViews: number;
  dailyViews: Record<string, number>;
  sections: Record<string, number>;
  players: Record<string, { name: string; views: number }>;
  sponsorClicks: Record<string, number>;
  socialClicks?: Record<string, number>;
  engagements: {
    xiPosters: number;
    pollVotes: number;
    inquiries: number;
    fantasyClicks: number;
  };
  updatedAt: string;
}

export function trackEvent(type: AnalyticsEventType, key?: string, label?: string): void {
  try {
    const payload = JSON.stringify({ type, key, label });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics', blob);
      return;
    }
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never interrupt UX on analytics errors
  }
}

export async function fetchAnalyticsSummary(): Promise<ClubAnalyticsSummary | null> {
  try {
    const res = await fetch('/api/analytics', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as ClubAnalyticsSummary;
  } catch {
    return null;
  }
}
